import { createHash } from "node:crypto";
import { isIP } from "node:net";
import { NextResponse } from "next/server";
import { offers } from "@/components/luzik-lead/config";
import { parseLead } from "@/lib/luzik-lead";
import { sendLead } from "@/lib/luzik-mail-server";
import { isSameOriginRequest } from "@/lib/request-origin";

export const runtime = "nodejs";
export const maxDuration = 30;

const maxBytes = 16_384;
const period = 10 * 60 * 1000;
const counters = new Map<string, number>();
let windowStart = 0;
let total = 0;
let active = 0;

function rateAllowed(request: Request) {
  const now = Date.now();
  if (now - windowStart >= period) {
    counters.clear();
    windowStart = now;
    total = 0;
  }
  // Use the last hop appended by the hosting proxy. A global cap still applies
  // when the proxy omits the header or a client can vary the address.
  const forwarded = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "";
  const key = createHash("sha256").update(isIP(forwarded) ? forwarded : "unknown").digest("hex");
  const count = counters.get(key) ?? 0;
  if (total >= 45 || count >= (isIP(forwarded) ? 6 : 20) || active >= 4) return false;
  counters.set(key, count + 1);
  total++;
  return true;
}

async function readJson(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let body = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return JSON.parse(body + decoder.decode()) as unknown;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        void reader.cancel().catch(() => undefined);
        throw new RangeError();
      }
      body += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

function response(status: number, message: string) {
  const headers: Record<string, string> = { "Cache-Control": "no-store" };
  if (status === 429) headers["Retry-After"] = "600";
  return NextResponse.json({ message }, { status, headers });
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return response(403, "Otwórz formularz bezpośrednio na stronie Luzika.");
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return response(415, "Odśwież formularz i spróbuj ponownie.");
  }
  if (Number(request.headers.get("content-length")) > maxBytes) return response(413, "Wiadomość jest za długa.");

  let data: unknown;
  try {
    data = await readJson(request);
  } catch (error) {
    return error instanceof RangeError ? response(413, "Wiadomość jest za długa.") : response(400, "Nie udało się odczytać zgłoszenia.");
  }
  const lead = parseLead(data);
  if (!lead) return response(400, "Sprawdź dane i zaznacz potwierdzenie zapoznania się z polityką prywatności.");
  if (!rateAllowed(request)) return response(429, "Zbyt wiele prób wysłania. Spróbuj ponownie za kilka minut.");

  active++;
  try {
    await sendLead(lead);
  } catch (error) {
    const code = error instanceof Error && "code" in error ? String(error.code) : "";
    console.error("[luzik-form] Wysyłka SMTP nie powiodła się", /^[A-Z0-9_]{1,32}$/.test(code) ? code : "SMTP_FAILURE");
    return response(503, "Nie udało się wysłać wiadomości. Spróbuj ponownie albo skontaktuj się z biurem telefonicznie.");
  } finally {
    active--;
  }

  const result = NextResponse.json({ message: "Dziękujemy za kontakt! Wkrótce się odezwiemy." }, { headers: { "Cache-Control": "no-store" } });
  if (lead.offer) {
    result.cookies.set("luzik_lead_received", "1", {
      path: offers[lead.offer].thanks,
      maxAge: 900,
      sameSite: "lax",
      httpOnly: true,
      secure: request.headers.get("origin")?.startsWith("https://"),
    });
  }
  return result;
}

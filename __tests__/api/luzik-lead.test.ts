import { beforeEach, describe, expect, it, vi } from "vitest";

const { sendLead } = vi.hoisted(() => ({ sendLead: vi.fn() }));
vi.mock("@/lib/luzik-mail-server", () => ({ sendLead }));

const origin = "https://luzikkielce.pl";
const contact = {
  kind: "contact", name: "Anna Testowa", email: "anna@example.com",
  phone: "", message: "Chcę zapytać o termin kursu.", website: "", privacy: true,
};

function request(body: unknown, from = origin) {
  return new Request(origin + "/api/lead", {
    method: "POST",
    headers: { origin: from, "x-forwarded-for": "192.0.2.10", "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("Luzik forms API", () => {
  beforeEach(() => {
    vi.resetModules();
    sendLead.mockReset();
  });

  it("submits only validated contact fields and ignores client-supplied recipient", async () => {
    const { POST } = await import("@/app/api/lead/route");
    const result = await POST(request({ ...contact, to: "other@example.com" }));
    expect(result.status).toBe(200);
    expect(sendLead).toHaveBeenCalledWith({
      kind: "contact", name: contact.name, email: contact.email, phone: "",
      message: contact.message, topic: "",
    });
  });

  it("acknowledges the popup only after a successful send", async () => {
    const { POST } = await import("@/app/api/lead/route");
    const lead = { ...contact, kind: "popup", offer: "category_b", phone: "504 123 456" };
    const result = await POST(request(lead));
    expect(result.headers.get("set-cookie")).toContain("Path=/dziekujemy-za-zgloszenie");
    expect(result.headers.get("set-cookie")).toContain("HttpOnly");
    sendLead.mockRejectedValueOnce(new Error("Cannot connect"));
    const failure = await POST(request(lead));
    expect(failure.status).toBe(503);
    expect(failure.headers.has("set-cookie")).toBe(false);
    expect(await failure.text()).not.toContain("Cannot connect");
  });

  it("rejects foreign origins, incomplete forms and oversized bodies before SMTP", async () => {
    const { POST } = await import("@/app/api/lead/route");
    expect((await POST(request(contact, "https://example.com"))).status).toBe(403);
    expect((await POST(request({ ...contact, privacy: false }))).status).toBe(400);
    expect((await POST(request({ ...contact, website: "test" }))).status).toBe(400);
    expect((await POST(request({ ...contact, message: "x".repeat(17_000) }))).status).toBe(413);
    expect(sendLead).not.toHaveBeenCalled();
  });

  it("limits repeated submissions before opening more SMTP connections", async () => {
    const { POST } = await import("@/app/api/lead/route");
    for (let attempt = 0; attempt < 6; attempt++) expect((await POST(request(contact))).status).toBe(200);
    expect((await POST(request(contact))).status).toBe(429);
    expect(sendLead).toHaveBeenCalledTimes(6);
  });
});

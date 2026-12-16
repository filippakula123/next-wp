import "server-only";
import MailComposer from "nodemailer/lib/mail-composer";
import SMTPConnection from "nodemailer/lib/smtp-connection";
import { offers } from "@/components/luzik-lead/config";
import { luzikOfficeEmail } from "./luzik-email";
import type { Lead } from "./luzik-lead";

function deliver(port: 465 | 587, pass: string, message: Buffer, signal: AbortSignal) {
  const connection = new SMTPConnection({
    host: "smtp.hostinger.com",
    port,
    secure: port === 465,
    requireTLS: port === 587,
    tls: { minVersion: "TLSv1.2" },
    connectionTimeout: 6000,
    greetingTimeout: 4000,
    socketTimeout: 8000,
  });
  let submitted = false;
  const result = new Promise<void>((resolve, reject) => {
    let finished = false;
    function finish(error?: Error) {
      if (finished) return;
      finished = true;
      signal.removeEventListener("abort", abort);
      if (error) {
        connection.close();
        reject(error);
      } else {
        connection.quit();
        resolve();
      }
    }
    const abort = () => finish(new Error("SMTP_TIMEOUT"));
    connection.on("error", finish);
    connection.once("end", () => finish(new Error("SMTP_CONNECTION_CLOSED")));
    if (signal.aborted) return abort();
    signal.addEventListener("abort", abort, { once: true });
    connection.connect(error => {
      if (error) return finish(error);
      if (finished) return;
      connection.login({ user: luzikOfficeEmail, pass }, loginError => {
        if (loginError) return finish(loginError);
        if (finished) return;
        submitted = true;
        const envelope = { from: luzikOfficeEmail, to: [luzikOfficeEmail] };
        connection.send(envelope, message, (sendError, info) => {
          if (sendError) return finish(sendError);
          finish(info?.accepted.includes(luzikOfficeEmail) ? undefined : new Error("SMTP_RECIPIENT_REJECTED"));
        });
      });
    });
  });
  return { result, canRetry: () => !submitted && !signal.aborted };
}

export async function sendLead(lead: Lead) {
  const pass = process.env.LUZIK_SMTP_PASSWORD;
  if (!pass) throw new Error("SMTP_NOT_CONFIGURED");
  const topic = lead.offer ? offers[lead.offer].label : lead.topic;
  const message = await new MailComposer({
    from: { name: "Szkoła Jazdy Luzik", address: luzikOfficeEmail },
    to: { address: luzikOfficeEmail, name: "Biuro Luzik" },
    replyTo: { address: lead.email, name: "" },
    subject: lead.kind === "popup" ? "[Luzik] Nowe zgłoszenie na kurs" : "[Luzik] Wiadomość z formularza kontaktowego",
    disableFileAccess: true,
    disableUrlAccess: true,
    text: [
      `Imię i nazwisko: ${lead.name}`,
      `E-mail: ${lead.email}`,
      `Telefon: ${lead.phone || "Nie podano"}`,
      ...(topic ? [`Temat: ${topic}`] : []),
      ...(lead.message ? ["", "Wiadomość", lead.message] : []),
    ].join("\n"),
  }).compile().build();

  const deadline = AbortSignal.timeout(24_000);
  const primary = deliver(465, pass, message, deadline);
  try {
    await primary.result;
  } catch (error) {
    // Try STARTTLS only before handing any message to SMTP. After MAIL FROM,
    // the sender cannot always tell whether a dropped connection delivered it.
    if (!primary.canRetry() || (error instanceof Error && "code" in error && error.code === "EAUTH")) throw error;
    await deliver(587, pass, message, deadline).result;
  }
}

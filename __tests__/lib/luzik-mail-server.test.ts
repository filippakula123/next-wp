import { beforeEach, describe, expect, it, vi } from "vitest";

const smtp = vi.hoisted(() => ({ send: vi.fn(), ports: [] as number[], failConnection: false }));
vi.mock("server-only", () => ({}));
vi.mock("nodemailer/lib/smtp-connection", () => ({
  default: class {
    port: number;
    constructor(options: { port: number; secure: boolean; requireTLS: boolean }) {
      this.port = options.port;
      smtp.ports.push(this.port);
      expect(options.secure || options.requireTLS).toBe(true);
    }
    on() {}
    once() {}
    close() {}
    quit() {}
    connect(done: (err?: Error) => void) {
      done(this.port === 465 && smtp.failConnection ? new Error("SMTP connection closed") : undefined);
    }
    login(_auth: unknown, done: (err: null) => void) { done(null); }
    send(...args: unknown[]) { smtp.send(...args); }
  },
}));

const lead = { kind: "contact", name: "Test", email: "test@example.com", phone: "", topic: "", message: "Test formularza" } as const;

describe("SMTP delivery", () => {
  beforeEach(() => {
    vi.stubEnv("LUZIK_SMTP_PASSWORD", "test-only");
    smtp.ports.length = 0;
    smtp.failConnection = false;
    smtp.send.mockReset();
  });

  it("uses STARTTLS before sending if the primary connection fails", async () => {
    smtp.failConnection = true;
    smtp.send.mockImplementation((_envelope, _message, done) => done(null, { accepted: ["biuro@luzikkielce.pl"] }));
    const { sendLead } = await import("@/lib/luzik-mail-server");
    await expect(sendLead(lead)).resolves.toBeUndefined();
    expect(smtp.ports).toEqual([465, 587]);
    expect(smtp.send).toHaveBeenCalledTimes(1);
  });

  it("does not resend after the message transmission has started", async () => {
    smtp.send.mockImplementation((_envelope, _message, done) => done(new Error("Connection interrupted")));
    const { sendLead } = await import("@/lib/luzik-mail-server");
    await expect(sendLead(lead)).rejects.toThrow("Connection interrupted");
    expect(smtp.ports).toEqual([465]);
  });
});

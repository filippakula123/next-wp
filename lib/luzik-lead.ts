import { emailPattern, offerIds, validPhone, type Offer } from "@/components/luzik-lead/config";

export type Lead = {
  kind: "contact" | "popup";
  name: string;
  email: string;
  phone: string;
  message: string;
  topic: string;
  offer?: Offer;
};

function hasControlCharacters(value: string, multiline = false) {
  return [...value].some(char => {
    if (multiline && (char === "\t" || char === "\n" || char === "\r")) return false;
    const code = char.charCodeAt(0);
    return code < 32 || code === 127;
  });
}

export function validLeadEmail(email: string) {
  return email.length <= 254 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email) && emailPattern.test(email);
}

export function parseLead(input: unknown): Lead | undefined {
  if (!input || typeof input !== "object" || Array.isArray(input)) return;
  const data = input as Record<string, unknown>;
  if (data.kind !== "contact" && data.kind !== "popup") return;
  if (data.website !== "" || data.privacy !== true) return;

  const read = (key: string) => typeof data[key] === "string" ? data[key].trim() : "";
  const name = read("name");
  const email = read("email");
  const phone = read("phone");
  const message = read("message");
  const topic = read("topic");
  if (name.length < 2 || name.length > 100 || hasControlCharacters(name) || !validLeadEmail(email)) return;
  if (phone.length > 30 || (phone ? !validPhone(phone) : data.kind === "popup")) return;
  if (topic.length > 120 || hasControlCharacters(topic)) return;
  if (data.kind === "contact") {
    if (message.length < 5 || message.length > 3000 || hasControlCharacters(message, true)) return;
    return { kind: "contact", name, email, phone, message, topic };
  }
  const offer = offerIds.find(id => id === data.offer);
  if (!offer) return;
  return { kind: "popup", name, email, phone, topic: "", message: "", offer };
}

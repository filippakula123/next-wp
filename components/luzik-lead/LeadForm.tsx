"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { luzikOfficeEmail } from "@/lib/luzik-email";
import { validLeadEmail } from "@/lib/luzik-lead";
import { withPageSlash } from "@/lib/luzik-urls";
import { trackLead } from "@/lib/luzik-analytics";
import { offers, offerIds, privacyPath, validPhone, type Offer } from "./config";
import styles from "./lead.module.css";

type Props = {
  kind: "contact" | "popup";
  topic?: string;
  pageType?: "page" | "blog_post";
  onStart?: (offer: Offer) => void;
  onOffer?: (offer: Offer) => void;
  onSuccess?: (offer: Offer) => void;
};

export default function LeadForm({ kind, topic, pageType = "page", onStart, onOffer, onSuccess }: Props) {
  const id = useId();
  const inFlight = useRef(false);
  const started = useRef(false);
  const [offer, setOffer] = useState<Offer>(offerIds[0]);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const popup = kind === "popup";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || sent) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const email = String(fields.get("email") ?? "").trim();
    const phone = String(fields.get("phone") ?? "").trim();
    if (!validLeadEmail(email) || (phone && !validPhone(phone))) {
      setError("Sprawdź adres e-mail i numer telefonu.");
      return;
    }

    inFlight.current = true;
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          name: fields.get("name"),
          email,
          phone,
          message: fields.get("message"),
          topic,
          offer,
          website: fields.get("website"),
          privacy: fields.has("privacy"),
        }),
        signal: AbortSignal.timeout(35_000),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        setError(typeof result?.message === "string" ? result.message : "Wysyłka nie powiodła się. Spróbuj ponownie.");
        return;
      }
      form.reset();
      setSent(true);
      trackLead("generate_lead", { form_id: popup ? "luzik_popup" : "luzik_contact", lead_page_type: pageType, lead_service: popup ? offer : "none" });
      if (popup) onSuccess?.(offer);
    } catch {
      setError("Brak potwierdzenia wysyłki. Skontaktuj się z biurem, jeśli problem się powtarza.");
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <form className={styles.form} action="/api/lead" method="post" onSubmit={submit}
      onChange={() => {
        if (started.current) return;
        started.current = true;
        onStart?.(offer);
      }}>
      <fieldset className={styles.fieldset} disabled={pending || sent} aria-busy={pending}>
        {popup && (
          <label className={styles.field}>
            Wybierz kurs lub jazdy
            <select name="offer" value={offer} onChange={(event) => {
              const next = offerIds.find(value => value === event.target.value);
              if (!next) return;
              setOffer(next);
              onOffer?.(next);
            }}>
              {offerIds.map(value => <option key={value} value={value}>{offers[value].label}</option>)}
            </select>
          </label>
        )}
        {topic && <p className={styles.topic}>Temat zgłoszenia: {topic}</p>}
        <div className={styles.fields}>
          <label className={`${styles.field} ${styles.full}`}>
            Imię i nazwisko
            <input name="name" autoComplete="name" required minLength={2} maxLength={100} />
          </label>
          <label className={styles.field}>
            Adres e-mail
            <input name="email" type="email" autoComplete="email" required maxLength={254} />
          </label>
          <label className={styles.field}>
            {popup ? "Telefon" : "Telefon (opcjonalnie)"}
            <input name="phone" type="tel" autoComplete="tel" required={popup} maxLength={30} />
          </label>
          {!popup && (
            <label className={`${styles.field} ${styles.full}`}>
              Wiadomość
              <textarea name="message" rows={5} required minLength={5} maxLength={3000} />
            </label>
          )}
        </div>
        <div className={styles.trap} aria-hidden="true">
          <label>Strona internetowa<input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>
        <div className={styles.acknowledgement}>
          <input type="checkbox" id={`${id}-privacy`} name="privacy" required />
          <div>
            <label htmlFor={`${id}-privacy`}>Potwierdzam zapoznanie się z informacją o przetwarzaniu danych.</label>{" "}
            <a href={withPageSlash(privacyPath)} target="_blank" rel="noopener noreferrer">Polityka prywatności</a>
          </div>
        </div>
        <button className={styles.button} type="submit">
          {pending ? "Wysyłanie…" : popup ? "Wyślij zgłoszenie" : "Wyślij wiadomość"}
        </button>
      </fieldset>
      {error && <p className={styles.error} role="alert">{error} <a href={`mailto:${luzikOfficeEmail}`}>Napisz bezpośrednio do biura.</a></p>}
      {sent && <p className={styles.message} role="status">Dziękujemy za kontakt! Wkrótce się odezwiemy.</p>}
      <noscript><p>Formularz wymaga włączonego JavaScriptu. Możesz napisać na <a href={`mailto:${luzikOfficeEmail}`}>{luzikOfficeEmail}</a>.</p></noscript>
    </form>
  );
}

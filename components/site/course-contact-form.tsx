import WpForm from "@/components/luzik-lead/WpForm";
import { Mail } from "@/components/site/icons";
import Link from "next/link";

export function CourseContactForm({ subject, mode = "course" }: { subject: string; mode?: "course" | "contact" }) {
  const origin = new URL(process.env.WORDPRESS_URL!).origin;
  return (
    <section className="luzik-contact-form" aria-label="Formularz kontaktowy">
      <p className="luzik-form-heading"><Mail size={20} aria-hidden="true" />Napisz do nas</p>
      <WpForm origin={origin} kind="contact" topic={mode === "course" ? subject : undefined} />
      <p className="luzik-form-note"><Link href="/polityka-prywatnosci">Zasady przetwarzania danych — polityka prywatności</Link></p>
    </section>
  );
}

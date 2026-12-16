import LeadForm from "@/components/luzik-lead/LeadForm";
import { Mail } from "@/components/site/icons";

export function CourseContactForm({ subject, mode = "course" }: { subject: string; mode?: "course" | "contact" }) {
  return (
    <section className="luzik-contact-form" aria-label="Formularz kontaktowy">
      <p className="luzik-form-heading"><Mail size={20} aria-hidden="true" />Napisz do nas</p>
      <LeadForm kind="contact" topic={mode === "course" ? subject : undefined} />
    </section>
  );
}

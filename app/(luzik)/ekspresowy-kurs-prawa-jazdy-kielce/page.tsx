import { CourseContactForm } from "@/components/site/course-contact-form";
import { ArrowRight, BookOpen, CarFront, ChevronDown, ClipboardCheck, Phone, Timer } from "@/components/site/icons";
import { JsonLd } from "@/components/site/json-ld";
import Link from "@/components/site/site-link";
import { SubpageHero } from "@/components/site/subpage-hero";
import { courseHref, medicalSlug } from "@/lib/luzik-course-details";
import { expressCourse, formatLuzikPrice } from "@/lib/luzik-offer";
import { luzikPages } from "@/lib/luzik-pages";
import { pageSchema } from "@/lib/luzik-seo";
import { getLuzikMetadata } from "@/lib/luzik-seo-server";
import { getLuzikSiteData } from "@/lib/luzik-settings-server";

import "./express-course.css";

const { slug, name, image, price, theory, practice, practiceDays } = expressCourse;
const priceLabel = `${formatLuzikPrice(price)} zł`;

const schedule = [
  { stage: "Pierwszy etap", days: 4, daily: 2 },
  { stage: "Drugi etap", days: 7, daily: 3 },
  { stage: "Ostatni etap", days: 1, daily: 1 },
];

const benefits = [
  { icon: BookOpen, title: `${theory} godzin teorii`, text: "Zajęcia teoretyczne, materiały dydaktyczne i dostęp do pytań egzaminacyjnych." },
  { icon: CarFront, title: `${practice} godzin jazd`, text: "Nauka od podstaw, ćwiczenia na placu manewrowym i jazda w ruchu miejskim w Kielcach." },
  { icon: Timer, title: "Indywidualny harmonogram", text: "Regularne jazdy z instruktorem według grafiku dopasowanego do Twojej dyspozycyjności." },
  { icon: ClipboardCheck, title: "Przygotowanie do WORD", text: "Ćwiczenie zadań egzaminacyjnych, egzaminy wewnętrzne i wsparcie w formalnościach." },
];

const questions = [
  {
    question: "Czy można zrobić prawo jazdy w 12 dni?",
    answer: `W ${practiceDays} dni od zakończenia teorii można ukończyć ${practice} godzin jazd. Do czasu uzyskania prawa jazdy trzeba doliczyć zajęcia teoretyczne, egzaminy i formalności.`,
  },
  {
    question: "Ile kosztuje przyspieszony kurs prawa jazdy w Kielcach?",
    answer: `Ekspresowy kurs kat. B w Luziku kosztuje ${priceLabel}. Badania lekarskie, egzaminy państwowe i wydanie prawa jazdy są płatne oddzielnie.`,
  },
  {
    question: "Ile godzin jazdy dziennie obejmuje harmonogram?",
    answer: "W przykładowym grafiku pierwsze 8 godzin rozkładamy na 4 dni po 2 godziny. Kolejne jazdy trwają do 3 godzin dziennie.",
  },
  {
    question: "Czy mogę zapisać się, jeśli nigdy wcześniej nie prowadziłem samochodu?",
    answer: "Tak. Zaczynamy od obsługi samochodu, ruszania i hamowania. Instruktor dobiera kolejne ćwiczenia do Twoich postępów.",
  },
  {
    question: "Kiedy mogę zapisać się na egzamin państwowy?",
    answer: "Po ukończeniu szkolenia, zaliczeniu wymaganych egzaminów wewnętrznych i dopełnieniu formalności. Termin egzaminu zależy od dostępności miejsc w WORD Kielce.",
  },
  {
    question: "Czy kurs ekspresowy jest dostępny na automacie?",
    answer: "Prowadzimy kursy kategorii B na automacie. Skontaktuj się z biurem, aby sprawdzić dostępność trybu ekspresowego i ustalić cenę.",
  },
];

export async function generateMetadata() {
  const { title, description } = luzikPages[slug];
  return getLuzikMetadata(title, description, `/${slug}`, image);
}

export default async function ExpressCoursePage() {
  const { courses, header } = await getLuzikSiteData();
  const standard = courses.find((course) => course.id === "b");

  return (
    <main id="main-content" className="luzik-course-detail luzik-express-course">
      <JsonLd data={pageSchema(slug)} />
      <SubpageHero
        eyebrow="Szkoła Jazdy Luzik"
        title={<>Ekspresowy kurs prawa jazdy <span>kat. B w Kielcach</span></>}
        description={`Zrealizuj ${practice} godzin jazd już w ${practiceDays} dni od zakończenia teorii. Ustalimy z Tobą grafik i przygotujemy Cię do egzaminu w WORD Kielce.`}
        breadcrumb="Ekspresowy kurs kat. B"
        image={image}
        imageAlt="Biały samochód szkoleniowy Szkoły Jazdy Luzik na rynku w Kielcach"
        imageLabel="Samochód szkoleniowy Luzika w Kielcach"
        action={{ href: "#zapisy", label: "Sprawdź dostępne terminy" }}
      >
        <div className="luzik-subhero-tags">
          <a href="#harmonogram">Harmonogram jazd</a>
          <a href="#cena">Cena kursu</a>
          <a href="#pytania">Najczęstsze pytania</a>
        </div>
      </SubpageHero>

      <div className="luzik-course-facts">
        <div className="luzik-container">
          <div><strong>{practiceDays} dni</strong><span>możliwy czas jazd po teorii</span></div>
          <div><strong>{theory} godz.</strong><span>zajęć teoretycznych</span></div>
          <div><strong>{practice} godz.</strong><span>nauki jazdy</span></div>
          <div><strong>{priceLabel}</strong><span>cena kursu</span></div>
        </div>
      </div>

      <section className="home-section" aria-labelledby="program-title">
        <div className="luzik-container">
          <div className="luzik-editorial-intro">
            <h2 className="home-title" id="program-title">Co obejmuje kurs ekspresowy?</h2>
            <div className="luzik-prose">
              <p>Realizujesz pełny program kategorii B. Jazdy odbywają się w krótkich odstępach, dzięki czemu możesz regularnie ćwiczyć i utrwalać nowe umiejętności.</p>
              <p>Na placu opanujesz obsługę auta i manewry. W ruchu miejskim przećwiczysz parkowanie, jazdę po rondach, skrzyżowaniach i drogach wielopasmowych oraz obserwację otoczenia.</p>
              <p>Kurs sprawdzi się, jeśli masz wolne w ferie lub wakacje, potrzebujesz prawa jazdy do pracy albo planujesz krótki pobyt w Polsce. Przy pobycie z zagranicy skontaktuj się z biurem wcześniej, żeby omówić formalności.</p>
            </div>
          </div>
          <div className="luzik-course-benefits">
            {benefits.map(({ icon: Icon, title, text }) => (
              <article key={title}><Icon size={28} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></article>
            ))}
          </div>
        </div>
      </section>

      <section className="home-section luzik-express-schedule" id="harmonogram" aria-labelledby="schedule-title">
        <div className="luzik-container luzik-editorial-intro">
          <div>
            <h2 className="home-title" id="schedule-title">Jak wygląda {practiceDays}-dniowy harmonogram jazd?</h2>
            <p className="luzik-prose luzik-express-intro">Jazdy zaczynają się po teorii. Dokładne terminy zależą od Twojej dyspozycyjności, dostępności instruktorów i postępów w nauce.</p>
          </div>
          <table className="luzik-express-table">
            <caption>Przykładowy harmonogram części praktycznej</caption>
            <thead><tr><th scope="col">Etap</th><th scope="col">Dni</th><th scope="col">Godz. dziennie</th><th scope="col">Suma godz.</th></tr></thead>
            <tbody>{schedule.map(({ stage, days, daily }) => (
              <tr key={stage}><th scope="row">{stage}</th><td>{days}</td><td>{daily}</td><td>{days * daily}</td></tr>
            ))}</tbody>
            <tfoot><tr><th scope="row">Razem</th><td>{practiceDays}</td><td>—</td><td>{practice}</td></tr></tfoot>
          </table>
        </div>
      </section>

      <section className="home-section luzik-detail-price" id="cena" aria-labelledby="price-title">
        <div className="luzik-container luzik-detail-price-layout">
          <div>
            <h2 className="home-title" id="price-title">Kurs standardowy czy ekspresowy?</h2>
            <p className="luzik-prose">Oba warianty przygotowują do egzaminu w WORD Kielce. W kursie ekspresowym jazdy są zaplanowane w krótszych odstępach.</p>
            {standard && <table className="luzik-express-table luzik-express-comparison">
              <caption className="sr-only">Porównanie kursów kategorii B</caption>
              <thead><tr><th scope="col">Zakres</th><th scope="col">Standardowy</th><th scope="col">Ekspresowy</th></tr></thead>
              <tbody>
                <tr><th scope="row">Cena</th><td>{formatLuzikPrice(standard.price)} zł</td><td>{priceLabel}</td></tr>
                <tr><th scope="row">Teoria</th><td>{standard.theory} godz.</td><td>{theory} godz.</td></tr>
                <tr><th scope="row">Jazdy</th><td>{standard.practice} godz.</td><td>{practice} godz.</td></tr>
                <tr><th scope="row">Czas jazd</th><td>Według grafiku</td><td>Już od {practiceDays} dni po teorii</td></tr>
              </tbody>
            </table>}
            <Link href={courseHref("b")} className="home-text-link">Zobacz standardowy kurs kat. B<ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
          <div className="luzik-detail-price-card">
            <h3 className="luzik-price-card-label">Kurs ekspresowy kat. B</h3>
            <p className="luzik-course-price"><strong>{formatLuzikPrice(price)}</strong><span>zł za kurs</span></p>
            <p className="luzik-prose">Badania lekarskie, egzaminy państwowe i wydanie dokumentu prawa jazdy są płatne oddzielnie.</p>
            <a className="home-button mt-6" href="#zapisy">Zapytaj o termin<ArrowRight size={18} aria-hidden="true" /></a>
          </div>
        </div>
      </section>

      <section className="home-section luzik-detail-faq" id="pytania" aria-labelledby="faq-title">
        <div className="luzik-container luzik-faq-layout">
          <h2 className="home-title" id="faq-title">Pytania o kurs ekspresowy</h2>
          <div className="luzik-faq-list">
            {questions.map(({ question, answer }) => (
              <details key={question}>
                <summary>{question}<ChevronDown size={20} aria-hidden="true" /></summary>
                <p className="luzik-prose">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="home-section" id="zapisy" aria-labelledby="signup-title">
        <div className="luzik-container luzik-registration-layout">
          <div>
            <h2 className="home-title" id="signup-title">Zapisz się na kurs ekspresowy w Kielcach</h2>
            <ol className="luzik-prose luzik-express-signup">
              <li><strong>Sprawdź dostępne terminy.</strong> Zadzwoń lub napisz do nas, żeby omówić grafik.</li>
              <li><strong>Uzyskaj numer PKK.</strong> Do wyrobienia Profilu Kandydata na Kierowcę potrzebujesz <Link href={`/${medicalSlug}`}>orzeczenia lekarskiego</Link>. Jeśli potrzebujesz pomocy z formalnościami, skontaktuj się z biurem.</li>
              <li><strong>Ukończ teorię i jazdy.</strong> Po teorii realizujesz indywidualny grafik jazd, a po szkoleniu przystępujesz do egzaminów wewnętrznych.</li>
            </ol>
            <a className="luzik-registration-phone" href={header.phoneHref}><Phone size={22} aria-hidden="true" /><span><small>Zadzwoń do biura</small>{header.phoneLabel}</span></a>
            <p className="luzik-prose luzik-express-intro"><Link href="/kontakt">Adres i godziny pracy biura</Link></p>
          </div>
          <CourseContactForm subject={name} />
        </div>
      </section>
    </main>
  );
}

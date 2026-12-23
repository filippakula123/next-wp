import Link from '@/components/site/site-link';
import { cookies } from 'next/headers';
import styles from './lead.module.css';

export default async function LuzikLeadThanks({ kind }: { kind: 'course' | 'lessons' }) {
  const received = (await cookies()).get('luzik_lead_received')?.value === '1';
  const heading = kind === 'course' ? 'Dziękujemy za zgłoszenie!' : 'Dziękujemy za kontakt!';
  return (
    <main id="main-content" className={styles.thanks} aria-labelledby="luzik-thanks-heading">
      <span className={styles.brand}>Szkoła Jazdy Luzik</span>
      <h1 id="luzik-thanks-heading" className={styles.heading}>{received ? heading : 'Skontaktuj się z nami'}</h1>
      <p>{received
        ? kind === 'course'
          ? 'Przyjęliśmy Twoje zgłoszenie na kurs. Skontaktujemy się z Tobą, aby omówić najbliższy termin i kolejne kroki.'
          : 'Przyjęliśmy Twoje zgłoszenie na jazdy doszkalające. Skontaktujemy się z Tobą, aby ustalić dogodny termin.'
        : 'Masz pytanie o kurs lub jazdy doszkalające? Dane szkoły znajdziesz w zakładce Kontakt.'}</p>
      <Link className={styles.button} href={received ? '/' : '/kontakt'}>
        {received ? 'Wróć na stronę główną' : 'Przejdź do kontaktu'}
      </Link>
    </main>
  );
}

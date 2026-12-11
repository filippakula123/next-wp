import type { Metadata } from 'next';
import LuzikLeadThanks from '../../components/luzik-lead/Thanks';

export const metadata: Metadata = {
  title: 'Dziękujemy za zgłoszenie',
  robots: { index: false, follow: true },
};

export default function Page() {
  return <LuzikLeadThanks kind="course" />;
}

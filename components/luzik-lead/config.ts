export const offers = {
  category_b: {
    label: 'Kategoria B',
    description: 'Skrzynia manualna',
    thanks: '/dziekujemy-za-zgloszenie',
  },
  category_b_automatic: {
    label: 'B automat',
    description: 'Skrzynia automatyczna',
    thanks: '/dziekujemy-za-zgloszenie',
  },
  refresher_lessons: {
    label: 'Jazdy doszkalające',
    description: 'Dodatkowe godziny jazdy',
    thanks: '/dziekujemy-za-kontakt',
  },
} as const;

export type Offer = keyof typeof offers;
export const offerIds = Object.keys(offers) as Offer[];
export const thankYouPaths = new Set<string>(offerIds.map((id) => offers[id].thanks));
export const privacyPath = '/polityka-prywatnosci';
export const formId = 'luzik_popup';

export const phonePattern = /^\+?[0-9 ()-]+$/;
export const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

export function validPhone(value: string) {
  const digits = value.replace(/\D/g, '');
  return phonePattern.test(value) && digits.length >= 9 && digits.length <= 15;
}

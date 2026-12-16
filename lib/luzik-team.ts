export const instructorPlaceholder: string = "/luzik/instructors/placeholder.webp";

export const luzikTeam = [
  { id: "arkadiusz-jaros", name: "Arkadiusz Jaros", role: "Właściciel / instruktor", category: "B", image: "/luzik/instructors/arkadiusz-jaros.webp", profile: "instruktor-nauki-jazdy-arek" },
  { id: "kacper-jaros", name: "Kacper Jaros", role: "Instruktor", category: "B", image: "/luzik/instructors/kacper-jaros-profil.webp", profile: "instruktor-nauki-jazdy-kategoria-b-kacper-jaros" },
  { id: "sandra-baczek", name: "Sandra Brożek", role: "Instruktor", category: "B", image: "/luzik/instructors/sandra-baczek-profil.webp", profile: "instruktor-nauki-jazdy-kategoria-b-sandra-baczek" },
  { id: "mariola-jaros", name: "Mariola Jaros", role: "Instruktor", category: "B i B automat", image: "/luzik/instructors/mariola-jaros.webp", profile: "instruktor-nauki-jazdy-kategoria-b-i-b-automat-mariola" },
  { id: "zbigniew-zadlo", name: "Zbigniew Żądło", role: "Instruktor", category: "B", image: "/luzik/instructors/zbigniew-zadlo-profil.webp", profile: "instruktor-nauki-jazdy-kategorii-b-zbigniew-zadlo" },
  { id: "damian-bernat", name: "Damian Bernat", role: "Instruktor", category: "B", image: "/luzik/instructors/damian-bernat.webp", profile: "instruktor-nauki-jazdy-kategoria-b-damian-bernat" },
  { id: "izabela-sikora", name: "Izabela Sikora", role: "Instruktorka", category: "B", image: "/luzik/instructors/izabela-sikora.webp", profile: "instruktor-nauki-jazdy-kategoria-b-izabela-sikora" },
  { id: "tomasz-barabasz", name: "Tomasz Barabasz", role: "Instruktor", category: "B", image: "/luzik/instructors/tomasz-barabasz.webp", profile: "instruktor-nauki-jazdy-kategoria-b-tomasz-barabasz" },
  { id: "dominik-olesinski", name: "Dominik Olesiński", role: "Instruktor", category: "B", image: "/luzik/instructors/dominik-olesinski.webp", profile: "instruktor-nauki-jazdy-kategoria-b-dominik-olesinski" },
  { id: "mariusz-wieczorek", name: "Mariusz Wieczorek", role: "Instruktor", category: "B", image: "/luzik/instructors/mariusz-wieczorek-profil.webp", profile: "instruktor-nauki-jazdy-kategoria-b-mariusz-wieczorek" },
  { id: "piotr-kowalik", name: "Piotr Kowalik", role: "Instruktor", category: "B", image: "/luzik/instructors/piotr-kowalik-profil.webp", profile: "instruktor-nauki-jazdy-kategoria-b-piotr-kowalik" },
  { id: "karol-kolda", name: "Karol Kołda", role: "Instruktor", category: "B", image: "/luzik/instructors/karol-kolda.webp", profile: "instruktor-nauki-jazdy-kategoria-b-karol-kolda" },
] as const;

export const luzikOfficeTeam = [
  { id: "mariola-biuro", name: "Mariola Jaros", role: "Instruktor", image: "/luzik/instructors/mariola-biuro.webp", profile: "mariola-jaros" },
  { id: "karolina-jaros", name: "Karolina Jaros", role: "Specjalistka ds. floty samochodowej", image: "/luzik/instructors/karolina-jaros.webp", profile: "karolina-jaros-specjalistka-ds-floty-samochodowej" },
] as const;

export const featuredInstructors = [luzikTeam[0], luzikTeam[3], luzikTeam[1], luzikTeam[2]];
export const profileHref = (profile: string) => `/team/${profile}`;

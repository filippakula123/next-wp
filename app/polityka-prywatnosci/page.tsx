import { readFile } from "node:fs/promises";
import path from "node:path";
import { WordPressDocument } from "@/components/site/wordpress-document";
import { getLuzikMetadata } from "@/lib/luzik-seo-server";

export async function generateMetadata() { return getLuzikMetadata("Polityka prywatności i plików cookies", "Zasady przetwarzania danych osobowych i korzystania z plików cookies w serwisie Szkoły Jazdy Luzik.", "/polityka-prywatnosci", undefined, false); }

export default async function PrivacyPage() {
  // The school supplied this policy on 14 December 2026.
  const html = await readFile(path.join(process.cwd(), "lib/luzik-privacy.html"), "utf8");
  return <WordPressDocument page={{ title: { rendered: "Polityka prywatności i plików cookies" }, content: { rendered: html, protected: false } }} />;
}

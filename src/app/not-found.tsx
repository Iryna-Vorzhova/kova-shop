import type { Metadata } from "next";
import { Strona404 } from "@/components/strona-404/Strona404";

// Zapasowa 404 poza grupą (sklep) — np. notFound() w /styleguide. Tylko układ główny
// (bez paska i stopki sklepu). Nieznane adresy obsługuje (sklep)/[...nieznany] + (sklep)/not-found.tsx.

export const metadata: Metadata = {
  title: "Błąd 404",
  description: "Link może być stary albo z literówką. Wracajmy na trasę.",
};

export default function NieZnaleziono() {
  return (
    <main id="tresc" className="flex flex-1 flex-col">
      <Strona404 />
    </main>
  );
}

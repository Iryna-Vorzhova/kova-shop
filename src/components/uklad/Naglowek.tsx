"use client";

import { usePathname } from "next/navigation";
import { NavBarB } from "@/components/nawigacja/NavBarB";
import { NavMobile } from "@/components/nawigacja/NavMobile";
import { daneNawigacji, kartaQuizu, kartaQuizuMobile, pomoc, wymiana } from "@/lib/nawigacja";
import { useLiczbaKoszyka } from "./useLiczbaKoszyka";
import { useZalogowany } from "./useZalogowany";

const SEKCJA_SKLEPU = ["/sklep", "/produkt", "/zestaw"];

/**
 * Pływająca nawigacja nad treścią (Figma: desktop 24 px pod paskiem informacyjnym, wyśrodkowana;
 * mobile 16 px pod paskiem, 8 px od krawędzi). Aktywny link wynika z adresu.
 */
export function Naglowek() {
  const sciezka = usePathname();
  const liczbaKoszyka = useLiczbaKoszyka();
  const zalogowany = useZalogowany();
  const dane = {
    ...daneNawigacji,
    sklep: {
      ...daneNawigacji.sklep,
      aktywny: SEKCJA_SKLEPU.some((s) => sciezka.startsWith(s)),
    },
    linki: daneNawigacji.linki.map((l) => ({ ...l, aktywny: sciezka.startsWith(l.href) })),
    koszyk: { ...daneNawigacji.koszyk, liczba: liczbaKoszyka },
    zalogowany,
  };
  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-6 z-40 hidden justify-center md:flex [&>nav]:pointer-events-auto">
        <NavBarB dane={dane} kartaQuizu={kartaQuizu} wymiana={wymiana} />
      </div>
      <div className="absolute inset-x-s top-4 z-40 md:hidden">
        <NavMobile dane={dane} pomoc={pomoc} kartaQuizu={kartaQuizuMobile} />
      </div>
    </>
  );
}

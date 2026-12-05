import type { StanTreningu } from "@/components/procesy/TreningKafel";

// Plan „Pierwsze 30 dni” (Figma „Mój plan 30 dni — Ślady” 1103:11835): 12 treningów po kolei.
// Kolejny otwiera się po ukończeniu poprzedniego. „Trening 6 z 12” = bieżący, „5 z 12” = ukończone.

export const LICZBA_TRENINGOW = 12;

export type PostepPlanu = {
  /** Ile treningów ukończonych po kolei od pierwszego. */
  ukonczone: number;
  /** Numer bieżącego treningu albo null, gdy cały plan za tobą. */
  biezacy: number | null;
  stany: { numer: number; stan: StanTreningu }[];
};

export function postepPlanu(ukonczoneNumery: number[]): PostepPlanu {
  const zbior = new Set(ukonczoneNumery);
  let ukonczone = 0;
  while (ukonczone < LICZBA_TRENINGOW && zbior.has(ukonczone + 1)) ukonczone += 1;
  const biezacy = ukonczone < LICZBA_TRENINGOW ? ukonczone + 1 : null;
  const stany = Array.from({ length: LICZBA_TRENINGOW }, (_, i) => {
    const numer = i + 1;
    const stan: StanTreningu =
      numer <= ukonczone ? "ukonczony" : numer === biezacy ? "dzis" : "zablokowany";
    return { numer, stan };
  });
  return { ukonczone, biezacy, stany };
}

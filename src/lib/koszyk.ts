import { z } from "zod";

// Koszyk gościa w ciasteczku (decyzja H). Ciasteczko „kova_koszyk” jest httpOnly — czyta je
// i zapisuje tylko serwer (akcja dodajDoKoszyka), ceny i stany zawsze z bazy.
// Licznik w nawigacji czyta jawne ciasteczko „kova_koszyk_liczba” (sama liczba sztuk), żeby
// układ sklepu mógł zostać statyczny. Ten moduł: czyste funkcje (bez next/headers), testowane.

import { MAKS_POZYCJI, MAKS_SZTUK } from "./koszyk-licznik";

export {
  CIASTECZKO_KOSZYKA,
  CIASTECZKO_LICZBY,
  MAKS_POZYCJI,
  MAKS_SZTUK,
  ZDARZENIE_KOSZYKA,
  odczytajLiczbe,
} from "./koszyk-licznik";

export const pozycjaKoszyka = z.object({
  wariant: z.uuid(),
  ilosc: z.int().min(1).max(MAKS_SZTUK),
});
export type PozycjaKoszyka = z.infer<typeof pozycjaKoszyka>;

const koszykSchemat = z.array(pozycjaKoszyka).max(MAKS_POZYCJI);

/** Koszyk z wartości ciasteczka. Uszkodzone albo podrobione ciasteczko → pusty koszyk. */
export function parsujKoszyk(wartosc: string | undefined): PozycjaKoszyka[] {
  if (!wartosc) return [];
  try {
    const wynik = koszykSchemat.safeParse(JSON.parse(wartosc));
    return wynik.success ? wynik.data : [];
  } catch {
    return [];
  }
}

export type WynikDodania =
  { ok: true; koszyk: PozycjaKoszyka[] } | { ok: false; powod: "stan" | "pelny" };

/**
 * Dodaje sztuki wariantu. Ilość w koszyku nie przekroczy stanu magazynu ani MAKS_SZTUK.
 * `stan` — sztuki dostępne w magazynie (z bazy).
 */
export function dodajPozycje(
  koszyk: PozycjaKoszyka[],
  wariant: string,
  ilosc: number,
  stan: number,
): WynikDodania {
  const obecna = koszyk.find((p) => p.wariant === wariant);
  const limit = Math.min(stan, MAKS_SZTUK);
  const nowa = (obecna?.ilosc ?? 0) + ilosc;
  if (nowa > limit) return { ok: false, powod: "stan" };
  if (!obecna && koszyk.length >= MAKS_POZYCJI) return { ok: false, powod: "pelny" };
  return {
    ok: true,
    koszyk: obecna
      ? koszyk.map((p) => (p.wariant === wariant ? { ...p, ilosc: nowa } : p))
      : [...koszyk, { wariant, ilosc }],
  };
}

export function liczbaSztuk(koszyk: PozycjaKoszyka[]): number {
  return koszyk.reduce((s, p) => s + p.ilosc, 0);
}

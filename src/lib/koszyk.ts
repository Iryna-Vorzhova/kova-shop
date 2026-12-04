import { z } from "zod";

// Koszyk gościa w ciasteczku (decyzja H). Ciasteczko „kova_koszyk” jest httpOnly — czyta je
// i zapisuje tylko serwer (akcja dodajDoKoszyka), ceny i stany zawsze z bazy.
// Licznik w nawigacji czyta jawne ciasteczko „kova_koszyk_liczba” (sama liczba sztuk), żeby
// układ sklepu mógł zostać statyczny. Ten moduł: czyste funkcje (bez next/headers), testowane.

export const CIASTECZKO_KOSZYKA = "kova_koszyk";
export const CIASTECZKO_LICZBY = "kova_koszyk_liczba";
export const ZDARZENIE_KOSZYKA = "kova:koszyk";

/** Najwięcej sztuk jednego wariantu i najwięcej różnych pozycji. */
export const MAKS_SZTUK = 10;
export const MAKS_POZYCJI = 20;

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

/** Liczba sztuk z jawnego ciasteczka (po stronie przeglądarki). */
export function odczytajLiczbe(ciasteczka: string): number {
  const wartosc = ciasteczka
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${CIASTECZKO_LICZBY}=`))
    ?.slice(CIASTECZKO_LICZBY.length + 1);
  const n = Number(wartosc);
  return Number.isInteger(n) && n > 0 ? n : 0;
}

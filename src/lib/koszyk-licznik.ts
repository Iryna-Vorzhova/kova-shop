// Stałe i licznik koszyka bez zależności (bez zod) — importuje je nawigacja na każdej stronie.
// Reszta logiki koszyka: src/lib/koszyk.ts.

export const CIASTECZKO_KOSZYKA = "kova_koszyk";
export const CIASTECZKO_LICZBY = "kova_koszyk_liczba";
export const ZDARZENIE_KOSZYKA = "kova:koszyk";

/** Najwięcej sztuk jednego wariantu i najwięcej różnych pozycji. */
export const MAKS_SZTUK = 10;
export const MAKS_POZYCJI = 20;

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

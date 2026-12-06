import type { KolorPlakietki } from "@/components/produkt/Plakietka";
import { odmiana } from "@/lib/odmiana";

// Czysta logika listy produktów w panelu (bez bazy) — testowana w admin.test.ts.

/** Figma: „Stan poniżej 5 sztuk oznaczamy na żółto, żeby było widać, co domówić.” */
export const NISKI_STAN = 5;

export type StanMagazynu = { tekst: string; plakietka: KolorPlakietki | null };

export function stanMagazynu(sztuk: number): StanMagazynu {
  if (sztuk <= 0) return { tekst: "Brak · 0", plakietka: "uwaga" };
  if (sztuk < NISKI_STAN) return { tekst: `Zostały ${sztuk}`, plakietka: "uwaga" };
  return { tekst: `${sztuk} szt.`, plakietka: null };
}

/** „4 pozycje, 1 ukryta.” */
export function podsumowanieListy(wszystkie: number, ukryte: number): string {
  const pozycje = `${wszystkie} ${odmiana(wszystkie, ["pozycja", "pozycje", "pozycji"])}`;
  const u = `${ukryte} ${odmiana(ukryte, ["ukryta", "ukryte", "ukrytych"])}`;
  return `${pozycje}, ${u}.`;
}

export type FiltrStatusu = "wszystkie" | "aktywne" | "ukryte";

export function filtrStatusu(wartosc: unknown): FiltrStatusu {
  return wartosc === "aktywne" || wartosc === "ukryte" ? wartosc : "wszystkie";
}

/** Wyszukiwanie bez wielkości liter i polskich znaków („kredowa” = „Kredowa”, „zestaw” = „Zestaw”). */
export function normalizuj(tekst: string): string {
  return tekst
    .toLocaleLowerCase("pl")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ł/g, "l")
    .trim();
}

export function pasuje(szukane: string, ...pola: (string | null | undefined)[]): boolean {
  const s = normalizuj(szukane);
  if (!s) return true;
  const tekst = normalizuj(pola.filter(Boolean).join(" "));
  return s.split(/\s+/).every((slowo) => tekst.includes(slowo));
}

/** Druga linia wiersza: „16 kg · Czarny mat”, „16 + 20 kg · Czarny mat”, „6 mm”. */
export function opisWariantu(w: {
  waga: number | null;
  wykonczenie: string | null;
  skladZestawu?: number[];
  grubosc?: number | null;
}): string {
  const czesci: string[] = [];
  if (w.waga) czesci.push(`${w.waga} kg`);
  else if (w.skladZestawu?.length) czesci.push(`${w.skladZestawu.join(" + ")} kg`);
  else if (w.grubosc) czesci.push(`${w.grubosc} mm`);
  if (w.wykonczenie) czesci.push(w.wykonczenie);
  return czesci.join(" · ");
}

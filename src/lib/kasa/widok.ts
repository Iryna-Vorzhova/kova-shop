import { formatujCene } from "@/lib/cena";
import type { PozycjaKoszyka } from "@/lib/koszyk";
import { MAKS_SZTUK } from "@/lib/koszyk-licznik";
import { dostepnoscDostaw, metodaDostawy, type IdDostawy } from "./dostawa";
import type { KatalogKoszyka, WariantKoszyka } from "./katalog-koszyka";

// Widok koszyka z ciasteczka + katalogu: pozycje, sumy, wagi do paczek, podpowiedź zestawu.
// Czyste funkcje (testy: widok.test.ts). Ceny w groszach.

export type LiniaKoszyka = WariantKoszyka & {
  ilosc: number;
  /** Najwięcej sztuk do wybrania: stan magazynu i MAKS_SZTUK. */
  maks: number;
  /** Cena linii (cena × ilość). */
  razem: number;
  /** Problem ze stanem: „brak” — wyprzedane, „mniej” — w koszyku więcej niż na stanie. */
  problem: "brak" | "mniej" | null;
};

export type PodpowiedzZestawu = {
  /** Wariant kettlebella w koszyku, który zamieniamy. */
  zamien: string;
  /** Wariant zestawu w tym samym wykończeniu. */
  na: string;
  naglowek: string;
  opis: string;
  oszczednosc: number;
};

export type WidokKoszyka = {
  linie: LiniaKoszyka[];
  /** Sztuki (suma ilości). */
  sztuk: number;
  /** Produkty (różne pozycje) — Figma: „2 produkty”, „Produkty (2)”. */
  produkty: number;
  /** Suma produktów (grosze). */
  suma: number;
  /** Wagi wszystkich sztuk (kg) — do paczek. */
  wagiSztuk: number[];
  /** Czy da się złożyć zamówienie (bez braków). */
  gotowy: boolean;
  podpowiedz: PodpowiedzZestawu | null;
};

export function widokKoszyka(pozycje: PozycjaKoszyka[], katalog: KatalogKoszyka): WidokKoszyka {
  const linie: LiniaKoszyka[] = [];
  for (const p of pozycje) {
    const w = katalog.warianty[p.wariant];
    if (!w) continue; // wariant zniknął ze sprzedaży — pomijamy
    const maks = Math.max(Math.min(w.stan, MAKS_SZTUK), 0);
    const problem = w.stan <= 0 ? "brak" : p.ilosc > w.stan ? "mniej" : null;
    linie.push({ ...w, ilosc: p.ilosc, maks, razem: w.cena * p.ilosc, problem });
  }
  const wagiSztuk = linie.flatMap((l) => Array.from({ length: l.ilosc }, () => l.wagiSztuk).flat());
  return {
    linie,
    sztuk: linie.reduce((s, l) => s + l.ilosc, 0),
    produkty: linie.length,
    suma: linie.reduce((s, l) => s + l.razem, 0),
    wagiSztuk,
    gotowy: linie.length > 0 && linie.every((l) => l.problem === null),
    podpowiedz: podpowiedzZestawu(linie, katalog),
  };
}

/** „2 produkty”, „1 produkt”, „5 produktów”. */
export function liczbaProduktow(n: number): string {
  const jednosci = n % 10;
  const dziesiatki = n % 100;
  if (n === 1) return "1 produkt";
  if (jednosci >= 2 && jednosci <= 4 && (dziesiatki < 12 || dziesiatki > 14))
    return `${n} produkty`;
  return `${n} produktów`;
}

/**
 * Zestaw, który wychodzi taniej niż kettlebell z koszyka + brakujące wagi kupione osobno.
 * Tylko gdy brakujących wag nie ma w koszyku i zestaw jest na stanie (notatka UX: „tylko gdy realnie
 * obniża cenę”). Figma: „Dobierz 20 kg w zestawie” / „Zestaw Performance (16 + 20 kg) wychodzi 79 zł
 * taniej niż osobno.”
 */
export function podpowiedzZestawu(
  linie: LiniaKoszyka[],
  katalog: KatalogKoszyka,
): PodpowiedzZestawu | null {
  const wKoszyku = new Set(linie.map((l) => l.produkt));
  const kettlebellPo = (slug: string, wykonczenie: string | null) =>
    Object.values(katalog.warianty).find(
      (w) => w.produkt === slug && w.wykonczenie === wykonczenie,
    );

  let najlepsza: PodpowiedzZestawu | null = null;
  for (const linia of linie) {
    if (linia.rodzaj !== "kettlebell") continue;
    for (const z of katalog.zestawy) {
      if (!z.skladniki.includes(linia.produkt)) continue;
      const brakujace = z.skladniki.filter((s) => s !== linia.produkt);
      if (brakujace.length === 0 || brakujace.some((s) => wKoszyku.has(s))) continue;
      const wariant = z.warianty.find((v) => v.wykonczenie === linia.wykonczenie && v.stan > 0);
      if (!wariant) continue;
      const osobno = z.skladniki.map((s) => kettlebellPo(s, linia.wykonczenie)?.cena);
      if (osobno.some((c) => c === undefined)) continue;
      const oszczednosc = (osobno as number[]).reduce((s, c) => s + c, 0) - wariant.cena;
      if (oszczednosc <= 0 || (najlepsza && najlepsza.oszczednosc >= oszczednosc)) continue;
      const wagiBrakujace = brakujace.map((s) => kettlebellPo(s, linia.wykonczenie)?.waga ?? 0);
      najlepsza = {
        zamien: linia.id,
        na: wariant.id,
        naglowek: `Dobierz ${wagiBrakujace.join(" + ")} kg w zestawie`,
        opis: `${z.nazwa} (${z.wagi.join(" + ")} kg) wychodzi ${formatujCene(oszczednosc)} taniej niż osobno.`,
        oszczednosc,
      };
    }
  }
  return najlepsza;
}

/** Koszt dostawy i dostępność metody dla koszyka. */
export function kosztDostawy(widok: WidokKoszyka, id: IdDostawy) {
  const metoda = metodaDostawy(id);
  const d = dostepnoscDostaw(widok.wagiSztuk).find((x) => x.metoda.id === id);
  return {
    metoda,
    cena: metoda.cena,
    dostepna: d?.dostepna ?? false,
    liczbaPaczek: d?.liczbaPaczek ?? 1,
  };
}

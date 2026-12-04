import type { KafelProduktuDane } from "@/lib/katalog";

// Filtry i sortowanie Sklepu — czysta logika (bez Reacta), wspólna dla strony i testów.
// Stan żyje w adresie: /sklep?kategoria=zestawy&waga=16&waga=20&wykonczenie=czarny-mat&sortuj=cena-rosnaco
// Mapa nawigacji (💡UX) ustala tylko `kategoria=kettlebelle|zestawy|akcesoria`; pozostałe nazwy
// parametrów: `waga` (kg), `wykonczenie` (id z tabeli finishes), `sortuj`.
// W obrębie grupy wartości łączy OR (opis „Chip filtra”), między grupami — AND.

export const KATEGORIE = [
  { wartosc: "kettlebelle", etykieta: "Kettlebelle", rodzaj: "kettlebell" },
  { wartosc: "zestawy", etykieta: "Zestawy", rodzaj: "zestaw" },
  { wartosc: "akcesoria", etykieta: "Akcesoria", rodzaj: "akcesorium" },
] as const;

export type Kategoria = (typeof KATEGORIE)[number]["wartosc"];

export const SORTOWANIA = [
  { wartosc: "popularne", etykieta: "Najpopularniejsze" },
  { wartosc: "cena-rosnaco", etykieta: "Cena: od najniższej" },
  { wartosc: "cena-malejaco", etykieta: "Cena: od najwyższej" },
] as const;

export type Sortowanie = (typeof SORTOWANIA)[number]["wartosc"];

export type StanFiltrow = {
  kategoria: Kategoria[];
  waga: number[];
  wykonczenie: string[];
  sortuj: Sortowanie;
};

export type Wykonczenie = { id: string; nazwa: string; wSprzedazy: boolean };

type Parametry = Record<string, string | string[] | undefined>;

function lista(wartosc: string | string[] | undefined): string[] {
  if (wartosc === undefined) return [];
  return (Array.isArray(wartosc) ? wartosc : [wartosc]).flatMap((w) => w.split(","));
}

function unikalne<T>(wartosci: T[]): T[] {
  return [...new Set(wartosci)];
}

/** Wagi kettlebelli w sprzedaży (opcje filtra „Waga”), rosnąco. */
export function wagiWSprzedazy(kafle: KafelProduktuDane[]): number[] {
  return unikalne(kafle.filter((k) => k.rodzaj === "kettlebell").flatMap((k) => k.wagi)).sort(
    (a, b) => a - b,
  );
}

/**
 * Adres → stan filtrów. Nieznane wartości są pomijane (adres wklejony z błędem pokazuje
 * po prostu mniej filtrów, a nie 404). Kolejność wartości jak w opcjach.
 */
export function odczytajFiltry(
  parametry: Parametry,
  opcje: { wagi: number[]; wykonczenia: Wykonczenie[] },
): StanFiltrow {
  const kategorie = lista(parametry.kategoria);
  const wagi = lista(parametry.waga).map(Number);
  const wykonczenia = lista(parametry.wykonczenie);
  const sortuj = lista(parametry.sortuj)[0];
  return {
    kategoria: KATEGORIE.map((k) => k.wartosc).filter((k) => kategorie.includes(k)),
    waga: opcje.wagi.filter((w) => wagi.includes(w)),
    wykonczenie: opcje.wykonczenia.map((w) => w.id).filter((id) => wykonczenia.includes(id)),
    sortuj: SORTOWANIA.find((s) => s.wartosc === sortuj)?.wartosc ?? "popularne",
  };
}

/** Stan filtrów → adres (stała kolejność parametrów, domyślne sortowanie pomijane). */
export function adresSklepu(stan: StanFiltrow): string {
  const p = new URLSearchParams();
  for (const k of stan.kategoria) p.append("kategoria", k);
  for (const w of stan.waga) p.append("waga", String(w));
  for (const w of stan.wykonczenie) p.append("wykonczenie", w);
  if (stan.sortuj !== "popularne") p.set("sortuj", stan.sortuj);
  const zapytanie = p.toString();
  return zapytanie ? `/sklep?${zapytanie}` : "/sklep";
}

type Grupa = "kategoria" | "waga" | "wykonczenie";

/** Włącza / wyłącza jedną wartość w grupie (chip). */
export function przelacz<G extends Grupa>(
  stan: StanFiltrow,
  grupa: G,
  wartosc: StanFiltrow[G][number],
): StanFiltrow {
  const obecne = stan[grupa] as (typeof wartosc)[];
  const nowe = obecne.includes(wartosc)
    ? obecne.filter((w) => w !== wartosc)
    : [...obecne, wartosc];
  return { ...stan, [grupa]: nowe };
}

export function liczbaAktywnych(stan: StanFiltrow): number {
  return stan.kategoria.length + stan.waga.length + stan.wykonczenie.length;
}

export function bezFiltrow(stan: StanFiltrow): StanFiltrow {
  return { kategoria: [], waga: [], wykonczenie: [], sortuj: stan.sortuj };
}

function pasujeKategoria(k: KafelProduktuDane, stan: StanFiltrow) {
  return (
    stan.kategoria.length === 0 ||
    KATEGORIE.some((kat) => stan.kategoria.includes(kat.wartosc) && kat.rodzaj === k.rodzaj)
  );
}
function pasujeWaga(k: KafelProduktuDane, stan: StanFiltrow) {
  // Zestaw pasuje, gdy któraś z jego wag jest wybrana. Mata (bez wagi) odpada.
  return stan.waga.length === 0 || k.wagi.some((w) => stan.waga.includes(w));
}
function pasujeWykonczenie(k: KafelProduktuDane, stan: StanFiltrow) {
  return stan.wykonczenie.length === 0 || k.idWykonczen.some((w) => stan.wykonczenie.includes(w));
}

/** Produkty pasujące do filtrów, posortowane. */
export function filtruj(kafle: KafelProduktuDane[], stan: StanFiltrow): KafelProduktuDane[] {
  return sortuj(
    kafle.filter(
      (k) => pasujeKategoria(k, stan) && pasujeWaga(k, stan) && pasujeWykonczenie(k, stan),
    ),
    stan.sortuj,
  );
}

export function sortuj(kafle: KafelProduktuDane[], wedlug: Sortowanie): KafelProduktuDane[] {
  const kopia = [...kafle];
  if (wedlug === "cena-rosnaco")
    return kopia.sort((a, b) => a.cena - b.cena || a.kolejnosc - b.kolejnosc);
  if (wedlug === "cena-malejaco")
    return kopia.sort((a, b) => b.cena - a.cena || a.kolejnosc - b.kolejnosc);
  return kopia.sort((a, b) => a.kolejnosc - b.kolejnosc);
}

/** Aktywne filtry jako lista do „Usuń jeden filtr” (kolejność z Figmy: wykończenie, waga, rodzaj). */
export function aktywneFiltry(
  stan: StanFiltrow,
  wykonczenia: Wykonczenie[],
): { etykieta: string; bez: StanFiltrow }[] {
  return [
    ...stan.wykonczenie.map((id) => ({
      etykieta: wykonczenia.find((w) => w.id === id)?.nazwa ?? id,
      bez: przelacz(stan, "wykonczenie", id),
    })),
    ...stan.waga.map((w) => ({ etykieta: `${w} kg`, bez: przelacz(stan, "waga", w) })),
    ...stan.kategoria.map((k) => ({
      etykieta: KATEGORIE.find((kat) => kat.wartosc === k)?.etykieta ?? k,
      bez: przelacz(stan, "kategoria", k),
    })),
  ];
}

/**
 * „Może te? Najbliżej Twoich filtrów.” — produkty, które spełniają najwięcej grup filtrów
 * (rodzaj, waga, wykończenie); remis rozstrzyga kolejność z panelu.
 */
export function najblizsze(
  kafle: KafelProduktuDane[],
  stan: StanFiltrow,
  ile = 3,
): KafelProduktuDane[] {
  const punkty = (k: KafelProduktuDane) =>
    (stan.kategoria.length && pasujeKategoria(k, stan) ? 1 : 0) +
    (stan.waga.length && pasujeWaga(k, stan) ? 1 : 0) +
    (stan.wykonczenie.length && pasujeWykonczenie(k, stan) ? 1 : 0);
  return [...kafle]
    .sort((a, b) => punkty(b) - punkty(a) || a.kolejnosc - b.kolejnosc)
    .slice(0, ile);
}

/** „1 produkt”, „2 produkty”, „5 produktów”. */
export function liczbaProduktow(n: number): string {
  if (n === 1) return "1 produkt";
  const j = n % 10;
  const d = n % 100;
  return `${n} ${j >= 2 && j <= 4 && (d < 12 || d > 14) ? "produkty" : "produktów"}`;
}

// ─── Układ bento ──────────────────────────────────────────────────────────────

/**
 * Pakuje kafle w rzędy siatki o szerokości `kolumny`. Kafel, który się nie mieści, zaczyna
 * nowy rząd, a ostatni kafel poprzedniego rzędu rozciąga się do końca — bez dziur w bento.
 */
export function pakuj<T>(
  elementy: { element: T; szerokosc: number }[],
  kolumny: number,
): { element: T; szerokosc: number; rzad: number }[] {
  const wynik: { element: T; szerokosc: number; rzad: number }[] = [];
  let rzad = 0;
  let zajete = 0;
  const domknij = () => {
    const ostatni = wynik.at(-1);
    if (ostatni && zajete < kolumny) ostatni.szerokosc += kolumny - zajete;
  };
  for (const { element, szerokosc } of elementy) {
    const s = Math.min(szerokosc, kolumny);
    if (zajete + s > kolumny) {
      domknij();
      rzad += 1;
      zajete = 0;
    }
    wynik.push({ element, szerokosc: s, rzad });
    zajete += s;
  }
  domknij();
  return wynik;
}

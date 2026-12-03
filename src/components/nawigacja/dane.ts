import type { NazwaIkony } from "@/components/ikony/Ikona";

// Dane nawigacji przekazywane przez propsy (adresy z Mapy nawigacji — docs/inwentarz.md, sekcja 5).

export type LinkProsty = { etykieta: string; href: string };

export type PozycjaMenuSklepu = {
  etykieta: string;
  href: string;
  /** Cena w groszach. */
  cena: number;
  plakietka?: string;
};

export type KategoriaMenuSklepu = {
  etykieta: string;
  href: string;
  ikona: NazwaIkony;
  /** Np. „oszczędzasz do 178 zł”. */
  meta?: string;
  pozycje: PozycjaMenuSklepu[];
};

/** Wspólne dla Nav bar B (desktop) i Nav mobile. */
export type DaneNawigacji = {
  /** Link logo (strona główna) i jego dostępna nazwa. */
  logo: LinkProsty;
  sklep: {
    /** Etykieta „Sklep”. */
    etykieta: string;
    /** Bieżąca sekcja to sklep (kropka Iskry na „Sklep ▾”). */
    aktywny?: boolean;
    kategorie: KategoriaMenuSklepu[];
    /** „Zobacz wszystkie (9)” → /sklep. */
    wszystkie: LinkProsty;
  };
  /** Linki tekstowe obok „Sklep”: Dobierz wagę, O nas. */
  linki: (LinkProsty & { aktywny?: boolean })[];
  /** Stan zalogowania decyduje o adresie konta (/konto albo /logowanie). */
  zalogowany: boolean;
  konto: { etykieta: string; hrefZalogowany: string; hrefGosc: string };
  koszyk: { etykieta: string; href: string; liczba: number };
};

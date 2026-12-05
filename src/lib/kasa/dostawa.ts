// Dostawa (decyzja K): opcje z Figmy („Kasa — 2 Dostawa”), limity paczek i daty dostawy.
// Czyste funkcje — wspólne dla serwera i przeglądarki, testowane w dostawa.test.ts.

export type IdDostawy = "kurier" | "paczkomat" | "ekspres";

export type MetodaDostawy = {
  id: IdDostawy;
  /** Nazwa z Figmy. */
  nazwa: string;
  /** Cena w groszach. */
  cena: number;
  /** Największa waga jednej paczki (kg). */
  limitPaczki: number;
  /** Czy przy cięższym zamówieniu dzielimy na kilka paczek (kurier) czy opcja znika (paczkomat). */
  dzieliNaPaczki: boolean;
  /** Dni robocze od zamówienia do doręczenia. */
  dniRobocze: number;
};

export const METODY_DOSTAWY: readonly MetodaDostawy[] = [
  {
    id: "kurier",
    nazwa: "Kurier InPost",
    cena: 0,
    limitPaczki: 30,
    dzieliNaPaczki: true,
    dniRobocze: 2,
  },
  {
    id: "paczkomat",
    nazwa: "Paczkomat InPost",
    cena: 0,
    limitPaczki: 25,
    dzieliNaPaczki: false,
    dniRobocze: 2,
  },
  {
    id: "ekspres",
    nazwa: "Kurier ekspres",
    cena: 3900,
    limitPaczki: 30,
    dzieliNaPaczki: true,
    dniRobocze: 1,
  },
];

export const DOMYSLNA_DOSTAWA: IdDostawy = "kurier";

/** Ekspres jutro tylko przy zamówieniu do tej godziny (czas polski). Figma: „zamów do 14:00”. */
export const GODZINA_EKSPRESU = 14;

export function metodaDostawy(id: IdDostawy): MetodaDostawy {
  return METODY_DOSTAWY.find((m) => m.id === id) ?? METODY_DOSTAWY[0];
}

/** Waga maty i innych akcesoriów do paczki (kg) — w bazie wagę mają tylko kettlebelle. Roboczo. */
export const WAGA_AKCESORIUM_KG = 2;

/**
 * Dzieli sztuki (wagi w kg) na paczki o wadze do `limit`: najcięższe najpierw, każda sztuka
 * do pierwszej paczki, w której się zmieści. Zwraca wagi paczek.
 */
export function podzielNaPaczki(sztuki: number[], limit: number): number[] {
  const paczki: number[] = [];
  for (const waga of [...sztuki].sort((a, b) => b - a)) {
    const i = paczki.findIndex((p) => p + waga <= limit);
    if (i === -1) paczki.push(waga);
    else paczki[i] += waga;
  }
  return paczki;
}

export type DostepnoscDostawy = {
  metoda: MetodaDostawy;
  dostepna: boolean;
  liczbaPaczek: number;
};

/** Które metody pasują do zamówienia o danych sztukach (wagi w kg). */
export function dostepnoscDostaw(sztuki: number[]): DostepnoscDostawy[] {
  const razem = sztuki.reduce((s, w) => s + w, 0);
  return METODY_DOSTAWY.map((metoda) => {
    const paczki = podzielNaPaczki(sztuki, metoda.limitPaczki);
    const dostepna =
      sztuki.every((w) => w <= metoda.limitPaczki) &&
      (metoda.dzieliNaPaczki || razem <= metoda.limitPaczki);
    return { metoda, dostepna, liczbaPaczek: Math.max(paczki.length, 1) };
  });
}

// ─── Daty dostawy (strefa Polski, bez świąt) ──────────────────────────────────

const STREFA = "Europe/Warsaw";
const DZIEN_MS = 24 * 60 * 60 * 1000;

/** Data kalendarzowa w Polsce jako UTC-północ (do liczenia dni). */
export function dzienWPolsce(chwila: Date): Date {
  const [r, m, d] = new Intl.DateTimeFormat("sv-SE", { timeZone: STREFA })
    .format(chwila)
    .split("-")
    .map(Number);
  return new Date(Date.UTC(r, m - 1, d));
}

function godzinaWPolsce(chwila: Date): number {
  return Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: STREFA,
      hour: "2-digit",
      hourCycle: "h23",
    }).format(chwila),
  );
}

export function dodajDniRobocze(dzien: Date, ile: number): Date {
  let wynik = dzien;
  let zostalo = ile;
  while (zostalo > 0) {
    wynik = new Date(wynik.getTime() + DZIEN_MS);
    const dt = wynik.getUTCDay();
    if (dt !== 0 && dt !== 6) zostalo -= 1;
  }
  return wynik;
}

/** Dzień doręczenia (UTC-północ dnia w Polsce). Ekspres po 14:00 — dzień później. */
export function dzienDostawy(id: IdDostawy, teraz: Date): Date {
  const metoda = metodaDostawy(id);
  const dni =
    metoda.id === "ekspres" && godzinaWPolsce(teraz) >= GODZINA_EKSPRESU
      ? metoda.dniRobocze + 1
      : metoda.dniRobocze;
  return dodajDniRobocze(dzienWPolsce(teraz), dni);
}

/** Godzina, do której pakujemy i nadajemy paczki (Figma: „Dziś do 18:00”). */
export const GODZINA_NADANIA = 18;

/**
 * Dzień nadania: dzień zamówienia, jeśli to dzień roboczy przed 18:00, inaczej następny dzień roboczy
 * (Figma: zamówienie w czwartek → „Dziś do 18:00” pakujemy, „Dziś wieczorem” kurier odbiera).
 */
export function dzienNadania(zamowiono: Date): Date {
  const dzien = dzienWPolsce(zamowiono);
  const dt = dzien.getUTCDay();
  const roboczy = dt !== 0 && dt !== 6;
  return roboczy && godzinaWPolsce(zamowiono) < GODZINA_NADANIA ? dzien : dodajDniRobocze(dzien, 1);
}

/** Ile dni kalendarzowych dzieli dzień od dziś (w Polsce): 0 — dziś, 1 — jutro. */
export function dniOdDzis(dzien: Date, teraz: Date): number {
  return Math.round((dzien.getTime() - dzienWPolsce(teraz).getTime()) / DZIEN_MS);
}

const DNI_W_BIERNIKU = [
  "niedzielę",
  "poniedziałek",
  "wtorek",
  "środę",
  "czwartek",
  "piątek",
  "sobotę",
];
const MIESIACE_DOPELNIACZ = [
  "stycznia",
  "lutego",
  "marca",
  "kwietnia",
  "maja",
  "czerwca",
  "lipca",
  "sierpnia",
  "września",
  "października",
  "listopada",
  "grudnia",
];

/** „w piątek, 4 grudnia” / „we wtorek, 8 grudnia”. */
export function wDzien(dzien: Date): string {
  const dt = dzien.getUTCDay();
  const przyimek = dt === 2 ? "we" : "w";
  return `${przyimek} ${DNI_W_BIERNIKU[dt]}, ${dzien.getUTCDate()} ${MIESIACE_DOPELNIACZ[dzien.getUTCMonth()]}`;
}

export function zWielkiej(tekst: string): string {
  return tekst.charAt(0).toUpperCase() + tekst.slice(1);
}

/** Opis pod nazwą opcji (Figma: „U ciebie w piątek, 4 grudnia”, „Jutro, w czwartek 3 grudnia · zamów do 14:00”). */
export function opisDostawy(id: IdDostawy, teraz: Date): string {
  const dzien = dzienDostawy(id, teraz);
  const kiedy = wDzien(dzien);
  if (id === "kurier") return `U ciebie ${kiedy}`;
  if (id === "paczkomat") return zWielkiej(kiedy);
  const jutro = dzien.getTime() - dzienWPolsce(teraz).getTime() === DZIEN_MS;
  return `${jutro ? `Jutro, ${kiedy}` : zWielkiej(kiedy)} · zamów do ${GODZINA_EKSPRESU}:00`;
}

/** Kod paczkomatu InPost, np. WAW01M, KRA123A. */
export const WZOR_PACZKOMATU = /^[A-Z]{3}[0-9]{1,4}[A-Z]{0,3}$/;

export function normalizujPaczkomat(kod: string): string {
  return kod.replace(/[\s-]/g, "").toUpperCase();
}

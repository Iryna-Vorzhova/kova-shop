import {
  dniOdDzis,
  dzienDostawy,
  dzienNadania,
  GODZINA_NADANIA,
  wDzien,
  zWielkiej,
  type IdDostawy,
} from "@/lib/kasa/dostawa";

// Oś czasu „Co dalej” na potwierdzeniu zamówienia (Figma 1088:7701).
// Teksty z Figmy; daty liczone z dnia zamówienia, opis dnia względem „dziś”.
// Dla paczkomatu ostatni krok ma robocze teksty (Figma pokazuje tylko kuriera).

export type StanKroku = "zrobione" | "teraz" | "pozniej";

export type KrokOsi = {
  stan: StanKroku;
  data: Date;
  /** Tekst nad tytułem. Brak — komponent pokaże „Dziś, czwartek 3 grudnia”. */
  kiedy?: string;
  przedrostek?: string;
  tytul: string;
  opis: string;
};

/** „Dziś”, „Jutro” albo „W piątek, 4 grudnia”. */
function dzien(d: Date, teraz: Date): string {
  const r = dniOdDzis(d, teraz);
  if (r === 0) return "Dziś";
  if (r === 1) return "Jutro";
  return zWielkiej(wDzien(d));
}

/** „Dziś wieczorem”, „Jutro wieczorem”, „W piątek, 4 grudnia, wieczorem”. */
function zDopiskiem(d: Date, teraz: Date, dopisek: string): string {
  const r = dniOdDzis(d, teraz);
  return r === 0 || r === 1 ? `${dzien(d, teraz)} ${dopisek}` : `${dzien(d, teraz)}, ${dopisek}`;
}

const KOLEJNOSC: Record<string, number> = {
  oplacone: 1,
  spakowane: 2,
  wyslane: 3,
  dostarczone: 4,
};

export function osCzasu(
  zamowienie: { status: string; utworzone: Date; metoda: IdDostawy },
  teraz: Date,
): KrokOsi[] {
  const { utworzone, metoda } = zamowienie;
  const nadanie = dzienNadania(utworzone);
  const doreczenie = dzienDostawy(metoda, utworzone);
  // Indeks kroku „teraz” (0–3); 4 — wszystko zrobione.
  const etap = KOLEJNOSC[zamowienie.status] ?? 0;
  const stan = (i: number): StanKroku => (i < etap ? "zrobione" : i === etap ? "teraz" : "pozniej");

  const przyjete = dniOdDzis(utworzone, teraz) === 0;
  return [
    {
      stan: stan(0),
      data: utworzone,
      przedrostek: przyjete ? "Dziś" : undefined,
      tytul: "Zamówienie przyjęte",
      opis: "Płatność przeszła. Potwierdzenie jest w twojej skrzynce.",
    },
    {
      stan: stan(1),
      data: nadanie,
      kiedy: zDopiskiem(nadanie, teraz, `do ${GODZINA_NADANIA}:00`),
      tytul: "Pakujemy",
      opis: "Podwójny karton, żeby kettle dojechał w całości.",
    },
    {
      stan: stan(2),
      data: nadanie,
      kiedy: zDopiskiem(nadanie, teraz, "wieczorem"),
      tytul: "Kurier odbiera",
      opis: "Wyślemy ci link do śledzenia przesyłki.",
    },
    metoda === "paczkomat"
      ? {
          stan: stan(3),
          data: doreczenie,
          kiedy: zWielkiej(wDzien(doreczenie)),
          tytul: "Paczka w paczkomacie",
          opis: "Kod odbioru przyjdzie SMS-em i e-mailem.",
        }
      : {
          stan: stan(3),
          data: doreczenie,
          kiedy: zWielkiej(wDzien(doreczenie)),
          tytul: "Paczka u ciebie",
          opis: "Jest ciężka — poproś kuriera o wniesienie pod drzwi.",
        },
  ];
}

/** „w piątek” — dzień tygodnia pierwszego treningu (dzień dostawy). */
export function wDzienTygodnia(d: Date): string {
  return wDzien(d).split(",")[0];
}

import { z } from "zod";

// Dobór wagi: 3 pytania z Figmy („Dobór wagi — 2–4 Pytanie — Ślady”). Teksty dokładnie z Figmy.
// Moduł wspólny (klient i serwer): pytania, odpowiedzi, schematy zod, wynik w ciasteczku.

export const WAGI = [8, 12, 16, 20, 24] as const;
export type Waga = (typeof WAGI)[number];

export const PYTANIA = [
  {
    id: "czestotliwosc",
    pytanie: "Jak często teraz trenujesz?",
    odpowiedzi: [
      { id: "wcale", tekst: "Na razie wcale" },
      { id: "miesiac", tekst: "Kilka razy w miesiącu" },
      { id: "tydzien", tekst: "2–3 razy w tygodniu" },
      { id: "codziennie", tekst: "Prawie codziennie" },
    ],
  },
  {
    id: "doswiadczenie",
    pytanie: "Jakie masz doświadczenie z kettlebellem?",
    odpowiedzi: [
      { id: "zadne", tekst: "Żadne" },
      { id: "proby", tekst: "Kilka prób" },
      { id: "podstawy", tekst: "Znam podstawy" },
      { id: "regularnie", tekst: "Trenuję z nim regularnie" },
    ],
  },
  {
    id: "cel",
    pytanie: "Na czym zależy ci najbardziej?",
    odpowiedzi: [
      { id: "powrot", tekst: "Powrót do ruchu" },
      { id: "sila", tekst: "Więcej siły" },
      { id: "kondycja", tekst: "Lepsza kondycja i mniej kilogramów" },
      { id: "sport", tekst: "Trening pod sport" },
    ],
  },
] as const;

export type IdPytania = (typeof PYTANIA)[number]["id"];

export const MAKS_NOTATKI = 300;

/** Usuwa znaki sterujące i niewidoczne, zwija białe znaki. */
export function oczyscNotatke(tekst: string): string {
  return tekst
    .replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const odpowiedziSchemat = z.object({
  czestotliwosc: z.enum(["wcale", "miesiac", "tydzien", "codziennie"]),
  doswiadczenie: z.enum(["zadne", "proby", "podstawy", "regularnie"]),
  cel: z.enum(["powrot", "sila", "kondycja", "sport"]),
  notatka: z
    .string()
    .max(MAKS_NOTATKI * 2)
    .optional()
    .transform((t) => oczyscNotatke(t ?? "").slice(0, MAKS_NOTATKI)),
});
export type Odpowiedzi = z.infer<typeof odpowiedziSchemat>;

/** Tekst odpowiedzi (z Figmy) dla id — do promptu. */
export function tekstOdpowiedzi(pytanie: IdPytania, id: string): string {
  const p = PYTANIA.find((x) => x.id === pytanie);
  return p?.odpowiedzi.find((o) => o.id === id)?.tekst ?? id;
}

// Wynik quizu: ciasteczko httpOnly „kova_dobor” (decyzja J).
export const CIASTECZKO_WYNIKU = "kova_dobor";
export const MAKS_UZASADNIENIA = 600;

export const wynikSchemat = z.object({
  waga: z.union([z.literal(8), z.literal(12), z.literal(16), z.literal(20), z.literal(24)]),
  uzasadnienie: z.string().min(1).max(MAKS_UZASADNIENIA),
  zrodlo: z.enum(["ai", "reguly"]),
});
export type WynikDoboru = z.infer<typeof wynikSchemat>;

export function parsujWynik(wartosc: string | undefined): WynikDoboru | null {
  if (!wartosc) return null;
  try {
    const w = wynikSchemat.safeParse(JSON.parse(wartosc));
    return w.success ? w.data : null;
  } catch {
    return null;
  }
}

/** Wagi „Dla porównania”: o stopień lżejsza i o stopień cięższa (jeśli są w sprzedaży). */
export function wagiDoPorownania(waga: Waga): { lzejsza: Waga | null; ciezsza: Waga | null } {
  const i = WAGI.indexOf(waga);
  return { lzejsza: WAGI[i - 1] ?? null, ciezsza: WAGI[i + 1] ?? null };
}

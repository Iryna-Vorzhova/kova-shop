import { z } from "zod";
import { DOMYSLNA_DOSTAWA, WZOR_PACZKOMATU, normalizujPaczkomat, type IdDostawy } from "./dostawa";

// Dane kasy: krok 1 (dane i adres), krok 2 (dostawa). Zapisane w ciasteczku httpOnly „kova_kasa”
// (decyzja K) — przechodzisz między krokami bez konta, a serwer zawsze sprawdza je od nowa (zod).
// Komunikat kodu pocztowego z Figmy; pozostałe komunikaty robocze (Figma ich nie ma).

export const CIASTECZKO_KASY = "kova_kasa";

/** NIP: 10 cyfr, suma kontrolna (wagi 6 5 7 2 3 4 5 6 7, mod 11). Przyjmuje „PL”, myślniki i spacje. */
export function normalizujNip(nip: string): string {
  return nip.replace(/^PL/i, "").replace(/[\s-]/g, "");
}

export function poprawnyNip(nip: string): boolean {
  const cyfry = normalizujNip(nip);
  if (!/^[0-9]{10}$/.test(cyfry)) return false;
  const wagi = [6, 5, 7, 2, 3, 4, 5, 6, 7];
  const suma = wagi.reduce((s, w, i) => s + w * Number(cyfry[i]), 0);
  const kontrolna = suma % 11;
  return kontrolna !== 10 && kontrolna === Number(cyfry[9]);
}

const tekst = (komunikat: string, maks = 120) =>
  z.string({ error: komunikat }).trim().min(1, komunikat).max(maks, "Ten tekst jest za długi.");

export const KOMUNIKATY = {
  email: "Wpisz poprawny e-mail, np. anna@email.com.",
  imie: "Wpisz imię.",
  nazwisko: "Wpisz nazwisko.",
  telefon: "Wpisz numer telefonu, np. +48 600 000 000.",
  ulica: "Wpisz ulicę i numer.",
  kod: "Kod pocztowy ma format 00-000.",
  miasto: "Wpisz miasto.",
  firma: "Wpisz nazwę firmy.",
  nip: "Sprawdź NIP — ma 10 cyfr.",
  paczkomat: "Wpisz kod paczkomatu, np. WAW01M.",
} as const;

export const daneSchemat = z
  .object({
    email: z.email(KOMUNIKATY.email).trim().max(200),
    imie: tekst(KOMUNIKATY.imie, 80),
    nazwisko: tekst(KOMUNIKATY.nazwisko, 80),
    telefon: z
      .string()
      .trim()
      .transform((t) => t.replace(/[\s-]/g, ""))
      .pipe(z.string().regex(/^\+?[0-9]{9,15}$/, KOMUNIKATY.telefon)),
    ulica: tekst(KOMUNIKATY.ulica, 160),
    kod: z
      .string()
      .trim()
      .regex(/^[0-9]{2}-[0-9]{3}$/, KOMUNIKATY.kod),
    miasto: tekst(KOMUNIKATY.miasto, 80),
    kraj: z.literal("PL").default("PL"),
    naFirme: z.boolean().default(false),
    firma: z.string().trim().max(200).default(""),
    nip: z.string().trim().max(20).default(""),
  })
  .superRefine((d, ctx) => {
    if (!d.naFirme) return;
    if (!d.firma) ctx.addIssue({ code: "custom", path: ["firma"], message: KOMUNIKATY.firma });
    if (!poprawnyNip(d.nip))
      ctx.addIssue({ code: "custom", path: ["nip"], message: KOMUNIKATY.nip });
  })
  .transform((d) =>
    d.naFirme ? { ...d, nip: normalizujNip(d.nip) } : { ...d, firma: "", nip: "" },
  );

export type DaneKasy = z.output<typeof daneSchemat>;

export const dostawaSchemat = z
  .object({
    metoda: z.enum(["kurier", "paczkomat", "ekspres"]).default(DOMYSLNA_DOSTAWA),
    paczkomat: z.string().max(20).default(""),
  })
  .transform((d) => ({
    ...d,
    paczkomat: d.metoda === "paczkomat" ? normalizujPaczkomat(d.paczkomat) : "",
  }))
  .superRefine((d, ctx) => {
    if (d.metoda === "paczkomat" && !WZOR_PACZKOMATU.test(d.paczkomat)) {
      ctx.addIssue({ code: "custom", path: ["paczkomat"], message: KOMUNIKATY.paczkomat });
    }
  });

export type DostawaKasy = { metoda: IdDostawy; paczkomat: string };

export const stanKasySchemat = z.object({
  dane: daneSchemat.optional(),
  dostawa: dostawaSchemat.optional(),
});

export type StanKasy = { dane?: DaneKasy; dostawa?: DostawaKasy };

/** Stan kasy z ciasteczka. Uszkodzone → pusty (zaczynasz od kroku 1). */
export function parsujKase(wartosc: string | undefined): StanKasy {
  if (!wartosc) return {};
  try {
    const wynik = stanKasySchemat.safeParse(JSON.parse(wartosc));
    return wynik.success ? wynik.data : {};
  } catch {
    return {};
  }
}

/** Pola formularza → obiekt do walidacji (checkbox „na firmę” jako boolean). */
export function daneZFormularza(form: FormData) {
  const pole = (n: string) => {
    const v = form.get(n);
    return typeof v === "string" ? v : "";
  };
  return {
    email: pole("email"),
    imie: pole("imie"),
    nazwisko: pole("nazwisko"),
    telefon: pole("telefon"),
    ulica: pole("ulica"),
    kod: pole("kod"),
    miasto: pole("miasto"),
    kraj: "PL",
    naFirme: form.get("naFirme") === "on",
    firma: pole("firma"),
    nip: pole("nip"),
  };
}

/** „Anna Nowak · anna@email.com · ul. Długa 5/2, 00-950 Warszawa” (Figma, krok ukończony). */
export function podsumowanieDanych(d: DaneKasy): string {
  return `${d.imie} ${d.nazwisko} · ${d.email} · ${d.ulica}, ${d.kod} ${d.miasto}`;
}

export const NAZWA_KRAJU = { PL: "Polska" } as const;

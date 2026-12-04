"use server";

import { z } from "zod";
import { wLimicie } from "@/lib/limit";
import { klientAdmina } from "@/lib/supabase/admin";

// Formularz kontaktowy (/kontakt, Figma 1106:13419). Zapis do `contact_messages` (service role,
// po walidacji i limicie zapytań). Teksty stanu sukcesu z Figmy („Mamy to.”); komunikaty błędów
// robocze — brak w Figmie. Kopia wiadomości mailem — faza 6 (Resend).

export type PoleKontaktu = "imie" | "email" | "zamowienie" | "wiadomosc";

export type StanKontaktu =
  | { status: "start" }
  | { status: "ok" }
  | {
      status: "blad";
      /** Błąd ogólny (limit, baza). */
      komunikat?: string;
      bledy?: Partial<Record<PoleKontaktu, string>>;
      /** Wpisane wartości — żeby formularz ich nie gubił po błędzie. */
      wartosci: Record<PoleKontaktu, string>;
    };

const schemat = z.object({
  imie: z.string().trim().min(1, "Podaj imię.").max(100, "Imię może mieć do 100 znaków."),
  email: z.email("Podaj poprawny adres e-mail.").max(254, "Podaj poprawny adres e-mail."),
  // Pole ma prefiks „#KV-” — wpisuje się same cyfry. Akceptujemy też wklejone „KV-12345” / „#KV-12345”.
  zamowienie: z
    .string()
    .trim()
    .transform((v) => v.replace(/^#?\s*KV-?\s*/i, ""))
    .refine((v) => v === "" || /^\d{1,12}$/.test(v), "Numer zamówienia to same cyfry, np. 10482."),
  wiadomosc: z
    .string()
    .trim()
    .min(1, "Napisz, w czym możemy pomóc.")
    .max(5000, "Wiadomość może mieć do 5000 znaków."),
});

export async function wyslijKontakt(
  _poprzedni: StanKontaktu,
  dane: FormData,
): Promise<StanKontaktu> {
  const wartosci: Record<PoleKontaktu, string> = {
    imie: String(dane.get("imie") ?? ""),
    email: String(dane.get("email") ?? "").trim(),
    zamowienie: String(dane.get("zamowienie") ?? ""),
    wiadomosc: String(dane.get("wiadomosc") ?? ""),
  };

  const wynik = schemat.safeParse(wartosci);
  if (!wynik.success) {
    const bledy: Partial<Record<PoleKontaktu, string>> = {};
    for (const problem of wynik.error.issues) {
      const pole = problem.path[0] as PoleKontaktu;
      bledy[pole] ??= problem.message;
    }
    return { status: "blad", bledy, wartosci };
  }

  if (!(await wLimicie("kontakt", 5, 3600))) {
    return { status: "blad", komunikat: "Za dużo wiadomości. Spróbuj za godzinę.", wartosci };
  }

  const { imie, email, zamowienie, wiadomosc } = wynik.data;
  const { error } = await klientAdmina()
    .from("contact_messages")
    .insert({
      name: imie,
      email: email.toLowerCase(),
      order_number: zamowienie ? `KV-${zamowienie}` : null,
      message: wiadomosc,
      user_id: null,
    });
  if (error) {
    console.error("contact_messages", error.message);
    return {
      status: "blad",
      komunikat: "Nie udało się wysłać. Spróbuj za chwilę.",
      wartosci,
    };
  }
  return { status: "ok" };
}

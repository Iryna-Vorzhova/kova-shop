"use server";

import { z } from "zod";
import { wLimicie } from "@/lib/limit";
import { klientAdmina } from "@/lib/supabase/admin";

// Zapis do newslettera (stopka). Teksty stanów: „Sprawdź skrzynkę” z kartki „Stopka” w Figmie;
// komunikaty błędów robocze — docs/decyzje.md G. Mail z potwierdzeniem (double opt-in) — faza 6.

export type StanNewslettera =
  { status: "start" } | { status: "ok"; komunikat: string } | { status: "blad"; komunikat: string };

const schemat = z.object({ email: z.email().max(254) });

export async function zapiszNewsletter(
  _poprzedni: StanNewslettera,
  dane: FormData,
): Promise<StanNewslettera> {
  const wynik = schemat.safeParse({ email: String(dane.get("email") ?? "").trim() });
  if (!wynik.success) return { status: "blad", komunikat: "Podaj poprawny adres e-mail." };

  if (!(await wLimicie("newsletter", 5, 3600))) {
    return { status: "blad", komunikat: "Za dużo prób. Spróbuj za chwilę." };
  }

  const { error } = await klientAdmina()
    .from("newsletter")
    .insert({ email: wynik.data.email.toLowerCase() });
  // 23505 = adres już jest na liście — odpowiadamy tak samo, żeby nie zdradzać, kto się zapisał.
  if (error && error.code !== "23505") {
    console.error("newsletter", error.message);
    return { status: "blad", komunikat: "Nie udało się zapisać. Spróbuj za chwilę." };
  }
  return { status: "ok", komunikat: "Sprawdź skrzynkę." };
}

"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { rekomendacjaAI } from "@/lib/dobor/ai";
import { CIASTECZKO_WYNIKU, odpowiedziSchemat } from "@/lib/dobor/pytania";
import { wynikZRegul } from "@/lib/dobor/reguly";
import { wLimicie } from "@/lib/limit";

// „Pokaż moją wagę” (decyzja J). Claude API z limitem 5 / 10 min na IP; powyżej limitu i przy każdym
// problemie z API — zapasowe reguły. Wynik w ciasteczku httpOnly (1 dzień), bez zapisu w bazie.

export type StanDoboru = { status: "blad"; komunikat: string } | null;

const DOBA = 60 * 60 * 24;

export async function pokazWage(_poprzedni: StanDoboru, form: FormData): Promise<StanDoboru> {
  const wejscie = odpowiedziSchemat.safeParse({
    czestotliwosc: form.get("czestotliwosc"),
    doswiadczenie: form.get("doswiadczenie"),
    cel: form.get("cel"),
    notatka: form.get("notatka") ?? undefined,
  });
  // Tekst roboczy — Figma go nie ma (zwykle niewidoczny: przycisk „Dalej” czeka na odpowiedź).
  if (!wejscie.success) return { status: "blad", komunikat: "Odpowiedz na wszystkie pytania." };

  const odpowiedzi = wejscie.data;
  const zAI = (await wLimicie("dobor-wagi", 5, 600)) ? await rekomendacjaAI(odpowiedzi) : null;
  const wynik = zAI ?? wynikZRegul(odpowiedzi);

  (await cookies()).set(CIASTECZKO_WYNIKU, JSON.stringify(wynik), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/dobierz-wage",
    maxAge: DOBA,
  });
  redirect("/dobierz-wage/wynik");
}

"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import {
  CIASTECZKO_KOSZYKA,
  CIASTECZKO_LICZBY,
  MAKS_SZTUK,
  dodajPozycje,
  liczbaSztuk,
  parsujKoszyk,
} from "@/lib/koszyk";
import { wLimicie } from "@/lib/limit";
import { klientPubliczny } from "@/lib/supabase/publiczny";

// „Dodaj do koszyka” (decyzja H). Stan i aktywność wariantu sprawdzane w bazie; koszyk w ciasteczku.

export type StanDodania =
  | { status: "ok"; komunikat: string; liczba: number }
  | { status: "blad"; komunikat: string }
  | null;

const dane = z.object({
  wariant: z.uuid(),
  ilosc: z.coerce.number().int().min(1).max(MAKS_SZTUK).default(1),
});

const MIESIAC = 60 * 60 * 24 * 30;

export async function dodajDoKoszyka(
  _poprzedni: StanDodania,
  form: FormData,
): Promise<StanDodania> {
  const wejscie = dane.safeParse({
    wariant: form.get("wariant"),
    ilosc: form.get("ilosc") ?? undefined,
  });
  // Teksty błędów robocze — Figma ich nie ma (zgłoszone w PR fazy 4).
  if (!wejscie.success) return { status: "blad", komunikat: "Wybierz wariant." };
  if (!(await wLimicie("koszyk", 60, 60))) {
    return { status: "blad", komunikat: "Za dużo prób. Spróbuj za chwilę." };
  }

  const { data: wariant, error } = await klientPubliczny()
    .from("variants")
    .select("id, stock, product:products!inner (is_active)")
    .eq("id", wejscie.data.wariant)
    .eq("is_active", true)
    .maybeSingle();
  if (error || !wariant || !wariant.product.is_active) {
    return { status: "blad", komunikat: "Tego wariantu nie ma już w sprzedaży." };
  }

  const sloik = await cookies();
  const wynik = dodajPozycje(
    parsujKoszyk(sloik.get(CIASTECZKO_KOSZYKA)?.value),
    wariant.id,
    wejscie.data.ilosc,
    wariant.stock,
  );
  if (!wynik.ok) {
    return {
      status: "blad",
      komunikat:
        wynik.powod === "stan"
          ? "Nie mamy więcej sztuk tego wariantu."
          : "Koszyk jest pełny. Usuń coś, żeby dodać nowy produkt.",
    };
  }

  const liczba = liczbaSztuk(wynik.koszyk);
  const wspolne = { path: "/", sameSite: "lax" as const, secure: true, maxAge: MIESIAC };
  sloik.set(CIASTECZKO_KOSZYKA, JSON.stringify(wynik.koszyk), { ...wspolne, httpOnly: true });
  sloik.set(CIASTECZKO_LICZBY, String(liczba), { ...wspolne, httpOnly: false });
  return { status: "ok", komunikat: "Dodano do koszyka.", liczba };
}

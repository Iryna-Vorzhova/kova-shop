"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { pobierzWidokKoszyka, stanKasy, wyczyscKoszykIKase } from "@/lib/kasa/serwer";
import { wLimicie } from "@/lib/limit";
import { stripe } from "@/lib/platnosci/stripe";
import { klientAdmina } from "@/lib/supabase/admin";
import { klientSerwera } from "@/lib/supabase/serwer";
import {
  potwierdzZamowienie,
  utworzZamowienie,
  zapamietajZamowienie,
} from "@/lib/zamowienia/serwer";

// Krok 3 kasy (decyzja K). „Zapłać”: serwer liczy kwotę na żywo, tworzy zamówienie i PaymentIntent,
// przeglądarka potwierdza płatność w Stripe (karta / BLIK / portfel), potem serwer sprawdza wynik
// w Stripe i oznacza zamówienie jako opłacone (to samo robi webhook — co przyjdzie pierwsze).

const CIASTECZKO_PLATNOSCI = "kova_platnosc";

export type Przygotowanie =
  | { ok: true; clientSecret: string; zamowienie: string; razem: number }
  | { ok: false; komunikat: string; wroc?: string };

const NIE_PRZESZLA = "Płatność nie przeszła.";

/** Anuluje wcześniejszą, nieopłaconą próbę z tej przeglądarki (nowa próba = nowe zamówienie). */
async function anulujPoprzednia() {
  const sloik = await cookies();
  const id = z.uuid().safeParse(sloik.get(CIASTECZKO_PLATNOSCI)?.value);
  if (!id.success) return;
  const db = klientAdmina();
  const { data } = await db
    .from("orders")
    .update({ status: "anulowane" })
    .eq("id", id.data)
    .eq("status", "oczekuje_na_platnosc")
    .select("payment_reference")
    .maybeSingle();
  if (data?.payment_reference) {
    await stripe()
      ?.paymentIntents.cancel(data.payment_reference)
      .catch(() => {}); // już potwierdzony albo anulowany — webhook rozstrzygnie
  }
}

export async function przygotujPlatnosc(
  metoda: "card" | "blik",
  regulamin: boolean,
): Promise<Przygotowanie> {
  if (!regulamin) return { ok: false, komunikat: "Zaakceptuj Regulamin i Politykę prywatności." };
  const s = stripe();
  if (!s) return { ok: false, komunikat: "Płatności testowe nie są jeszcze włączone." };
  if (!(await wLimicie("platnosc", 10, 600))) {
    return { ok: false, komunikat: "Za dużo prób płatności. Spróbuj za kilka minut." };
  }

  const [widok, stan] = await Promise.all([pobierzWidokKoszyka(), stanKasy()]);
  if (!widok.gotowy) return { ok: false, komunikat: "Koszyk się zmienił.", wroc: "/koszyk" };
  if (!stan.dane) return { ok: false, komunikat: "Uzupełnij dane.", wroc: "/checkout" };
  if (!stan.dostawa) return { ok: false, komunikat: "Wybierz dostawę.", wroc: "/checkout/dostawa" };

  await anulujPoprzednia();
  // Zalogowana osoba z potwierdzonym e-mailem: zamówienie od razu trafia na konto.
  const { data: sesja } = await (await klientSerwera()).auth.getUser();
  const konto = sesja.user?.email_confirmed_at ? sesja.user.id : null;
  const zam = await utworzZamowienie(widok, stan.dane, stan.dostawa, konto);
  if (!zam.ok) return { ok: false, komunikat: zam.komunikat, wroc: "/koszyk" };

  try {
    const pi = await s.paymentIntents.create(
      {
        amount: zam.razem,
        currency: "pln",
        allowed_payment_method_types: [metoda],
        description: `KOVA — zamówienie #${zam.numer} (projekt demonstracyjny)`,
        metadata: { order_id: zam.id, order_number: zam.numer },
      },
      { idempotencyKey: `zamowienie-${zam.id}` },
    );
    await klientAdmina().from("orders").update({ payment_reference: pi.id }).eq("id", zam.id);
    (await cookies()).set(CIASTECZKO_PLATNOSCI, zam.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60,
    });
    return { ok: true, clientSecret: pi.client_secret!, zamowienie: zam.id, razem: zam.razem };
  } catch (e) {
    console.error("Stripe: nie udało się utworzyć płatności", e);
    await klientAdmina().from("orders").update({ status: "anulowane" }).eq("id", zam.id);
    return { ok: false, komunikat: NIE_PRZESZLA };
  }
}

/** Po potwierdzeniu w przeglądarce: sprawdzamy w Stripe i przechodzimy do potwierdzenia zamówienia. */
export async function zakonczPlatnosc(zamowienie: string): Promise<{ komunikat: string }> {
  const sloik = await cookies();
  const id = z.uuid().safeParse(zamowienie);
  if (!id.success || sloik.get(CIASTECZKO_PLATNOSCI)?.value !== id.data) {
    return { komunikat: NIE_PRZESZLA };
  }
  const stanPlatnosci = await potwierdzZamowienie(id.data);
  if (stanPlatnosci === "nieudana") return { komunikat: NIE_PRZESZLA };

  await wyczyscKoszykIKase();
  await zapamietajZamowienie(id.data);
  sloik.delete(CIASTECZKO_PLATNOSCI);
  redirect(`/zamowienie/${id.data}`);
}

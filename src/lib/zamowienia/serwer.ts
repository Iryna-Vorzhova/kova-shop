import "server-only";

import { cookies } from "next/headers";
import type Stripe from "stripe";
import { z } from "zod";
import type { DaneKasy, DostawaKasy } from "@/lib/kasa/dane";
import { kosztDostawy, type WidokKoszyka } from "@/lib/kasa/widok";
import { wyslijPotwierdzenie } from "@/lib/maile/wyslij";
import { stripe } from "@/lib/platnosci/stripe";
import { klientAdmina } from "@/lib/supabase/admin";

// Zamówienia (decyzja K). Tworzy je tylko serwer (service role) po sprawdzeniu cen i stanów na żywo.
// Zamówienia gościa widać po ciasteczku httpOnly „kova_zamowienia” (lista id z tej przeglądarki).

export const CIASTECZKO_ZAMOWIEN = "kova_zamowienia";
const MAKS_ZAPAMIETANYCH = 10;

const listaId = z.array(z.uuid()).max(MAKS_ZAPAMIETANYCH);

export async function mojeZamowienia(): Promise<string[]> {
  try {
    const w = listaId.safeParse(
      JSON.parse((await cookies()).get(CIASTECZKO_ZAMOWIEN)?.value ?? "[]"),
    );
    return w.success ? w.data : [];
  } catch {
    return [];
  }
}

export async function zapamietajZamowienie(id: string) {
  const lista = [id, ...(await mojeZamowienia()).filter((x) => x !== id)].slice(
    0,
    MAKS_ZAPAMIETANYCH,
  );
  (await cookies()).set(CIASTECZKO_ZAMOWIEN, JSON.stringify(lista), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
}

export type WynikZamowienia =
  { ok: true; id: string; numer: string; razem: number } | { ok: false; komunikat: string };

/**
 * Nowe zamówienie „oczekuje_na_platnosc” z cenami i stanami z bazy (nie z ciasteczka ani cache).
 * Rzuca tylko przy błędzie bazy; braki stanu zwraca jako komunikat.
 */
export async function utworzZamowienie(
  widok: WidokKoszyka,
  dane: DaneKasy,
  dostawa: DostawaKasy,
  /** Id konta (zalogowana osoba) albo null — zakup jako gość. */
  uzytkownik: string | null = null,
): Promise<WynikZamowienia> {
  const db = klientAdmina();
  const ids = widok.linie.map((l) => l.id);
  const { data: warianty, error } = await db
    .from("variants")
    .select("id, price_grosze, stock, is_active, product:products!inner (is_active)")
    .in("id", ids);
  if (error) throw error;

  const naZywo = new Map((warianty ?? []).map((v) => [v.id, v]));
  for (const l of widok.linie) {
    const v = naZywo.get(l.id);
    if (!v || !v.is_active || !v.product.is_active) {
      return { ok: false, komunikat: `${l.nazwa} nie jest już w sprzedaży. Wróć do koszyka.` };
    }
    if (v.stock < l.ilosc) {
      return { ok: false, komunikat: `Mamy tylko ${v.stock} szt. ${l.nazwa}. Wróć do koszyka.` };
    }
  }

  const koszt = kosztDostawy(widok, dostawa.metoda);
  if (!koszt.dostepna) return { ok: false, komunikat: "Wybierz inną dostawę." };

  const pozycje = widok.linie.map((l) => ({
    variant_id: l.id,
    product_name: l.nazwa,
    variant_label: l.opis,
    unit_price_grosze: naZywo.get(l.id)!.price_grosze,
    quantity: l.ilosc,
  }));
  const suma = pozycje.reduce((s, p) => s + p.unit_price_grosze * p.quantity, 0);
  const razem = suma + koszt.cena;

  const { data: zamowienie, error: bladZam } = await db
    .from("orders")
    .insert({
      user_id: uzytkownik,
      email: dane.email,
      first_name: dane.imie,
      last_name: dane.nazwisko,
      phone: dane.telefon,
      shipping_address: {
        street: dane.ulica,
        postal_code: dane.kod,
        city: dane.miasto,
        country: dane.kraj,
      },
      company_name: dane.naFirme ? dane.firma : null,
      nip: dane.naFirme ? dane.nip : null,
      shipping_method: dostawa.metoda,
      pickup_point: dostawa.metoda === "paczkomat" ? dostawa.paczkomat : null,
      shipping_grosze: koszt.cena,
      subtotal_grosze: suma,
      total_grosze: razem,
      payment_provider: "stripe",
    })
    .select("id, number")
    .single();
  if (bladZam) throw bladZam;

  const { error: bladPoz } = await db
    .from("order_items")
    .insert(pozycje.map((p) => ({ ...p, order_id: zamowienie.id })));
  if (bladPoz) {
    await db.from("orders").delete().eq("id", zamowienie.id);
    throw bladPoz;
  }
  return { ok: true, id: zamowienie.id, numer: zamowienie.number, razem };
}

/** „Karta •••• 4242 (test)”, „BLIK (test)”. */
function opisPlatnosci(pi: Stripe.PaymentIntent): string {
  const charge = typeof pi.latest_charge === "object" ? pi.latest_charge : null;
  const szczegoly = charge?.payment_method_details;
  const test = pi.livemode ? "" : " (test)";
  if (szczegoly?.type === "card" && szczegoly.card) {
    const portfel = szczegoly.card.wallet?.type;
    const nazwa =
      portfel === "apple_pay" ? "Apple Pay" : portfel === "google_pay" ? "Google Pay" : "Karta";
    return `${nazwa} •••• ${szczegoly.card.last4}${test}`;
  }
  if (szczegoly?.type === "blik") return `BLIK${test}`;
  return `Płatność online${test}`;
}

/**
 * Płatność przeszła (webhook albo powrót klienta): sprawdzamy PaymentIntent w Stripe, oznaczamy
 * zamówienie jako opłacone (raz) i wysyłamy potwierdzenie. Zwraca stan płatności.
 */
export async function potwierdzZamowienie(
  idZamowienia: string,
): Promise<"oplacone" | "w_toku" | "nieudana"> {
  const s = stripe();
  const db = klientAdmina();
  const { data: z } = await db
    .from("orders")
    .select("id, status, payment_reference")
    .eq("id", idZamowienia)
    .maybeSingle();
  if (!z?.payment_reference || !s) return "nieudana";
  if (z.status !== "oczekuje_na_platnosc" && z.status !== "anulowane") return "oplacone";

  const pi = await s.paymentIntents.retrieve(z.payment_reference, { expand: ["latest_charge"] });
  if (pi.metadata.order_id !== z.id) return "nieudana";
  if (pi.status === "processing") return "w_toku";
  if (pi.status !== "succeeded") return "nieudana";

  await db
    .from("orders")
    .update({ payment_label: opisPlatnosci(pi) })
    .eq("id", z.id);
  const { data: pierwszy, error } = await db.rpc("oplac_zamowienie", {
    p_order: z.id,
    p_reference: pi.id,
  });
  if (error) throw error;
  if (pierwszy) {
    try {
      await wyslijPotwierdzenie(z.id);
    } catch (e) {
      // Mail nie blokuje zamówienia — zostaje w logach.
      console.error("Potwierdzenie zamówienia: mail nie wyszedł", e);
    }
  }
  return "oplacone";
}

"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { STATUSY, type StatusZamowienia } from "@/components/procesy/zamowienie";
import { adminAkcji } from "@/lib/admin/dostep";
import { wyslijZmianeStatusu, wyslijZmianeWymiany, type ZmianaWymiany } from "@/lib/maile/status";
import { klientSerwera } from "@/lib/supabase/serwer";

// Zmiany zamówień i wymian z panelu admina. Klient z sesją admina (RLS „admin zapisuje”);
// historia statusów zapisuje się sama (trigger). Po zmianie mail do klienta — błąd maila
// nie cofa zmiany (log).

export type WynikZmiany = { ok: boolean; tytul: string; opis?: string };

const BRAK_DOSTEPU: WynikZmiany = { ok: false, tytul: "To konto nie ma roli admin." };
const BLAD: WynikZmiany = {
  ok: false,
  tytul: "Nie udało się zapisać zmiany.",
  opis: "Spróbuj jeszcze raz za chwilę.",
};
const uuid = z.uuid();

export async function zmienStatus(
  idZamowienia: string,
  status: StatusZamowienia,
): Promise<WynikZmiany> {
  if (!(await adminAkcji())) return BRAK_DOSTEPU;
  if (!uuid.safeParse(idZamowienia).success || !STATUSY.includes(status)) return BLAD;
  const supabase = await klientSerwera();
  const { data: z, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", idZamowienia)
    .in("status", STATUSY)
    .select("id, number, email, tracking_url, user_id")
    .maybeSingle();
  if (error || !z) {
    if (error) console.error("admin_status", error.message);
    return BLAD;
  }
  if (status !== "oplacone") {
    try {
      await wyslijZmianeStatusu(status, {
        id: z.id,
        email: z.email,
        numer: z.number,
        sledzenie: z.tracking_url,
        konto: Boolean(z.user_id),
      });
    } catch (e) {
      console.error("admin_status_mail", e instanceof Error ? e.message : e);
    }
  }
  refresh();
  return {
    ok: true,
    tytul: "Status zmieniony.",
    opis: "Klient widzi zmianę od razu w „Moje konto” i dostaje maila.",
  };
}

const adresSledzenia = z
  .string()
  .trim()
  .max(500)
  .refine((u) => u === "" || /^https:\/\/[^\s]+$/.test(u));

export async function zapiszSledzenie(
  idZamowienia: string,
  _: WynikZmiany | null,
  dane: FormData,
): Promise<WynikZmiany> {
  if (!(await adminAkcji())) return BRAK_DOSTEPU;
  const url = adresSledzenia.safeParse(String(dane.get("sledzenie") ?? ""));
  if (!url.success) {
    return { ok: false, tytul: "Wklej pełny link, który zaczyna się od https://." };
  }
  const supabase = await klientSerwera();
  const { error } = await supabase
    .from("orders")
    .update({ tracking_url: url.data || null })
    .eq("id", idZamowienia);
  if (error) {
    console.error("admin_sledzenie", error.message);
    return BLAD;
  }
  refresh();
  return {
    ok: true,
    tytul: "Link zapisany.",
    opis: "Klient zobaczy „Śledź paczkę” w Moim koncie.",
  };
}

const DOZWOLONE: Record<ZmianaWymiany, string[]> = {
  nowa_wyslana: ["zgloszona"],
  zakonczona: ["zgloszona", "nowa_wyslana"],
  anulowana: ["zgloszona", "nowa_wyslana"],
};

const KOMUNIKAT_WYMIANY: Record<ZmianaWymiany, string> = {
  nowa_wyslana: "Nowa waga oznaczona jako wysłana.",
  zakonczona: "Wymiana zakończona.",
  anulowana: "Wymiana anulowana.",
};

export async function zmienWymiane(idWymiany: string, zmiana: ZmianaWymiany): Promise<WynikZmiany> {
  if (!(await adminAkcji())) return BRAK_DOSTEPU;
  if (!uuid.safeParse(idWymiany).success || !(zmiana in DOZWOLONE)) return BLAD;
  const supabase = await klientSerwera();
  const { data: w, error } = await supabase
    .from("exchanges")
    .update({ status: zmiana })
    .eq("id", idWymiany)
    .in("status", DOZWOLONE[zmiana] as ("zgloszona" | "nowa_wyslana")[])
    .select(
      `id, order:orders!inner (number, email), item:order_items (variant:variants (weight_kg)),
       nowy:variants!exchanges_new_variant_id_fkey (weight_kg)`,
    )
    .maybeSingle();
  if (error || !w) {
    if (error) console.error("admin_wymiana", error.message);
    return BLAD;
  }
  try {
    await wyslijZmianeWymiany(zmiana, {
      id: w.id,
      email: w.order.email,
      numer: w.order.number,
      stara: w.item?.variant?.weight_kg ?? null,
      nowa: w.nowy?.weight_kg ?? null,
    });
  } catch (e) {
    console.error("admin_wymiana_mail", e instanceof Error ? e.message : e);
  }
  refresh();
  return {
    ok: true,
    tytul: KOMUNIKAT_WYMIANY[zmiana],
    opis: "Klient dostaje maila z tą informacją.",
  };
}

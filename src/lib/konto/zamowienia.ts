import "server-only";

import type { StatusZamowienia } from "@/components/procesy/zamowienie";
import { dzienDostawy, metodaDostawy, type IdDostawy } from "@/lib/kasa/dostawa";
import { klientSerwera } from "@/lib/supabase/serwer";
import { io } from "next/cache";

// Zamówienia w Moim koncie. Czytane klientem z sesją (RLS) i dodatkowo filtrowane po user_id —
// admin przez RLS widzi wszystkie, a w swoim koncie ma widzieć tylko własne.
// Zamówienia nieopłacone i anulowane nie pokazują się na liście.

const WIDOCZNE: StatusZamowienia[] = ["oplacone", "spakowane", "wyslane", "dostarczone"];

export type ZamowienieNaLiscie = {
  numer: string;
  data: Date;
  status: StatusZamowienia;
  razem: number;
  sledzenie: string | null;
};

export async function zamowieniaKonta(uid: string): Promise<ZamowienieNaLiscie[]> {
  const supabase = await klientSerwera();
  const { data, error } = await supabase
    .from("orders")
    .select("number, created_at, status, total_grosze, tracking_url")
    .eq("user_id", uid)
    .in("status", WIDOCZNE)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((z) => ({
    numer: z.number,
    data: new Date(z.created_at),
    status: z.status as StatusZamowienia,
    razem: z.total_grosze,
    sledzenie: z.tracking_url,
  }));
}

type Adres = { street?: string; postal_code?: string; city?: string };

export type PozycjaZamowienia = {
  id: string;
  wariant: string | null;
  nazwa: string;
  opis: string | null;
  cenaSztuki: number;
  ilosc: number;
};

export type SzczegolyZamowienia = {
  id: string;
  numer: string;
  status: StatusZamowienia;
  utworzone: Date;
  wyslano: Date | null;
  dostarczono: Date | null;
  /** Przewidywany dzień doręczenia (UTC-północ w Polsce). */
  doreczenie: Date;
  adres: string;
  paczkomat: string | null;
  dostawa: { nazwa: string; cena: number };
  razem: number;
  sledzenie: string | null;
  pozycje: PozycjaZamowienia[];
  /** Pozycje, dla których wymiana jest już zgłoszona. */
  wymienione: string[];
};

export async function zamowienieKonta(
  uid: string,
  numer: string,
): Promise<SzczegolyZamowienia | null> {
  const supabase = await klientSerwera();
  const { data: z, error } = await supabase
    .from("orders")
    .select(
      `id, number, status, created_at, shipping_address, shipping_method, pickup_point,
       shipping_grosze, total_grosze, tracking_url,
       order_items (id, variant_id, product_name, variant_label, unit_price_grosze, quantity),
       order_status_history (status, created_at),
       exchanges (order_item_id)`,
    )
    .eq("user_id", uid)
    .eq("number", numer)
    .in("status", WIDOCZNE)
    .maybeSingle();
  if (error) throw error;
  if (!z) return null;

  const historia = z.order_status_history ?? [];
  const kiedy = (s: string) => {
    const wpis = historia.find((h) => h.status === s);
    return wpis ? new Date(wpis.created_at) : null;
  };
  const a = (z.shipping_address ?? {}) as Adres;
  const metoda = metodaDostawy(z.shipping_method as IdDostawy);
  const utworzone = new Date(z.created_at);
  return {
    id: z.id,
    numer: z.number,
    status: z.status as StatusZamowienia,
    utworzone,
    wyslano: kiedy("wyslane"),
    dostarczono: kiedy("dostarczone"),
    doreczenie: dzienDostawy(metoda.id, kiedy("wyslane") ?? utworzone),
    adres: `${a.street ?? ""}, ${a.postal_code ?? ""} ${a.city ?? ""}`.trim(),
    paczkomat: z.pickup_point,
    dostawa: { nazwa: metoda.nazwa, cena: z.shipping_grosze },
    razem: z.total_grosze,
    sledzenie: z.tracking_url,
    pozycje: (z.order_items ?? []).map((p) => ({
      id: p.id,
      wariant: p.variant_id,
      nazwa: p.product_name,
      opis: p.variant_label,
      cenaSztuki: p.unit_price_grosze,
      ilosc: p.quantity,
    })),
    wymienione: (z.exchanges ?? []).map((w) => w.order_item_id),
  };
}

export async function ukonczoneTreningi(uid: string): Promise<number[]> {
  const supabase = await klientSerwera();
  const { data, error } = await supabase
    .from("training_progress")
    .select("workout_number")
    .eq("user_id", uid);
  if (error) throw error;
  return (data ?? []).map((t) => t.workout_number);
}

export type Trening = {
  numer: number;
  tytul: string | null;
  opis: string | null;
  minuty: number | null;
  rundy: number | null;
  wideo: string | null;
};

export async function planTreningow(): Promise<Trening[]> {
  const supabase = await klientSerwera();
  const { data, error } = await supabase
    .from("training_plan")
    .select("workout_number, title, description, duration_min, rounds, video_url")
    .order("workout_number");
  if (error) throw error;
  return (data ?? []).map((t) => ({
    numer: t.workout_number,
    tytul: t.title,
    opis: t.description,
    minuty: t.duration_min,
    rundy: t.rounds,
    wideo: t.video_url,
  }));
}

/** Czy zamówienie należy do zalogowanej osoby (RLS + filtr user_id). */
export async function zamowienieZalogowanego(id: string): Promise<boolean> {
  await io();
  const supabase = await klientSerwera();
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return false;
  const { data } = await supabase
    .from("orders")
    .select("id")
    .eq("id", id)
    .eq("user_id", u.user.id)
    .maybeSingle();
  return Boolean(data);
}

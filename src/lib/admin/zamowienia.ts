import "server-only";

import { STATUSY, type StatusZamowienia } from "@/components/procesy/zamowienie";
import { metodaDostawy, type IdDostawy } from "@/lib/kasa/dostawa";
import { klientSerwera } from "@/lib/supabase/serwer";

// Zamówienia w panelu admina (klient z sesją admina — RLS pokazuje wszystkie).
// Lista: tylko opłacone i dalej (nieopłacone i anulowane to stany techniczne płatności).

export type WierszZamowieniaAdmina = {
  id: string;
  numer: string;
  klient: string;
  data: Date;
  razem: number;
  status: StatusZamowienia;
};

export type StatusWymiany = "zgloszona" | "nowa_wyslana" | "zakonczona" | "anulowana";

export type WymianaAdmina = {
  id: string;
  numer: string;
  klient: string;
  stara: number | null;
  nowa: number | null;
  /** RRRR-MM-DD — dzień, w którym kurier odbiera starą wagę. */
  odbior: string;
  roznica: number;
  status: StatusWymiany;
};

export async function listaZamowien(): Promise<WierszZamowieniaAdmina[]> {
  const supabase = await klientSerwera();
  const { data, error } = await supabase
    .from("orders")
    .select("id, number, first_name, last_name, created_at, total_grosze, status")
    .in("status", STATUSY)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return (data ?? []).map((z) => ({
    id: z.id,
    numer: z.number,
    klient: `${z.first_name} ${z.last_name}`.trim(),
    data: new Date(z.created_at),
    razem: z.total_grosze,
    status: z.status as StatusZamowienia,
  }));
}

type SurowaWymiana = {
  id: string;
  status: StatusWymiany;
  pickup_date: string;
  price_difference_grosze: number;
  order: { number: string; first_name: string; last_name: string } | null;
  item: { variant: { weight_kg: number | null } | null } | null;
  nowy: { weight_kg: number | null } | null;
};

const POLA_WYMIANY = `id, status, pickup_date, price_difference_grosze,
  order:orders!inner (number, first_name, last_name),
  item:order_items (variant:variants (weight_kg)),
  nowy:variants!exchanges_new_variant_id_fkey (weight_kg)`;

function wymiana(w: SurowaWymiana): WymianaAdmina {
  return {
    id: w.id,
    numer: w.order?.number ?? "",
    klient: `${w.order?.first_name ?? ""} ${w.order?.last_name ?? ""}`.trim(),
    stara: w.item?.variant?.weight_kg ?? null,
    nowa: w.nowy?.weight_kg ?? null,
    odbior: w.pickup_date,
    roznica: w.price_difference_grosze,
    status: w.status,
  };
}

/** Figma: „Wymiany wagi do obsłużenia” — zgłoszone, czekają na wysyłkę nowej wagi. */
export async function wymianyDoObslugi(): Promise<WymianaAdmina[]> {
  const supabase = await klientSerwera();
  const { data, error } = await supabase
    .from("exchanges")
    .select(POLA_WYMIANY)
    .eq("status", "zgloszona")
    .order("pickup_date");
  if (error) throw error;
  return ((data ?? []) as unknown as SurowaWymiana[]).map(wymiana);
}

export type SzczegolyAdmina = {
  id: string;
  numer: string;
  status: StatusZamowienia;
  utworzone: Date;
  klient: string;
  email: string;
  telefon: string | null;
  firma: string | null;
  nip: string | null;
  adres: string;
  paczkomat: string | null;
  dostawa: { nazwa: string; cena: number };
  platnosc: string | null;
  suma: number;
  rabat: number;
  razem: number;
  sledzenie: string | null;
  konto: boolean;
  pozycje: { id: string; nazwa: string; opis: string | null; cenaSztuki: number; ilosc: number }[];
  historia: { status: string; kiedy: Date }[];
  wymiany: WymianaAdmina[];
};

export async function zamowienieAdmina(numer: string): Promise<SzczegolyAdmina | null> {
  if (!/^KV-\d{1,10}$/.test(numer)) return null;
  const supabase = await klientSerwera();
  const { data: z, error } = await supabase
    .from("orders")
    .select(
      `id, number, status, created_at, user_id, email, first_name, last_name, phone,
       company_name, nip, shipping_address, shipping_method, pickup_point, shipping_grosze,
       subtotal_grosze, discount_grosze, total_grosze, payment_provider, tracking_url,
       order_items (id, product_name, variant_label, unit_price_grosze, quantity),
       order_status_history (status, created_at)`,
    )
    .eq("number", numer)
    .maybeSingle();
  if (error) throw error;
  if (!z || !(STATUSY as readonly string[]).includes(z.status)) return null;

  const { data: w } = await supabase
    .from("exchanges")
    .select(POLA_WYMIANY)
    .eq("order_id", z.id)
    .order("created_at");
  const a = (z.shipping_address ?? {}) as { street?: string; postal_code?: string; city?: string };
  const metoda = metodaDostawy(z.shipping_method as IdDostawy);
  return {
    id: z.id,
    numer: z.number,
    status: z.status as StatusZamowienia,
    utworzone: new Date(z.created_at),
    klient: `${z.first_name} ${z.last_name}`.trim(),
    email: z.email,
    telefon: z.phone,
    firma: z.company_name,
    nip: z.nip,
    adres: `${a.street ?? ""}, ${a.postal_code ?? ""} ${a.city ?? ""}`.trim(),
    paczkomat: z.pickup_point,
    dostawa: { nazwa: metoda.nazwa, cena: z.shipping_grosze },
    platnosc: z.payment_provider,
    suma: z.subtotal_grosze,
    rabat: z.discount_grosze,
    razem: z.total_grosze,
    sledzenie: z.tracking_url,
    konto: Boolean(z.user_id),
    pozycje: (z.order_items ?? []).map((p) => ({
      id: p.id,
      nazwa: p.product_name,
      opis: p.variant_label,
      cenaSztuki: p.unit_price_grosze,
      ilosc: p.quantity,
    })),
    historia: [...(z.order_status_history ?? [])]
      .sort((x, y) => x.created_at.localeCompare(y.created_at))
      .map((h) => ({ status: h.status, kiedy: new Date(h.created_at) })),
    wymiany: ((w ?? []) as unknown as SurowaWymiana[]).map(wymiana),
  };
}

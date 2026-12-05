import "server-only";

import { dzienDostawy, metodaDostawy, wDzien, type IdDostawy } from "@/lib/kasa/dostawa";
import { klientAdmina } from "@/lib/supabase/admin";

// Zamówienie do strony potwierdzenia i maila. Czyta service role — wywołujący sprawdza dostęp
// (ciasteczko „kova_zamowienia” albo webhook Stripe).

export type Zamowienie = {
  id: string;
  numer: string;
  status: string;
  email: string;
  imie: string;
  nazwisko: string;
  adres: string;
  firma: string | null;
  nip: string | null;
  dostawa: { id: IdDostawy; nazwa: string; kiedy: string; cena: number; paczkomat: string | null };
  platnosc: string | null;
  suma: number;
  razem: number;
  utworzone: Date;
  pozycje: {
    id: string;
    nazwa: string;
    opis: string | null;
    cena: number;
    ilosc: number;
    wariant: string | null;
  }[];
};

type Adres = { street?: string; postal_code?: string; city?: string };

export async function pobierzZamowienie(id: string): Promise<Zamowienie | null> {
  const { data: z, error } = await klientAdmina()
    .from("orders")
    .select(
      `id, number, status, email, first_name, last_name, shipping_address, company_name, nip,
       shipping_method, pickup_point, shipping_grosze, subtotal_grosze, total_grosze, payment_label,
       created_at, order_items (id, product_name, variant_label, unit_price_grosze, quantity, variant_id)`,
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!z) return null;

  const a = (z.shipping_address ?? {}) as Adres;
  const metoda = metodaDostawy(z.shipping_method as IdDostawy);
  const utworzone = new Date(z.created_at);
  return {
    id: z.id,
    numer: z.number,
    status: z.status,
    email: z.email,
    imie: z.first_name,
    nazwisko: z.last_name,
    adres: `${a.street ?? ""}, ${a.postal_code ?? ""} ${a.city ?? ""}`.trim(),
    firma: z.company_name,
    nip: z.nip,
    dostawa: {
      id: metoda.id,
      nazwa: metoda.nazwa,
      kiedy: wDzien(dzienDostawy(metoda.id, utworzone)),
      cena: z.shipping_grosze,
      paczkomat: z.pickup_point,
    },
    platnosc: z.payment_label,
    suma: z.subtotal_grosze,
    razem: z.total_grosze,
    utworzone,
    pozycje: (z.order_items ?? []).map((p) => ({
      id: p.id,
      nazwa: p.product_name,
      opis: p.variant_label,
      cena: p.unit_price_grosze * p.quantity,
      ilosc: p.quantity,
      wariant: p.variant_id,
    })),
  };
}

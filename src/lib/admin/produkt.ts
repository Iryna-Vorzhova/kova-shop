import "server-only";

import { klientSerwera } from "@/lib/supabase/serwer";
import { adresZdjecia } from "@/lib/zdjecia";
import type { ZdjecieFormularza } from "./produkt-schemat";

// Dane formularza „Admin — Edytuj produkt”. Klient z sesją admina (RLS).

export type RodzajProduktu = "kettlebell" | "zestaw" | "akcesorium";

export const NAZWA_KATEGORII: Record<RodzajProduktu, string> = {
  kettlebell: "Kettlebelle",
  zestaw: "Zestawy",
  akcesorium: "Akcesoria",
};

export type EdycjaProduktu = {
  wariantId: string;
  produktId: string;
  rodzaj: RodzajProduktu;
  nazwa: string;
  slug: string;
  opis: string;
  sku: string;
  waga: number | null;
  wykonczenie: { id: string; nazwa: string } | null;
  cena: number;
  cenaPrzed: number | null;
  stan: number;
  aktywny: boolean;
  /** Ile wariantów (wykończeń) dzieli nazwę, slug, opis i zdjęcia. */
  liczbaWariantow: number;
  zdjecia: ZdjecieFormularza[];
};

export async function produktDoEdycji(wariantId: string): Promise<EdycjaProduktu | null> {
  if (!/^[0-9a-f-]{36}$/i.test(wariantId)) return null;
  const supabase = await klientSerwera();
  const { data: v } = await supabase
    .from("variants")
    .select(
      `id, sku, weight_kg, price_grosze, compare_at_grosze, stock, is_active,
       finish:finishes (id, name),
       product:products!inner (id, kind, name, slug, description, is_active,
         variants (id),
         product_images (id, storage_path, width, height, position))`,
    )
    .eq("id", wariantId)
    .maybeSingle();
  if (!v?.product) return null;
  const p = v.product;
  return {
    wariantId: v.id,
    produktId: p.id,
    rodzaj: p.kind,
    nazwa: p.name,
    slug: p.slug,
    opis: p.description ?? "",
    sku: v.sku,
    waga: v.weight_kg,
    wykonczenie: v.finish ? { id: v.finish.id, nazwa: v.finish.name } : null,
    cena: v.price_grosze,
    cenaPrzed: v.compare_at_grosze,
    stan: v.stock,
    aktywny: p.is_active && v.is_active,
    liczbaWariantow: p.variants.length,
    zdjecia: [...p.product_images]
      .sort((a, b) => a.position - b.position)
      .map((z) => ({
        id: z.id,
        sciezka: z.storage_path,
        width: z.width,
        height: z.height,
        url: adresZdjecia(z.storage_path),
      })),
  };
}

export async function wykonczenia(): Promise<{ id: string; nazwa: string }[]> {
  const supabase = await klientSerwera();
  const { data } = await supabase.from("finishes").select("id, name").order("sort_order");
  return (data ?? []).map((f) => ({ id: f.id, nazwa: f.name }));
}

import "server-only";

import { klientSerwera } from "@/lib/supabase/serwer";
import { adresZdjecia } from "@/lib/zdjecia";
import { opisWariantu } from "./produkty-logika";

// Dane listy produktów panelu. Klient z sesją admina — RLS pokazuje też ukryte (is_admin()).
// Jeden wiersz = jeden wariant (decyzja M).

export type WierszProduktu = {
  id: string;
  produktId: string;
  nazwa: string;
  opis: string;
  sku: string;
  cena: number;
  stan: number;
  aktywny: boolean;
  zdjecie: string | null;
};

type Specyfikacja = { thickness_mm?: number } | null;

export async function wierszeProduktow(): Promise<WierszProduktu[]> {
  const supabase = await klientSerwera();
  const { data, error } = await supabase
    .from("products")
    .select(
      `id, name, is_active, sort_order, specs,
       variants (id, sku, weight_kg, price_grosze, stock, is_active, sort_order, finish:finishes (name, sort_order)),
       product_images (storage_path, position),
       set_items!set_items_set_id_fkey (sort_order, product:products!set_items_product_id_fkey (variants (weight_kg)))`,
    )
    .order("sort_order");
  if (error) throw error;

  return (data ?? []).flatMap((p) => {
    const zdjecie = [...p.product_images].sort((a, b) => a.position - b.position)[0];
    const sklad = [...p.set_items]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((s) => s.product?.variants[0]?.weight_kg)
      .filter((w): w is number => typeof w === "number");
    const grubosc = (p.specs as Specyfikacja)?.thickness_mm ?? null;
    return [...p.variants]
      .sort(
        (a, b) =>
          (a.finish?.sort_order ?? 0) - (b.finish?.sort_order ?? 0) || a.sort_order - b.sort_order,
      )
      .map((v) => ({
        id: v.id,
        produktId: p.id,
        nazwa: p.name,
        opis: opisWariantu({
          waga: v.weight_kg,
          wykonczenie: v.finish?.name ?? null,
          skladZestawu: sklad,
          grubosc,
        }),
        sku: v.sku,
        cena: v.price_grosze,
        stan: v.stock,
        aktywny: p.is_active && v.is_active,
        zdjecie: zdjecie ? adresZdjecia(zdjecie.storage_path) : null,
      }));
  });
}

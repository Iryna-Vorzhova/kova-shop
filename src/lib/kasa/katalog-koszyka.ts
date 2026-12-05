import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { adresProduktu } from "@/lib/katalog";
import { klientPubliczny } from "@/lib/supabase/publiczny";
import { adresZdjecia } from "@/lib/zdjecia";
import { WAGA_AKCESORIUM_KG } from "./dostawa";

// Wszystkie aktywne warianty z tym, czego potrzebuje koszyk: nazwa, cena, stan, zdjęcie, wagi do paczki.
// „use cache” na kilka minut (tag „katalog”). Stany i ceny przy zamówieniu sprawdzamy jeszcze raz na żywo.

export type Rodzaj = "kettlebell" | "zestaw" | "akcesorium";

export type WariantKoszyka = {
  id: string;
  sku: string;
  produkt: string;
  rodzaj: Rodzaj;
  href: string;
  /** „KOVA Kettlebell 16 kg”, „Mata KOVA”, „Zestaw Performance”. */
  nazwa: string;
  /** „Czarny mat”, „6 mm · naturalna guma”. */
  opis: string;
  wykonczenie: string | null;
  cena: number;
  stan: number;
  /** Waga kettlebella (kg) — tylko kettlebell. */
  waga: number | null;
  /** Wagi sztuk w jednej sztuce produktu (kg) — do paczek. Zestaw 16 + 20 kg → [16, 20]. */
  wagiSztuk: number[];
  zdjecie: { src: string; alt: string } | null;
};

export type ZestawKoszyka = {
  slug: string;
  nazwa: string;
  /** Slugi składników (tylko kettlebelle; zestawy z matą pomijamy w podpowiedzi). */
  skladniki: string[];
  wagi: number[];
  /** Wariant zestawu w danym wykończeniu. */
  warianty: { id: string; wykonczenie: string | null; cena: number; stan: number }[];
};

export type KatalogKoszyka = {
  warianty: Record<string, WariantKoszyka>;
  zestawy: ZestawKoszyka[];
  /** Mata do „Pasuje do tego”. */
  mata: WariantKoszyka | null;
};

const SLUG_MATY = "mata-kova";

function zWielkiej(t: string) {
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export async function pobierzKatalogKoszyka(): Promise<KatalogKoszyka> {
  "use cache";
  cacheLife("minutes");
  cacheTag("katalog");

  const db = klientPubliczny();
  const [{ data: produkty, error }, { data: wykonczenia }] = await Promise.all([
    db
      .from("products")
      .select(
        `slug, kind, name, short_name, tagline,
         variants (id, sku, weight_kg, finish_id, price_grosze, stock, is_active, sort_order),
         product_images (storage_path, alt, position, finish_id, is_tile),
         set_items!set_items_set_id_fkey (quantity, sort_order,
           component:products!set_items_product_id_fkey (slug, kind, variants (weight_kg)))`,
      )
      .eq("is_active", true),
    db.from("finishes").select("id, name"),
  ]);
  if (error) throw error;

  const nazwyWykonczen = new Map((wykonczenia ?? []).map((w) => [w.id, w.name]));
  const warianty: Record<string, WariantKoszyka> = {};
  const zestawy: ZestawKoszyka[] = [];

  for (const p of produkty ?? []) {
    const rodzaj = p.kind as Rodzaj;
    const skladniki = [...(p.set_items ?? [])].sort((a, b) => a.sort_order - b.sort_order);
    const wagiSkladnikow = skladniki.flatMap((s) => {
      const w = s.component?.variants?.[0]?.weight_kg;
      const jednej = s.component?.kind === "kettlebell" && w ? Number(w) : WAGA_AKCESORIUM_KG;
      return Array.from({ length: s.quantity }, () => jednej);
    });
    // Zdjęcia galerii (bez kafla); produkt bez galerii — zdjęcie kafla.
    const wszystkie = [...(p.product_images ?? [])].sort((a, b) => a.position - b.position);
    const galeria = wszystkie.filter((z) => !z.is_tile);
    const zdjecia = galeria.length > 0 ? galeria : wszystkie;

    const aktywne = (p.variants ?? [])
      .filter((v) => v.is_active)
      .sort((a, b) => a.sort_order - b.sort_order);

    for (const v of aktywne) {
      const waga = v.weight_kg ? Number(v.weight_kg) : null;
      const zdj =
        zdjecia.find((z) => z.finish_id === v.finish_id) ??
        zdjecia.find((z) => z.finish_id === null) ??
        zdjecia[0];
      const wykonczenie = v.finish_id ? (nazwyWykonczen.get(v.finish_id) ?? null) : null;
      warianty[v.id] = {
        id: v.id,
        sku: v.sku,
        produkt: p.slug,
        rodzaj,
        href: adresProduktu(rodzaj, p.slug) + (v.finish_id ? `?wykonczenie=${v.finish_id}` : ""),
        nazwa: rodzaj === "kettlebell" && waga ? `${p.name} ${waga} kg` : p.name,
        opis: wykonczenie ?? zWielkiej(p.tagline ?? ""),
        wykonczenie: v.finish_id,
        cena: v.price_grosze,
        stan: v.stock,
        waga,
        wagiSztuk:
          rodzaj === "zestaw"
            ? wagiSkladnikow
            : rodzaj === "kettlebell" && waga
              ? [waga]
              : [WAGA_AKCESORIUM_KG],
        zdjecie: zdj ? { src: adresZdjecia(zdj.storage_path), alt: zdj.alt ?? p.name } : null,
      };
    }

    if (rodzaj === "zestaw" && skladniki.every((s) => s.component?.kind === "kettlebell")) {
      zestawy.push({
        slug: p.slug,
        nazwa: p.name,
        skladniki: skladniki.flatMap((s) =>
          Array.from({ length: s.quantity }, () => s.component?.slug ?? ""),
        ),
        wagi: wagiSkladnikow,
        warianty: aktywne.map((v) => ({
          id: v.id,
          wykonczenie: v.finish_id,
          cena: v.price_grosze,
          stan: v.stock,
        })),
      });
    }
  }

  const mata = Object.values(warianty).find((w) => w.produkt === SLUG_MATY) ?? null;
  return { warianty, zestawy, mata };
}

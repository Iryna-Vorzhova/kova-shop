import { cacheLife, cacheTag } from "next/cache";
import { klientPubliczny } from "@/lib/supabase/publiczny";
import { adresZdjecia } from "@/lib/zdjecia";

// Dane katalogu do kafli (Home, 404, Sklep). Publiczne, cache'owane („use cache”, tag „katalog”).
// Ceny w groszach — formatowanie: formatujCene (src/lib/cena.ts).

export type Zdjecie = { src: string; alt: string; width: number; height: number };

export type KafelProduktuDane = {
  slug: string;
  rodzaj: "kettlebell" | "zestaw" | "akcesorium";
  href: string;
  nazwa: string;
  /** Pełna nazwa, np. „KOVA Kettlebell”. */
  nazwaPelna: string;
  podtytul: string | null;
  plakietka: string | null;
  ocena: number | null;
  liczbaOpinii: number;
  /** Najniższa cena aktywnego wariantu. */
  cena: number;
  /** „Cena przed promocją” (u zestawów: suma osobno). */
  cenaPrzed: number | null;
  /** Liczba wykończeń w sprzedaży. */
  wykonczenia: number;
  /** Id wykończeń w sprzedaży (filtr Sklepu). */
  idWykonczen: string[];
  /** Id wykończeń, które są teraz w magazynie (stan > 0). Mata: [""] gdy jest na stanie. */
  naStanie: string[];
  /** Kolejność z panelu (sort_order) — sortowanie „Najpopularniejsze”. */
  kolejnosc: number;
  /** Wagi w kg (kettlebell: jedna, zestaw: składowe). */
  wagi: number[];
  /** Skład zestawu, np. „16 + 20 kg + mata”. */
  sklad: string | null;
  kafel: Zdjecie | null;
};

export type Opinia = {
  id: string;
  autor: string;
  miasto: string | null;
  awatar: string | null;
  ocena: number;
  tresc: string;
  wyrozniona: boolean;
  produkt: { nazwa: string; href: string; sklad: string | null };
};

export function adresProduktu(rodzaj: string, slug: string) {
  return rodzaj === "zestaw" ? `/zestaw/${slug}` : `/produkt/${slug}`;
}

function waga(nazwaKrotka: string): number | null {
  const m = nazwaKrotka.match(/(\d+)\s*kg/);
  return m ? Number(m[1]) : null;
}

/** Wszystkie aktywne produkty jako dane do kafli, w kolejności z panelu (sort_order). */
export async function pobierzKafle(): Promise<KafelProduktuDane[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("katalog");

  const { data, error } = await klientPubliczny()
    .from("products")
    .select(
      `slug, kind, name, short_name, tagline, badge, rating, review_count, sort_order,
       variants (price_grosze, compare_at_grosze, finish_id, is_active, stock),
       product_images (storage_path, alt, width, height, is_tile),
       set_items!set_items_set_id_fkey (sort_order, component:products!set_items_product_id_fkey (kind, short_name))`,
    )
    .order("sort_order");
  if (error) throw new Error(`Katalog: ${error.message}`);

  return data.map((p) => {
    const warianty = p.variants.filter((v) => v.is_active);
    const najtanszy = warianty.reduce<(typeof warianty)[number] | undefined>(
      (min, v) => (!min || v.price_grosze < min.price_grosze ? v : min),
      undefined,
    );
    const skladowe = [...p.set_items].sort((a, b) => a.sort_order - b.sort_order);
    const wagiZestawu = skladowe
      .map((s) => (s.component ? waga(s.component.short_name) : null))
      .filter((w): w is number => w !== null);
    const zMata = skladowe.some((s) => s.component?.kind === "akcesorium");
    const kafel = p.product_images.find((z) => z.is_tile) ?? null;
    const w = waga(p.short_name);
    const idWykonczen = [
      ...new Set(warianty.map((v) => v.finish_id).filter((id): id is string => Boolean(id))),
    ];
    return {
      slug: p.slug,
      rodzaj: p.kind,
      href: adresProduktu(p.kind, p.slug),
      nazwa: p.short_name,
      nazwaPelna: p.name,
      podtytul: p.tagline,
      plakietka: p.badge,
      ocena: p.rating,
      liczbaOpinii: p.review_count,
      cena: najtanszy?.price_grosze ?? 0,
      cenaPrzed: najtanszy?.compare_at_grosze ?? null,
      wykonczenia: idWykonczen.length,
      idWykonczen,
      naStanie: [...new Set(warianty.filter((v) => v.stock > 0).map((v) => v.finish_id ?? ""))],
      kolejnosc: p.sort_order,
      wagi: p.kind === "zestaw" ? wagiZestawu : w ? [w] : [],
      sklad: p.kind === "zestaw" ? `${wagiZestawu.join(" + ")} kg${zMata ? " + mata" : ""}` : null,
      kafel: kafel
        ? {
            src: adresZdjecia(kafel.storage_path),
            alt: kafel.alt,
            width: kafel.width,
            height: kafel.height,
          }
        : null,
    };
  });
}

/** Kafle po slugach, w podanej kolejności (brakujące pomija). */
export async function kafleWedlug(slugi: string[]): Promise<KafelProduktuDane[]> {
  const wszystkie = await pobierzKafle();
  return slugi
    .map((s) => wszystkie.find((k) => k.slug === s))
    .filter((k): k is KafelProduktuDane => Boolean(k));
}

/** Średnia ocena i liczba opinii (ważona liczbą opinii produktów). */
export async function podsumowanieOpinii(): Promise<{ srednia: number; liczba: number }> {
  const kafle = await pobierzKafle();
  const z = kafle.filter((k) => k.ocena !== null && k.liczbaOpinii > 0);
  const liczba = z.reduce((s, k) => s + k.liczbaOpinii, 0);
  const srednia = liczba ? z.reduce((s, k) => s + (k.ocena ?? 0) * k.liczbaOpinii, 0) / liczba : 0;
  return { srednia: Math.round(srednia * 10) / 10, liczba };
}

/** Opinie opublikowane, z potwierdzonym zakupem. Wyróżniona pierwsza. */
export async function pobierzOpinie(opcje: { produkt?: string; limit?: number } = {}) {
  "use cache";
  cacheLife("hours");
  cacheTag("opinie");

  let zapytanie = klientPubliczny()
    .from("reviews")
    .select(
      "id, author_name, city, avatar_path, rating, body, is_featured, created_at, product:products!inner (slug, kind, short_name)",
    )
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(opcje.limit ?? 3);
  if (opcje.produkt) zapytanie = zapytanie.eq("product.slug", opcje.produkt);
  const { data, error } = await zapytanie;
  if (error) throw new Error(`Opinie: ${error.message}`);

  const kafle = await pobierzKafle();
  return data.map((o): Opinia => ({
    id: o.id,
    autor: o.author_name,
    miasto: o.city,
    awatar: o.avatar_path,
    ocena: o.rating,
    tresc: o.body,
    wyrozniona: o.is_featured,
    produkt: {
      nazwa: o.product.short_name,
      href: adresProduktu(o.product.kind, o.product.slug),
      sklad: kafle.find((k) => k.slug === o.product.slug)?.sklad ?? null,
    },
  }));
}

/** Adres awatara autora opinii (bucket „awatary”). */
export function adresAwatara(sciezka: string) {
  return adresZdjecia(sciezka, "webp").replace("/public/produkty/", "/public/awatary/");
}

/** Wykończenia (filtr Sklepu). `wSprzedazy`: czy jakiś aktywny produkt ma to wykończenie. */
export async function pobierzWykonczenia(): Promise<
  { id: string; nazwa: string; hex: string | null; wSprzedazy: boolean }[]
> {
  "use cache";
  cacheLife("hours");
  cacheTag("katalog");

  const [{ data, error }, kafle] = await Promise.all([
    klientPubliczny().from("finishes").select("id, name, hex").order("sort_order"),
    pobierzKafle(),
  ]);
  if (error) throw new Error(`Wykończenia: ${error.message}`);
  const wSprzedazy = new Set(kafle.flatMap((k) => k.idWykonczen));
  return data.map((w) => ({
    id: w.id,
    nazwa: w.name,
    hex: w.hex,
    wSprzedazy: wSprzedazy.has(w.id),
  }));
}

import { cacheLife, cacheTag } from "next/cache";
import { adresProduktu, type Zdjecie } from "@/lib/katalog";
import { najnizszaCenaPrzedObnizka, type OkresCeny } from "@/lib/omnibus";
import { klientPubliczny } from "@/lib/supabase/publiczny";
import { adresZdjecia } from "@/lib/zdjecia";

// Dane strony produktu (PDP) i PDP zestawu. Publiczne, „use cache”, tagi „katalog” i „produkt-<slug>”.
// Ceny w groszach (formatujCene). Omnibus: decyzja H (linia tylko przy prawdziwej obniżce).

export type Wykonczenie = { id: string; nazwa: string; hex: string | null };

export type Wariant = {
  id: string;
  sku: string;
  /** Waga w kg (kettlebell); zestaw i mata: null. */
  waga: number | null;
  wykonczenie: string | null;
  cena: number;
  /** U zestawu: suma cen osobno (decyzja H: „1128 zł osobno”, nie Omnibus). */
  cenaPrzed: number | null;
  /** Najniższa cena z 30 dni przed obniżką — tylko przy obniżce. */
  omnibus: number | null;
  stan: number;
};

export type ZdjecieGalerii = Zdjecie & { wykonczenie: string | null };

export type SkladnikZestawu = {
  slug: string;
  href: string;
  nazwa: string;
  rodzaj: "kettlebell" | "zestaw" | "akcesorium";
  waga: number | null;
  ilosc: number;
  /** Najniższa cena składnika kupionego osobno. */
  cena: number;
};

export type PytanieProduktu = { id: string; pytanie: string; odpowiedz: string };

export type Produkt = {
  id: string;
  slug: string;
  rodzaj: "kettlebell" | "zestaw" | "akcesorium";
  href: string;
  /** Pełna nazwa, np. „KOVA Kettlebell”. */
  nazwa: string;
  /** Krótka nazwa, np. „Kettlebell 16 kg”. */
  nazwaKrotka: string;
  podtytul: string | null;
  opis: string | null;
  plakietka: string | null;
  ocena: number | null;
  liczbaOpinii: number;
  /** Surowe `products.specs` (np. material, handle_diameter_mm, tolerance_pct). */
  specyfikacja: Record<string, unknown>;
  warianty: Wariant[];
  /** Wykończenia, w których produkt jest w sprzedaży (kolejność z bazy). */
  wykonczenia: Wykonczenie[];
  zdjecia: ZdjecieGalerii[];
  sklad: SkladnikZestawu[];
  faq: PytanieProduktu[];
};

/** Produkt po slugu (tylko aktywny). `null` → strona 404. */
export async function pobierzProdukt(slug: string): Promise<Produkt | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("katalog", `produkt-${slug}`);

  const db = klientPubliczny();
  const { data: p, error } = await db
    .from("products")
    .select(
      `id, slug, kind, name, short_name, tagline, description, badge, rating, review_count, specs,
       variants (id, sku, weight_kg, finish_id, price_grosze, compare_at_grosze, stock, sort_order, is_active),
       product_images (storage_path, alt, width, height, position, finish_id, is_tile),
       set_items!set_items_set_id_fkey (quantity, sort_order,
         component:products!set_items_product_id_fkey (slug, kind, short_name, variants (price_grosze, weight_kg, is_active)))`,
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw new Error(`Produkt ${slug}: ${error.message}`);
  if (!p) return null;

  const aktywne = p.variants.filter((v) => v.is_active).sort((a, b) => a.sort_order - b.sort_order);

  const [{ data: historia, error: bladHistorii }, { data: wykonczenia, error: bladWyk }] =
    await Promise.all([
      db
        .from("price_history")
        .select("variant_id, price_grosze, valid_from, valid_to")
        .in(
          "variant_id",
          aktywne.map((v) => v.id),
        ),
      db.from("finishes").select("id, name, hex, sort_order").order("sort_order"),
    ]);
  if (bladHistorii) throw new Error(`Historia cen ${slug}: ${bladHistorii.message}`);
  if (bladWyk) throw new Error(`Wykończenia: ${bladWyk.message}`);

  const okresy = new Map<string, OkresCeny[]>();
  for (const h of historia) {
    const lista = okresy.get(h.variant_id) ?? [];
    lista.push({ cena: h.price_grosze, od: h.valid_from, do: h.valid_to });
    okresy.set(h.variant_id, lista);
  }

  const wariantyWyk = new Set(aktywne.map((v) => v.finish_id).filter(Boolean));

  // FAQ przy produkcie: tag = rodzaj produktu ('kettlebell', 'zestaw'); akcesorium — jak kettlebell.
  const tag = p.kind === "zestaw" ? "zestaw" : "kettlebell";
  const { data: faq, error: bladFaq } = await db
    .from("faq")
    .select("id, question, answer")
    .contains("tags", [tag])
    .eq("is_published", true)
    .order("sort_order");
  if (bladFaq) throw new Error(`FAQ ${slug}: ${bladFaq.message}`);

  return {
    id: p.id,
    slug: p.slug,
    rodzaj: p.kind,
    href: adresProduktu(p.kind, p.slug),
    nazwa: p.name,
    nazwaKrotka: p.short_name,
    podtytul: p.tagline,
    opis: p.description,
    plakietka: p.badge,
    ocena: p.rating,
    liczbaOpinii: p.review_count,
    specyfikacja: (p.specs ?? {}) as Record<string, unknown>,
    warianty: aktywne.map((v) => ({
      id: v.id,
      sku: v.sku,
      waga: v.weight_kg,
      wykonczenie: v.finish_id,
      cena: v.price_grosze,
      cenaPrzed: v.compare_at_grosze,
      omnibus: najnizszaCenaPrzedObnizka(okresy.get(v.id) ?? []),
      stan: v.stock,
    })),
    wykonczenia: wykonczenia
      .filter((w) => wariantyWyk.has(w.id))
      .map((w) => ({ id: w.id, nazwa: w.name, hex: w.hex })),
    zdjecia: [...p.product_images]
      .sort((a, b) => a.position - b.position)
      .map((z) => ({
        src: adresZdjecia(z.storage_path),
        alt: z.alt,
        width: z.width,
        height: z.height,
        wykonczenie: z.finish_id,
      })),
    sklad: [...p.set_items]
      .sort((a, b) => a.sort_order - b.sort_order)
      .flatMap((s) => {
        const c = s.component;
        if (!c) return [];
        const ceny = c.variants.filter((v) => v.is_active).map((v) => v.price_grosze);
        return [
          {
            slug: c.slug,
            href: adresProduktu(c.kind, c.slug),
            nazwa: c.short_name,
            rodzaj: c.kind,
            waga: c.variants.find((v) => v.weight_kg !== null)?.weight_kg ?? null,
            ilosc: s.quantity,
            cena: ceny.length ? Math.min(...ceny) : 0,
          },
        ];
      }),
    faq: faq.map((f) => ({ id: f.id, pytanie: f.question, odpowiedz: f.answer })),
  };
}

/** Slugi aktywnych produktów danego rodzaju — do generateStaticParams. */
export async function slugiProduktow(rodzaj: "zestaw" | "pozostale"): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("katalog");

  let zapytanie = klientPubliczny().from("products").select("slug").eq("is_active", true);
  zapytanie =
    rodzaj === "zestaw" ? zapytanie.eq("kind", "zestaw") : zapytanie.neq("kind", "zestaw");
  const { data, error } = await zapytanie.order("sort_order");
  if (error) throw new Error(`Slugi: ${error.message}`);
  return data.map((p) => p.slug);
}

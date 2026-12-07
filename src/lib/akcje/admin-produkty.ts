"use server";

import { randomBytes } from "node:crypto";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { adminAkcji } from "@/lib/admin/dostep";
import {
  BLEDY,
  MAKS_ZDJECIE_BAJTY,
  schematNowego,
  schematProduktu,
  type PoleProduktu,
  type ZdjecieFormularza,
} from "@/lib/admin/produkt-schemat";
import { klientSerwera } from "@/lib/supabase/serwer";
import { adresZdjecia } from "@/lib/zdjecia";

// Zapis produktu z panelu admina. Klient z sesją admina, więc zapis przechodzi tylko przez
// RLS „admin zapisuje” (druga warstwa po adminAkcji). Ceny i stany sprawdzane tutaj (zod).
// Historia cen do Omnibusa zapisuje się sama (trigger na variants.price_grosze).

export type StanProduktu = {
  status: "start" | "blad" | "zapisano";
  komunikat?: { tytul: string; opis?: string };
  bledy?: Partial<Record<PoleProduktu, string>>;
};

const BRAK_DOSTEPU: StanProduktu = {
  status: "blad",
  komunikat: { tytul: "To konto nie ma roli admin.", opis: "Zaloguj się kontem zespołu." },
};
const BLAD_ZAPISU: StanProduktu = {
  status: "blad",
  komunikat: { tytul: "Nie udało się zapisać.", opis: "Spróbuj jeszcze raz za chwilę." },
};

const tekst = (f: FormData, k: string) => String(f.get(k) ?? "");

function bledyZod(issues: { path: PropertyKey[]; message: string }[]) {
  const bledy: Partial<Record<PoleProduktu, string>> = {};
  for (const i of issues) {
    const pole = String(i.path[0]) as PoleProduktu;
    bledy[pole] ??= i.message;
  }
  return bledy;
}

function czytajPola(dane: FormData) {
  let zdjecia: unknown = [];
  try {
    zdjecia = JSON.parse(tekst(dane, "zdjecia") || "[]");
  } catch {
    zdjecia = null;
  }
  return schematProduktu.safeParse({
    nazwa: tekst(dane, "nazwa"),
    slug: tekst(dane, "slug"),
    opis: tekst(dane, "opis"),
    cena: tekst(dane, "cena"),
    cenaPrzed: tekst(dane, "cenaPrzed"),
    stan: tekst(dane, "stan"),
    aktywny: dane.get("aktywny") === "on",
    zdjecia,
  });
}

type Klient = Awaited<ReturnType<typeof klientSerwera>>;

async function slugWolny(supabase: Klient, slug: string, produktId: string | null) {
  let q = supabase.from("products").select("id").eq("slug", slug);
  if (produktId) q = q.neq("id", produktId);
  const { data } = await q.limit(1);
  return !data?.length;
}

/** Zdjęcia produktu: usuwa te, których nie ma na liście, ustawia kolejność, dodaje nowe. */
async function zsynchronizujZdjecia(
  supabase: Klient,
  produktId: string,
  nazwa: string,
  lista: Omit<ZdjecieFormularza, "url">[],
) {
  const { data: obecne, error } = await supabase
    .from("product_images")
    .select("id, storage_path")
    .eq("product_id", produktId);
  if (error) throw error;
  const zostaja = new Set(lista.flatMap((z) => (z.id ? [z.id] : [])));
  const doUsuniecia = (obecne ?? []).filter((z) => !zostaja.has(z.id));
  if (doUsuniecia.length) {
    const { error: e } = await supabase
      .from("product_images")
      .delete()
      .in(
        "id",
        doUsuniecia.map((z) => z.id),
      );
    if (e) throw e;
    await supabase.storage
      .from("produkty")
      .remove(doUsuniecia.flatMap((z) => [`${z.storage_path}.webp`, `${z.storage_path}.avif`]));
  }
  const znane = new Set((obecne ?? []).map((z) => z.id));
  for (const [pozycja, z] of lista.entries()) {
    if (z.id && znane.has(z.id)) {
      const { error: e } = await supabase
        .from("product_images")
        .update({ position: pozycja })
        .eq("id", z.id)
        .eq("product_id", produktId);
      if (e) throw e;
    } else {
      const { error: e } = await supabase.from("product_images").insert({
        product_id: produktId,
        storage_path: z.sciezka,
        alt: nazwa,
        width: z.width,
        height: z.height,
        position: pozycja,
      });
      if (e) throw e;
    }
  }
}

// ─── Edycja ───────────────────────────────────────────────────────────────────

export async function zapiszProdukt(
  wariantId: string,
  _: StanProduktu,
  dane: FormData,
): Promise<StanProduktu> {
  if (!(await adminAkcji())) return BRAK_DOSTEPU;
  const p = czytajPola(dane);
  if (!p.success) return { status: "blad", bledy: bledyZod(p.error.issues) };

  const supabase = await klientSerwera();
  const { data: v } = await supabase
    .from("variants")
    .select("id, product_id, product:products!inner (slug, is_active)")
    .eq("id", wariantId)
    .maybeSingle();
  if (!v) return BLAD_ZAPISU;
  if (!(await slugWolny(supabase, p.data.slug, v.product_id))) {
    return { status: "blad", bledy: { slug: BLEDY.slugZajety } };
  }

  try {
    const { error: eP } = await supabase
      .from("products")
      .update({
        name: p.data.nazwa,
        slug: p.data.slug,
        description: p.data.opis || null,
        // Pokazanie wariantu pokazuje też produkt; ukrycie dotyczy tylko tego wariantu.
        ...(p.data.aktywny ? { is_active: true } : {}),
      })
      .eq("id", v.product_id);
    if (eP) throw eP;
    const { error: eV } = await supabase
      .from("variants")
      .update({
        price_grosze: p.data.cena,
        compare_at_grosze: p.data.cenaPrzed,
        stock: p.data.stan,
        is_active: p.data.aktywny,
      })
      .eq("id", wariantId);
    if (eV) throw eV;
    await zsynchronizujZdjecia(supabase, v.product_id, p.data.nazwa, p.data.zdjecia);
  } catch (e) {
    console.error("admin_zapisz_produkt", e instanceof Error ? e.message : e);
    return BLAD_ZAPISU;
  }

  updateTag("katalog");
  updateTag(`produkt-${v.product.slug}`);
  updateTag(`produkt-${p.data.slug}`);
  return {
    status: "zapisano",
    komunikat: { tytul: "Produkt zapisany.", opis: "Zmiany są już widoczne w sklepie." },
  };
}

// ─── Nowy produkt ─────────────────────────────────────────────────────────────

const SKROT_WYKONCZENIA: Record<string, string> = {
  "czarny-mat": "CM",
  "surowa-stal": "SS",
  "kredowa-biel": "KB",
};

export async function dodajProdukt(_: StanProduktu, dane: FormData): Promise<StanProduktu> {
  if (!(await adminAkcji())) return BRAK_DOSTEPU;
  const p = czytajPola(dane);
  const n = schematNowego.safeParse({
    kategoria: tekst(dane, "kategoria"),
    waga: tekst(dane, "waga"),
    wykonczenie: tekst(dane, "wykonczenie"),
  });
  const bledy = {
    ...(p.success ? {} : bledyZod(p.error.issues)),
    ...(n.success ? {} : bledyZod(n.error.issues)),
  };
  const kettlebell = n.success && n.data.kategoria === "kettlebell";
  const waga = Number(n.success ? n.data.waga : "");
  if (kettlebell && !(Number.isInteger(waga) && waga >= 1 && waga <= 48)) bledy.waga = BLEDY.waga;
  const wykonczenie = n.success ? n.data.wykonczenie || null : null;
  if (kettlebell && !wykonczenie) bledy.wykonczenie = BLEDY.wykonczenie;
  if (!p.success || !n.success || Object.keys(bledy).length) return { status: "blad", bledy };

  const supabase = await klientSerwera();
  if (!(await slugWolny(supabase, p.data.slug, null))) {
    return { status: "blad", bledy: { slug: BLEDY.slugZajety } };
  }
  const { data: ostatni } = await supabase
    .from("products")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1);

  let nowyWariant: string;
  try {
    const { data: prod, error: eP } = await supabase
      .from("products")
      .insert({
        kind: n.data.kategoria,
        name: p.data.nazwa,
        short_name: kettlebell ? `Kettlebell ${waga} kg` : p.data.nazwa,
        slug: p.data.slug,
        description: p.data.opis || null,
        is_active: p.data.aktywny,
        sort_order: (ostatni?.[0]?.sort_order ?? 0) + 1,
      })
      .select("id")
      .single();
    if (eP) throw eP;
    const sku = [
      kettlebell ? `KB-${waga}` : p.data.slug.toUpperCase(),
      wykonczenie ? (SKROT_WYKONCZENIA[wykonczenie] ?? wykonczenie.toUpperCase()) : null,
    ]
      .filter(Boolean)
      .join("-");
    const { data: wariant, error: eV } = await supabase
      .from("variants")
      .insert({
        product_id: prod.id,
        sku,
        weight_kg: kettlebell ? waga : null,
        finish_id: wykonczenie,
        price_grosze: p.data.cena,
        compare_at_grosze: p.data.cenaPrzed,
        stock: p.data.stan,
        is_active: p.data.aktywny,
      })
      .select("id")
      .single();
    if (eV) {
      await supabase.from("products").delete().eq("id", prod.id);
      throw eV;
    }
    nowyWariant = wariant.id;
    await zsynchronizujZdjecia(supabase, prod.id, p.data.nazwa, p.data.zdjecia);
  } catch (e) {
    console.error("admin_dodaj_produkt", e instanceof Error ? e.message : e);
    return BLAD_ZAPISU;
  }
  updateTag("katalog");
  redirect(`/admin/produkty/${nowyWariant}?zapisano=1`);
}

// ─── Zdjęcia: JPG/PNG z przeglądarki → WebP + AVIF ───────────────────────────

export type WynikZdjecia =
  { ok: true; zdjecie: ZdjecieFormularza } | { ok: false; tytul: string; opis: string };

const ZLY_PLIK: WynikZdjecia = {
  ok: false,
  tytul: "Tego pliku nie da się dodać.",
  opis: "Wybierz zdjęcie JPG albo PNG, do 5 MB.",
};

/**
 * Przeglądarka wgrywa oryginał do „produkty/zrodla/…” (RLS: tylko admin), a tu robimy z niego
 * WebP i AVIF (najwyżej 1600 px) pod nową ścieżką i usuwamy oryginał. W bazie zdjęcie pojawia
 * się dopiero po „Zapisz”.
 */
export async function przetworzZdjecie(sciezkaZrodla: string, slug: string): Promise<WynikZdjecia> {
  if (!(await adminAkcji())) return { ok: false, tytul: BRAK_DOSTEPU.komunikat!.tytul, opis: "" };
  if (!/^zrodla\/[0-9a-f-]{36}\.(jpg|png)$/.test(sciezkaZrodla)) return ZLY_PLIK;
  const folder = /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ? slug.slice(0, 80) : "nowe";

  const supabase = await klientSerwera();
  const magazyn = supabase.storage.from("produkty");
  try {
    const { data: plik, error } = await magazyn.download(sciezkaZrodla);
    if (error || !plik || plik.size > MAKS_ZDJECIE_BAJTY) return ZLY_PLIK;
    const bufor = Buffer.from(await plik.arrayBuffer());
    const meta = await sharp(bufor).metadata();
    if (meta.format !== "jpeg" && meta.format !== "png") return ZLY_PLIK;

    const obraz = sharp(bufor)
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true });
    const [webp, avif] = await Promise.all([
      obraz.clone().webp({ quality: 80 }).toBuffer({ resolveWithObject: true }),
      obraz.clone().avif({ quality: 55 }).toBuffer(),
    ]);
    const sciezka = `${folder}/${randomBytes(6).toString("hex")}`;
    const [w1, w2] = await Promise.all([
      magazyn.upload(`${sciezka}.webp`, webp.data, { contentType: "image/webp" }),
      magazyn.upload(`${sciezka}.avif`, avif, { contentType: "image/avif" }),
    ]);
    if (w1.error || w2.error) throw w1.error ?? w2.error;
    return {
      ok: true,
      zdjecie: {
        sciezka,
        width: webp.info.width,
        height: webp.info.height,
        url: adresZdjecia(sciezka),
      },
    };
  } catch (e) {
    console.error("admin_zdjecie", e instanceof Error ? e.message : e);
    return { ok: false, tytul: "Nie udało się przygotować zdjęcia.", opis: "Spróbuj jeszcze raz." };
  } finally {
    await magazyn.remove([sciezkaZrodla]);
  }
}

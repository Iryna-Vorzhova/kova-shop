// Zdjęcia produktów z Figmy → AVIF + WebP → Supabase Storage (bucket „produkty”) + tabela product_images.
// Użycie: node --env-file=.env.local scripts/zdjecia.mjs <folder ze zdjęciami z Figmy>
// Pliki w folderze nazywają się początkiem imageHash z Figmy (np. 3f65803f.png).
// Skrypt można uruchomić drugi raz: pliki są nadpisywane, wiersze w bazie zastępowane.

import { readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { createClient } from "@supabase/supabase-js";

const folder = process.argv[2];
if (!folder) throw new Error("Podaj folder ze zdjęciami.");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const klucz = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !klucz)
  throw new Error("Brak NEXT_PUBLIC_SUPABASE_URL albo SUPABASE_SERVICE_ROLE_KEY w .env.local.");

const supabase = createClient(url, klucz, { auth: { persistSession: false } });

// Najdłuższy bok po zmniejszeniu: największy kafel w Figmie ma 944 px szerokości → 2× = 1888.
const MAKS = 1920;

// Skąd zdjęcia (Figma, ekrany „— Ślady”):
// kafel — Sklep 1052:4097 · galeria 16 kg — PDP 1061:3652 · galeria Performance — PDP zestawu 1112:14237.
// Opisy alt: robocze (Figma ich nie ma) — do akceptacji, docs/decyzje.md F.
const ZDJECIA = {
  "kova-kettlebell-16": {
    nazwa: "KOVA Kettlebell 16 kg",
    kafel: "3f65803f",
    galeria: ["e638a40f", "4e598ba8", "68ff3068", "1c9f43f5", "c5d3302b"],
  },
  "kova-kettlebell-12": { nazwa: "KOVA Kettlebell 12 kg", kafel: "0a358697" },
  "kova-kettlebell-8": { nazwa: "KOVA Kettlebell 8 kg", kafel: "32b1cc0a" },
  "kova-kettlebell-20": { nazwa: "KOVA Kettlebell 20 kg", kafel: "21756554" },
  "kova-kettlebell-24": { nazwa: "KOVA Kettlebell 24 kg", kafel: "715a3884" },
  "mata-kova": { nazwa: "Mata KOVA", kafel: "a393d0d0" },
  starter: { nazwa: "Zestaw Starter — kettlebelle 8 i 12 kg", kafel: "c1216f6b" },
  performance: {
    nazwa: "Zestaw Performance — kettlebelle 16 i 20 kg",
    kafel: "d82a776c",
    galeria: ["b5bf5e38", "4e598ba8", "68ff3068", "e638a40f", "c5d3302b"],
  },
  pelny: { nazwa: "Pełny zestaw — kettlebelle 16 i 20 kg z matą", kafel: "8f6c667a" },
};

const pliki = await readdir(folder);
const plik = (hash) => {
  const p = pliki.find((f) => f.startsWith(hash));
  if (!p) throw new Error(`Brak pliku ${hash}.* w ${folder}`);
  return path.join(folder, p);
};

/** Konwertuje i wysyła jedno zdjęcie; zwraca wymiary po zmniejszeniu. */
async function wyslij(hash, sciezka) {
  const baza = sharp(plik(hash))
    .rotate()
    .resize(MAKS, MAKS, { fit: "inside", withoutEnlargement: true });
  const { data: avif, info } = await baza
    .clone()
    .avif({ quality: 55, effort: 6 })
    .toBuffer({ resolveWithObject: true });
  const webp = await baza.clone().webp({ quality: 78 }).toBuffer();
  for (const [ext, bufor, typ] of [
    ["avif", avif, "image/avif"],
    ["webp", webp, "image/webp"],
  ]) {
    const { error } = await supabase.storage.from("produkty").upload(`${sciezka}.${ext}`, bufor, {
      contentType: typ,
      upsert: true,
      cacheControl: "31536000",
    });
    if (error) throw new Error(`${sciezka}.${ext}: ${error.message}`);
  }
  console.log(
    `${sciezka}  ${info.width}×${info.height}  avif ${(avif.length / 1024) | 0} KB · webp ${(webp.length / 1024) | 0} KB`,
  );
  return { width: info.width, height: info.height };
}

for (const [slug, z] of Object.entries(ZDJECIA)) {
  const { data: produkt, error } = await supabase
    .from("products")
    .select("id")
    .eq("slug", slug)
    .single();
  if (error) throw new Error(`${slug}: ${error.message}`);

  const wiersze = [];
  const kafel = await wyslij(z.kafel, `${slug}/kafel-${z.kafel}`);
  wiersze.push({
    product_id: produkt.id,
    storage_path: `${slug}/kafel-${z.kafel}`,
    alt: z.nazwa,
    ...kafel,
    position: 0,
    is_tile: true,
  });

  const galeria = z.galeria ?? [];
  for (const [i, hash] of galeria.entries()) {
    const sciezka = `${slug}/${String(i + 1).padStart(2, "0")}-${hash}`;
    const wym = await wyslij(hash, sciezka);
    wiersze.push({
      product_id: produkt.id,
      storage_path: sciezka,
      alt: `${z.nazwa} — zdjęcie ${i + 1} z ${galeria.length}`,
      ...wym,
      position: i + 1,
      is_tile: false,
    });
  }

  const usun = await supabase.from("product_images").delete().eq("product_id", produkt.id);
  if (usun.error) throw new Error(usun.error.message);
  const dodaj = await supabase.from("product_images").insert(wiersze);
  if (dodaj.error) throw new Error(dodaj.error.message);
}

// Awatary autorów opinii (Figma: sekcja Opinie) → bucket „awatary”, kwadrat 192 px (2× 48 px).
for (const hash of ["914da543", "80d99dda", "d54573ab"]) {
  const baza = sharp(plik(hash)).rotate().resize(192, 192, { fit: "cover", position: "attention" });
  for (const [ext, bufor, typ] of [
    ["avif", await baza.clone().avif({ quality: 55 }).toBuffer(), "image/avif"],
    ["webp", await baza.clone().webp({ quality: 78 }).toBuffer(), "image/webp"],
  ]) {
    const { error } = await supabase.storage.from("awatary").upload(`${hash}.${ext}`, bufor, {
      contentType: typ,
      upsert: true,
      cacheControl: "31536000",
    });
    if (error) throw new Error(`awatar ${hash}: ${error.message}`);
  }
  console.log(`awatary/${hash}`);
}

console.log("Gotowe.");

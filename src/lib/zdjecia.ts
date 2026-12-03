// Adresy zdjęć produktów w publicznym buckecie Supabase „produkty”.
// W bazie (product_images.storage_path) ścieżka jest bez rozszerzenia — każde zdjęcie ma .avif i .webp.

export type FormatZdjecia = "avif" | "webp";

export function adresZdjecia(
  sciezka: string,
  format: FormatZdjecia = "webp",
  bazowy = process.env.NEXT_PUBLIC_SUPABASE_URL,
): string {
  if (!bazowy) throw new Error("Brak NEXT_PUBLIC_SUPABASE_URL.");
  const czysta = sciezka.replace(/^\/+/, "").split("/").map(encodeURIComponent).join("/");
  return `${bazowy.replace(/\/+$/, "")}/storage/v1/object/public/produkty/${czysta}.${format}`;
}

import type { MetadataRoute } from "next";
import { slugiProduktow } from "@/lib/produkt";

// Strony publiczne do indeksowania. Produkty i zestawy z bazy (tylko aktywne).
const STRONY = [
  "/",
  "/sklep",
  "/dobierz-wage",
  "/o-marce",
  "/pomoc/faq",
  "/pomoc/dostawa",
  "/pomoc/gwarancja",
  "/kontakt",
  "/regulamin",
  "/polityka-prywatnosci",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const adres = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const [produkty, zestawy] = await Promise.all([
    slugiProduktow("pozostale"),
    slugiProduktow("zestaw"),
  ]);
  return [
    ...STRONY.map((s) => ({ url: `${adres}${s}`, priority: s === "/" ? 1 : 0.6 })),
    ...produkty.map((s) => ({ url: `${adres}/produkt/${s}`, priority: 0.8 })),
    ...zestawy.map((s) => ({ url: `${adres}/zestaw/${s}`, priority: 0.8 })),
  ];
}

import type { Produkt } from "@/lib/produkt";
import { nazwaPelna } from "./formaty";

// JSON-LD „Product” (brief fazy 4): nazwa, zdjęcia, oferty (cena w PLN z groszy, dostępność ze stanu),
// aggregateRating tylko gdy produkt ma opinie.

const ADRES = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export function JsonLdProduktu({ produkt: p }: { produkt: Produkt }) {
  const url = new URL(p.href, ADRES).toString();
  const dane = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: nazwaPelna(p),
    description: p.opis ?? p.podtytul ?? undefined,
    image: p.zdjecia.map((z) => z.src),
    brand: { "@type": "Brand", name: "KOVA" },
    url,
    offers: p.warianty.map((w) => ({
      "@type": "Offer",
      sku: w.sku,
      price: (w.cena / 100).toFixed(2),
      priceCurrency: "PLN",
      availability: w.stan > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: w.wykonczenie ? `${url}?wykonczenie=${w.wykonczenie}` : url,
    })),
    aggregateRating:
      p.ocena !== null && p.liczbaOpinii > 0
        ? {
            "@type": "AggregateRating",
            ratingValue: p.ocena,
            reviewCount: p.liczbaOpinii,
            bestRating: 5,
          }
        : undefined,
  };
  return (
    <script
      type="application/ld+json"
      // Dane z bazy; „<” zamieniony, żeby tekst nie zamknął znacznika <script>.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(dane).replace(/</g, "\\u003c") }}
    />
  );
}

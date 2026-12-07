import type { Produkt } from "@/lib/produkt";
import { JsonLd } from "@/components/seo/JsonLd";
import { ADRES_STRONY, daneOkruszkow } from "@/lib/seo";
import { nazwaPelna } from "./formaty";
import { sciezkaProduktu } from "./OkruszkiProduktu";

// JSON-LD „Product” (brief fazy 4): nazwa, zdjęcia, oferty (cena w PLN z groszy, dostępność ze stanu),
// aggregateRating tylko gdy produkt ma opinie. Do tego BreadcrumbList jak okruszki na stronie.

export function JsonLdProduktu({ produkt: p }: { produkt: Produkt }) {
  const url = new URL(p.href, ADRES_STRONY).toString();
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
  const okruszki = daneOkruszkow(sciezkaProduktu(p.rodzaj), {
    etykieta: nazwaPelna(p),
    href: p.href,
  });
  return (
    <>
      <JsonLd dane={dane} />
      <JsonLd dane={okruszki} />
    </>
  );
}

// Dane strukturalne (schema.org) wspólne dla sklepu. Adres bazowy z NEXT_PUBLIC_SITE_URL.

export const ADRES_STRONY = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const pelny = (sciezka: string) => new URL(sciezka, ADRES_STRONY).toString();

/** Organization + WebSite — na stronie głównej. */
export function daneOrganizacji() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": pelny("/#organizacja"),
        name: "KOVA",
        url: pelny("/"),
        logo: pelny("/marka/logo-pelne-czarne.svg"),
      },
      {
        "@type": "WebSite",
        "@id": pelny("/#strona"),
        name: "KOVA",
        url: pelny("/"),
        inLanguage: "pl-PL",
        publisher: { "@id": pelny("/#organizacja") },
      },
    ],
  };
}

/** BreadcrumbList z okruszków (ścieżka + bieżąca strona). */
export function daneOkruszkow(
  sciezka: { etykieta: string; href: string }[],
  biezaca: { etykieta: string; href: string },
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [...sciezka, biezaca].map((o, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: o.etykieta,
      item: pelny(o.href),
    })),
  };
}

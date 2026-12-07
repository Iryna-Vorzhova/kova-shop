import type { MetadataRoute } from "next";

// Strony prywatne i robocze mają też noindex w metadanych; tu dodatkowo nie zapraszamy robotów.
export default function robots(): MetadataRoute.Robots {
  const adres = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api", "/konto", "/checkout", "/koszyk", "/zamowienie", "/styleguide"],
    },
    sitemap: `${adres}/sitemap.xml`,
  };
}

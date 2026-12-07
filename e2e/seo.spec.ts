import { expect, test } from "@playwright/test";

// Faza 9 — SEO: robots.txt, sitemap.xml, adresy kanoniczne, obrazek Open Graph i JSON-LD.

const PUBLICZNE = [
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
  "/produkt/kova-kettlebell-16",
  "/zestaw/performance",
];

test.describe("SEO", () => {
  test.skip(({ isMobile }) => isMobile, "Te same dane na każdym ekranie — wystarczy desktop");

  test("robots.txt nie wpuszcza do stron prywatnych i wskazuje mapę strony", async ({
    request,
  }) => {
    const tekst = await (await request.get("/robots.txt")).text();
    for (const s of ["/admin", "/konto", "/checkout", "/koszyk", "/api"])
      expect(tekst).toContain(`Disallow: ${s}`);
    expect(tekst).toMatch(/Sitemap: https?:\/\/.+\/sitemap\.xml/);
  });

  test("sitemap.xml ma strony publiczne i produkty, bez stron prywatnych", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    const adresy = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    for (const s of PUBLICZNE) expect(adresy).toContain(s === "/" ? "/" : s);
    expect(adresy.filter((a) => a.startsWith("/produkt/")).length).toBeGreaterThanOrEqual(5);
    expect(adresy.filter((a) => /^\/(admin|konto|checkout|koszyk)/.test(a))).toEqual([]);
  });

  for (const s of PUBLICZNE) {
    test(`${s}: tytuł, opis, adres kanoniczny i obrazek OG`, async ({ page }) => {
      await page.goto(s);
      await expect(page).toHaveTitle(/KOVA/);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{30,}/);
      const kanoniczny = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(kanoniczny, "adres kanoniczny").toMatch(/^https?:\/\//);
      expect(new URL(kanoniczny!).pathname.replace(/\/$/, "") || "/").toBe(s);
      await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute(
        "content",
        /^https?:\/\//,
      );
      await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
    });
  }

  test("JSON-LD: Organization na Home, Product i BreadcrumbList na stronie produktu", async ({
    page,
  }) => {
    const typy = async () =>
      (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap((t) => {
        const d = JSON.parse(t);
        return d["@graph"] ? d["@graph"].map((g: { "@type": string }) => g["@type"]) : [d["@type"]];
      });
    await page.goto("/");
    expect(await typy()).toEqual(expect.arrayContaining(["Organization", "WebSite"]));
    await page.goto("/produkt/kova-kettlebell-16");
    expect(await typy()).toEqual(expect.arrayContaining(["Product", "BreadcrumbList"]));
  });
});

import { expect, test, type Locator } from "@playwright/test";
import { naruszeniaDostepnosci, zrzut } from "./pomocnicy";

// Faza 4: strona produktu (/produkt/[slug]) i strona zestawu (/zestaw/[slug]).
const STRONY = [
  { adres: "/produkt/kova-kettlebell-16", nazwa: "pdp-16" },
  { adres: "/produkt/kova-kettlebell-8", nazwa: "pdp-8" }, // 1 zdjęcie
  { adres: "/produkt/mata-kova", nazwa: "pdp-mata" },
  { adres: "/zestaw/performance", nazwa: "zestaw-performance" },
  { adres: "/zestaw/starter", nazwa: "zestaw-starter" },
];

// Interakcje z klawiatury (fokus + Enter): sprawdzają też dostępność, a na desktopie omijają
// przezroczystą nakładkę nawigacji, która przechwytuje kliknięcia myszą (Naglowek.tsx — zgłoszone w raporcie).
async function nacisnij(l: Locator) {
  await l.focus();
  await l.press("Enter");
}

test.describe("strona produktu", () => {
  test.beforeEach(async ({ context, baseURL }) => {
    // Zgoda już wybrana — baner nie zasłania zrzutów (baner ma własny test).
    await context.addCookies([{ name: "kova_zgoda", value: "odrzucona", url: baseURL! }]);
  });

  for (const s of STRONY) {
    test(`${s.adres}: status, h1, dostępność`, async ({ page }) => {
      const odpowiedz = await page.goto(s.adres);
      expect(odpowiedz?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      // Product + BreadcrumbList (faza 9).
      await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(2);
      expect(await naruszeniaDostepnosci(page)).toEqual([]);
    });

    test(`${s.adres}: zrzut`, async ({ page }, testInfo) => {
      await page.goto(s.adres);
      await zrzut(page, s.nazwa, testInfo.project.name);
    });
  }

  test("zmiana wykończenia zmienia wariant i adres", async ({ page }) => {
    // .first(): w trakcie strumieniowania w DOM może być jeszcze zastępczy kafel zakupu (Suspense).
    await page.goto("/produkt/kova-kettlebell-16");
    const zakup = page.locator("main form").first();
    const przed = await zakup.locator('input[name="wariant"]').inputValue();
    await expect(page.getByText("Wykończenie: Czarny mat").first()).toBeVisible();

    await nacisnij(page.getByRole("link", { name: "Surowa stal" }));
    await expect(page.getByText("Wykończenie: Surowa stal").first()).toBeVisible();
    await expect(page).toHaveURL(/\?wykonczenie=surowa-stal/);
    await expect(page.getByRole("link", { name: "Surowa stal" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(await zakup.locator('input[name="wariant"]').inputValue()).not.toBe(przed);

    // Link do skopiowania: po wejściu z adresu wybrane jest to samo wykończenie.
    await page.goto("/produkt/kova-kettlebell-16?wykonczenie=kredowa-biel");
    await expect(page.getByText("Wykończenie: Kredowa biel").first()).toBeVisible();
  });

  test("wybór wagi to linki do innych produktów", async ({ page }) => {
    await page.goto("/produkt/kova-kettlebell-16");
    const wagi = page.getByRole("list", { name: "Waga", exact: true });
    await expect(wagi.getByRole("link", { name: "16 kg" })).toHaveAttribute("aria-current", "page");
    await expect(wagi.getByRole("link", { name: "8 kg" })).toHaveAttribute(
      "href",
      "/produkt/kova-kettlebell-8",
    );
  });

  test("„Dodaj do koszyka” podbija licznik w nawigacji", async ({ page }, testInfo) => {
    await page.goto("/produkt/kova-kettlebell-12");
    const koszyk = page
      .getByRole("link", { name: /Koszyk/ })
      .filter({ visible: true })
      .first();
    const przed = Number((await koszyk.textContent())?.match(/\d+/)?.[0] ?? 0);
    await nacisnij(
      page
        .locator("main form")
        .first()
        .getByRole("button", { name: /Dodaj do koszyka/ }),
    );
    await expect(page.getByText("Dodano do koszyka.")).toBeVisible();
    await expect(koszyk).toContainText(String(przed + 1));
    testInfo.annotations.push({ type: "koszyk", description: `${przed} → ${przed + 1}` });
  });

  test("galeria: miniatury i strzałki (desktop)", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "miniatury tylko na desktopie");
    await page.goto("/produkt/kova-kettlebell-16");
    const galeria = page.getByRole("region", { name: /Zdjęcia:/ });
    const wstecz = galeria.getByRole("button", { name: "Poprzednie zdjęcie" }).first();
    await expect(wstecz).toBeDisabled();
    await nacisnij(galeria.getByRole("button", { name: "Następne zdjęcie" }).first());
    // Strzałka w prawo, gdy galeria ma fokus.
    await page.keyboard.press("ArrowRight");
    await expect(wstecz).toBeEnabled();
  });

  test("pasek zakupu pojawia się po przewinięciu za przycisk", async ({ page }) => {
    await page.goto("/zestaw/performance");
    const pasek = page.getByRole("region", { name: /Pasek zakupu/, includeHidden: true });
    // Przez chwilę po załadowaniu w DOM jest też kopia ze strumienia (przed podmianą Suspense).
    await expect(pasek).toHaveCount(1);
    await expect(pasek).toHaveAttribute("inert", "");
    // Tuż za przycisk w hero (nie stała wysokość — niżej sekcje dochodzą strumieniem,
    // a nad stopką pasek się chowa).
    const przycisk = page.getByRole("button", { name: "Dodaj zestaw" }).first();
    const dol = await przycisk.evaluate((el) => el.getBoundingClientRect().bottom + window.scrollY);
    await page.evaluate((y) => window.scrollTo(0, y + 200), dol);
    await expect(pasek).not.toHaveAttribute("inert");
    await expect(
      pasek
        .getByRole("button", { name: "Dodaj" })
        .or(pasek.getByRole("button", { name: "Dodaj zestaw" }))
        .first(),
    ).toBeVisible();
  });

  test("zły slug i zły rodzaj → strona 404 z noindex", async ({ page }) => {
    // Next.js 16 z cacheComponents: adres spoza generateStaticParams najpierw wysyła powłokę
    // strony (status 200), a notFound() dopisuje stronę 404 i <meta name="robots" content="noindex">.
    // W dev status bywa 404, na produkcji 200 — sprawdzamy to, co widzi klient i wyszukiwarka
    // (decyzja I1 w docs/decyzje.md).
    for (const adres of [
      "/produkt/nie-ma-takiego",
      "/produkt/performance",
      "/zestaw/kova-kettlebell-16",
    ]) {
      const odpowiedz = await page.goto(adres);
      expect([200, 404], adres).toContain(odpowiedz?.status());
      await expect(page.getByRole("heading", { level: 1 }), adres).toContainText("Nic tu nie ma");
      await expect(page.locator('meta[name="robots"][content*="noindex"]'), adres).toHaveCount(1);
    }
  });
});

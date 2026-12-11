import { expect, test } from "@playwright/test";
import { naruszeniaDostepnosci, zrzut } from "./pomocnicy";

// Strony z fazy 3: status, jeden h1, układ sklepu, dostępność (axe), zrzut 1440 / 390.
const STRONY = [
  { adres: "/", nazwa: "home" },
  { adres: "/o-marce", nazwa: "o-marce" },
  { adres: "/pomoc/dostawa", nazwa: "pomoc-dostawa" },
  { adres: "/pomoc/gwarancja", nazwa: "pomoc-gwarancja" },
  { adres: "/pomoc/faq", nazwa: "pomoc-faq" },
  { adres: "/kontakt", nazwa: "kontakt" },
  { adres: "/polityka-prywatnosci", nazwa: "polityka-prywatnosci" },
  { adres: "/regulamin", nazwa: "regulamin" },
  { adres: "/tej-strony-nie-ma", nazwa: "404", status: 404 },
];

test.describe("strony treściowe", () => {
  test.beforeEach(async ({ context, baseURL }) => {
    // Zgoda już wybrana — baner nie zasłania zrzutów (baner ma własny test).
    await context.addCookies([{ name: "kova_zgoda", value: "odrzucona", url: baseURL! }]);
  });

  for (const s of STRONY) {
    test(`${s.adres}: status, h1, układ i dostępność`, async ({ page }) => {
      const odpowiedz = await page.goto(s.adres);
      expect(odpowiedz?.status()).toBe(s.status ?? 200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("main#tresc")).toBeVisible();
      await expect(page.locator("footer")).toBeVisible();
      expect(await naruszeniaDostepnosci(page)).toEqual([]);
    });

    test(`${s.adres}: zrzut`, async ({ page }, testInfo) => {
      await page.goto(s.adres);
      await zrzut(page, s.nazwa, testInfo.project.name);
    });
  }
});

test.describe("baner cookie", () => {
  test("pokazuje się raz, „Odrzuć” zapamiętuje wybór", async ({ page }) => {
    await page.goto("/");
    const baner = page.getByRole("region", { name: "Pliki cookie" });
    await expect(baner).toBeVisible();
    await expect(baner.getByRole("button", { name: /Odrzuć/ })).toBeVisible();
    await expect(baner.getByRole("button", { name: /Akceptuj/ })).toBeVisible();
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await baner.getByRole("button", { name: /Odrzuć/ }).click();
    await expect(baner).toBeHidden();
    await page.reload();
    await expect(page.getByRole("region", { name: "Pliki cookie" })).toBeHidden();
  });
});

test.describe("nawigacja", () => {
  test("treść strony da się kliknąć myszą, panel Sklep zamyka klik w tło", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "panel Sklep jest tylko na desktopie");
    await page.goto("/o-marce");
    // Regresja z fazy 3: ukryta nakładka panelu Sklep łapała kliknięcia na całej stronie.
    await page.getByRole("main").getByRole("link").first().click({ trial: true });

    const sklep = page.getByRole("navigation", { name: "Główna" }).getByRole("button", {
      name: "Sklep",
    });
    await sklep.click();
    await expect(sklep).toHaveAttribute("aria-expanded", "true");
    await page.mouse.click(10, 700);
    await expect(sklep).toHaveAttribute("aria-expanded", "false");
  });

  test("przy przewijaniu zostaje u góry okna, pasek informacyjny odjeżdża", async ({
    page,
  }, testInfo) => {
    // Figma: „PDP — po przewinięciu” — pigułka 24 px (desktop) / 16 px (mobile) od góry okna.
    const odGory = testInfo.project.name === "desktop" ? 24 : 16;
    await page.goto("/o-marce");
    const nawigacja = page.getByRole("navigation", { name: "Główna" }).locator("visible=true");
    // Przed przewinięciem: pod paskiem informacyjnym (32 px).
    expect((await nawigacja.boundingBox())?.y).toBeCloseTo(32 + odGory, 0);
    // Na samym dole (nad stopką) wciąż widoczna, przy górnej krawędzi okna.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(nawigacja).toBeInViewport();
    await expect.poll(async () => (await nawigacja.boundingBox())?.y).toBeCloseTo(odGory, 0);
  });
});

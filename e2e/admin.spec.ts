import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { SESJA_ADMINA, SESJA_KONTA, naruszeniaDostepnosci, zrzut } from "./pomocnicy";

// Faza 8 — panel admina. Gość: zawsze. Konto bez roli i admin: tylko z kontami testowymi
// (KOVA_E2E_* i KOVA_E2E_ADMIN_* z .env.local; scripts/konto-testowe.mjs i admin-testowe.mjs).
// Testy admina niczego nie zapisują (bez klikania „Zapisz” i zmiany statusów na bazie produkcyjnej).

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const KONTO = process.env.KOVA_E2E_EMAIL && process.env.KOVA_E2E_HASLO;
const ADMIN = process.env.KOVA_E2E_ADMIN_EMAIL && process.env.KOVA_E2E_ADMIN_HASLO;

test.describe("panel admina — gość", () => {
  test("logowanie zamiast panelu, bez indeksowania", async ({ page }, info) => {
    await page.goto("/admin/produkty");
    await expect(
      page.getByRole("heading", { name: "Zaloguj się. Tylko dla zespołu." }),
    ).toBeVisible();
    await expect(page.getByText("Ten sam formularz co dla klientów.")).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.getByRole("navigation", { name: "Panel admina" })).toHaveCount(0);
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "admin-logowanie", info.project.name);
  });

  test("sklep nie linkuje do panelu", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('a[href^="/admin"]')).toHaveCount(0);
  });
});

test.describe("panel admina — konto bez roli", () => {
  test.skip(!KONTO, "Brak KOVA_E2E_EMAIL / KOVA_E2E_HASLO");

  test("„Nie masz dostępu. Jeszcze.”", async ({ browser }, info) => {
    const kontekst = await browser.newContext({ ...info.project.use, storageState: SESJA_KONTA });
    const page = await kontekst.newPage();
    await page.goto("/admin/zamowienia");
    await expect(page.getByRole("heading", { name: "Nie masz dostępu. Jeszcze." })).toBeVisible();
    await expect(page.getByText("To konto nie ma roli admin.")).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Panel admina" })).toHaveCount(0);
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "admin-brak-dostepu", info.project.name);
    await kontekst.close();
  });
});

test.describe("panel admina — admin", () => {
  test.skip(!ADMIN, "Brak KOVA_E2E_ADMIN_EMAIL / KOVA_E2E_ADMIN_HASLO");
  test.describe.configure({ mode: "serial" });

  let page: Page;
  test.beforeAll(async ({ browser }, info) => {
    // Sesja powstaje w konto.setup.ts (po zebraniu testów) — bez niej konto admina się nie loguje.
    test.skip(!existsSync(SESJA_ADMINA), "Konto testowe admina nie loguje się");
    const kontekst = await browser.newContext({ ...info.project.use, storageState: SESJA_ADMINA });
    page = await kontekst.newPage();
  });
  test.afterAll(async () => page?.context().close());

  test("produkty: lista, szukanie i filtr", async ({}, info) => {
    await page.goto("/admin/produkty");
    await expect(page.getByRole("heading", { name: /^Produkty\. \d+ pozycj/ })).toBeVisible();
    await expect(page.getByRole("link", { name: "Produkty" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "admin-produkty", info.project.name);

    const lista = page.getByRole("region", { name: "Lista produktów" });
    await page.getByLabel("Szukaj").fill("kredowa 24");
    await expect(lista.getByRole("listitem")).toHaveCount(1);
    await expect(lista.getByText("Zostały 3")).toBeVisible();
    await page.getByLabel("Szukaj").fill("");
    await page.getByRole("button", { name: "Ukryte" }).click();
    await expect(page.getByRole("button", { name: "Ukryte" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("edycja produktu: pola, niezapisane zmiany, błędy bez zapisu", async ({}, info) => {
    await page.goto("/admin/produkty");
    await page.getByLabel("Szukaj").fill("16 czarny");
    await page
      .getByRole("region", { name: "Lista produktów" })
      .getByRole("link", { name: /Edytuj/ })
      .first()
      .click();
    await expect(
      page.getByRole("heading", { name: "Edytuj: KOVA Kettlebell 16 kg." }),
    ).toBeVisible();
    await expect(page.getByLabel("Slug (adres strony)")).toHaveValue("kova-kettlebell-16");
    await expect(page.getByLabel("Cena", { exact: true })).toHaveValue("519 zł");
    await expect(page.getByLabel("Waga")).toBeDisabled();
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "admin-edycja", info.project.name);

    // Zła cena → błąd pola, nic się nie zapisuje (walidacja przed zapisem).
    await page.getByLabel("Cena przed promocją (opcjonalnie)").fill("100 zł");
    await expect(page.getByText(/Niezapisane zmiany: cena przed promocją/)).toBeVisible();
    await page.getByRole("button", { name: "Zapisz" }).click();
    await expect(page.getByText("Cena przed promocją musi być wyższa niż cena.")).toBeVisible();
    await expect(page.getByText("Nic nie zostało zapisane.")).toBeVisible();
  });

  test("dodaj produkt: pusty formularz", async () => {
    await page.goto("/admin/produkty/nowy");
    await expect(page.getByRole("heading", { name: "Dodaj produkt." })).toBeVisible();
    await page.getByLabel("Nazwa").fill("KOVA Kettlebell");
    await page.getByLabel("Waga").selectOption("32");
    await page.getByLabel("Nazwa").fill("KOVA Kettlebell ");
    await expect(page.getByLabel("Slug (adres strony)")).toHaveValue("kova-kettlebell-32-kg");
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
  });

  test("zamówienia i szczegóły", async ({}, info) => {
    await page.goto("/admin/zamowienia");
    await expect(
      page.getByRole("heading", { name: /^Zamówienia\. \d+ do spakowania\./ }),
    ).toBeVisible();
    await expect(
      page.getByRole("combobox", { name: /Status zamówienia #KV-/ }).first(),
    ).toBeVisible();
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "admin-zamowienia", info.project.name);

    await page
      .getByRole("link", { name: /Szczegóły/ })
      .first()
      .click();
    await page.waitForURL(/admin.zamowienia.KV-/, { timeout: 30_000 });
    await expect(page.getByRole("heading", { name: /^Zamówienie #KV-\d+\./ })).toBeVisible();
    await expect(page.getByLabel("Link do śledzenia")).toBeVisible();
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "admin-zamowienie", info.project.name);
  });
});

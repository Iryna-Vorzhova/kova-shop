import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { SESJA_KONTA, naruszeniaDostepnosci, zrzut } from "./pomocnicy";

// Faza 7 — konto. Ekrany gościa zawsze; Moje konto tylko z kontem testowym
// (KOVA_E2E_EMAIL / KOVA_E2E_HASLO — lokalnie z .env.local, przygotowane przez
// scripts/konto-testowe.mjs). Bez nich testy zalogowanej osoby są pomijane (np. w CI).

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const EMAIL = process.env.KOVA_E2E_EMAIL;
const HASLO = process.env.KOVA_E2E_HASLO;

test.describe("gość", () => {
  test("/konto przekierowuje na logowanie z powrotem", async ({ page }) => {
    await page.goto("/konto/plan");
    await expect(page).toHaveURL(/\/logowanie\?dalej=%2Fkonto%2Fplan$/);
  });

  test("rejestracja: teksty z Figmy, błędy pól, dostępność", async ({ page }, info) => {
    await page.goto("/rejestracja");
    await expect(page.getByRole("heading", { name: "Załóż konto. Zajmie minutę." })).toBeVisible();
    await expect(page.getByText("Minimum 8 znaków. Najlepiej całe zdanie.")).toBeVisible();
    await expect(page.getByText("Historia zamówień i szybka wymiana wagi")).toBeVisible();
    await expect(page.getByRole("link", { name: "Załóż konto" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "rejestracja", info.project.name);

    await page.getByRole("button", { name: "Załóż konto" }).click();
    await expect(page.getByText("Podaj poprawny adres e-mail.")).toBeVisible();
    await expect(page.getByText("Hasło musi mieć co najmniej 8 znaków.")).toBeVisible();
  });

  test("reset hasła i nowe hasło bez linku", async ({ page }, info) => {
    await page.goto("/reset-hasla");
    await expect(
      page.getByRole("heading", { name: "Nie pamiętasz hasła? Zdarza się." }),
    ).toBeVisible();
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "reset-hasla", info.project.name);

    await page.goto("/reset-hasla/nowe");
    await expect(page.getByText("Link wygasł albo już był użyty.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Wyślij nowy link →" })).toBeVisible();
  });
});

test.describe("Moje konto (konto testowe)", () => {
  test.skip(!EMAIL || !HASLO, "Brak KOVA_E2E_EMAIL / KOVA_E2E_HASLO");
  // Strony po kolei w jednej sesji (zalogowanej w konto.setup.ts).
  test.describe.configure({ mode: "serial" });

  let page: Page;
  test.beforeAll(async ({ browser }, info) => {
    // Kontekst z ustawieniami projektu (ekran, urządzenie) i sesją z e2e/konto.setup.ts.
    const kontekst = await browser.newContext({ ...info.project.use, storageState: SESJA_KONTA });
    page = await kontekst.newPage();
  });
  test.afterAll(async () => page.context().close());

  test("start i lista zamówień", async ({}, info) => {
    const mobile = info.project.name === "mobile";
    await page.goto("/konto");
    if (mobile) {
      await expect(page.getByText("Cześć, Anna. Co dziś robimy?")).toBeVisible();
      await expect(page.getByText("Ostatnie zamówienie")).toBeVisible();
      await expect(
        page
          .getByRole("navigation", { name: "Moje konto" })
          .getByRole("link", { name: "Dostawa i zwroty" }),
      ).toBeVisible();
    } else {
      await expect(page.getByRole("link", { name: "Zamówienia" })).toHaveAttribute(
        "aria-current",
        "page",
      );
    }
    // Rola klient: bez panelu admina.
    await expect(page.getByRole("link", { name: /Panel admina/ })).toHaveCount(0);
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "konto", info.project.name);

    await page.goto("/konto/zamowienia");
    await expect(
      page.getByRole("heading", { name: "Twoje zamówienia. 2 zamówienia." }),
    ).toBeVisible();
    await expect(page.getByText("Czas na cięższą wagę?")).toBeVisible();
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "konto-zamowienia", info.project.name);
  });

  test("szczegóły zamówienia i wymiana wagi", async ({}, info) => {
    await page.goto("/konto/zamowienia");
    await page
      .getByRole("link", { name: /Dostarczone/ })
      .first()
      .click();
    await expect(
      page.getByRole("heading", { name: /Zamówienie #KV-\d+\. Dostarczone\./ }),
    ).toBeVisible();
    await expect(page.getByText(/Zostało \d+ dni\./)).toBeVisible();
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "konto-zamowienie", info.project.name);

    await page.getByRole("link", { name: "Wymień wagę" }).click();
    await expect(page.getByRole("heading", { name: "Na jaką wagę wymieniamy?" })).toBeVisible();
    await page.getByRole("button", { name: "Zgłoś wymianę" }).click();
    await expect(page.getByText("Wybierz nową wagę.")).toBeVisible();
    const waga12 = page.getByRole("radio", { name: "12 kg" });
    await waga12.click();
    await expect(waga12).toHaveAttribute("aria-checked", "true");
    await page.waitForTimeout(300); // przejście kolorów segmentu (200 ms) przed axe
    await expect(page.getByText(/^Za 12 kg zwrócimy ci \d+ zł różnicy/)).toBeVisible();
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "konto-wymiana", info.project.name);
  });

  test("plan 30 dni i dane konta", async ({}, info) => {
    await page.goto("/konto/plan");
    await expect(
      page.getByRole("heading", { name: "Pierwsze 30 dni. Trening 6 z 12." }),
    ).toBeVisible();
    await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "5");
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "konto-plan", info.project.name);

    await page.goto("/konto/dane");
    await expect(page.getByLabel("Imię i nazwisko")).toHaveValue("Anna Nowak");
    await expect(page.getByLabel("Domyślny adres dostawy")).toHaveValue(
      "ul. Długa 5/2, 00-950 Warszawa",
    );
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "konto-dane", info.project.name);

    await page.getByLabel("Domyślny adres dostawy").fill("Długa 5");
    await page.getByRole("button", { name: "Zapisz zmiany" }).click();
    await expect(
      page.getByText("Wpisz adres tak: ulica i numer, kod pocztowy, miasto."),
    ).toBeVisible();
  });

  test("kasa z danymi z konta", async () => {
    await page.goto("/checkout");
    // Pusty koszyk przekierowuje z kasy — wtedy nie ma czego sprawdzać.
    if (!page.url().includes("/checkout")) return;
    await expect(page.getByText("Kupujesz bez zakładania konta.")).toHaveCount(0);
  });
});

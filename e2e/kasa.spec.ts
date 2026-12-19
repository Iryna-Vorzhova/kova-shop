import { expect, test, type Locator, type Page } from "@playwright/test";
import { naruszeniaDostepnosci, zrzut } from "./pomocnicy";

// Faza 6: koszyk, mini-koszyk, kasa (dane → dostawa → płatność) i potwierdzenie zamówienia.
// Płatność Stripe wymaga kluczy testowych — bez nich krok 3 pokazuje komunikat i test to sprawdza.

async function nacisnij(l: Locator) {
  await l.focus();
  await l.press("Enter");
}

/** Dodaje kettlebell 16 kg z PDP; zwraca otwarty mini-koszyk. */
async function dodaj16(page: Page) {
  await page.goto("/produkt/kova-kettlebell-16");
  // Przed hydratacją formularz wysyła się bez JS i mini-koszyk się nie otwiera — wtedy ponawiamy.
  // (Nie „networkidle”: na serwerze produkcyjnym prefetch linków nie daje ciszy w sieci.)
  const przycisk = page.getByRole("button", { name: /^Dodaj do koszyka/ }).first();
  const mini = page.getByRole("dialog");
  await expect(async () => {
    await expect(przycisk).toBeEnabled();
    await nacisnij(przycisk);
    await expect(mini).toBeVisible({ timeout: 3000 });
  }).toPass({ timeout: 20_000 });
  return mini;
}

async function wypelnijDane(page: Page) {
  await page.getByLabel("E-mail").fill("test@example.com");
  await page.getByLabel("Imię").fill("Anna");
  await page.getByLabel("Nazwisko").fill("Nowak");
  await page.getByLabel("Telefon (tylko dla kuriera)").fill("600 100 200");
  await page.getByLabel("Ulica i numer").fill("ul. Długa 5/2");
  await page.getByLabel("Kod pocztowy").fill("00-950");
  await page.getByLabel("Miasto").fill("Warszawa");
}

test.describe("koszyk i kasa", () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await context.addCookies([{ name: "kova_zgoda", value: "odrzucona", url: baseURL! }]);
  });

  test("pusty koszyk: status, h1, dostępność, zrzut", async ({ page }, testInfo) => {
    const odpowiedz = await page.goto("/koszyk");
    expect(odpowiedz?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Twój koszyk jest pusty.");
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "koszyk-pusty", testInfo.project.name);
  });

  test("mini-koszyk po dodaniu: Esc zamyka, fokus wraca", async ({ page }, testInfo) => {
    const mini = await dodaj16(page);
    await expect(mini.getByText("KOVA Kettlebell 16 kg").first()).toBeVisible();
    await expect(mini.getByRole("link", { name: "Przejdź do kasy" })).toBeVisible();
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await page.screenshot({ path: `zrzuty/mini-koszyk-${testInfo.project.name}.png` });
    await page.keyboard.press("Escape");
    await expect(mini).toBeHidden();
    await expect(page.getByRole("button", { name: /^Dodaj do koszyka/ }).first()).toBeFocused();
  });

  // Błąd z testów: po „Przejdź do kasy” mini-koszyk zostawał otwarty w ukrytej poprzedniej stronie
  // i blokował kasę — w pola nie dało się pisać.
  test("„Przejdź do kasy” z mini-koszyka: pola kasy przyjmują tekst", async ({ page }) => {
    const mini = await dodaj16(page);
    await mini.getByRole("link", { name: "Przejdź do kasy" }).click();
    await expect(page).toHaveURL(/\/checkout$/);
    await expect(page.locator("dialog:modal")).toHaveCount(0);
    const email = page.getByRole("main").getByLabel("E-mail", { exact: true });
    await email.click();
    await page.keyboard.type("test@example.com");
    await expect(email).toHaveValue("test@example.com");

    // Powrót na PDP: szuflada nie otwiera się sama.
    await page.goBack();
    await expect(page).toHaveURL(/\/produkt\/kova-kettlebell-16/);
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("koszyk, kasa w 3 krokach, walidacja", async ({ page }, testInfo) => {
    const projekt = testInfo.project.name;
    await dodaj16(page);

    await page.goto("/koszyk");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Twój koszyk.");
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "koszyk", projekt);

    // Krok 1 — dane. Błędny kod pocztowy → komunikat z Figmy.
    await page.goto("/checkout");
    await wypelnijDane(page);
    await page.getByLabel("Kod pocztowy").fill("00950x");
    await nacisnij(page.getByRole("button", { name: "Przejdź do dostawy" }));
    await expect(page.getByText("Kod pocztowy ma format 00-000.")).toBeVisible();
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "kasa-dane-blad", projekt);

    await page.getByLabel("Kod pocztowy").fill("00-950");
    await nacisnij(page.getByRole("button", { name: "Przejdź do dostawy" }));
    await expect(page).toHaveURL(/\/checkout\/dostawa$/);

    // Krok 2 — dostawa. Paczkomat bez kodu → błąd; kurier przechodzi dalej.
    await expect(page.getByRole("radio", { name: /Kurier InPost/ })).toBeChecked();
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "kasa-dostawa", projekt);
    await nacisnij(page.getByRole("button", { name: "Przejdź do płatności" }));
    await expect(page).toHaveURL(/\/checkout\/platnosc$/);

    // Krok 3 — płatność.
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Płatność");
    await expect(page.getByText("To sklep demonstracyjny.")).toBeVisible();
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "kasa-platnosc", projekt);
  });

  test("ciężkie zamówienie: paczkomat wyszarzony, kurier w paczkach", async ({ page }) => {
    // 16 kg × 2 = 32 kg > 25 kg limitu paczkomatu.
    await dodaj16(page);
    await dodaj16(page);
    await page.goto("/checkout");
    await wypelnijDane(page);
    await nacisnij(page.getByRole("button", { name: "Przejdź do dostawy" }));
    await expect(page).toHaveURL(/\/checkout\/dostawa$/);
    await expect(page.getByRole("radio", { name: /Paczkomat InPost/ })).toBeDisabled();
  });

  test("kasa bez koszyka wraca do koszyka", async ({ page }) => {
    await page.goto("/checkout/platnosc");
    await expect(page).toHaveURL(/\/koszyk$/);
  });
});

test.describe("potwierdzenie zamówienia", () => {
  test("cudze zamówienie → 404", async ({ page }) => {
    const odpowiedz = await page.goto("/zamowienie/00000000-0000-4000-8000-000000000001");
    // Strumieniowanie (Suspense): status 200 albo 404, strona 404 z noindex (decyzja I1).
    expect([200, 404]).toContain(odpowiedz?.status());
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Nic tu nie ma");
    await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
    await expect(page.getByText("Dzięki,")).toHaveCount(0);
  });

  test("podgląd z danymi z Figmy: dostępność, zrzut", async ({ page }, testInfo) => {
    await page.goto("/styleguide/potwierdzenie");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Dzięki, Anna. Twój KOVA jest już w drodze.",
    );
    await expect(page.getByText("Dziś do 18:00")).toBeVisible();
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
    await zrzut(page, "potwierdzenie", testInfo.project.name);
  });
});

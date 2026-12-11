import { expect, test, type Page } from "@playwright/test";
import { naruszeniaDostepnosci, zrzut } from "./pomocnicy";

// Faza 5: Dobór wagi (/dobierz-wage → /dobierz-wage/wynik).
// W CI nie ma klucza Anthropic, więc wynik liczą zapasowe reguły — ścieżka bez AI też jest testowana.

async function sprawdzKrok(page: Page, nazwa: string, projekt: string) {
  expect(await naruszeniaDostepnosci(page)).toEqual([]);
  await zrzut(page, nazwa, projekt);
}

test.describe("dobór wagi", () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await context.addCookies([{ name: "kova_zgoda", value: "odrzucona", url: baseURL! }]);
  });

  test("cała ścieżka: wstęp, 3 pytania, wynik, koszyk", async ({ page }, testInfo) => {
    const projekt = testInfo.project.name;
    const odpowiedz = await page.goto("/dobierz-wage");
    expect(odpowiedz?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Znajdźmy twoją wagę.");
    await sprawdzKrok(page, "dobor-1-wstep", projekt);

    await page.getByRole("button", { name: "Zaczynamy" }).click();

    // Pytanie 1: bez przycisku „Dalej” (Figma 1065:4235); fokus na nagłówku pytania.
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Jak często teraz trenujesz?");
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    await expect(page.getByRole("button", { name: "Dalej" })).toHaveCount(0);
    await sprawdzKrok(page, "dobor-2-pytanie-1", projekt);
    // Pytania 1–2: klik w odpowiedź od razu przechodzi dalej (poprawki po testach, decyzje P).
    await page.getByRole("radio", { name: "2–3 razy w tygodniu" }).click();

    // Pytanie 2: strzałki tylko zaznaczają (radiogroup), „← Wstecz” wraca z zachowaną odpowiedzią.
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Jakie masz doświadczenie z kettlebellem?",
    );
    await page.getByRole("radio", { name: "Żadne" }).focus();
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("radio", { name: "Kilka prób" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await page.keyboard.press("ArrowUp");
    await expect(page.getByRole("radio", { name: "Żadne" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Jakie masz doświadczenie z kettlebellem?",
    );
    await expect(page.getByRole("button", { name: "Dalej" })).toHaveCount(0);
    await sprawdzKrok(page, "dobor-3-pytanie-2", projekt);
    await page.getByRole("button", { name: "← Wstecz" }).click();
    await expect(page.getByRole("radio", { name: "2–3 razy w tygodniu" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    // Klik w zaznaczoną odpowiedź też przechodzi dalej (z zachowaną odpowiedzią w pytaniu 2).
    await page.getByRole("radio", { name: "2–3 razy w tygodniu" }).click();
    await expect(page.getByRole("radio", { name: "Żadne" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    // Klawiatura: Enter na odpowiedzi przechodzi dalej.
    await page.getByRole("radio", { name: "Żadne" }).press("Enter");

    // Pytanie 3 z polem na notatkę (zwinięte pod linkiem, żeby pytanie mieściło się na telefonie).
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Na czym zależy ci najbardziej?",
    );
    await page.getByRole("radio", { name: "Więcej siły" }).click();
    await page.getByRole("button", { name: "+ Coś, o czym warto wiedzieć? (opcjonalnie)" }).click();
    await page.getByLabel("Coś, o czym warto wiedzieć? (opcjonalnie)").fill("bolące kolano");
    await sprawdzKrok(page, "dobor-4-pytanie-3", projekt);
    await page.getByRole("button", { name: "Pokaż moją wagę" }).click();

    // Wynik (bez klucza: zapasowe reguły → 8 kg).
    await page.waitForURL("**/dobierz-wage/wynik");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Wybierz \d+ kg\./);
    await expect(
      page.getByText("To podpowiedź, nie porada medyczna.", { exact: false }),
    ).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await sprawdzKrok(page, "dobor-6-wynik", projekt);

    await page.getByRole("button", { name: /Dodaj \d+ kg do koszyka/ }).click();
    await expect(page.getByText("Dodano do koszyka.")).toBeVisible();
    // Faza 6: dodanie otwiera mini-koszyk (modal) — zamykamy go, zanim klikniemy dalej.
    const mini = page.getByRole("dialog");
    await expect(mini).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(mini).toBeHidden();

    await page.getByRole("link", { name: "↺ Zacznij od nowa" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Znajdźmy twoją wagę.");
  });

  test("wynik bez odpowiedzi wraca do wstępu", async ({ page }) => {
    await page.goto("/dobierz-wage/wynik");
    await page.waitForURL("**/dobierz-wage");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Znajdźmy twoją wagę.");
  });
});

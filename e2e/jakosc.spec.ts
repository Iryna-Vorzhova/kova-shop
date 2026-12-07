import { expect, test, type Page } from "@playwright/test";

// Faza 9 — ścieżka zakupu od strony głównej, obsługa klawiaturą i brak błędów w konsoli.

const STRONY = ["/", "/sklep", "/produkt/kova-kettlebell-16", "/zestaw/performance", "/o-marce"];

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([{ name: "kova_zgoda", value: "odrzucona", url: baseURL! }]);
});

/** Zbiera błędy z konsoli i wyjątki strony (bez ostrzeżeń). */
function bledy(page: Page) {
  const lista: string[] = [];
  page.on("pageerror", (e) => lista.push(`wyjątek: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") lista.push(`konsola: ${m.text()}`);
  });
  return lista;
}

test("od Home do kasy: kategoria → produkt → koszyk → dane", async ({ page }) => {
  const lista = bledy(page);
  await page.goto("/");
  await page
    .locator('main a[href="/sklep?kategoria=kettlebelle"]')
    .filter({ visible: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/sklep\?kategoria=kettlebelle$/);

  await page
    .locator('main a[href="/produkt/kova-kettlebell-16"]')
    .filter({ visible: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/produkt\/kova-kettlebell-16/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("KOVA Kettlebell");

  // Przed hydratacją formularz wysyła się bez JS — wtedy ponawiamy (jak w kasa.spec.ts).
  const mini = page.getByRole("dialog");
  await expect(async () => {
    await page
      .getByRole("button", { name: /^Dodaj do koszyka/ })
      .first()
      .click();
    await expect(mini).toBeVisible({ timeout: 3000 });
  }).toPass({ timeout: 20_000 });

  await mini.getByRole("link", { name: "Przejdź do kasy" }).click();
  await expect(page).toHaveURL(/\/checkout$/);
  await expect(page.getByLabel("E-mail", { exact: true })).toBeVisible();
  expect(lista).toEqual([]);
});

test("klawiatura: „Przejdź do treści” jest pierwszym elementem i przenosi do treści", async ({
  page,
}) => {
  await page.goto("/sklep");
  await page.keyboard.press("Tab");
  const pomin = page.getByRole("link", { name: "Przejdź do treści" });
  await expect(pomin).toBeFocused();
  await expect(pomin).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#tresc$/);
  // Następny Tab trafia już do treści strony, nie do nawigacji.
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => Boolean(document.activeElement?.closest("main")))).toBe(true);
});

test("klawiatura: widoczny fokus na linkach i przyciskach", async ({ page }) => {
  await page.goto("/");
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    const obrys = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return "brak";
      const s = getComputedStyle(el);
      return s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0
        ? "obrys"
        : s.boxShadow !== "none"
          ? "cień"
          : `brak (${el.tagName} ${el.textContent?.trim().slice(0, 30)})`;
    });
    expect(obrys).not.toMatch(/^brak/);
  }
});

for (const s of STRONY) {
  test(`${s}: bez błędów w konsoli`, async ({ page }) => {
    const lista = bledy(page);
    await page.goto(s);
    await page.waitForLoadState("load");
    await page.mouse.wheel(0, 4000);
    await page.waitForTimeout(500);
    expect(lista).toEqual([]);
  });
}

import { expect, test, type Page } from "@playwright/test";
import { naruszeniaDostepnosci, zrzut } from "./pomocnicy";

// Sklep (faza 4): status, jeden h1, axe, filtry i sortowanie w adresie, stan „brak wyników”,
// zrzuty 1440 / 390.

const BRAK_WYNIKOW = "/sklep?kategoria=zestawy&waga=24&wykonczenie=kredowa-biel";

/** Kafle produktów w siatce jako „<nazwa>, <cena>”, w kolejności z DOM. */
async function nazwyProduktow(page: Page) {
  return page.locator("main ul li > a:has(h2, h3)").evaluateAll((linki) =>
    linki.map((a) => {
      const nazwa = (a.querySelector("h2, h3") as HTMLElement).innerText.trim();
      const opis = [...a.querySelectorAll("p")].at(-1)?.textContent ?? "";
      return `${nazwa}, ${opis.split(" · ").at(-1)}`;
    }),
  );
}

/** Wejście na adres i czekanie na strumieniowaną siatkę (licznik albo stan pusty). */
async function otworz(page: Page, adres: string) {
  const odpowiedz = await page.goto(adres);
  await poPodmianie(page);
  await expect(page.getByText(/Wyświetlono \d+ z \d+|0 wyników/)).toBeVisible({ timeout: 15_000 });
  return odpowiedz;
}

/** Widok domyślny z powłoki (zastępstwo Suspense) zniknął — w DOM jest już właściwa siatka. */
async function poPodmianie(page: Page) {
  await expect(page.locator(".sklep-domyslny")).toHaveCount(0, { timeout: 15_000 });
}

/** Ceny w groszach z „Kettlebell 16 kg, 519 zł”. */
function ceny(nazwy: string[]) {
  return nazwy.map((n) => Number(n.split(", ").at(-1)!.replace(/\D/g, "")));
}

test.describe("sklep", () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await context.addCookies([{ name: "kova_zgoda", value: "odrzucona", url: baseURL! }]);
  });

  test("status, h1, okruszki i dostępność", async ({ page }) => {
    const odpowiedz = await page.goto("/sklep");
    expect(odpowiedz?.status()).toBe(200);
    await poPodmianie(page);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toContainText("Sklep.");
    await expect(page).toHaveTitle(/Sklep/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/sklep$/);
    await expect(page.getByText(/Wyświetlono \d+ z \d+ produktów/)).toBeVisible();
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
  });

  test("filtr kategorii zawęża listę (także z wklejonego adresu)", async ({ page }) => {
    await otworz(page, "/sklep");
    const wszystkie = await nazwyProduktow(page);
    expect(wszystkie.length).toBeGreaterThan(3);

    // Klawiatura zamiast myszy: na desktopie niewidoczna nakładka nawigacji przechwytuje
    // kliknięcia (błąd w układzie — zgłoszony w raporcie fazy 4).
    await page
      .getByRole("group", { name: "Rodzaj" })
      .getByRole("link", { name: "Zestawy" })
      .press("Enter");
    await expect(page).toHaveURL(/kategoria=zestawy/, { timeout: 15_000 });
    await expect(
      page.getByRole("group", { name: "Rodzaj" }).getByRole("link", { name: "Zestawy" }),
    ).toHaveAttribute("aria-current", "true");
    await expect
      .poll(async () => (await nazwyProduktow(page)).every((n) => /zestaw/i.test(n)), {
        timeout: 15_000,
      })
      .toBe(true);
    const zestawy = await nazwyProduktow(page);
    expect(zestawy.length).toBeGreaterThan(0);
    expect(zestawy.length).toBeLessThan(wszystkie.length);
    expect(zestawy.every((n) => /zestaw/i.test(n))).toBe(true);
    await expect(
      page.getByText(`Wyświetlono ${zestawy.length} z ${wszystkie.length} produktów`),
    ).toBeVisible();

    // Ten sam adres wklejony od nowa daje ten sam wynik.
    await otworz(page, "/sklep?kategoria=zestawy");
    expect(await nazwyProduktow(page)).toEqual(zestawy);
  });

  test("sortowanie po cenie zmienia kolejność", async ({ page }) => {
    await otworz(page, "/sklep?kategoria=kettlebelle");
    const popularne = await nazwyProduktow(page);

    await otworz(page, "/sklep?kategoria=kettlebelle&sortuj=cena-malejaco");
    const malejaco = await nazwyProduktow(page);
    expect(malejaco).not.toEqual(popularne);
    const c = ceny(malejaco);
    expect(c).toEqual([...c].sort((a, b) => b - a));

    // Zmiana w liście sortowania (z JS) wysyła formularz.
    const select = page.locator('select[name="sortuj"]:visible');
    await select.selectOption("cena-rosnaco");
    await expect(page).toHaveURL(/sortuj=cena-rosnaco/, { timeout: 15_000 });
    await expect(page).toHaveURL(/kategoria=kettlebelle/);
    await expect
      .poll(
        async () => {
          const r = ceny(await nazwyProduktow(page));
          return r.join() === [...r].sort((a, b) => a - b).join() && r.length === c.length;
        },
        { timeout: 15_000 },
      )
      .toBe(true);
  });

  test("brak wyników pokazuje stan pusty", async ({ page }) => {
    const odpowiedz = await page.goto(BRAK_WYNIKOW);
    expect(odpowiedz?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { name: "Nic nie pasuje do tych filtrów." }),
    ).toBeVisible();
    await expect(page.getByText("0 wyników")).toBeVisible();
    await expect(page.getByRole("link", { name: /Usuń „24 kg”/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /Wyczyść wszystkie filtry/ })).toHaveAttribute(
      "href",
      "/sklep",
    );
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
  });

  test("zrzut", async ({ page }, testInfo) => {
    await page.goto("/sklep");
    await zrzut(page, "sklep", testInfo.project.name);
  });

  test("zrzut — brak wyników", async ({ page }, testInfo) => {
    await page.goto(BRAK_WYNIKOW);
    await zrzut(page, "sklep-brak-wynikow", testInfo.project.name);
  });
});

import { expect, test } from "@playwright/test";
import { naruszeniaDostepnosci, zrzut } from "./pomocnicy";

test.describe("/styleguide", () => {
  test("nie ma naruszeń dostępności (axe, WCAG 2.2 AA)", async ({ page }) => {
    await page.goto("/styleguide");
    expect(await naruszeniaDostepnosci(page)).toEqual([]);
  });

  test("zrzut całej strony", async ({ page }, testInfo) => {
    await page.goto("/styleguide");
    await zrzut(page, "styleguide", testInfo.project.name);
  });
});

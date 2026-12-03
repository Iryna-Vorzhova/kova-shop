import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("/styleguide", () => {
  test("nie ma naruszeń dostępności (axe, WCAG 2.2 AA)", async ({ page }) => {
    await page.goto("/styleguide");
    const wynik = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(wynik.violations.map((v) => `${v.id}: ${v.nodes.length}× — ${v.help}`)).toEqual([]);
  });

  test("zrzut całej strony", async ({ page }, testInfo) => {
    await page.goto("/styleguide");
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: `zrzuty/styleguide-${testInfo.project.name}.png`,
      fullPage: true,
    });
  });
});

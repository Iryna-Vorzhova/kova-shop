import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Kontrast zgodny z Figmą, ale poniżej 4,5:1 — czeka na decyzję (docs/decyzje.md, sekcja E).
// Każde inne naruszenie zatrzymuje test.
const ZNANE_DO_DECYZJI = [
  "line-through", // Segment wagi — Niedostępny (text/muted na Betonie, 3,66)
  "Trening 6", // Trening — kafel — Zablokowany (text/muted, 3,66)
  "Zablokowany",
  "Dostarczone", // Etap zamówienia — Przed (text/muted, 3,66)
  "<del", // Stara cena (text/muted na Kredzie, 3,93)
  "text-feedback-error-text", // feedback/error/text na feedback/error/surface (3,94)
];

test.describe("/styleguide", () => {
  test("nie ma naruszeń dostępności (axe, WCAG 2.2 AA)", async ({ page }) => {
    await page.goto("/styleguide");
    const wynik = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const nowe = wynik.violations.flatMap((v) =>
      v.nodes
        .filter(
          (n) =>
            !(
              v.id === "color-contrast" &&
              ZNANE_DO_DECYZJI.some((z) => (n.html + n.target.join(" ")).includes(z))
            ),
        )
        .map((n) => `${v.id}: ${n.target.join(" ")} — ${v.help}`),
    );
    expect(nowe).toEqual([]);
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

import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

/** Naruszenia WCAG 2.2 AA (axe). Wyjątków nie ma (decyzja N, kontrast). */
export async function naruszeniaDostepnosci(page: Page): Promise<string[]> {
  // Kontrast mierzony w połowie przejścia kolorów (np. „Dalej” z wyłączonego na aktywny) byłby fałszywym błędem.
  await page.waitForFunction(() =>
    document
      .getAnimations()
      .every((a) => !(a instanceof CSSTransition) || a.playState !== "running"),
  );
  const wynik = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  return wynik.violations.flatMap((v) =>
    v.nodes.map((n) => `${v.id}: ${n.target.join(" ")} — ${v.help}`),
  );
}

/** Zrzut całej strony do zrzuty/<nazwa>-<projekt>.png (po załadowaniu fontów i zdjęć). */
export async function zrzut(page: Page, nazwa: string, projekt: string) {
  await page.evaluate(() => document.fonts.ready);
  // Przewiń do końca i z powrotem, żeby załadować leniwe zdjęcia.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 50));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: `zrzuty/${nazwa}-${projekt}.png`, fullPage: true });
}

/** Sesja konta testowego (e2e/konto.setup.ts), wspólna dla projektów desktop i mobile. */
export const SESJA_KONTA = "test-results/.sesja-konta.json";
export const SESJA_ADMINA = "test-results/.sesja-admina.json";

import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

// Kontrast zgodny z Figmą, ale poniżej 4,5:1 — czeka na decyzję (docs/decyzje.md, sekcja E).
// Każde inne naruszenie zatrzymuje test.
const ZNANE_DO_DECYZJI = [
  "line-through", // Segment wagi — Niedostępny (text/muted na Betonie, 3,66)
  "Trening 6", // Trening — kafel — Zablokowany (text/muted, 3,66)
  "Zablokowany",
  "text-text-muted.p-m.border", // Trening — kafel — Zablokowany w siatce planu (selektor axe)
  "Dostarczone", // Etap zamówienia — Przed (text/muted, 3,66)
  "<del", // Stara cena (text/muted na Kredzie, 3,93)
  "text-feedback-error-text", // feedback/error/text na feedback/error/surface (3,94)
  // Moje konto (faza 7): nagłówki kolumn listy zamówień i druga część powitania — text/muted (3,66)
  "<span>Zamówienie</span>",
  "<span>Data</span>",
  "<span>Status</span>",
  "<span>Razem</span>",
  "Co dziś robimy?",
  // Panel admina (faza 8): nagłówki kolumn tabel — text/muted (3,66), jak w Moim koncie
  'w-75">Produkt<',
  'w-30">Cena<',
  'w-35">Stan<',
  'w-35">Status<',
  'w-31">Zamówienie<',
  'w-48">Klient<',
  'w-31">Data<',
  'w-25">Razem<',
];

/** Naruszenia WCAG 2.2 AA (axe) poza znanymi przypadkami z decyzji E1. */
export async function naruszeniaDostepnosci(page: Page): Promise<string[]> {
  const wynik = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  return wynik.violations.flatMap((v) =>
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

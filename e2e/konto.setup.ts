import { existsSync, rmSync } from "node:fs";
import { test as setup } from "@playwright/test";

// Jedno logowanie na przebieg testów (limit prób logowania: 10 na 10 minut z jednego IP).
// Sesję konta testowego zapisujemy do pliku i używają jej projekty desktop i mobile.

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

import { SESJA_ADMINA, SESJA_KONTA } from "./pomocnicy";

setup("logowanie na konto testowe", async ({ page }) => {
  const email = process.env.KOVA_E2E_EMAIL;
  const haslo = process.env.KOVA_E2E_HASLO;
  setup.skip(!email || !haslo, "Brak KOVA_E2E_EMAIL / KOVA_E2E_HASLO");
  await page.goto("/logowanie?dalej=%2Fkonto");
  const main = page.getByRole("main");
  await main.getByLabel("E-mail").fill(email ?? "");
  await page.getByPlaceholder("Wpisz hasło").fill(haslo ?? "");
  await main.getByRole("button", { name: "Zaloguj się" }).click();
  await page.waitForURL((u) => u.pathname === "/konto");
  await page.context().storageState({ path: SESJA_KONTA });
});

setup("logowanie na konto testowe admina", async ({ page }) => {
  const email = process.env.KOVA_E2E_ADMIN_EMAIL;
  const haslo = process.env.KOVA_E2E_ADMIN_HASLO;
  setup.skip(!email || !haslo, "Brak KOVA_E2E_ADMIN_EMAIL / KOVA_E2E_ADMIN_HASLO");
  await page.goto("/admin");
  const main = page.getByRole("main");
  await main.getByLabel("E-mail").fill(email ?? "");
  await main.getByLabel("Hasło", { exact: true }).fill(haslo ?? "");
  await main.getByRole("button", { name: "Zaloguj się" }).click();
  // Bez konta (scripts/admin-testowe.mjs nieuruchomiony) logowanie kończy się błędem —
  // wtedy testy admina są pomijane, a nie czerwone.
  rmSync(SESJA_ADMINA, { force: true });
  const zalogowano = await page
    .waitForURL((u) => u.pathname === "/admin/produkty", { timeout: 15_000 })
    .then(
      () => true,
      () => false,
    );
  setup.skip(
    !zalogowano,
    "Konto testowe admina nie loguje się — uruchom scripts/admin-testowe.mjs",
  );
  await page.context().storageState({ path: SESJA_ADMINA });
});

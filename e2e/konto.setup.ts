import { existsSync } from "node:fs";
import { test as setup } from "@playwright/test";

// Jedno logowanie na przebieg testów (limit prób logowania: 10 na 10 minut z jednego IP).
// Sesję konta testowego zapisujemy do pliku i używają jej projekty desktop i mobile.

if (existsSync(".env.local")) process.loadEnvFile(".env.local");

import { SESJA_KONTA } from "./pomocnicy";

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

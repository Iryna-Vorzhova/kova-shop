import "server-only";

import Stripe from "stripe";

// Stripe w trybie testowym (decyzja K). STRIPE_SECRET_KEY i STRIPE_WEBHOOK_SECRET tylko na serwerze
// (.env.local i sekrety Vercel). Bez klucza płatność jest niedostępna — strona pokazuje komunikat.

let klient: Stripe | null = null;

export function stripe(): Stripe | null {
  const klucz = process.env.STRIPE_SECRET_KEY;
  if (!klucz) return null;
  if (!klucz.startsWith("sk_test_") && process.env.KOVA_PLATNOSCI_PRODUKCYJNE !== "tak") {
    // Projekt demonstracyjny: zabezpieczenie przed przypadkowym kluczem produkcyjnym.
    throw new Error("STRIPE_SECRET_KEY musi być kluczem testowym (sk_test_…).");
  }
  klient ??= new Stripe(klucz, { maxNetworkRetries: 1, timeout: 15_000 });
  return klient;
}

export function sekretWebhooka(): string | null {
  return process.env.STRIPE_WEBHOOK_SECRET ?? null;
}

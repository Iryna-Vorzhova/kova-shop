"use client";

import { useSyncExternalStore } from "react";

// Czy w przeglądarce jest sesja Supabase (ciasteczko „sb-<projekt>-auth-token”, także w kawałkach .0/.1).
// Tylko do wyglądu nawigacji (adres ikony konta) — o dostępie decyduje serwer i RLS.

const WZOR = /(?:^|;\s*)sb-[^=]+-auth-token(?:\.\d+)?=/;

export function maSesje(ciasteczka: string): boolean {
  return WZOR.test(ciasteczka);
}

function subskrybuj(zmiana: () => void) {
  window.addEventListener("focus", zmiana);
  return () => window.removeEventListener("focus", zmiana);
}

export function useZalogowany(): boolean {
  return useSyncExternalStore(
    subskrybuj,
    () => maSesje(document.cookie),
    () => false,
  );
}

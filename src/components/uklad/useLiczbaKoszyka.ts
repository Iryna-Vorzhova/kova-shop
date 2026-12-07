"use client";

import { useSyncExternalStore } from "react";
import { ZDARZENIE_KOSZYKA, odczytajLiczbe } from "@/lib/koszyk-licznik";

// Liczba sztuk w koszyku dla nawigacji — z jawnego ciasteczka „kova_koszyk_liczba”.
// Po dodaniu produktu komponent wysyła zdarzenie „kova:koszyk” (ogloszZmianeKoszyka).

function subskrybuj(zmiana: () => void) {
  window.addEventListener(ZDARZENIE_KOSZYKA, zmiana);
  window.addEventListener("focus", zmiana);
  return () => {
    window.removeEventListener(ZDARZENIE_KOSZYKA, zmiana);
    window.removeEventListener("focus", zmiana);
  };
}

export function useLiczbaKoszyka(): number {
  return useSyncExternalStore(
    subskrybuj,
    () => odczytajLiczbe(document.cookie),
    () => 0,
  );
}

/** Wywołaj po udanym „Dodaj do koszyka”, żeby licznik w nawigacji się odświeżył. */
export function ogloszZmianeKoszyka() {
  window.dispatchEvent(new Event(ZDARZENIE_KOSZYKA));
}

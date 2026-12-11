"use client";

import { useState, type ChangeEvent, type ReactNode } from "react";

/**
 * Błąd pola znika, gdy tylko ktoś zacznie je poprawiać (uwagi z testów: czerwone komunikaty zostawały
 * pod poprawnie wpisanymi danymi aż do ponownego wysłania). Po kolejnym wysłaniu formularza błąd
 * z serwera znów jest pokazywany.
 */
export function useBladPola<E extends HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(
  blad: ReactNode,
  onChange?: (e: ChangeEvent<E>) => void,
) {
  const [poprawiane, ustawPoprawiane] = useState(false);
  return {
    blad: poprawiane ? undefined : blad,
    onChange: (e: ChangeEvent<E>) => {
      if (blad && !poprawiane) {
        ustawPoprawiane(true);
        e.currentTarget.form?.addEventListener("submit", () => ustawPoprawiane(false), {
          once: true,
        });
      }
      onChange?.(e);
    },
  };
}

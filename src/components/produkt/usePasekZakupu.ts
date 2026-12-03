"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Widoczność paska zakupu (Figma 1060:465): pasek pojawia się, gdy przycisk „Dodaj do koszyka”
 * w hero zniknie z ekranu, i chowa się, gdy na ekranie jest stopka.
 */
export function usePasekZakupu(
  przyciskHero: RefObject<Element | null>,
  stopka?: RefObject<Element | null>,
) {
  const [heroWidoczny, ustawHeroWidoczny] = useState(true);
  const [stopkaWidoczna, ustawStopkaWidoczna] = useState(false);

  useEffect(() => {
    const hero = przyciskHero.current;
    const dol = stopka?.current;
    const obserwator = new IntersectionObserver((wpisy) => {
      for (const w of wpisy) {
        if (w.target === hero) ustawHeroWidoczny(w.isIntersecting);
        if (w.target === dol) ustawStopkaWidoczna(w.isIntersecting);
      }
    });
    if (hero) obserwator.observe(hero);
    if (dol) obserwator.observe(dol);
    return () => obserwator.disconnect();
  }, [przyciskHero, stopka]);

  return !heroWidoczny && !stopkaWidoczna;
}

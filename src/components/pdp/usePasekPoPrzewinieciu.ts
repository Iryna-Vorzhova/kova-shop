"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Widoczność paska zakupu na PDP (Figma 1060:465): pasek pojawia się, gdy przycisk „Dodaj do koszyka”
 * w hero zniknie z ekranu W GÓRĘ (po przewinięciu za niego), i chowa się, gdy na ekranie jest stopka.
 * Różnica względem usePasekZakupu: na mobile przycisk jest na starcie pod krawędzią ekranu —
 * wtedy pasek ma się nie pokazywać.
 */
export function usePasekPoPrzewinieciu(przyciskHero: RefObject<Element | null>) {
  const [zaPrzyciskiem, ustawZaPrzyciskiem] = useState(false);
  const [stopkaWidoczna, ustawStopkaWidoczna] = useState(false);

  useEffect(() => {
    const hero = przyciskHero.current;
    const stopka = document.querySelector("footer");
    const obserwator = new IntersectionObserver((wpisy) => {
      for (const w of wpisy) {
        if (w.target === hero)
          ustawZaPrzyciskiem(!w.isIntersecting && w.boundingClientRect.bottom < 0);
        if (w.target === stopka) ustawStopkaWidoczna(w.isIntersecting);
      }
    });
    if (hero) obserwator.observe(hero);
    if (stopka) obserwator.observe(stopka);
    return () => obserwator.disconnect();
  }, [przyciskHero]);

  return zaPrzyciskiem && !stopkaWidoczna;
}

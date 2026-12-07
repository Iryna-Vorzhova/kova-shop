"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Widoczność paska zakupu na PDP (Figma 1060:465): pasek pojawia się, gdy przycisk „Dodaj do koszyka”
 * w hero zniknie z ekranu W GÓRĘ (po przewinięciu za niego), i chowa się, gdy na ekranie jest stopka.
 * Różnica względem usePasekZakupu: na mobile przycisk jest na starcie pod krawędzią ekranu —
 * wtedy pasek ma się nie pokazywać.
 *
 * Przycisk: pozycja przy przewijaniu (passive + requestAnimationFrame), nie IntersectionObserver —
 * ten nie zgłasza skoku „spod ekranu nad ekran” (kotwica, szybkie przewinięcie na mobile), bo stan
 * „niewidoczny” się nie zmienia. Stopka: IntersectionObserver (do niej nie da się przeskoczyć).
 */
export function usePasekPoPrzewinieciu(przyciskHero: RefObject<Element | null>) {
  const [zaPrzyciskiem, ustawZaPrzyciskiem] = useState(false);
  const [stopkaWidoczna, ustawStopkaWidoczna] = useState(false);

  useEffect(() => {
    const hero = przyciskHero.current;
    if (!hero) return;
    let klatka = 0;
    const sprawdz = () => {
      klatka = 0;
      ustawZaPrzyciskiem(hero.getBoundingClientRect().bottom < 0);
    };
    const przyPrzewijaniu = () => {
      if (!klatka) klatka = requestAnimationFrame(sprawdz);
    };
    sprawdz();
    window.addEventListener("scroll", przyPrzewijaniu, { passive: true });
    window.addEventListener("resize", przyPrzewijaniu, { passive: true });
    return () => {
      window.removeEventListener("scroll", przyPrzewijaniu);
      window.removeEventListener("resize", przyPrzewijaniu);
      if (klatka) cancelAnimationFrame(klatka);
    };
  }, [przyciskHero]);

  useEffect(() => {
    const stopka = document.querySelector("footer");
    if (!stopka) return;
    const obserwator = new IntersectionObserver(([w]) => ustawStopkaWidoczna(w.isIntersecting));
    obserwator.observe(stopka);
    return () => obserwator.disconnect();
  }, []);

  return zaPrzyciskiem && !stopkaWidoczna;
}

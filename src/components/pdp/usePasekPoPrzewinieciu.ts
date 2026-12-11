"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Widoczność paska zakupu na PDP (Figma 1060:465): pasek pojawia się, gdy przycisk „Dodaj do koszyka”
 * w hero zniknie z ekranu W GÓRĘ (po przewinięciu za niego), i zostaje do samego dołu strony —
 * także nad stopką (uwagi z testów: „pasek znika na dole, a mógłby zostać”). Na mobile przycisk
 * jest na starcie pod krawędzią ekranu — wtedy pasek się nie pokazuje.
 *
 * Pozycja przy przewijaniu (passive + requestAnimationFrame), nie IntersectionObserver — ten nie
 * zgłasza skoku „spod ekranu nad ekran” (kotwica, szybkie przewinięcie na mobile).
 * Strona z paskiem ma stały dolny odstęp, żeby pasek nie zasłaniał końca stopki.
 */
export function usePasekPoPrzewinieciu(przyciskHero: RefObject<Element | null>) {
  const [zaPrzyciskiem, ustawZaPrzyciskiem] = useState(false);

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

  // Odstęp pod stopką = wysokość paska + margines (mobile 64 + 16, desktop 72 + 24) + 8.
  // Od razu po wejściu na stronę, nie dopiero przy pokazaniu paska: przy skoku na sam dół (End)
  // pasek pojawiał się przed odstępem i na chwilę zasłaniał koniec stopki.
  useEffect(() => {
    if (!przyciskHero.current) return;
    document.body.style.paddingBottom = "var(--odstep-paska-zakupu, 104px)";
    return () => {
      document.body.style.paddingBottom = "";
    };
  }, [przyciskHero]);

  return zaPrzyciskiem;
}

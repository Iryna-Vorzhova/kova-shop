"use client";

import { useEffect, useState } from "react";

/**
 * true po zdarzeniu `load` strony (i po `opoznienie` ms). Dla zdjęć, których na starcie nie widać
 * (kolejne ujęcia hero, kolejne zdjęcia galerii w poziomym przewijaku) — nie konkurują wtedy
 * o łącze z najważniejszym zdjęciem (LCP). Lazy loading przeglądarki tu nie pomaga: przewijak
 * w bok jest „na ekranie”.
 */
export function usePoZaladowaniu(opoznienie = 0) {
  const [zaladowane, ustawZaladowane] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const gotowe = () => {
      t = setTimeout(() => ustawZaladowane(true), opoznienie);
    };
    if (document.readyState === "complete") gotowe();
    else window.addEventListener("load", gotowe, { once: true });
    return () => {
      window.removeEventListener("load", gotowe);
      if (t) clearTimeout(t);
    };
  }, [opoznienie]);
  return zaladowane;
}

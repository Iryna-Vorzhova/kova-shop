"use client";

import { useEffect, useState } from "react";

/**
 * true po zdarzeniu `load` strony. Dla zdjęć, których na starcie nie widać (kolejne ujęcia hero,
 * kolejne zdjęcia galerii w poziomym przewijaku) — nie konkurują wtedy o łącze z najważniejszym
 * zdjęciem (LCP). Lazy loading przeglądarki tu nie pomaga: przewijak w bok jest „na ekranie”.
 */
export function usePoZaladowaniu() {
  const [zaladowane, ustawZaladowane] = useState(false);
  useEffect(() => {
    const gotowe = () => ustawZaladowane(true);
    if (document.readyState === "complete") {
      const t = setTimeout(gotowe, 0);
      return () => clearTimeout(t);
    }
    window.addEventListener("load", gotowe, { once: true });
    return () => window.removeEventListener("load", gotowe);
  }, []);
  return zaladowane;
}

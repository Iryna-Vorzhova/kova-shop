"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";

// Wejście elementu przy pojawieniu się na ekranie: translateY → 0 i opacity 0 → 1, 500 ms ease-out, raz.
// Zamiast biblioteki motion (faza 9, wydajność): IntersectionObserver + przejście CSS
// ([data-wejscie] w globals.css). prefers-reduced-motion → element widoczny od razu, bez ruchu.

type Props = {
  children: ReactNode;
  /** Przesunięcie startowe w px (w dół). */
  przesuniecie: number;
  /** Opóźnienie w ms (np. kolejne kafle co 80 ms). */
  opoznienie?: number;
  /** Jaka część elementu ma być na ekranie (0–1). */
  prog?: number;
  jako?: "div" | "li";
  className?: string;
};

export function Wejscie({
  children,
  przesuniecie,
  opoznienie = 0,
  prog = 0.2,
  jako: Znacznik = "div",
  className,
}: Props) {
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null);
  const [widoczny, ustawWidoczny] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obserwator = new IntersectionObserver(
      ([w]) => {
        if (w.isIntersecting) {
          ustawWidoczny(true);
          obserwator.disconnect();
        }
      },
      { threshold: prog },
    );
    obserwator.observe(el);
    return () => obserwator.disconnect();
  }, [prog]);

  const styl = {
    "--wejscie-y": `${przesuniecie}px`,
    transitionDelay: opoznienie ? `${opoznienie}ms` : undefined,
  } as CSSProperties;

  return (
    <Znacznik
      ref={ref}
      data-wejscie={widoczny ? "tak" : "nie"}
      style={styl}
      className={cn(className)}
    >
      {children}
    </Znacznik>
  );
}

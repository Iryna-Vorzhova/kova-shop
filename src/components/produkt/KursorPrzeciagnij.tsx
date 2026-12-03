"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Kursor — przeciągnij” (967:3568).
// Własny kursor nad poziomym torem (Miejsca): szklane koło „← Przeciągnij →”. Wejście scale 0→1
// 200 ms, podąża za myszą z opóźnieniem, przy przeciąganiu scale 0.85.
// Tylko desktop (pointer: fine), pointer-events: none. Element dekoracyjny (aria-hidden).
// Użycie: wstaw jako dziecko kontenera toru (`relative`); kursor nasłuchuje na rodzicu.

type Props = {
  /** Np. „Przeciągnij”. */
  etykieta: string;
  /** Pokaż w przepływie, bez śledzenia myszy (styleguide). */
  statyczny?: boolean;
  className?: string;
};

function Kolo({ etykieta, className }: { etykieta: string; className?: string }) {
  return (
    <span
      className={cn(
        "flex size-28 items-center justify-center gap-xs rounded-pill text-text-on-image glass",
        className,
      )}
    >
      <span className="type-body-s leading-4">←</span>
      <span className="type-label">{etykieta}</span>
      <span className="type-body-s leading-4">→</span>
    </span>
  );
}

export function KursorPrzeciagnij({ etykieta, statyczny, className }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const [pozycja, ustawPozycje] = useState({ x: 0, y: 0 });
  const [widoczny, ustawWidoczny] = useState(false);
  const [wcisniety, ustawWcisniety] = useState(false);

  useEffect(() => {
    if (statyczny) return;
    const tor = el.current?.parentElement;
    if (!tor || !window.matchMedia("(pointer: fine)").matches) return;

    const poprzedniKursor = tor.style.cursor;
    tor.style.cursor = "none";

    function ruch(e: PointerEvent) {
      if (e.pointerType !== "mouse" || !tor) return;
      const r = tor.getBoundingClientRect();
      ustawPozycje({ x: e.clientX - r.left, y: e.clientY - r.top });
      ustawWidoczny(true);
    }
    const wyjscie = () => {
      ustawWidoczny(false);
      ustawWcisniety(false);
    };
    const wcisnij = () => ustawWcisniety(true);
    const pusc = () => ustawWcisniety(false);

    tor.addEventListener("pointermove", ruch);
    tor.addEventListener("pointerleave", wyjscie);
    tor.addEventListener("pointerdown", wcisnij);
    window.addEventListener("pointerup", pusc);
    return () => {
      tor.style.cursor = poprzedniKursor;
      tor.removeEventListener("pointermove", ruch);
      tor.removeEventListener("pointerleave", wyjscie);
      tor.removeEventListener("pointerdown", wcisnij);
      window.removeEventListener("pointerup", pusc);
    };
  }, [statyczny]);

  if (statyczny) {
    return (
      <div aria-hidden className={cn("pointer-events-none", className)}>
        <Kolo etykieta={etykieta} />
      </div>
    );
  }

  return (
    <div
      ref={el}
      aria-hidden
      className={cn(
        "pointer-events-none absolute top-0 left-0 z-20 hidden pointer-fine:block",
        // Opóźnienie podążania za myszą.
        "transition-transform duration-150 ease-out",
        className,
      )}
      style={{ transform: `translate(${pozycja.x}px, ${pozycja.y}px)` }}
    >
      <Kolo
        etykieta={etykieta}
        className={cn(
          "-translate-1/2 transition-[scale] duration-200 ease-out",
          !widoczny ? "scale-0" : wcisniety ? "scale-85" : "scale-100",
        )}
      />
    </div>
  );
}

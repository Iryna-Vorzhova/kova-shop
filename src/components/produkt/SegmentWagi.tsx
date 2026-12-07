"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Segment wagi” (1060:420).
// 72×48 (min. cel dotyku), promień 4. Aktywny = Żeliwo. Niedostępny = przekreślony, ale klikalny
// (rodzic pokazuje wtedy „Powiadom o dostępności”). Grupa = role="radiogroup", strzałki zmieniają wybór.

export type OpcjaWagi = { wartosc: string; etykieta: string; dostepna?: boolean };

type Props = {
  opcje: OpcjaWagi[];
  /** Nazwa grupy dla czytnika ekranu (aria-label). */
  etykieta: string;
  wartosc?: string;
  domyslnaWartosc?: string;
  onZmiana?: (wartosc: string) => void;
  /** Węższe segmenty (64 px) — w pasku zakupu na desktopie. */
  waskie?: boolean;
  className?: string;
};

export function WyborWagi({
  opcje,
  etykieta,
  wartosc,
  domyslnaWartosc,
  onZmiana,
  waskie,
  className,
}: Props) {
  const [wlasna, ustawWlasna] = useState(domyslnaWartosc);
  const biezaca = wartosc ?? wlasna;
  const przyciski = useRef<(HTMLButtonElement | null)[]>([]);
  const indeksBiezacej = opcje.findIndex((o) => o.wartosc === biezaca);
  const indeksFokusu = indeksBiezacej === -1 ? 0 : indeksBiezacej;

  function wybierz(i: number) {
    const opcja = opcje[i];
    if (!opcja) return;
    if (wartosc === undefined) ustawWlasna(opcja.wartosc);
    onZmiana?.(opcja.wartosc);
  }

  function klawisz(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const ruch: Record<string, number> = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
    };
    let cel: number | undefined;
    if (e.key in ruch) cel = (i + ruch[e.key] + opcje.length) % opcje.length;
    if (e.key === "Home") cel = 0;
    if (e.key === "End") cel = opcje.length - 1;
    if (cel === undefined) return;
    e.preventDefault();
    przyciski.current[cel]?.focus();
    wybierz(cel);
  }

  return (
    <div role="radiogroup" aria-label={etykieta} className={cn("flex flex-wrap gap-s", className)}>
      {opcje.map((o, i) => {
        const zaznaczona = o.wartosc === biezaca;
        const niedostepna = o.dostepna === false;
        return (
          <button
            key={o.wartosc}
            ref={(el) => {
              przyciski.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={zaznaczona}
            tabIndex={i === indeksFokusu ? 0 : -1}
            onClick={() => wybierz(i)}
            onKeyDown={(e) => klawisz(e, i)}
            className={cn(
              "flex h-12 shrink-0 cursor-pointer items-center justify-center rounded-control border type-label whitespace-nowrap transition-colors duration-200",
              waskie ? "w-16" : "w-18",
              zaznaczona
                ? "border-surface-inverse bg-surface-inverse text-text-inverse"
                : "border-border-default hover:border-border-strong hover:bg-surface-page",
              !zaznaczona && (niedostepna ? "text-text-secondary" : "text-text-primary"),
              niedostepna && "line-through",
            )}
          >
            {o.etykieta}
          </button>
        );
      })}
    </div>
  );
}

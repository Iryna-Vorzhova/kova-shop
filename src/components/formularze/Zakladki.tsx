"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Zakładki” (1092:625).
// Przełącznik widoków (Zaloguj się / Załóż konto). Aktywna zakładka: Kreda z obrysem na tle Beton.
// role="tablist", strzałki (oraz Home/End) zmieniają zakładkę. Etykiety jako właściwości.

export type Zakladka = {
  id: string;
  etykieta: ReactNode;
  /** Treść panelu (role="tabpanel"). Bez niej komponent jest samym przełącznikiem. */
  panel?: ReactNode;
};

type Props = {
  zakladki: Zakladka[];
  /** Nazwa listy zakładek dla czytnika ekranu. */
  etykieta?: string;
  /** Sterowanie z zewnątrz (opcjonalne). */
  aktywna?: string;
  domyslna?: string;
  onZmiana?: (id: string) => void;
  className?: string;
};

export function Zakladki({ zakladki, etykieta, aktywna, domyslna, onZmiana, className }: Props) {
  const prefiks = useId();
  const [wewnetrzna, setWewnetrzna] = useState(domyslna ?? zakladki[0]?.id);
  const biezaca = aktywna ?? wewnetrzna;
  const przyciski = useRef<(HTMLButtonElement | null)[]>([]);

  function wybierz(id: string) {
    setWewnetrzna(id);
    onZmiana?.(id);
  }

  function klawisz(e: KeyboardEvent<HTMLButtonElement>, indeks: number) {
    const ile = zakladki.length;
    let nowy: number | null = null;
    if (e.key === "ArrowRight") nowy = (indeks + 1) % ile;
    else if (e.key === "ArrowLeft") nowy = (indeks - 1 + ile) % ile;
    else if (e.key === "Home") nowy = 0;
    else if (e.key === "End") nowy = ile - 1;
    if (nowy === null) return;
    e.preventDefault();
    wybierz(zakladki[nowy].id);
    przyciski.current[nowy]?.focus();
  }

  const maPanele = zakladki.some((z) => z.panel !== undefined);

  return (
    <div className={cn("flex w-full flex-col gap-l", className)}>
      <div
        role="tablist"
        aria-label={etykieta}
        className="flex h-12 w-full gap-xs rounded-tile bg-surface-page p-xs"
      >
        {zakladki.map((z, i) => {
          const wybrana = z.id === biezaca;
          return (
            <button
              key={z.id}
              ref={(el) => {
                przyciski.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${prefiks}-zakladka-${z.id}`}
              aria-selected={wybrana}
              aria-controls={maPanele ? `${prefiks}-panel-${z.id}` : undefined}
              tabIndex={wybrana ? 0 : -1}
              onClick={() => wybierz(z.id)}
              onKeyDown={(e) => klawisz(e, i)}
              className={cn(
                "flex min-w-0 flex-1 cursor-pointer items-center justify-center rounded-control border type-label transition-colors duration-200",
                wybrana
                  ? "border-border-default bg-surface-card text-text-primary"
                  : "border-transparent text-text-secondary hover:text-text-primary",
              )}
            >
              {z.etykieta}
            </button>
          );
        })}
      </div>
      {maPanele &&
        zakladki.map((z) => (
          <div
            key={z.id}
            role="tabpanel"
            id={`${prefiks}-panel-${z.id}`}
            aria-labelledby={`${prefiks}-zakladka-${z.id}`}
            hidden={z.id !== biezaca}
            tabIndex={0}
          >
            {z.panel}
          </div>
        ))}
    </div>
  );
}

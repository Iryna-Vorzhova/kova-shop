"use client";

import { useState } from "react";
import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Licznik ilości” (1072:587).
// − liczba +, 120×40, przyciski 40×40. Minimum: przy 1 minus jest wyszarzony
// (usuwa się przez „Usuń”). Maks. = stan magazynu. aria-label na przyciskach.

type Props = {
  /** Nazwa grupy dla czytnika ekranu (np. nazwa produktu). */
  etykieta?: string;
  /** Sterowanie z zewnątrz (opcjonalne). */
  wartosc?: number;
  domyslna?: number;
  min?: number;
  /** Stan magazynu. */
  max?: number;
  onZmiana?: (ilosc: number) => void;
  etykietaMniej?: string;
  etykietaWiecej?: string;
  disabled?: boolean;
  className?: string;
};

const przycisk =
  "flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-control text-text-primary transition-colors duration-200 hover:bg-surface-page disabled:cursor-not-allowed disabled:text-text-muted disabled:hover:bg-transparent";

export function LicznikIlosci({
  etykieta,
  wartosc,
  domyslna = 1,
  min = 1,
  max = Infinity,
  onZmiana,
  etykietaMniej = "Mniej",
  etykietaWiecej = "Więcej",
  disabled,
  className,
}: Props) {
  const [wewnetrzna, setWewnetrzna] = useState(domyslna);
  const ilosc = wartosc ?? wewnetrzna;

  function zmien(nowa: number) {
    const ograniczona = Math.min(max, Math.max(min, nowa));
    setWewnetrzna(ograniczona);
    onZmiana?.(ograniczona);
  }

  return (
    <div
      role="group"
      aria-label={etykieta}
      className={cn(
        "inline-flex h-10 w-[120px] items-center rounded-control border border-border-default bg-surface-card",
        className,
      )}
    >
      <button
        type="button"
        aria-label={etykietaMniej}
        disabled={disabled || ilosc <= min}
        onClick={() => zmien(ilosc - 1)}
        className={przycisk}
      >
        <Ikona nazwa="remove" rozmiar={20} />
      </button>
      <output aria-live="polite" className="w-10 text-center type-label text-text-primary">
        {ilosc}
      </output>
      <button
        type="button"
        aria-label={etykietaWiecej}
        disabled={disabled || ilosc >= max}
        onClick={() => zmien(ilosc + 1)}
        className={przycisk}
      >
        <Ikona nazwa="add" rozmiar={20} />
      </button>
    </div>
  );
}

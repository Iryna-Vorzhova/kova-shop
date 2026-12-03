"use client";

import { useId, useState } from "react";
import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Sortowanie” (1052:1562).
// 240×40, promień 4, Geist Mono 12. Natywny <select> na mobile.
// Decyzja: natywny <select> także na desktopie — widoczne pole jest ostylowane jak w Figmie
// („Sortuj: …” + chevron), a przezroczysty select leży na nim. Listę opcji rysuje przeglądarka
// (pełna obsługa klawiatury i czytników), więc stanu „Otwarte” z Figmy nie odtwarzamy 1:1.

export type OpcjaSortowania = { wartosc: string; etykieta: string };

type Props = {
  opcje: OpcjaSortowania[];
  /** Tekst przed wybraną opcją, np. „Sortuj:”. Jest też nazwą pola dla czytnika. */
  etykieta: string;
  wartosc?: string;
  domyslnaWartosc?: string;
  onZmiana?: (wartosc: string) => void;
  name?: string;
  className?: string;
};

export function Sortowanie({
  opcje,
  etykieta,
  wartosc,
  domyslnaWartosc,
  onZmiana,
  name,
  className,
}: Props) {
  const id = useId();
  const [wlasna, ustawWlasna] = useState(domyslnaWartosc ?? opcje[0]?.wartosc ?? "");
  const biezaca = wartosc ?? wlasna;
  const wybrana = opcje.find((o) => o.wartosc === biezaca) ?? opcje[0];

  return (
    <div
      className={cn(
        "relative flex h-(--size-control) w-fit min-w-60 items-center justify-between gap-xs rounded-control border border-border-default bg-surface-card pr-s pl-m text-text-primary transition-colors duration-200",
        "hover:border-border-strong has-[select:focus-visible]:border-border-strong has-[select:focus-visible]:outline-2 has-[select:focus-visible]:outline-offset-2 has-[select:focus-visible]:outline-action-primary",
        className,
      )}
    >
      <label htmlFor={id} className="sr-only">
        {etykieta}
      </label>
      <span aria-hidden className="type-label whitespace-nowrap">
        {etykieta} {wybrana?.etykieta}
      </span>
      <Ikona nazwa="chevron-down" rozmiar={16} className="shrink-0" />
      <select
        id={id}
        name={name}
        value={biezaca}
        onChange={(e) => {
          if (wartosc === undefined) ustawWlasna(e.target.value);
          onZmiana?.(e.target.value);
        }}
        className="absolute inset-0 cursor-pointer appearance-none type-body-s opacity-0"
      >
        {opcje.map((o) => (
          <option key={o.wartosc} value={o.wartosc}>
            {o.etykieta}
          </option>
        ))}
      </select>
    </div>
  );
}

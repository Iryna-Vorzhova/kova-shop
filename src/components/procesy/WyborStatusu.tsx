"use client";

import { useState } from "react";
import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";
import { NAZWA_STATUSU, STATUSY, type StatusZamowienia } from "./zamowienie";

// Figma: 📒UI KIT → „Wybór statusu” (1126:682).
// Status zamówienia jako mała lista rozwijana w tabeli admina (natywny <select>).
// Kropka koduje etap. Zmiana zapisuje się od razu (onZmiana) — komunikat „Status zmieniony”
// pokazuje ekran admina. Min. 32 px wysokości.

const KROPKA: Record<StatusZamowienia, string> = {
  oplacone: "bg-text-secondary",
  spakowane: "bg-feedback-warning-text",
  wyslane: "bg-action-primary",
  dostarczone: "bg-feedback-success-text",
};

type Props = {
  /** aria-label, np. „Status zamówienia #KV-10482”. */
  etykieta: string;
  domyslnyStatus: StatusZamowienia;
  onZmiana?: (status: StatusZamowienia) => void;
  name?: string;
  disabled?: boolean;
  className?: string;
};

export function WyborStatusu({
  etykieta,
  domyslnyStatus,
  onZmiana,
  name,
  disabled,
  className,
}: Props) {
  const [status, setStatus] = useState(domyslnyStatus);
  return (
    <span className={cn("relative inline-flex items-center text-text-primary", className)}>
      <span
        aria-hidden
        className={cn("pointer-events-none absolute left-3 size-2 rounded-pill", KROPKA[status])}
      />
      <select
        aria-label={etykieta}
        name={name}
        disabled={disabled}
        value={status}
        onChange={(e) => {
          const nowy = e.target.value as StatusZamowienia;
          setStatus(nowy);
          onZmiana?.(nowy);
        }}
        className="min-h-8 cursor-pointer appearance-none rounded-pill border border-border-default bg-surface-card py-[6px] pr-8 pl-[28px] type-label disabled:cursor-not-allowed disabled:text-text-muted"
      >
        {STATUSY.map((s) => (
          <option key={s} value={s}>
            {NAZWA_STATUSU[s]}
          </option>
        ))}
      </select>
      <Ikona nazwa="chevron-down" rozmiar={16} className="pointer-events-none absolute right-s" />
    </span>
  );
}

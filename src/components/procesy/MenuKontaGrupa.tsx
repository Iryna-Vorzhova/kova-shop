"use client";

import { useId, useState, type ReactNode } from "react";
import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Menu konta — grupa” (1132:16762), stany Zwinięta / Rozwinięta.
// Klik rozwija listę podpozycji pod spodem; aria-expanded. Gdy jesteś na jednej z podstron,
// grupa jest rozwinięta (`rozwinieta` = true), a aktywna jest podpozycja.

type Props = {
  etykieta: string;
  /** Stan początkowy — ustaw true, gdy aktywna jest któraś podpozycja. */
  rozwinieta?: boolean;
  /** Podpozycje: <MenuKontaPodpozycja />. */
  children: ReactNode;
  className?: string;
};

export function MenuKontaGrupa({ etykieta, rozwinieta = false, children, className }: Props) {
  const [otwarta, setOtwarta] = useState(rozwinieta);
  const id = useId();
  return (
    <li className={cn("flex flex-col", className)}>
      <button
        type="button"
        aria-expanded={otwarta}
        aria-controls={id}
        onClick={() => setOtwarta((o) => !o)}
        className={cn(
          "flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-control pr-3 pl-m text-left type-body transition-colors duration-200",
          otwarta ? "text-text-primary" : "text-text-secondary hover:text-text-primary",
        )}
      >
        <span className="min-w-0 flex-1">{etykieta}</span>
        <Ikona nazwa={otwarta ? "chevron-up" : "chevron-down"} rozmiar={20} />
      </button>
      <ul id={id} hidden={!otwarta} className="flex flex-col">
        {children}
      </ul>
    </li>
  );
}

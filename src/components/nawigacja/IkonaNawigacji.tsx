import Link from "next/link";
import type { ComponentProps } from "react";
import { Ikona, type NazwaIkony } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Ikona nawigacji” (1015:1775).
// Ikona w pasku nawigacji (konto, koszyk). 40×40, ikona 24. Zawsze z aria-label.
// Licznik: tylko gdy koszyk > 0, Żeliwo + jasna cyfra, bez Iskry.
// Hover: tło Beton, Pressed: tło border/default, Focus: obrys 2 px border/strong.

export const klasyIkonyNawigacji =
  "relative inline-flex size-(--size-control) shrink-0 items-center justify-center rounded-control text-text-primary transition-colors duration-200 hover:bg-surface-page active:bg-border-default focus-visible:outline-border-strong focus-visible:-outline-offset-2";

export function Licznik({ liczba }: { liczba: number }) {
  return (
    <span
      aria-hidden
      className="absolute top-xs right-[2px] flex h-4 min-w-4 items-center justify-center rounded-pill bg-surface-inverse px-xs type-label text-[10px] tracking-normal text-text-inverse"
    >
      {liczba}
    </span>
  );
}

export function IkonaNawigacji({
  ikona,
  etykieta,
  licznik,
  className,
  ...linkProps
}: {
  ikona: NazwaIkony;
  /** Nazwa dla czytnika (ukryta wizualnie); widoczny licznik dołącza do nazwy, np. „Koszyk 2”. */
  etykieta: string;
  /** Liczba w koszyku — znaczek widoczny tylko, gdy > 0. */
  licznik?: number;
  className?: string;
} & Omit<ComponentProps<typeof Link>, "children" | "className">) {
  const pokaz = licznik !== undefined && licznik > 0;
  return (
    <Link {...linkProps} className={cn(klasyIkonyNawigacji, className)}>
      <span className="sr-only">{etykieta}</span>
      <Ikona nazwa={ikona} />
      {pokaz && <Licznik liczba={licznik} />}
    </Link>
  );
}

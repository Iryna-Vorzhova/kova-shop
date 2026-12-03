"use client";

import { useState, type ComponentProps } from "react";
import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Chip filtra” (1052:1538).
// Wysokość 32, pigułka. Aktywny = Żeliwo + × do usunięcia. Wiele chipów może być aktywnych
// naraz (OR w obrębie grupy). Disabled = brak produktów dla tej wartości. <button aria-pressed>.

type Props = Omit<ComponentProps<"button">, "children" | "onChange"> & {
  children: string;
  /** Sterowany stan. Bez niego chip pamięta stan sam (np. w styleguide). */
  aktywny?: boolean;
  domyslnieAktywny?: boolean;
  onZmiana?: (aktywny: boolean) => void;
};

export function ChipFiltra({
  children,
  aktywny,
  domyslnieAktywny = false,
  onZmiana,
  disabled,
  className,
  onClick,
  ...rest
}: Props) {
  const [wlasny, ustawWlasny] = useState(domyslnieAktywny);
  const wlaczony = aktywny ?? wlasny;

  return (
    <button
      type="button"
      aria-pressed={wlaczony}
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        if (aktywny === undefined) ustawWlasny(!wlaczony);
        onZmiana?.(!wlaczony);
      }}
      className={cn(
        "inline-flex h-8 cursor-pointer items-center gap-xs rounded-pill border px-m type-label whitespace-nowrap transition-colors duration-200",
        "disabled:cursor-not-allowed disabled:border-border-default disabled:text-text-muted disabled:opacity-60",
        wlaczony
          ? "border-surface-inverse bg-surface-inverse text-text-inverse"
          : "border-border-default text-text-primary enabled:hover:border-border-strong enabled:hover:bg-surface-page",
        className,
      )}
      {...rest}
    >
      {children}
      {wlaczony && <Ikona nazwa="close" rozmiar={14} />}
    </button>
  );
}

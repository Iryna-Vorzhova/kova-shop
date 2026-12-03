import Link from "next/link";
import type { ComponentProps } from "react";
import { Ikona, type NazwaIkony } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Menu — kategoria” (1015:1818).
// Nagłówek kategorii w panelu Sklep: H4 24 + ikona 24. Hover: tło Beton i strzałka.
// Meta (np. oszczędność) opcjonalna. Aktywny: kropka Iskry przed ikoną.

export const klasyPozycjiMenu =
  "rounded-control transition-colors duration-200 hover:bg-surface-page active:bg-border-default focus-visible:outline-border-strong focus-visible:-outline-offset-2";

export function MenuKategoria({
  etykieta,
  ikona,
  meta,
  aktywny,
  className,
  ...linkProps
}: {
  etykieta: string;
  ikona: NazwaIkony;
  meta?: string;
  aktywny?: boolean;
  className?: string;
} & Omit<ComponentProps<typeof Link>, "children" | "className">) {
  return (
    <Link
      {...linkProps}
      aria-current={aktywny ? "page" : undefined}
      className={cn(
        "group flex items-center gap-s px-s py-xs text-text-primary",
        klasyPozycjiMenu,
        className,
      )}
    >
      {aktywny && <span aria-hidden className="size-1 shrink-0 bg-action-primary" />}
      <Ikona nazwa={ikona} className="shrink-0" />
      <span className="type-h4 whitespace-nowrap">{etykieta}</span>
      {meta && (
        <span className="type-label tracking-normal whitespace-nowrap text-text-accent normal-case">
          {meta}
        </span>
      )}
      <Ikona
        nazwa="arrow-right"
        rozmiar={16}
        className="shrink-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 group-active:opacity-100"
      />
    </Link>
  );
}

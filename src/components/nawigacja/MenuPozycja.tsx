import Link from "next/link";
import type { ComponentProps } from "react";
import { formatujCene } from "@/lib/cena";
import { cn } from "@/lib/cn";
import { klasyPozycjiMenu } from "./MenuKategoria";

// Figma: 📒UI KIT → „Menu — pozycja” (1015:1840).
// Pozycja w panelu Sklep (waga + cena). Wcięcie 40 pod ikoną kategorii. Hover: tło Beton,
// cena w kolorze text/primary. Opcjonalna plakietka (Świt). Aktywny: kropka Iskry.

export function MenuPozycja({
  etykieta,
  cena,
  plakietka,
  aktywny,
  className,
  ...linkProps
}: {
  etykieta: string;
  /** Cena w groszach. */
  cena: number;
  plakietka?: string;
  aktywny?: boolean;
  className?: string;
} & Omit<ComponentProps<typeof Link>, "children" | "className">) {
  return (
    <Link
      {...linkProps}
      aria-current={aktywny ? "page" : undefined}
      className={cn(
        "group flex items-center justify-between gap-m py-1.5 pr-s pl-10 text-text-primary",
        klasyPozycjiMenu,
        className,
      )}
    >
      <span className="flex min-w-0 items-center gap-s">
        {aktywny && <span aria-hidden className="size-1 shrink-0 bg-action-primary" />}
        <span className="type-body-s">{etykieta}</span>
        {plakietka && (
          <span className="shrink-0 rounded-control bg-surface-highlight px-1.5 py-0.5 type-label text-[10px] whitespace-nowrap">
            {plakietka}
          </span>
        )}
      </span>
      <span className="shrink-0 type-label tracking-normal whitespace-nowrap text-text-secondary normal-case transition-colors duration-200 group-hover:text-text-primary group-active:text-text-primary">
        {formatujCene(cena)}
      </span>
    </Link>
  );
}

import Link from "next/link";
import type { ComponentProps, Ref } from "react";
import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Link nawigacji” (1015:1762).
// Link w pasku nawigacji: Geist Mono 12, wielkie litery, wysokość 32.
// Aktywny = bieżąca strona (kropka Iskry, aria-current="page").
// Z menu: chevron; stan Otwarty, gdy panel jest rozwinięty (button z aria-expanded).
// Hover: tło Beton, Pressed: tło border/default, Focus: obrys 2 px border/strong.

const baza =
  "inline-flex h-8 shrink-0 items-center gap-xs rounded-control type-label whitespace-nowrap transition-colors duration-200 hover:bg-surface-page hover:text-text-primary active:bg-border-default focus-visible:outline-border-strong focus-visible:-outline-offset-2";

function Kropka() {
  return <span aria-hidden className="size-1 shrink-0 bg-action-primary" />;
}

/** Zwykły link (typ „Tekst”). */
export function LinkNawigacji({
  etykieta,
  aktywny,
  className,
  ...linkProps
}: {
  etykieta: string;
  /** Bieżąca strona. */
  aktywny?: boolean;
  className?: string;
} & Omit<ComponentProps<typeof Link>, "children" | "className">) {
  return (
    <Link
      {...linkProps}
      aria-current={aktywny ? "page" : undefined}
      className={cn(baza, "px-3", aktywny ? "text-text-primary" : "text-text-secondary", className)}
    >
      {aktywny && <Kropka />}
      {etykieta}
    </Link>
  );
}

/** Przycisk rozwijający panel (typ „Z menu”). */
export function PrzyciskMenuNawigacji({
  etykieta,
  otwarty = false,
  aktywny,
  ref,
  className,
  ...buttonProps
}: {
  etykieta: string;
  otwarty?: boolean;
  /** Bieżąca sekcja (kropka Iskry). */
  aktywny?: boolean;
  ref?: Ref<HTMLButtonElement>;
  className?: string;
} & Omit<ComponentProps<"button">, "children" | "className" | "ref">) {
  return (
    <button
      type="button"
      {...buttonProps}
      ref={ref}
      aria-expanded={otwarty}
      className={cn(
        baza,
        "cursor-pointer pr-s pl-3",
        otwarty
          ? "bg-surface-page text-text-primary"
          : aktywny
            ? "text-text-primary"
            : "text-text-secondary",
        className,
      )}
    >
      {aktywny && <Kropka />}
      {etykieta}
      <Ikona nazwa={otwarty ? "chevron-up" : "chevron-down"} rozmiar={16} />
    </button>
  );
}

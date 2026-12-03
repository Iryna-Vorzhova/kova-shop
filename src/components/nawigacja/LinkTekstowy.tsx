import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Link tekstowy” (1068:498).
// Link w treści: Geist Mono 12, wielkie litery, podkreślony, strzałka → gdy prowadzi dalej.
// Hover: bez podkreślenia, kolor text/accent. Na Żeliwie: text/inverse.
// Obszar kliknięcia min. 32 px (padding 8 góra/dół). Do akcji używaj przycisku, nie linku.

export function LinkTekstowy({
  children,
  naCiemnym,
  className,
  ...linkProps
}: {
  children: ReactNode;
  /** Na tle Żeliwa (surface/inverse). */
  naCiemnym?: boolean;
  className?: string;
} & Omit<ComponentProps<typeof Link>, "children" | "className">) {
  return (
    <Link
      {...linkProps}
      className={cn(
        "inline-flex items-center py-s type-label whitespace-nowrap underline underline-offset-4 transition-colors duration-200 hover:no-underline",
        naCiemnym ? "text-text-inverse" : "text-text-primary hover:text-text-accent",
        className,
      )}
    >
      {children}
    </Link>
  );
}

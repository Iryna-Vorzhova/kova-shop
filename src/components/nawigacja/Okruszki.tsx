import Link from "next/link";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Okruszki” (1105:627).
// Ścieżka jako linki (text/secondary), bieżąca strona bez linku (text/primary, aria-current="page").
// Obszar kliknięcia 32 px. Na mobile (kontener < 768 px) tylko „← <rodzic>” (link do ostatniego elementu ścieżki).

export type Okruszek = { etykieta: string; href: string };

export function Okruszki({
  sciezka,
  biezaca,
  etykieta = "Okruszki",
  className,
}: {
  /** Strony nad bieżącą, od strony głównej. */
  sciezka: Okruszek[];
  biezaca: string;
  /** aria-label nawigacji. */
  etykieta?: string;
  className?: string;
}) {
  const rodzic = sciezka.at(-1);
  return (
    <nav aria-label={etykieta} className={cn("@container type-label", className)}>
      {/* Desktop: pełna ścieżka */}
      <ol className="hidden flex-wrap items-center gap-s @3xl:flex">
        {sciezka.map((o) => (
          <li key={o.href} className="flex items-center gap-s">
            <Link
              href={o.href}
              className="inline-flex py-s text-text-secondary transition-colors duration-200 hover:text-text-primary"
            >
              {o.etykieta}
            </Link>
            <span aria-hidden className="text-text-secondary">
              /
            </span>
          </li>
        ))}
        <li>
          <span aria-current="page" className="inline-flex py-s text-text-primary">
            {biezaca}
          </span>
        </li>
      </ol>
      {/* Mobile: tylko powrót do rodzica */}
      {rodzic && (
        <Link
          href={rodzic.href}
          className="inline-flex py-s text-text-secondary transition-colors duration-200 hover:text-text-primary @3xl:hidden"
        >
          <span aria-hidden>←&nbsp;</span>
          {rodzic.etykieta}
        </Link>
      )}
    </nav>
  );
}

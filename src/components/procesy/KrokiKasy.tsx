import Link from "next/link";
import { Fragment } from "react";
import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Kroki kasy” (1078:671), warianty Krok 1/2/3.
// 1 Dane · 2 Dostawa · 3 Płatność. Bieżący krok: numer na Iskrze (aria-current="step").
// Ukończony: ✓ na Żeliwie (klikalny, wraca do kroku). Następny: szary obrys. Szerokość FILL.

export type KrokKasy = { etykieta: string; href?: string };

const DOMYSLNE: KrokKasy[] = [
  { etykieta: "Dane" },
  { etykieta: "Dostawa" },
  { etykieta: "Płatność" },
];

type Props = {
  /** Bieżący krok, liczony od 1. */
  krok: number;
  /** Etykiety i adresy kroków (href — powrót do ukończonego kroku). */
  kroki?: KrokKasy[];
  etykieta?: string;
  className?: string;
};

export function KrokiKasy({ krok, kroki = DOMYSLNE, etykieta = "Kroki kasy", className }: Props) {
  return (
    <nav aria-label={etykieta} className={cn("w-full", className)}>
      <ol className="flex w-full items-center gap-s">
        {kroki.map((k, i) => {
          const numer = i + 1;
          const ukonczony = numer < krok;
          const biezacy = numer === krok;
          const tresc = (
            <>
              <span
                aria-hidden={ukonczony || undefined}
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-pill type-label",
                  ukonczony && "bg-surface-inverse text-text-inverse",
                  biezacy && "bg-action-primary text-text-on-accent",
                  !ukonczony && !biezacy && "border border-border-default text-text-secondary",
                )}
              >
                {ukonczony ? <Ikona nazwa="check" rozmiar={16} /> : numer}
              </span>
              <span
                className={cn(
                  "type-label whitespace-nowrap",
                  !biezacy && "max-md:sr-only",
                  ukonczony || biezacy ? "text-text-primary" : "text-text-secondary",
                )}
              >
                {k.etykieta}
              </span>
            </>
          );
          return (
            <Fragment key={k.etykieta}>
              {i > 0 && (
                <li
                  aria-hidden
                  className={cn(
                    "h-px min-w-s flex-1",
                    numer <= krok ? "bg-surface-inverse" : "bg-border-default",
                  )}
                />
              )}
              <li aria-current={biezacy ? "step" : undefined} className="flex shrink-0">
                {ukonczony && k.href ? (
                  <Link href={k.href} className="flex items-center gap-s">
                    {tresc}
                  </Link>
                ) : (
                  <span className="flex items-center gap-s">{tresc}</span>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

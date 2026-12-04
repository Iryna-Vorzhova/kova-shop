import Link from "next/link";
import { cn } from "@/lib/cn";

// Wybór wagi na PDP wygląda jak „Segment wagi” (1060:420), ale każda waga to osobny produkt
// (/produkt/kova-kettlebell-N) — więc to linki (działają bez JS), a nie radio. Aktywna = Żeliwo,
// aria-current="page". Wybrane wykończenie przechodzi w adresie (?wykonczenie=).

export type OpcjaWagiLink = { waga: number; href: string };

export function SegmentyWag({
  opcje,
  biezaca,
  wykonczenie,
  waskie,
  etykieta = "Waga",
  className,
}: {
  opcje: OpcjaWagiLink[];
  biezaca: number | null;
  /** Wybrane wykończenie (dopisywane do linków), np. „surowa-stal”. */
  wykonczenie?: string | null;
  /** 64 px — w pasku zakupu na desktopie. */
  waskie?: boolean;
  etykieta?: string;
  className?: string;
}) {
  return (
    <ul aria-label={etykieta} className={cn("flex gap-s", className)}>
      {opcje.map((o) => {
        const aktywna = o.waga === biezaca;
        const href = wykonczenie
          ? `${o.href}?wykonczenie=${encodeURIComponent(wykonczenie)}`
          : o.href;
        return (
          <li key={o.waga} className={cn(waskie ? "w-16 shrink-0" : "min-w-0 flex-1")}>
            <Link
              href={href}
              aria-current={aktywna ? "page" : undefined}
              scroll={false}
              className={cn(
                "flex h-12 items-center justify-center rounded-control border type-label whitespace-nowrap transition-colors duration-200",
                aktywna
                  ? "border-surface-inverse bg-surface-inverse text-text-inverse"
                  : "border-border-default text-text-primary hover:border-border-strong hover:bg-surface-page",
              )}
            >
              {o.waga} kg
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

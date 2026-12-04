import Link from "next/link";
import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// „Chip filtra” (📒UI KIT 1052:1538) w wersji linku — filtry Sklepu działają bez JS jako zwykłe
// linki do adresu z przełączoną wartością. Wygląd 1:1 jak ChipFiltra (button z fazy 1):
// wysokość 32, pigułka; Aktywny = Żeliwo + ×; Disabled = brak produktów dla tej wartości.
// Stan dla czytnika: aria-current="true" (aria-pressed nie jest dozwolone na <a>).

const baza =
  "inline-flex h-8 shrink-0 items-center gap-xs rounded-pill border px-m type-label whitespace-nowrap transition-colors duration-200";

type Props = {
  children: string;
  /** Adres po kliknięciu (z przełączoną wartością). `null` → chip wyłączony. */
  href: string | null;
  aktywny: boolean;
  /** Bez × (np. „Wszystkie” — nie da się go „zdjąć”). */
  bezUsun?: boolean;
  className?: string;
};

export function ChipLinku({ children, href, aktywny, bezUsun = false, className }: Props) {
  if (href === null) {
    return (
      <span
        aria-disabled="true"
        className={cn(baza, "border-border-default text-text-muted opacity-60", className)}
      >
        {children}
      </span>
    );
  }
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={aktywny ? "true" : undefined}
      className={cn(
        baza,
        aktywny
          ? "border-surface-inverse bg-surface-inverse text-text-inverse max-md:order-first"
          : "border-border-default text-text-primary hover:border-border-strong hover:bg-surface-page",
        className,
      )}
    >
      {children}
      {aktywny && !bezUsun && <Ikona nazwa="close" rozmiar={14} />}
    </Link>
  );
}

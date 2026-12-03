import Link from "next/link";
import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Krok ukończony” (1078:716).
// Zwinięty, ukończony krok kasy: ✓, tytuł, jedna linijka podsumowania i „Zmień”
// (wraca do kroku z zachowanymi danymi). „Zmień” w stylu „Link tekstowy” (1068:498).

type Props = {
  tytul: string;
  podsumowanie: string;
  /** Adres kroku do poprawienia. */
  hrefZmien: string;
  className?: string;
};

export function KrokUkonczony({ tytul, podsumowanie, hrefZmien, className }: Props) {
  return (
    <div
      className={cn(
        "flex w-full items-center gap-m border-b border-border-default py-m",
        className,
      )}
    >
      <span
        aria-hidden
        className="flex size-6 shrink-0 items-center justify-center rounded-pill bg-surface-inverse text-text-inverse"
      >
        <Ikona nazwa="check" rozmiar={16} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
        <p className="type-label text-text-secondary">{tytul}</p>
        <p className="truncate type-body text-text-primary">{podsumowanie}</p>
      </div>
      <Link
        href={hrefZmien}
        className="shrink-0 py-s type-label whitespace-nowrap text-text-primary underline transition-colors duration-200 hover:text-text-accent hover:no-underline"
      >
        Zmień<span className="sr-only"> — {tytul}</span>
      </Link>
    </div>
  );
}

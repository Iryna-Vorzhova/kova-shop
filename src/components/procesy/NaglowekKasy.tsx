import Link from "next/link";
import { Ikona } from "@/components/ikony/Ikona";
import { Logo } from "@/components/nawigacja/Logo";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Nagłówek kasy” (1078:622), warianty Desktop/Mobile.
// Zamiast pełnej nawigacji: ← Wróć do koszyka, logo (→ koszyk, z potwierdzeniem przy opuszczaniu),
// kłódka „Bezpieczne zakupy”. Mobile (< 768 px): tylko ikony + logo — teksty zostają dla czytnika ekranu.
// Potwierdzenie przy opuszczaniu kasy — do zrobienia w fazie 6 (ekran kasy).

type Props = {
  hrefKoszyk?: string;
  className?: string;
};

export function NaglowekKasy({ hrefKoszyk = "/koszyk", className }: Props) {
  return (
    <header
      className={cn(
        "flex h-16 w-full items-center justify-between gap-m rounded-tile bg-surface-card px-m md:px-l",
        className,
      )}
    >
      <Link
        href={hrefKoszyk}
        className="-m-s flex items-center gap-s p-s text-text-primary transition-colors duration-200 hover:text-text-accent"
      >
        <Ikona nazwa="arrow-left" rozmiar={16} />
        <span className="type-label whitespace-nowrap max-md:sr-only">Wróć do koszyka</span>
      </Link>
      <Link href={hrefKoszyk} className="flex shrink-0 items-center">
        <Logo wysokosc={24} />
      </Link>
      <p className="flex items-center gap-s text-text-primary">
        <Ikona nazwa="lock" rozmiar={16} />
        <span className="type-label whitespace-nowrap max-md:sr-only">Bezpieczne zakupy</span>
      </p>
    </header>
  );
}

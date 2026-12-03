import { Ikona, type NazwaIkony } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Karta obietnicy” (1038:2462).
// Karta w sekcji „Cztery obietnice”: ikona w kwadracie 56, tekst obietnicy. 376×376, Kreda, promień 8.

type Props = {
  /** Np. „01”. */
  numer: string;
  tytul: string;
  tekst: string;
  /** Ikona 32 w kwadracie Iskry. W Figmie np. all_inclusive. */
  ikona?: NazwaIkony;
  className?: string;
};

export function KartaObietnicy({ numer, tytul, tekst, ikona, className }: Props) {
  return (
    <article
      className={cn(
        "flex aspect-square w-full max-w-94 flex-col justify-between gap-xl overflow-hidden rounded-tile bg-surface-card p-l",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-m">
        <div className="flex min-w-0 flex-1 flex-col gap-s">
          <p className="type-label text-text-secondary">{numer}</p>
          <h3 className="type-h3 text-text-primary">{tytul}</h3>
        </div>
        <span
          aria-hidden
          className="flex size-(--size-icon-tile) shrink-0 items-center justify-center bg-action-primary text-text-on-accent"
        >
          {ikona && <Ikona nazwa={ikona} rozmiar={32} />}
        </span>
      </div>
      <p className="type-body text-text-secondary">{tekst}</p>
    </article>
  );
}

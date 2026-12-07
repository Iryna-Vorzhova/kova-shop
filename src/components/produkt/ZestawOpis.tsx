import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { formatujCene } from "@/lib/cena";
import { cn } from "@/lib/cn";
import { ListaKorzysci } from "./Korzysc";

// Figma: 📒UI KIT → „Zestaw — opis” (1038:2527).
// Kafel opisu zestawu: nazwa, skład, lista korzyści, cena (stara/nowa) i Button — split.

type Props = {
  /** Etykieta Iskry, np. „Dla zaczynających”. */
  etykieta: string;
  nazwa: string;
  /** Skład, np. „8 + 12 kg”. */
  sklad: string;
  opis: string;
  korzysci: string[];
  /** Cena zestawu w groszach. */
  cena: number;
  /** Cena przed obniżką (przekreślona), w groszach. */
  cenaPrzed?: number;
  href: string;
  /** Np. „Zobacz zestaw”. */
  przycisk: string;
  className?: string;
};

export function ZestawOpis({
  etykieta,
  nazwa,
  sklad,
  opis,
  korzysci,
  cena,
  cenaPrzed,
  href,
  przycisk,
  className,
}: Props) {
  return (
    <article
      className={cn(
        "flex flex-col justify-between gap-xl overflow-hidden rounded-tile bg-surface-card p-2xl",
        className,
      )}
    >
      <div className="flex flex-col gap-l">
        <p className="type-label text-text-accent">{etykieta}</p>
        <h3 className="flex flex-col type-h3">
          <span className="text-text-primary">{nazwa}</span>
          <span className="text-text-muted">{sklad}</span>
        </h3>
        <p className="type-body text-text-secondary">{opis}</p>
        <ListaKorzysci korzysci={korzysci} zamknieta />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-s gap-y-m">
        <p className="flex items-baseline gap-s whitespace-nowrap">
          <span className="type-h3 text-text-primary">{formatujCene(cena)}</span>
          {cenaPrzed !== undefined && (
            <del className="type-body text-text-secondary">{formatujCene(cenaPrzed)}</del>
          )}
        </p>
        <ButtonSplit href={href}>{przycisk}</ButtonSplit>
      </div>
    </article>
  );
}

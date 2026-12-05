import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { formatujCene } from "@/lib/cena";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Pozycja koszyka” (1072:615), warianty Pełna / Kompaktowa.
// Pełna (strona koszyka): zdjęcie 120, nazwa H4, wariant, licznik ilości, „Usuń”.
// Kompaktowa (mini-koszyk, checkout): zdjęcie 80, bez licznika. Zdjęcie i nazwa linkują do PDP.
// Licznik ilości (Figma 1072:587) to osobny komponent formularzy — tu przychodzi jako slot.

type Wspolne = {
  href: string;
  /** Brak zdjęcia → kwadrat w kolorze Żeliwa. */
  src: string | null;
  alt: string;
  nazwa: string;
  /** Np. „Czarny mat”. */
  opisWariantu: string;
  /** Cena pozycji w groszach. */
  cena: number;
  className?: string;
};

type Pelna = Wspolne & {
  wariant?: "pelna";
  /** Licznik ilości (src/components/formularze/LicznikIlosci). */
  licznik: ReactNode;
  /** Np. „Usuń”. */
  etykietaUsun: string;
  onUsun?: () => void;
};

type Kompaktowa = Wspolne & {
  wariant: "kompaktowa";
  ilosc: number;
  /** Np. „Ilość:”. Bez etykiety — ilość w opisie wariantu (kasa: „Czarny mat · 1 szt.”). */
  etykietaIlosc?: string;
};

export function PozycjaKoszyka(props: Pelna | Kompaktowa) {
  const { href, src, alt, nazwa, opisWariantu, cena, className } = props;
  const kompaktowa = props.wariant === "kompaktowa";

  return (
    <div
      className={cn(
        "flex w-full items-start border-t border-border-default",
        kompaktowa ? "gap-m py-m" : "gap-l py-l",
        className,
      )}
    >
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden
        className={cn(
          "relative shrink-0 overflow-hidden rounded-control bg-surface-inverse",
          kompaktowa ? "size-20" : "size-30",
        )}
      >
        {src && (
          <Image
            src={src}
            alt={alt}
            fill
            sizes={kompaktowa ? "80px" : "120px"}
            className="object-cover"
          />
        )}
      </Link>
      <div className={cn("flex min-w-0 flex-1 flex-col", kompaktowa ? "gap-s" : "gap-m")}>
        <div className="flex items-start justify-between gap-m">
          <div className="flex min-w-0 flex-1 flex-col gap-xs">
            <Link
              href={href}
              className={cn(
                "text-text-primary hover:underline",
                kompaktowa ? "type-body" : "type-h4",
              )}
            >
              {nazwa}
            </Link>
            <p className="type-label text-text-secondary">{opisWariantu}</p>
          </div>
          <p
            className={cn(
              "whitespace-nowrap text-text-primary",
              kompaktowa ? "type-body" : "type-h4",
            )}
          >
            {formatujCene(cena)}
          </p>
        </div>
        {props.wariant === "kompaktowa" ? (
          props.etykietaIlosc && (
            <p className="type-label text-text-secondary">
              {props.etykietaIlosc} {props.ilosc}
            </p>
          )
        ) : (
          <div className="flex items-center justify-between gap-m">
            {props.licznik}
            <button
              type="button"
              onClick={props.onUsun}
              className="cursor-pointer type-label text-text-secondary underline hover:text-text-primary"
            >
              {props.etykietaUsun}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import { formatujCene } from "@/lib/cena";
import { cn } from "@/lib/cn";
import { StrzalkaKafla } from "@/components/nawigacja/StrzalkaKafla";

// Figma: 📒UI KIT → „Kafel produktu” (1038:2499).
// Kafel w bento „Zacznij tutaj”: zdjęcie jako tło, nazwa, waga/cena i Strzałka kafla.
// Cały kafel jest linkiem do PDP. Rozmiar dowolny (944 / 472) — szerokość daje rodzic.

type Props = {
  href: string;
  src: string;
  alt: string;
  /** Etykieta u góry, np. „Najczęściej wybierany na start”. */
  naglowek: string;
  /** Nazwa, np. „Kettlebell 16 kg”. */
  nazwa: string;
  /** Np. „Żeliwo”. */
  material: string;
  /** Średnia ocen, np. 4.9. */
  ocena: number;
  /** Cena w groszach. */
  cena: number;
  /** Atrybut sizes dla next/image. */
  sizes?: string;
  className?: string;
};

const formatOceny = new Intl.NumberFormat("pl-PL", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function KafelProduktu({
  href,
  src,
  alt,
  naglowek,
  nazwa,
  material,
  ocena,
  cena,
  sizes = "(min-width: 768px) 472px, 100vw",
  className,
}: Props) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative isolate flex h-160 flex-col justify-between overflow-hidden rounded-tile p-xl",
        className,
      )}
    >
      <Image src={src} alt={alt} fill sizes={sizes} className="-z-10 object-cover" />
      <span aria-hidden className="absolute inset-0 -z-10 bg-(image:--gradient-przyciemnienie)" />
      <p className="type-label text-text-inverse-muted">{naglowek}</p>
      <div className="flex items-end justify-between gap-m text-text-inverse">
        <div className="flex min-w-0 flex-col gap-s">
          <h3 className="type-h3">{nazwa}</h3>
          <p className="type-label">
            {material} · ★ {formatOceny.format(ocena)} · {formatujCene(cena)}
          </p>
        </div>
        <StrzalkaKafla styl="przezroczysty" />
      </div>
    </Link>
  );
}

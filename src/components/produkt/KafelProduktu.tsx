import Image from "next/image";
import Link from "next/link";
import { formatujCene } from "@/lib/cena";
import { cn } from "@/lib/cn";
import { StrzalkaKafla } from "@/components/nawigacja/StrzalkaKafla";
import { ParallaxImage } from "@/components/ui/ParallaxImage";

// Figma: 📒UI KIT → „Kafel produktu” (1038:2499).
// Kafel w bento „Zacznij tutaj” i w Sklepie: zdjęcie jako tło, nazwa, waga/cena i Strzałka kafla.
// Cały kafel jest linkiem do PDP. Rozmiar dowolny (944 / 472) — szerokość daje rodzic,
// wysokość: domyślnie 640, w Sklepie przez className (h-130 itd.).
// Nazwa linku = jego widoczny tekst (etykieta, nazwa, opis z ceną). Kartka „Bento produktów”
// proponuje „<nazwa>, <cena>” przez aria-label, ale to łamie WCAG 2.5.3 (Label in Name —
// axe label-content-name-mismatch), więc go nie dodajemy. Z `paralaksa` zdjęcie ma
// paralaksę (ParallaxImage), a hover kafla dodaje zoom 1.04 (600 ms ease-out).

type Props = {
  href: string;
  /** Brak zdjęcia → tło Żeliwo. */
  src?: string | null;
  alt: string;
  /** Etykieta u góry, np. „Najczęściej wybierany na start”. */
  naglowek?: string | null;
  /** Nazwa, np. „Kettlebell 16 kg”. */
  nazwa: string;
  /** Krótsza nazwa na mobile (małe kafle Sklepu, np. „12 kg”). */
  nazwaMobile?: string;
  /** Ukrywa etykietę u góry na mobile (małe kafle Sklepu). */
  bezNaglowkaMobile?: boolean;
  /** Pierwsza część opisu, np. „Żeliwo”, „6 mm · naturalna guma”, „8 + 12 kg”. */
  material?: string | null;
  /** Średnia ocen, np. 4.9. `null` → bez oceny. */
  ocena?: number | null;
  /** Cena w groszach. */
  cena: number;
  /** Poziom nagłówka z nazwą (kolejność nagłówków na stronie). */
  poziom?: "h2" | "h3";
  /** Paralaksa zdjęcia i hover-zoom 1.04 (kartka „Bento produktów”). */
  paralaksa?: boolean;
  /** Atrybut sizes dla next/image. */
  sizes?: string;
  /** Zdjęcie od razu i z wysokim priorytetem (pierwszy kafel na ekranie — LCP). */
  priorytet?: boolean;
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
  nazwaMobile,
  bezNaglowkaMobile = false,
  material,
  ocena,
  cena,
  poziom: Naglowek = "h3",
  paralaksa = false,
  sizes = "(min-width: 768px) 472px, 100vw",
  priorytet = false,
  className,
}: Props) {
  const ladowanie = priorytet ? ({ loading: "eager", fetchPriority: "high" } as const) : {};
  const meta = [
    material,
    ocena !== null && ocena !== undefined ? `★ ${formatOceny.format(ocena)}` : null,
    formatujCene(cena),
  ].filter(Boolean);

  return (
    <Link
      href={href}
      className={cn(
        "group relative isolate flex flex-col justify-between overflow-hidden rounded-tile bg-surface-inverse p-xl",
        // Domyślna wysokość 640 tylko, gdy className nie podaje własnej (cn nie scala konfliktów).
        !/(^|\s)h-/.test(className ?? "") && "h-160",
        className,
      )}
    >
      {src &&
        (paralaksa ? (
          <div
            aria-hidden
            className="absolute inset-0 -z-10 transition-transform duration-600 ease-out group-hover:scale-104 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          >
            <ParallaxImage src={src} alt={alt} sizes={sizes} className="size-full" {...ladowanie} />
          </div>
        ) : (
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            className="-z-10 object-cover"
            {...ladowanie}
          />
        ))}
      <span aria-hidden className="absolute inset-0 -z-10 bg-(image:--gradient-przyciemnienie)" />
      <p
        className={cn(
          "type-label text-text-inverse-muted",
          bezNaglowkaMobile && "max-md:invisible",
        )}
      >
        {naglowek}
      </p>
      <div className="flex items-end justify-between gap-m text-text-inverse">
        <div className="flex min-w-0 flex-col gap-s">
          <Naglowek className="type-h3">
            {nazwaMobile ? (
              <>
                <span className="md:hidden">{nazwaMobile}</span>
                <span className="max-md:hidden">{nazwa}</span>
              </>
            ) : (
              nazwa
            )}
          </Naglowek>
          <p className="type-label">{meta.join(" · ")}</p>
        </div>
        <StrzalkaKafla styl="przezroczysty" />
      </div>
    </Link>
  );
}

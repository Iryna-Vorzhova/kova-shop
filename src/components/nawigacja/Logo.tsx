import Image from "next/image";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Logo — minimal” (939:1807).
// Uproszczone logo KOVA: pełne (znak + KOVA) albo sam znak, czarne albo białe.
// Minimalny rozmiar znaku: 20 px. Pliki SVG: public/marka/.

export type TypLogo = "pelne" | "znak";
export type KolorLogo = "czarne" | "biale";

const pliki: Record<TypLogo, Record<KolorLogo, string>> = {
  pelne: { czarne: "/marka/logo-pelne-czarne.svg", biale: "/marka/logo-pelne-biale.svg" },
  znak: { czarne: "/marka/logo-znak-czarny.svg", biale: "/marka/logo-znak-bialy.svg" },
};

/** Proporcje plików (szerokość / wysokość): pełne 150×48, znak 48×48. */
const proporcje: Record<TypLogo, number> = { pelne: 150 / 48, znak: 1 };

export function Logo({
  typ = "pelne",
  kolor = "czarne",
  wysokosc = 48,
  alt = "KOVA",
  priority,
  className,
}: {
  typ?: TypLogo;
  kolor?: KolorLogo;
  /** Wysokość = rozmiar znaku w px (Figma: 48 w UI KIT, 32 w nav desktop, 24 w nav mobile). Min. 20. */
  wysokosc?: number;
  /** Pusty alt, gdy obok jest już tekst „KOVA” (np. w linku z aria-label). */
  alt?: string;
  priority?: boolean;
  className?: string;
}) {
  const h = Math.max(20, wysokosc);
  return (
    <Image
      src={pliki[typ][kolor]}
      alt={alt}
      width={Math.round(h * proporcje[typ])}
      height={h}
      unoptimized
      priority={priority}
      className={cn("block shrink-0", className)}
    />
  );
}

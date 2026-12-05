import Image from "next/image";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Awatar” (1100:683), typy Inicjały / Zdjęcie.
// Zdjęcie profilowe 80 px (Dane konta), 56 px w menu konta (`maly`). Bez zdjęcia: inicjały na Iskrze.

type Props = {
  /** Inicjały, np. „AN” — pokazywane, gdy nie ma zdjęcia. */
  inicjaly: string;
  src?: string;
  /** Tekst alternatywny zdjęcia / nazwa dla czytnika ekranu. Pusty = awatar dekoracyjny. */
  alt?: string;
  /** 56 px (menu konta, powitanie), inicjały Space Grotesk 16,8. */
  maly?: boolean;
  className?: string;
};

export function Awatar({ inicjaly, src, alt = "", maly, className }: Props) {
  const rozmiar = maly ? 56 : 80;
  if (src) {
    return (
      <Image
        src={src}
        alt={alt}
        width={rozmiar}
        height={rozmiar}
        sizes={`${rozmiar}px`}
        className={cn(
          maly ? "size-14" : "size-20",
          "shrink-0 rounded-pill object-cover",
          className,
        )}
      />
    );
  }
  return (
    <span
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-pill bg-surface-accent text-text-on-accent",
        maly ? "size-14 font-display text-[16.8px] leading-none font-medium" : "size-20 type-h4",
        className,
      )}
    >
      {inicjaly}
    </span>
  );
}

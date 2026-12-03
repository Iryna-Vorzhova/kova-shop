import Image from "next/image";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Awatar” (1100:683), typy Inicjały / Zdjęcie.
// Zdjęcie profilowe 80 px. Bez zdjęcia: inicjały na Iskrze.

type Props = {
  /** Inicjały, np. „AN” — pokazywane, gdy nie ma zdjęcia. */
  inicjaly: string;
  src?: string;
  /** Tekst alternatywny zdjęcia / nazwa dla czytnika ekranu. Pusty = awatar dekoracyjny. */
  alt?: string;
  className?: string;
};

export function Awatar({ inicjaly, src, alt = "", className }: Props) {
  if (src) {
    return (
      <Image
        src={src}
        alt={alt}
        width={80}
        height={80}
        sizes="80px"
        className={cn("size-20 shrink-0 rounded-pill object-cover", className)}
      />
    );
  }
  return (
    <span
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      className={cn(
        "flex size-20 shrink-0 items-center justify-center rounded-pill bg-surface-accent type-h4 text-text-on-accent",
        className,
      )}
    >
      {inicjaly}
    </span>
  );
}

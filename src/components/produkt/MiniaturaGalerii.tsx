import Image from "next/image";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Miniatura galerii” (1060:423).
// 64×64 w pionowym przełączniku galerii (na szkle, na zdjęciu). Aktywna: obrys Iskra 2 px.
// Nieaktywne: 72% krycia, hover 100%. Na mobile: kropki pod zdjęciem zamiast miniatur (osobno).

type Props = Omit<ComponentProps<"button">, "children"> & {
  src: string;
  alt: string;
  aktywna?: boolean;
};

export function MiniaturaGalerii({ src, alt, aktywna, className, ...rest }: Props) {
  return (
    <button
      type="button"
      aria-current={aktywna ? "true" : undefined}
      className={cn(
        "relative block size-16 shrink-0 cursor-pointer overflow-hidden rounded-control transition-opacity duration-200",
        aktywna
          ? "border-2 border-action-primary"
          : "border border-(--glass-border) opacity-72 hover:opacity-100",
        className,
      )}
      {...rest}
    >
      <Image src={src} alt={alt} fill sizes="64px" className="object-cover" />
    </button>
  );
}

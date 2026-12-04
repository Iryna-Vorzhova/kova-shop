import type { ReactNode } from "react";
import { ParallaxImage } from "@/components/ui/ParallaxImage";
import { cn } from "@/lib/cn";

// Kafel ze zdjęciem w tle (paralaksa — zasada globalna) i treścią przy dolnej krawędzi.
// Wymiary i odstępy daje rodzic przez className.

type Props = {
  src: string;
  alt: string;
  sizes: string;
  /** Przyciemnienie dołu (gradient Figmy „przyciemnienie”), gdy na zdjęciu jest tekst. */
  przyciemnienie?: boolean;
  className?: string;
  children?: ReactNode;
};

export function KafelZdjecia({ src, alt, sizes, przyciemnienie, className, children }: Props) {
  return (
    <div
      className={cn(
        "relative isolate flex flex-col justify-end overflow-hidden rounded-tile",
        className,
      )}
    >
      <div className="absolute inset-0 -z-10">
        <ParallaxImage src={src} alt={alt} sizes={sizes} className="size-full" />
      </div>
      {przyciemnienie && (
        <span aria-hidden className="absolute inset-0 -z-10 bg-(image:--gradient-przyciemnienie)" />
      )}
      {children}
    </div>
  );
}

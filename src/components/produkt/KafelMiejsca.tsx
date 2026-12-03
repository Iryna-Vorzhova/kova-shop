import Image from "next/image";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Kafel miejsca” (1038:2633).
// Kafel na torze „Miejsca”: zdjęcie jako tło, podpis (waga · godzina) na szkle, nazwa miejsca
// i jedno zdanie. Szerokość 440/560/680 (daje rodzic), wysokość 640. Bez linku — tor
// przewija się przeciąganiem.

type Props = {
  src: string;
  alt: string;
  /** Np. „16 kg · 18:20”. */
  podpis: string;
  miejsce: string;
  zdanie: string;
  sizes?: string;
  className?: string;
};

export function KafelMiejsca({
  src,
  alt,
  podpis,
  miejsce,
  zdanie,
  sizes = "(min-width: 768px) 560px, 100vw",
  className,
}: Props) {
  return (
    <article
      className={cn(
        "relative isolate flex h-160 flex-col justify-between overflow-hidden rounded-tile p-l",
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        draggable={false}
        className="-z-10 object-cover"
      />
      <span aria-hidden className="absolute inset-0 -z-10 bg-(image:--gradient-przyciemnienie)" />
      <p className="flex items-center gap-s self-start rounded-pill px-m py-s type-label text-text-on-image glass">
        <span aria-hidden className="size-2 rounded-pill bg-action-primary" />
        {podpis}
      </p>
      <div className="flex flex-col gap-s">
        <h3 className="type-h3 text-text-on-image">{miejsce}</h3>
        <p className="type-body text-text-on-image-muted">{zdanie}</p>
      </div>
    </article>
  );
}

import Image from "next/image";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Opinia” (1038:2600).
// Karta opinii: gwiazdki, cytat, autor (avatar 48, imię, waga). Kreda, promień 8.

type Props = {
  /** Liczba gwiazdek 1–5. */
  ocena: number;
  /** Cytat razem z cudzysłowami z Figmy („…”). */
  cytat: string;
  /** Produkt, np. „Kettlebell 16 kg”. */
  produkt: string;
  autor: string;
  miasto: string;
  avatarSrc: string;
  avatarAlt?: string;
  className?: string;
};

export function Opinia({
  ocena,
  cytat,
  produkt,
  autor,
  miasto,
  avatarSrc,
  avatarAlt = "",
  className,
}: Props) {
  return (
    <figure
      className={cn(
        "flex flex-col justify-between gap-xl overflow-hidden rounded-tile bg-surface-card p-2xl",
        className,
      )}
    >
      <div className="flex flex-col gap-m">
        <p role="img" aria-label={`${ocena}/5`} className="type-body-s text-text-accent">
          {"★".repeat(ocena)}
        </p>
        <blockquote className="type-body-l text-text-primary">
          <p>{cytat}</p>
        </blockquote>
      </div>
      <figcaption className="flex items-center gap-m">
        <Image
          src={avatarSrc}
          alt={avatarAlt}
          width={48}
          height={48}
          className="size-(--size-avatar) shrink-0 rounded-tile object-cover"
        />
        <div className="flex flex-col gap-xs">
          <p className="type-label text-text-accent">{produkt}</p>
          <p className="flex items-end gap-s type-body">
            <span className="text-text-primary">{autor}</span>
            <span className="text-text-secondary">{miasto}</span>
          </p>
        </div>
      </figcaption>
    </figure>
  );
}

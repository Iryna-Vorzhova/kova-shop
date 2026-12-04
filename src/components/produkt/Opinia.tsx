import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Opinia” (1038:2600), kartka „Opinie” (969:2302).
// Karta opinii: gwiazdki, cytat, autor (avatar 48, imię, waga). Kreda, promień 8.
// Etykieta produktu może być linkiem do jego PDP (`produktHref`). Bez zdjęcia autora —
// inicjały na Role/surface/page (kartka „Opinie”).

type Props = {
  /** Liczba gwiazdek 1–5. */
  ocena: number;
  /** Cytat razem z cudzysłowami z Figmy („…”). */
  cytat: string;
  /** Produkt, np. „Kettlebell 16 kg”. */
  produkt: string;
  /** Adres PDP kupionego produktu — etykieta staje się linkiem. */
  produktHref?: string;
  autor: string;
  miasto: string;
  /** Zdjęcie autora; bez niego — inicjały. */
  avatarSrc?: string;
  avatarAlt?: string;
  className?: string;
};

/** Inicjały autora, np. „Kasia W.” → „KW”. */
export function inicjalyAutora(autor: string) {
  return autor
    .split(/\s+/)
    .map((c) => c[0] ?? "")
    .join("")
    .replace(/[^\p{L}]/gu, "")
    .slice(0, 2)
    .toUpperCase();
}

export function Opinia({
  ocena,
  cytat,
  produkt,
  produktHref,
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
        {avatarSrc ? (
          <Image
            src={avatarSrc}
            alt={avatarAlt}
            width={48}
            height={48}
            className="size-(--size-avatar) shrink-0 rounded-tile object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="flex size-(--size-avatar) shrink-0 items-center justify-center rounded-tile bg-surface-page type-label text-text-primary"
          >
            {inicjalyAutora(autor)}
          </span>
        )}
        <div className="flex flex-col gap-xs">
          {produktHref ? (
            <Link
              href={produktHref}
              className="type-label text-text-accent underline-offset-4 hover:underline"
            >
              {produkt}
            </Link>
          ) : (
            <p className="type-label text-text-accent">{produkt}</p>
          )}
          <p className="flex items-end gap-s type-body">
            <span className="text-text-primary">{autor}</span>
            <span className="text-text-secondary">{miasto}</span>
          </p>
        </div>
      </figcaption>
    </figure>
  );
}

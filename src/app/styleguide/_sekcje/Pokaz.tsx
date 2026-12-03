import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Sekcja styleguide: nagłówek + komponenty. */
export function Sekcja({
  id,
  tytul,
  children,
}: {
  id: string;
  tytul: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-tytul`} className="flex flex-col gap-xl">
      <h2 id={`${id}-tytul`} className="type-h2">
        {tytul}
      </h2>
      {children}
    </section>
  );
}

function slug(tekst: string) {
  return tekst
    .toLowerCase()
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/** Jeden komponent: nazwa z UI KIT, ID w Figmie, opis i warianty. */
export function Komponent({
  nazwa,
  figma,
  opis,
  children,
  ciemne,
}: {
  nazwa: string;
  figma: string;
  opis?: string;
  children: ReactNode;
  /** Tło Żeliwo zamiast Betonu (komponenty na ciemnym). */
  ciemne?: boolean;
}) {
  return (
    <article
      id={slug(nazwa)}
      data-figma={figma}
      className="flex flex-col gap-m rounded-tile border border-border-default bg-surface-card p-l"
    >
      <header className="flex flex-col gap-xs">
        <h3 className="type-h4">{nazwa}</h3>
        <p className="type-label text-text-secondary">Figma {figma}</p>
        {opis && <p className="max-w-[72ch] type-body-s text-text-secondary">{opis}</p>}
      </header>
      <div
        tabIndex={0}
        role="region"
        aria-label={`Przykłady: ${nazwa}`}
        className={cn(
          "relative flex flex-wrap items-start gap-l overflow-x-auto rounded-control p-l [contain:paint]",
          ciemne ? "bg-surface-inverse text-text-inverse" : "bg-surface-page",
        )}
      >
        {children}
      </div>
    </article>
  );
}

/** Podpis pod wariantem (nazwa stanu). */
export function Wariant({ nazwa, children }: { nazwa: string; children: ReactNode }) {
  return (
    <figure className="flex flex-col items-start gap-s">
      {children}
      <figcaption className="type-label text-text-secondary in-[.bg-surface-inverse]:text-text-inverse-muted">
        {nazwa}
      </figcaption>
    </figure>
  );
}

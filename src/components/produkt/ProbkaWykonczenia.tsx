import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Próbka wykończenia” (1060:426).
// Kwadrat 40×40 z kolorem wykończenia. Aktywna: obrys Żeliwo 2 px na zewnątrz.
// Nazwa wykończenia zawsze obok jako tekst (podaje ją rodzic) — próbka jest dekoracyjna.

/** Kolory wykończeń z Figmy. Brak tokenów — tylko „Czarny mat” ma wartość w UI KIT. */
export const KOLORY_WYKONCZEN = {
  "czarny-mat": "#171717",
} as const;

export function ProbkaWykonczenia({
  kolor,
  aktywna,
  className,
}: {
  /** Dowolny kolor CSS, np. KOLORY_WYKONCZEN["czarny-mat"]. */
  kolor: string;
  aktywna?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      style={{ backgroundColor: kolor }}
      className={cn(
        "block size-(--size-control) shrink-0 rounded-control",
        aktywna
          ? "outline-2 outline-offset-0 outline-border-strong"
          : "border border-border-default",
        className,
      )}
    />
  );
}

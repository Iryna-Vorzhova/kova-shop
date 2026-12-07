import { StrzalkaPrzesuwana } from "@/components/ui/StrzalkaPrzesuwana";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Strzałka kafla” (963:3603), stan Disabled (967:3582).
// Strzałka w rogu kafla bento, 40×40, promień 4, ikona 16. Nie jest przyciskiem — linkiem jest
// cały kafel (rodzic z klasą `group`); hover/fokus kafla: tło Iskra, strzałka przejeżdża w prawo.
// Ciemny — na jasnych kaflach (na Iskrze jasna strzałka), Przezroczysty (szkło) — na zdjęciach
// (na Iskrze ciemna strzałka). Wyłączona: tło action/disabled, strzałka muted, bez hover i bez ruchu.

export type StylStrzalki = "ciemny" | "przezroczysty";

const naIskre =
  "group-hover:border-transparent group-hover:bg-action-primary group-hover:[background-image:none] group-focus-visible:border-transparent group-focus-visible:bg-action-primary group-focus-visible:[background-image:none]";

const style: Record<StylStrzalki, string> = {
  ciemny: "bg-surface-inverse text-text-inverse",
  przezroczysty:
    "glass text-text-on-image group-hover:text-text-on-accent group-focus-visible:text-text-on-accent",
};

export function StrzalkaKafla({
  styl = "ciemny",
  wylaczona = false,
  className,
}: {
  styl?: StylStrzalki;
  /** Stan Disabled (np. koniec karuzeli): szare tło, strzałka stoi. */
  wylaczona?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-flex size-(--size-control) shrink-0 items-center justify-center overflow-hidden rounded-control transition-colors duration-200",
        wylaczona ? "bg-action-disabled text-text-muted" : [style[styl], naIskre],
        className,
      )}
    >
      <StrzalkaPrzesuwana aktywna={!wylaczona} />
    </span>
  );
}

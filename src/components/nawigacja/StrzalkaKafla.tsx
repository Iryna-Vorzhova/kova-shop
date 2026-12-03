import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Strzałka kafla” (963:3603).
// Strzałka w rogu kafla bento, 40×40, promień 4, ikona 16. Nie jest przyciskiem — linkiem jest
// cały kafel (rodzic z klasą `group`); hover/fokus kafla przełącza strzałkę na Iskrę.
// Ciemny — na jasnych kaflach, Przezroczysty (szkło) — na zdjęciach.

export type StylStrzalki = "ciemny" | "przezroczysty";

const style: Record<StylStrzalki, string> = {
  ciemny: "bg-surface-inverse text-text-inverse",
  przezroczysty: "glass text-text-on-image",
};

const naIskre =
  "group-hover:border-transparent group-hover:bg-action-primary group-hover:[background-image:none] group-hover:text-text-on-accent group-focus-visible:border-transparent group-focus-visible:bg-action-primary group-focus-visible:[background-image:none] group-focus-visible:text-text-on-accent";

export function StrzalkaKafla({
  styl = "ciemny",
  className,
}: {
  styl?: StylStrzalki;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-(--size-control) shrink-0 items-center justify-center rounded-control transition-colors duration-200",
        style[styl],
        naIskre,
        className,
      )}
    >
      <Ikona nazwa="arrow-right" rozmiar={16} />
    </span>
  );
}

import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Plakietka” (1068:510).
// Krótka etykieta 1–3 słowa. Świt: wyróżnienie, Iskra: promocja, Żeliwo: nowość, Uwaga: niski stan.
// Maks. jedna plakietka na kaflu.

export type KolorPlakietki = "swit" | "iskra" | "zeliwo" | "uwaga";

const kolory: Record<KolorPlakietki, string> = {
  swit: "bg-surface-highlight text-text-primary",
  iskra: "bg-action-primary text-text-on-accent",
  zeliwo: "bg-surface-inverse text-text-inverse",
  uwaga: "bg-feedback-warning-surface text-feedback-warning-text",
};

export function Plakietka({
  kolor = "swit",
  children,
  className,
}: {
  kolor?: KolorPlakietki;
  children: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-start rounded-control px-s py-xs type-label whitespace-nowrap",
        kolory[kolor],
        className,
      )}
    >
      {children}
    </span>
  );
}

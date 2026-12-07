import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Etap zamówienia” (1100:639), stany Zrobione / Teraz / Przed.
// Jeden etap paska statusu: Opłacone · Spakowane · Wysłane · Dostarczone.
// Cztery instancje w rzędzie, każda FILL (flex-1). Element <li> — układaj w <ol className="flex">.
// Kolory wg wariantów w Figmie: Zrobione i Teraz = progress/done (Iskra), Przed = progress/track.

export type StanEtapu = "zrobione" | "teraz" | "przed";

export function EtapZamowienia({
  etykieta,
  stan,
  className,
}: {
  etykieta: string;
  stan: StanEtapu;
  className?: string;
}) {
  return (
    <li
      aria-current={stan === "teraz" ? "step" : undefined}
      className={cn("flex min-w-0 flex-1 flex-col gap-s", className)}
    >
      <span
        aria-hidden
        className={cn(
          "h-xs w-full rounded-pill",
          stan === "przed" ? "bg-progress-track" : "bg-progress-done",
        )}
      />
      <span
        className={cn(
          "type-label [overflow-wrap:anywhere]",
          stan === "przed" ? "text-text-secondary" : "text-text-primary",
        )}
      >
        {etykieta}
      </span>
    </li>
  );
}

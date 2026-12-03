import { useId, type ComponentProps, type ReactNode } from "react";
import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Pole wyboru” (1078:696).
// Checkbox 20×20, promień 4. Zaznaczone: Żeliwo + ✓. Błąd: tło i obrys feedback/error
// + komunikat pod spodem. Etykieta klikalna razem z polem.

type Props = Omit<ComponentProps<"input">, "type" | "children"> & {
  label: ReactNode;
  podpowiedz?: ReactNode;
  /** Treść błędu; `true` = sam stan błędu (np. komunikat jest wyżej, w Komunikacie). */
  blad?: ReactNode;
};

export function PoleWyboru({ label, podpowiedz, blad, id, className, ...inputProps }: Props) {
  const autoId = useId();
  const poleId = id ?? autoId;
  const idBledu = `${poleId}-blad`;
  const idPodpowiedzi = `${poleId}-podpowiedz`;
  const describedBy = blad && blad !== true ? idBledu : podpowiedz ? idPodpowiedzi : undefined;

  return (
    <div className={cn("flex flex-col items-start gap-s", className)}>
      <label
        htmlFor={poleId}
        className="flex cursor-pointer items-start gap-3 text-text-primary has-disabled:cursor-not-allowed has-disabled:text-text-muted"
      >
        <span className="relative flex shrink-0">
          <input
            {...inputProps}
            id={poleId}
            type="checkbox"
            aria-invalid={blad ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              "peer size-5 cursor-pointer appearance-none rounded-control transition-colors duration-200 disabled:cursor-not-allowed",
              blad
                ? "border-2 border-feedback-error-border bg-feedback-error-surface"
                : "border-[1.5px] border-border-strong bg-surface-card",
              "checked:border-surface-inverse checked:bg-surface-inverse",
              "disabled:border-action-disabled disabled:checked:bg-action-disabled",
            )}
          />
          <Ikona
            nazwa="check"
            rozmiar={16}
            className="pointer-events-none absolute top-0.5 left-0.5 text-text-inverse opacity-0 peer-checked:opacity-100"
          />
        </span>
        <span className="type-body-s">{label}</span>
      </label>
      {blad
        ? blad !== true && (
            <p id={idBledu} className="type-body-s text-feedback-error-text">
              {blad}
            </p>
          )
        : podpowiedz && (
            <p id={idPodpowiedzi} className="type-body-s text-text-secondary">
              {podpowiedz}
            </p>
          )}
    </div>
  );
}

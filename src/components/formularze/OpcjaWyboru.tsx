import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Opcja wyboru” (1078:684).
// Karta wyboru (dostawa, płatność). Cała karta klikalna, natywne radio (role="radio").
// Wybrana: obrys Żeliwo 2 px, radio wypełnione. Opis: konkretna data dostawy, nie „1–2 dni”.
// Wartość: cena albo „Gratis”. Grupa: <GrupaOpcji> (fieldset + role="radiogroup").

type OpcjaProps = Omit<ComponentProps<"input">, "type" | "children"> & {
  tytul: ReactNode;
  opis?: ReactNode;
  /** Cena albo „Gratis”, po prawej. */
  wartosc?: ReactNode;
};

export function OpcjaWyboru({ tytul, opis, wartosc, id, className, ...inputProps }: OpcjaProps) {
  const autoId = useId();
  const poleId = id ?? autoId;

  return (
    <label
      htmlFor={poleId}
      className={cn(
        "flex w-full cursor-pointer items-center gap-m rounded-tile border border-border-default bg-surface-card px-5 py-m transition-colors duration-200",
        "hover:border-border-strong",
        "has-checked:border-surface-inverse has-checked:ring-1 has-checked:ring-surface-inverse has-checked:ring-inset",
        "has-disabled:cursor-not-allowed has-disabled:bg-surface-page has-disabled:text-text-muted",
        className,
      )}
    >
      <input
        {...inputProps}
        id={poleId}
        type="radio"
        className="size-5 shrink-0 cursor-pointer appearance-none rounded-pill border-[1.5px] border-border-strong bg-surface-card transition-[border-width] duration-200 checked:border-[6px] checked:border-surface-inverse disabled:cursor-not-allowed disabled:border-action-disabled"
      />
      <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
        <span className="type-body text-text-primary">{tytul}</span>
        {opis && <span className="type-body-s text-text-secondary">{opis}</span>}
      </span>
      {wartosc && <span className="shrink-0 type-body text-text-primary">{wartosc}</span>}
    </label>
  );
}

type GrupaProps = Omit<ComponentProps<"fieldset">, "children"> & {
  /** Nazwa grupy (legend). */
  legenda: ReactNode;
  /** Ukrywa legendę wizualnie (zostaje dla czytnika ekranu). */
  ukryjLegende?: boolean;
  blad?: ReactNode;
  children: ReactNode;
};

/** Grupa kart „Opcja wyboru”: fieldset + legend, role="radiogroup". */
export function GrupaOpcji({
  legenda,
  ukryjLegende,
  blad,
  id,
  className,
  children,
  ...fieldsetProps
}: GrupaProps) {
  const autoId = useId();
  const grupaId = id ?? autoId;
  const idBledu = `${grupaId}-blad`;

  return (
    <fieldset
      {...fieldsetProps}
      id={grupaId}
      role="radiogroup"
      aria-invalid={blad ? true : undefined}
      aria-describedby={blad ? idBledu : undefined}
      className={cn("flex w-full min-w-0 flex-col gap-s", className)}
    >
      <legend className={cn("mb-s type-label text-text-secondary", ukryjLegende && "sr-only")}>
        {legenda}
      </legend>
      {children}
      {blad && (
        <p id={idBledu} className="type-body-s text-feedback-error-text">
          {blad}
        </p>
      )}
    </fieldset>
  );
}

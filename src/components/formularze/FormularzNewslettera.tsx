import { useId, type ComponentProps, type ReactNode } from "react";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Formularz newslettera” (1098:624).
// Pole e-mail na Żeliwie + Button — split „Zapisz się”.
// Desktop: w jednym rzędzie, wysokość 40. Mobile: pionowo — pole 48 px na całą szerokość,
// pod nim przycisk na całą szerokość. Stany pola: default, focus, błąd.

export type UkladNewslettera = "responsywny" | "poziomy" | "pionowy";

const uklady: Record<UkladNewslettera, { forma: string; pole: string; przycisk: string }> = {
  responsywny: {
    forma: "flex-col gap-s md:flex-row md:gap-[2px]",
    pole: "h-12 w-full md:h-10 md:min-w-0 md:flex-1",
    przycisk: "md:inline-flex md:w-auto md:shrink-0",
  },
  poziomy: {
    forma: "flex-row gap-[2px]",
    pole: "h-10 min-w-0 flex-1",
    przycisk: "inline-flex w-auto shrink-0",
  },
  pionowy: { forma: "flex-col gap-s", pole: "h-12 w-full", przycisk: "" },
};

type Props = Omit<ComponentProps<"form">, "children"> & {
  /** Etykieta pola (dla czytnika ekranu) i placeholder — „Twój e-mail”. */
  label: string;
  /** Tekst przycisku — „Zapisz się”. */
  przycisk: ReactNode;
  blad?: ReactNode;
  /** Nazwa pola w FormData. */
  name?: string;
  disabled?: boolean;
  /** Domyślnie: poziomo od 768 px, pionowo poniżej. */
  uklad?: UkladNewslettera;
  /** Dodatkowe propsy inputu e-mail. */
  inputProps?: Omit<ComponentProps<"input">, "type" | "name" | "id">;
};

export function FormularzNewslettera({
  label,
  przycisk,
  blad,
  name = "email",
  disabled,
  uklad = "responsywny",
  inputProps,
  id,
  className,
  ...formProps
}: Props) {
  const autoId = useId();
  const poleId = id ? `${id}-email` : autoId;
  const idBledu = `${poleId}-blad`;
  const u = uklady[uklad];

  return (
    <form {...formProps} id={id} className={cn("flex w-full flex-col gap-s", className)}>
      <div className={cn("flex w-full items-start", u.forma)}>
        <label htmlFor={poleId} className="sr-only">
          {label}
        </label>
        <input
          autoComplete="email"
          {...inputProps}
          id={poleId}
          name={name}
          type="email"
          required
          disabled={disabled}
          placeholder={label}
          aria-invalid={blad ? true : undefined}
          aria-describedby={blad ? idBledu : undefined}
          className={cn(
            "rounded-control border bg-surface-inverse-field px-m type-body text-text-inverse transition-colors duration-200 placeholder:text-text-inverse-muted focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60",
            blad
              ? "border-feedback-error-border ring-1 ring-feedback-error-border ring-inset"
              : "border-border-inverse focus:border-text-inverse focus:ring-1 focus:ring-text-inverse focus:ring-inset",
            u.pole,
          )}
        />
        <ButtonSplit
          type="submit"
          disabled={disabled}
          pelnaSzerokosc={uklad !== "poziomy"}
          className={u.przycisk}
        >
          {przycisk}
        </ButtonSplit>
      </div>
      {blad && (
        <p id={idBledu} className="type-body-s text-feedback-error-border">
          {blad}
        </p>
      )}
    </form>
  );
}

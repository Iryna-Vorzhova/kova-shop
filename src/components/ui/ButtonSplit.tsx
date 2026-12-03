import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Button — split” (953:3577).
// Etykieta + kwadrat ze strzałką, wysokość 40. Hover: strzałka skręca w górę.
// Pressed: oba elementy w kolorze hover. Disabled: tło action/disabled, tekst muted.

export type WariantPrzycisku = "primary" | "secondary" | "ciemny";

const etykieta: Record<WariantPrzycisku, string> = {
  primary: "bg-action-primary text-text-on-accent",
  secondary: "bg-surface-card text-text-primary border border-border-on-accent",
  ciemny: "bg-surface-inverse text-text-inverse",
};

const kwadrat: Record<WariantPrzycisku, string> = {
  primary:
    "bg-action-primary text-text-on-accent group-hover:bg-action-primary-hover group-active:bg-action-primary-hover",
  secondary:
    "bg-surface-card text-text-primary border border-border-on-accent group-hover:border-transparent group-hover:bg-action-primary group-hover:text-text-on-accent",
  ciemny:
    "bg-surface-inverse text-text-inverse group-hover:bg-action-primary group-hover:text-text-on-accent",
};

const wylaczony = {
  etykieta: "bg-action-disabled text-text-muted border-transparent",
  kwadrat: "bg-action-disabled border-transparent",
};

type Wspolne = {
  wariant?: WariantPrzycisku;
  children: ReactNode;
  className?: string;
  /** Rozciąga etykietę na całą szerokość (np. formularze mobile). */
  pelnaSzerokosc?: boolean;
};

type JakoPrzycisk = Wspolne & Omit<ComponentProps<"button">, "children" | "className">;
type JakoLink = Wspolne & { href: string } & Omit<
    ComponentProps<typeof Link>,
    "children" | "className"
  >;

function Srodek({
  wariant,
  disabled,
  children,
  pelnaSzerokosc,
}: {
  wariant: WariantPrzycisku;
  disabled?: boolean;
  children: ReactNode;
  pelnaSzerokosc?: boolean;
}) {
  return (
    <>
      <span
        className={cn(
          "flex h-(--size-control) items-center justify-center rounded-control px-m type-label whitespace-nowrap",
          pelnaSzerokosc && "flex-1",
          disabled ? wylaczony.etykieta : etykieta[wariant],
        )}
      >
        {children}
      </span>
      <span
        aria-hidden
        className={cn(
          "relative flex size-(--size-control) shrink-0 items-center justify-center rounded-control transition-colors duration-200",
          disabled ? wylaczony.kwadrat : kwadrat[wariant],
          disabled && (wariant === "ciemny" ? "text-text-inverse" : "text-text-primary"),
        )}
      >
        <Ikona
          nazwa="arrow-right"
          rozmiar={16}
          className={cn(!disabled && "transition-opacity duration-200 group-hover:opacity-0")}
        />
        {!disabled && (
          <Ikona
            nazwa="arrow-top-right"
            rozmiar={16}
            className="absolute opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-active:scale-[0.875]"
          />
        )}
      </span>
    </>
  );
}

const baza = "group inline-flex items-stretch gap-[2px] select-none";

export function ButtonSplit(props: JakoPrzycisk | JakoLink) {
  const { wariant = "primary", children, className, pelnaSzerokosc } = props;

  if ("href" in props && props.href !== undefined) {
    const { wariant: _w, children: _c, className: _cl, pelnaSzerokosc: _p, ...linkProps } = props;
    return (
      <Link {...linkProps} className={cn(baza, pelnaSzerokosc && "flex w-full", className)}>
        <Srodek wariant={wariant} pelnaSzerokosc={pelnaSzerokosc}>
          {children}
        </Srodek>
      </Link>
    );
  }

  const {
    wariant: _w,
    children: _c,
    className: _cl,
    pelnaSzerokosc: _p,
    type = "button",
    disabled,
    ...buttonProps
  } = props as JakoPrzycisk;
  return (
    <button
      {...buttonProps}
      type={type}
      disabled={disabled}
      className={cn(
        baza,
        "cursor-pointer disabled:cursor-not-allowed",
        pelnaSzerokosc && "flex w-full",
        className,
      )}
    >
      <Srodek wariant={wariant} disabled={disabled} pelnaSzerokosc={pelnaSzerokosc}>
        {children}
      </Srodek>
    </button>
  );
}

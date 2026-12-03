import Link from "next/link";
import type { ComponentProps } from "react";
import { Ikona, type NazwaIkony } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Przycisk ikony” (1013:2073).
// Przycisk z samą ikoną, 40×40, promień 4. Szkło tylko na zdjęciach. Zawsze aria-label.
// Pressed: ikona zmniejsza się do 21 px (scale 0.875).

export type WariantPrzyciskuIkony = "primary" | "secondary" | "ciemny" | "szklo";

const warianty: Record<WariantPrzyciskuIkony, string> = {
  primary:
    "bg-action-primary text-text-on-accent hover:bg-action-primary-hover active:bg-action-primary-hover",
  secondary:
    "border border-border-default bg-surface-card text-text-primary hover:bg-action-primary active:bg-action-primary",
  ciemny: "bg-surface-inverse text-text-inverse hover:bg-action-primary active:bg-action-primary",
  // Hover/pressed: przyciemnienie 40% zamiast 24% (Figma; brak tokenu dla tej wartości).
  szklo:
    "glass text-text-on-image hover:[background:linear-gradient(rgb(255_255_255/0.16),rgb(255_255_255/0.16)),rgb(0_0_0/0.4)] active:[background:linear-gradient(rgb(255_255_255/0.16),rgb(255_255_255/0.16)),rgb(0_0_0/0.4)]",
};

const wylaczone: Record<WariantPrzyciskuIkony, string> = {
  primary: "bg-action-disabled text-text-muted",
  secondary: "border border-border-default bg-action-disabled text-text-muted",
  ciemny: "bg-action-disabled text-text-muted",
  szklo: "glass text-text-on-image/40",
};

type Wspolne = {
  /** Tekst dla czytnika ekranu (aria-label) — wymagany. */
  etykieta: string;
  ikona?: NazwaIkony;
  wariant?: WariantPrzyciskuIkony;
  className?: string;
};

type JakoPrzycisk = Wspolne & Omit<ComponentProps<"button">, "children" | "className">;
type JakoLink = Wspolne & { href: string } & Omit<
    ComponentProps<typeof Link>,
    "children" | "className"
  >;

const baza =
  "group inline-flex size-(--size-control) shrink-0 items-center justify-center rounded-control transition-colors duration-200";

function Srodek({ ikona, aktywny }: { ikona: NazwaIkony; aktywny: boolean }) {
  return (
    <Ikona
      nazwa={ikona}
      rozmiar={24}
      className={cn(aktywny && "transition-transform duration-200 group-active:scale-[0.875]")}
    />
  );
}

export function PrzyciskIkony(props: JakoPrzycisk | JakoLink) {
  const { etykieta, ikona = "arrow-right", wariant = "primary", className } = props;

  if ("href" in props && props.href !== undefined) {
    const { etykieta: _e, ikona: _i, wariant: _w, className: _c, ...linkProps } = props;
    return (
      <Link {...linkProps} aria-label={etykieta} className={cn(baza, warianty[wariant], className)}>
        <Srodek ikona={ikona} aktywny />
      </Link>
    );
  }

  const {
    etykieta: _e,
    ikona: _i,
    wariant: _w,
    className: _c,
    type = "button",
    disabled,
    ...buttonProps
  } = props as JakoPrzycisk;
  return (
    <button
      {...buttonProps}
      type={type}
      disabled={disabled}
      aria-label={etykieta}
      className={cn(
        baza,
        "cursor-pointer disabled:cursor-not-allowed",
        disabled ? wylaczone[wariant] : warianty[wariant],
        className,
      )}
    >
      <Srodek ikona={ikona} aktywny={!disabled} />
    </button>
  );
}

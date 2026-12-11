import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { StrzalkaPrzesuwana } from "./StrzalkaPrzesuwana";

// Figma: 📒UI KIT → „Button — split” (953:3577).
// Etykieta + kwadrat ze strzałką, wysokość 40. Hover/Pressed: strzałka przejeżdża w prawo;
// primary — oba elementy w action/primary-hover, secondary — oba na surface/page (kwadrat bez
// obramowania), ciemny bez zmiany koloru. Disabled: tło action/disabled, tekst muted, strzałka stoi.

export type WariantPrzycisku = "primary" | "secondary" | "ciemny";

const naHover = {
  // Biały tekst na primary-hover: ciemny (#111) daje tylko 3,7:1, biały 5,1:1 (WCAG AA, decyzja w docs/decyzje.md).
  primary:
    "group-hover:bg-action-primary-hover group-focus-visible:bg-action-primary-hover group-active:bg-action-primary-hover group-hover:text-text-on-image group-focus-visible:text-text-on-image group-active:text-text-on-image",
  secondary:
    "group-hover:bg-surface-page group-focus-visible:bg-surface-page group-active:bg-surface-page",
};

const etykieta: Record<WariantPrzycisku, string> = {
  primary: cn("bg-action-primary text-text-on-accent", naHover.primary),
  secondary: cn(
    "bg-surface-card text-text-primary border border-border-on-accent",
    naHover.secondary,
  ),
  ciemny: "bg-surface-inverse text-text-inverse",
};

const kwadrat: Record<WariantPrzycisku, string> = {
  primary: cn("bg-action-primary text-text-on-accent", naHover.primary),
  secondary: cn(
    "bg-surface-card text-text-primary border border-border-on-accent",
    naHover.secondary,
    "group-hover:border-transparent group-focus-visible:border-transparent group-active:border-transparent",
  ),
  ciemny: "bg-surface-inverse text-text-inverse",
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
  /** Akcja trwa: kręciołek zamiast strzałki, aria-busy (uwagi z testów: „nic się nie dzieje”). */
  laduje?: boolean;
};

type JakoPrzycisk = Wspolne & Omit<ComponentProps<"button">, "children" | "className">;
type JakoLink = Wspolne & { href: string } & Omit<
    ComponentProps<typeof Link>,
    "children" | "className"
  >;

function Kreciolek() {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      aria-hidden
      focusable="false"
      className="animate-spin motion-reduce:animate-pulse"
    >
      <circle
        cx="8"
        cy="8"
        r="6"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="2"
      />
      <path
        d="M8 2a6 6 0 0 1 6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Srodek({
  wariant,
  disabled,
  children,
  pelnaSzerokosc,
  laduje,
}: {
  wariant: WariantPrzycisku;
  disabled?: boolean;
  children: ReactNode;
  pelnaSzerokosc?: boolean;
  laduje?: boolean;
}) {
  return (
    <>
      <span
        className={cn(
          "flex h-(--size-control) items-center justify-center rounded-control px-m type-label whitespace-nowrap transition-colors duration-200",
          pelnaSzerokosc && "flex-1",
          disabled ? wylaczony.etykieta : etykieta[wariant],
        )}
      >
        {children}
      </span>
      <span
        aria-hidden
        className={cn(
          "relative flex size-(--size-control) shrink-0 items-center justify-center overflow-hidden rounded-control transition-colors duration-200",
          disabled ? wylaczony.kwadrat : kwadrat[wariant],
          disabled && (wariant === "ciemny" ? "text-text-inverse" : "text-text-primary"),
        )}
      >
        {laduje ? <Kreciolek /> : <StrzalkaPrzesuwana aktywna={!disabled} />}
      </span>
    </>
  );
}

const baza = "group inline-flex items-stretch gap-[2px] select-none";

export function ButtonSplit(props: JakoPrzycisk | JakoLink) {
  const { wariant = "primary", children, className, pelnaSzerokosc } = props;

  if ("href" in props && props.href !== undefined) {
    const {
      wariant: _w,
      children: _c,
      className: _cl,
      pelnaSzerokosc: _p,
      laduje: _l,
      ...linkProps
    } = props;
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
    laduje,
    type = "button",
    disabled,
    ...buttonProps
  } = props as JakoPrzycisk;
  return (
    <button
      {...buttonProps}
      type={type}
      disabled={disabled}
      aria-busy={laduje || undefined}
      className={cn(
        baza,
        "cursor-pointer disabled:cursor-not-allowed",
        pelnaSzerokosc && "flex w-full",
        className,
      )}
    >
      <Srodek wariant={wariant} disabled={disabled} pelnaSzerokosc={pelnaSzerokosc} laduje={laduje}>
        {children}
      </Srodek>
    </button>
  );
}

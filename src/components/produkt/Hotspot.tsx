"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import styles from "./Hotspot.module.css";

// Figma: 📒UI KIT → „Hotspot” (920:2146).
// Punkt 40×40: środek 12 px biały 72%, pierścień biały 16%, puls co 2 s (bez pulsu przy
// prefers-reduced-motion). Karta: szkło, promień 8, maks. 280.
// Desktop: hover, mobile: tap, klawiatura: Enter/Esc. Maks. 3 na zdjęcie.
// Umieść w kontenerze `relative`; x/y to pozycja środka punktu w % kontenera.

type Props = {
  tytul: string;
  opis: string;
  /** Pozycja w % szerokości kontenera. Bez x/y hotspot jest w przepływie (styleguide). */
  x?: number;
  y?: number;
  /** Po której stronie punktu otwiera się karta. */
  strona?: "prawo" | "lewo";
  domyslnieOtwarty?: boolean;
  className?: string;
};

export function Hotspot({
  tytul,
  opis,
  x,
  y,
  strona = "prawo",
  domyslnieOtwarty = false,
  className,
}: Props) {
  const [otwarty, ustawOtwarty] = useState(domyslnieOtwarty);
  const id = useId();
  const kontener = useRef<HTMLDivElement>(null);
  const przycisk = useRef<HTMLButtonElement>(null);
  const mysz = useRef(false);

  // Tap poza hotspotem zamyka kartę.
  useEffect(() => {
    if (!otwarty) return;
    function poza(e: PointerEvent) {
      if (!kontener.current?.contains(e.target as Node)) ustawOtwarty(false);
    }
    document.addEventListener("pointerdown", poza);
    return () => document.removeEventListener("pointerdown", poza);
  }, [otwarty]);

  const pozycja: CSSProperties | undefined =
    x !== undefined && y !== undefined ? { left: `${x}%`, top: `${y}%` } : undefined;

  return (
    <div
      ref={kontener}
      style={pozycja}
      className={cn(
        "flex items-center gap-s",
        strona === "lewo" && "flex-row-reverse",
        pozycja && "absolute -translate-y-1/2",
        pozycja && (strona === "lewo" ? "translate-x-[calc(-100%+20px)]" : "-translate-x-5"),
        otwarty && "z-10",
        className,
      )}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") ustawOtwarty(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") ustawOtwarty(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && otwarty) {
          ustawOtwarty(false);
          przycisk.current?.focus();
        }
      }}
    >
      <button
        ref={przycisk}
        type="button"
        aria-expanded={otwarty}
        aria-controls={`${id}-karta`}
        aria-label={tytul}
        onPointerDown={(e) => {
          mysz.current = e.pointerType === "mouse";
        }}
        onClick={(e) => {
          // Mysz steruje hoverem; klik z klawiatury (detail 0) albo tap przełącza.
          if (e.detail === 0 || !mysz.current) ustawOtwarty((o) => !o);
        }}
        className="relative size-(--size-control) shrink-0 cursor-pointer rounded-pill"
      >
        <span
          aria-hidden
          className={cn(
            "absolute inset-0 rounded-pill border border-(--glass-border)",
            otwarty ? "bg-(--glass-border)" : cn("bg-[rgb(255_255_255/0.16)]", styles.puls),
          )}
        />
        <span
          aria-hidden
          className={cn(
            "absolute top-1/2 left-1/2 size-3 -translate-1/2 rounded-pill",
            otwarty ? "bg-text-on-image" : "bg-text-on-image-muted",
          )}
        />
      </button>
      <div
        id={`${id}-karta`}
        hidden={!otwarty}
        className="w-70 max-w-[calc(100vw-2*var(--spacing-m))] shrink-0 flex-col gap-s rounded-tile p-m text-text-on-image glass [&:not([hidden])]:flex"
      >
        <p className="type-h4">{tytul}</p>
        <p className="type-body-s text-text-on-image-muted">{opis}</p>
      </div>
    </div>
  );
}

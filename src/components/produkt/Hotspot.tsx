"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import styles from "./Hotspot.module.css";

// Figma: 📒UI KIT → „Hotspot” (920:2146), kartka „Hotspoty” (964:2314).
// Punkt 40×40: środek 12 px biały 72%, pierścień biały 16%, puls co 2 s (bez pulsu przy
// prefers-reduced-motion). Karta: szkło, promień 8, maks. 280, wejście opacity + translateX −8 → 0.
// Desktop: hover (zamknięcie z opóźnieniem 150 ms, żeby kursor zdążył na kartę), focus z klawiatury
// otwiera, Enter przełącza, Esc zamyka. Mobile: tap. Jednocześnie otwarta jedna karta.
// Wariant `arkusz`: karta jako „bottom sheet” na dole najbliższego kontenera `relative` (mobile).
// Umieść w kontenerze `relative`; x/y to pozycja środka punktu w % kontenera.

const ZDARZENIE = "kova:hotspot";
const OPOZNIENIE_ZAMKNIECIA = 150;

type Props = {
  tytul: string;
  opis: string;
  /** Pozycja w % szerokości kontenera. Bez x/y hotspot jest w przepływie (styleguide). */
  x?: number;
  y?: number;
  /** Po której stronie punktu otwiera się karta. */
  strona?: "prawo" | "lewo";
  /** Karta na dole kontenera (bottom sheet) zamiast obok punktu. */
  arkusz?: boolean;
  domyslnieOtwarty?: boolean;
  className?: string;
};

export function Hotspot({
  tytul,
  opis,
  x,
  y,
  strona = "prawo",
  arkusz = false,
  domyslnieOtwarty = false,
  className,
}: Props) {
  const [otwarty, ustawOtwarty] = useState(domyslnieOtwarty);
  const id = useId();
  const kontener = useRef<HTMLDivElement>(null);
  const przycisk = useRef<HTMLButtonElement>(null);
  const mysz = useRef(false);
  const zegar = useRef<ReturnType<typeof setTimeout>>(undefined);

  function otworz() {
    clearTimeout(zegar.current);
    ustawOtwarty(true);
  }

  // Tap poza hotspotem zamyka kartę; otwarcie innego hotspotu zamyka ten.
  useEffect(() => {
    if (!otwarty) return;
    window.dispatchEvent(new CustomEvent(ZDARZENIE, { detail: id }));
    function poza(e: PointerEvent) {
      if (!kontener.current?.contains(e.target as Node)) ustawOtwarty(false);
    }
    function inny(e: Event) {
      if ((e as CustomEvent<string>).detail !== id) ustawOtwarty(false);
    }
    document.addEventListener("pointerdown", poza);
    window.addEventListener(ZDARZENIE, inny);
    return () => {
      document.removeEventListener("pointerdown", poza);
      window.removeEventListener(ZDARZENIE, inny);
    };
  }, [otwarty, id]);

  useEffect(() => () => clearTimeout(zegar.current), []);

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
        if (e.pointerType === "mouse") otworz();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        clearTimeout(zegar.current);
        zegar.current = setTimeout(() => ustawOtwarty(false), OPOZNIENIE_ZAMKNIECIA);
      }}
      onBlur={(e) => {
        if (!kontener.current?.contains(e.relatedTarget as Node | null)) ustawOtwarty(false);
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
        aria-describedby={otwarty ? `${id}-karta` : undefined}
        aria-label={tytul}
        onPointerDown={(e) => {
          mysz.current = e.pointerType === "mouse";
        }}
        onFocus={(e) => {
          // Focus z klawiatury otwiera kartę (kartka „Hotspoty”); klik myszą steruje hoverem.
          if (e.currentTarget.matches(":focus-visible")) otworz();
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
        role="tooltip"
        hidden={!otwarty}
        className={cn(
          "w-70 max-w-[calc(100vw-2*var(--spacing-m))] shrink-0 flex-col gap-s rounded-tile p-m text-text-on-image glass [&:not([hidden])]:flex",
          styles.wejscie,
          arkusz && "absolute inset-x-m bottom-m w-auto max-w-none",
        )}
      >
        <p className="type-h4">{tytul}</p>
        <p className="type-body-s text-text-on-image-muted">{opis}</p>
      </div>
    </div>
  );
}

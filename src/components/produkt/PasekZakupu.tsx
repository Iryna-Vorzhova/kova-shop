"use client";

import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { formatujCene } from "@/lib/cena";
import { cn } from "@/lib/cn";
import { WyborWagi, type OpcjaWagi } from "./SegmentWagi";

// Figma: 📒UI KIT → „Pasek zakupu” (1060:465), warianty Desktop / Mobile.
// Przyklejony pasek na PDP: pojawia się, gdy „Dodaj do koszyka” w hero zniknie z ekranu
// (hook usePasekZakupu), znika nad stopką. Desktop: 1280 przy dolnej krawędzi (24 px),
// z przełącznikiem wagi. Mobile: 374 px — nazwa, wybrana waga, cena i przycisk.
// Kreda + obrys, bez cienia.

type Uklad = "auto" | "desktop" | "mobile";

type Props = {
  nazwa: string;
  /** Desktop, pod nazwą, np. „★ 4,9 · 847 opinii”. */
  meta: string;
  /** Mobile, pod nazwą, np. „16 kg · Czarny mat”. */
  opisWyboru: string;
  /** Cena w groszach. */
  cena: number;
  /** Najniższa cena z 30 dni (Omnibus), w groszach. */
  najnizszaCena30: number;
  /** Np. „Najniższa z 30 dni:”. */
  etykietaNajnizszej: string;
  wagi: OpcjaWagi[];
  wybranaWaga?: string;
  onZmianaWagi?: (waga: string) => void;
  /** Nazwa grupy wag dla czytnika ekranu. */
  etykietaWag: string;
  /** Desktop, np. „Dodaj do koszyka”. */
  przycisk: string;
  /** Mobile, np. „Dodaj”. */
  przyciskMobile: string;
  onDodaj?: () => void;
  /** auto = przełącza się przy 768 px; desktop/mobile wymuszają wariant (styleguide). */
  uklad?: Uklad;
  /** Przyklejony do dołu ekranu (position: fixed). */
  przyklejony?: boolean;
  /** Dla przyklejonego: czy widoczny (np. z usePasekZakupu). */
  widoczny?: boolean;
  className?: string;
};

export function PasekZakupu({
  nazwa,
  meta,
  opisWyboru,
  cena,
  najnizszaCena30,
  etykietaNajnizszej,
  wagi,
  wybranaWaga,
  onZmianaWagi,
  etykietaWag,
  przycisk,
  przyciskMobile,
  onDodaj,
  uklad = "auto",
  przyklejony,
  widoczny = true,
  className,
}: Props) {
  const pokazDesktop =
    uklad === "auto" ? "hidden md:flex" : uklad === "desktop" ? "flex" : "hidden";
  const pokazMobile = uklad === "auto" ? "flex md:hidden" : uklad === "mobile" ? "flex" : "hidden";
  const ukryty = przyklejony && !widoczny;

  return (
    <div
      role="region"
      aria-label={nazwa}
      inert={ukryty}
      className={cn(
        "w-full rounded-tile border border-border-default bg-surface-card",
        przyklejony &&
          "fixed inset-x-0 bottom-m z-40 mx-auto w-[calc(100%-var(--spacing-m))] transition-[translate,opacity] duration-200 md:bottom-l",
        ukryty && "pointer-events-none translate-y-full opacity-0",
        uklad === "mobile"
          ? "max-w-[374px]"
          : uklad === "desktop"
            ? "max-w-[1280px]"
            : "max-w-[374px] md:max-w-[1280px]",
        className,
      )}
    >
      {/* Desktop */}
      <div className={cn(pokazDesktop, "h-18 items-center justify-between gap-l py-s pr-s pl-l")}>
        <div className="flex shrink-0 flex-col">
          <p className="type-body whitespace-nowrap text-text-primary">{nazwa}</p>
          <p className="type-label whitespace-nowrap text-text-secondary">{meta}</p>
        </div>
        <WyborWagi
          opcje={wagi}
          etykieta={etykietaWag}
          wartosc={wybranaWaga}
          onZmiana={onZmianaWagi}
          waskie
          className="flex-nowrap"
        />
        <div className="flex shrink-0 items-center gap-l">
          <div className="flex flex-col items-end">
            <p className="type-h4 whitespace-nowrap text-text-primary">{formatujCene(cena)}</p>
            <p className="type-label whitespace-nowrap text-text-secondary">
              {etykietaNajnizszej} {formatujCene(najnizszaCena30)}
            </p>
          </div>
          <ButtonSplit onClick={onDodaj}>{przycisk}</ButtonSplit>
        </div>
      </div>

      {/* Mobile */}
      <div className={cn(pokazMobile, "h-16 items-center justify-between gap-m py-s pr-s pl-m")}>
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="truncate type-body text-text-primary">{nazwa}</p>
          <p className="truncate type-label text-text-secondary">{opisWyboru}</p>
        </div>
        <div className="flex shrink-0 items-center gap-s">
          <p className="type-h4 whitespace-nowrap text-text-primary">{formatujCene(cena)}</p>
          <ButtonSplit onClick={onDodaj}>{przyciskMobile}</ButtonSplit>
        </div>
      </div>
    </div>
  );
}

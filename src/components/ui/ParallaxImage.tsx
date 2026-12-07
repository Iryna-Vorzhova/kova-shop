import Image, { type ImageProps } from "next/image";
import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

// Figma: „Kartka dla Claude Code / Zasada: paralaksa zdjęć” — zasada globalna.
// Kontener przycięty, obraz w środku scale 1.12, translateY −6% → +6% liniowo względem
// pozycji w viewporcie (mobile ±3%). Tylko transform. prefers-reduced-motion → bez ruchu, scale 1.
// Wyjątki (bez paralaksy): ikony, logo, awatary, miniatury < 120 px, koszyk/kasa, packshoty PDP.
// Faza 9: animacja przewijania w CSS (klasa .paralaksa w globals.css) zamiast biblioteki motion —
// komponent serwerowy, zero JS w przeglądarce.

type Props = Omit<ImageProps, "fill" | "className"> & {
  /** Siła ruchu (desktop). Mobile dostaje połowę. */
  sila?: number;
  className?: string;
  /** Klasy obrazu (np. object-position). */
  klasyObrazu?: string;
};

export function ParallaxImage({ sila = 0.06, className, klasyObrazu, alt, ...obraz }: Props) {
  const zasieg = `${sila * 100}%`;
  const zmienne = { "--paralaksa-desktop": zasieg } as CSSProperties;
  return (
    <div className={cn("relative overflow-clip", className)}>
      <div className="paralaksa absolute inset-0" style={zmienne}>
        <Image {...obraz} alt={alt} fill className={cn("object-cover", klasyObrazu)} />
      </div>
    </div>
  );
}

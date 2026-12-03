"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image, { type ImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

// Figma: „Kartka dla Claude Code / Zasada: paralaksa zdjęć” — zasada globalna.
// Kontener overflow-hidden, obraz w środku scale 1.12, translateY −6% → +6% liniowo względem
// pozycji w viewporcie (mobile ±3%). Tylko transform. prefers-reduced-motion → bez ruchu, scale 1.
// Wyjątki (bez paralaksy): ikony, logo, awatary, miniatury < 120 px, koszyk/kasa, packshoty PDP.

type Props = Omit<ImageProps, "fill" | "className"> & {
  /** Siła ruchu (desktop). Mobile dostaje połowę. */
  sila?: number;
  className?: string;
  /** Klasy obrazu (np. object-position). */
  klasyObrazu?: string;
  /** Dodatkowe skalowanie (np. hover-zoom 1.04 mnoży się przez 1.12). */
  dodatkowaSkala?: number;
};

export function ParallaxImage({
  sila = 0.06,
  className,
  klasyObrazu,
  dodatkowaSkala = 1,
  alt,
  ...obraz
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const bezRuchu = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // Mobile (< 768 px): połowa ruchu (±3%).
  const [waski, ustawWaski] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(width < 48rem)");
    const zmiana = () => ustawWaski(mq.matches);
    zmiana();
    mq.addEventListener("change", zmiana);
    return () => mq.removeEventListener("change", zmiana);
  }, []);
  const zasieg = `${(waski ? sila / 2 : sila) * 100}%`;
  const y = useTransform(scrollYProgress, [0, 1], [`-${zasieg}`, zasieg]);

  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <motion.div
        className="absolute inset-0"
        style={bezRuchu ? undefined : { y, scale: 1.12 * dodatkowaSkala, willChange: "transform" }}
      >
        <Image {...obraz} alt={alt} fill className={cn("object-cover", klasyObrazu)} />
      </motion.div>
    </div>
  );
}

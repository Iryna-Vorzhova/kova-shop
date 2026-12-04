"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

// Wjazd kafla przy wejściu w viewport: translateY 40 → 0, opacity 0 → 1, raz.
// Kafle bento po kolei co 80 ms (prop `kolejnosc`). Reduced-motion → bez ruchu.

export function RysySaWCenieWejscie({
  children,
  kolejnosc = 0,
  className,
}: {
  children: ReactNode;
  kolejnosc?: number;
  className?: string;
}) {
  const bezRuchu = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={bezRuchu ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: "easeOut", delay: kolejnosc * 0.08 }}
    >
      {children}
    </motion.div>
  );
}

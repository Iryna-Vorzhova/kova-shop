"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

// Karta obietnicy przy wejściu w viewport: translateY 48 → 0, opacity 0 → 1, 500 ms ease-out, raz.
// Reduced-motion → karta widoczna od razu.

export function CzteryObietniceWejscie({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const bezRuchu = useReducedMotion();
  return (
    <motion.li
      className={className}
      initial={bezRuchu ? false : { opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      {children}
    </motion.li>
  );
}

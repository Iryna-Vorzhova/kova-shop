"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

// Wejście kafli opinii (kartka 969:2302): translateY 24 → 0 + opacity, stagger 80 ms.
// prefers-reduced-motion → bez animacji.

export function OpinieWejscie({
  indeks,
  children,
  className,
}: {
  indeks: number;
  children: ReactNode;
  className?: string;
}) {
  const bezRuchu = useReducedMotion();
  if (bezRuchu) return <div className={cn("flex flex-col", className)}>{children}</div>;
  return (
    <motion.div
      className={cn("flex flex-col", className)}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: "easeOut", delay: indeks * 0.08 }}
    >
      {children}
    </motion.div>
  );
}

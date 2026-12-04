"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";

// Figma: „Hero — bento (Kalstore)”, adnotacja: przy scrollu kafle lekko się zmniejszają
// (scale 0.98) — efekt „karty odjeżdżają”. Tylko transform; reduced-motion → bez ruchu.

export function HeroOdjazd({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const bezRuchu = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.98]);

  return (
    <motion.div ref={ref} className={className} style={bezRuchu ? undefined : { scale }}>
      {children}
    </motion.div>
  );
}

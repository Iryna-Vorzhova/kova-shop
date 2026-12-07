import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

// Figma: „Hero — bento (Kalstore)”, adnotacja: przy scrollu kafle lekko się zmniejszają
// (scale 0.98) — efekt „karty odjeżdżają”. Tylko transform; reduced-motion → bez ruchu.
// Faza 9: animacja przewijania w CSS (.hero-odjazd w globals.css) zamiast biblioteki motion.

export function HeroOdjazd({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("hero-odjazd", className)}>{children}</div>;
}

import type { ReactNode } from "react";
import { Wejscie } from "@/components/ui/Wejscie";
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
  return (
    <Wejscie przesuniecie={24} opoznienie={indeks * 80} className={cn("flex flex-col", className)}>
      {children}
    </Wejscie>
  );
}

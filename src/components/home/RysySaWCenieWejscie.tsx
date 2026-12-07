import type { ReactNode } from "react";
import { Wejscie } from "@/components/ui/Wejscie";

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
  return (
    <Wejscie przesuniecie={40} opoznienie={kolejnosc * 80} className={className}>
      {children}
    </Wejscie>
  );
}

import type { ReactNode } from "react";
import { Wejscie } from "@/components/ui/Wejscie";

// Karta obietnicy przy wejściu w viewport: translateY 48 → 0, opacity 0 → 1, 500 ms ease-out, raz.
// Reduced-motion → karta widoczna od razu.

export function CzteryObietniceWejscie({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Wejscie jako="li" przesuniecie={48} prog={0.3} className={className}>
      {children}
    </Wejscie>
  );
}

"use client";

import { LazyMotion } from "motion/react";
import type { ReactNode } from "react";

// Faza 9 (Lighthouse Home): komponenty z animacją używają lekkiego `m.*` z "motion/react-m",
// a cechy animacji doładowują się asynchronicznie po hydratacji (osobny chunk).
const laduj = () => import("./cechy-ruchu").then((r) => r.default);

export function LeniwyRuch({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={laduj} strict>
      {children}
    </LazyMotion>
  );
}

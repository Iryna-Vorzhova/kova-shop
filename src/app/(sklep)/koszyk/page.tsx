import type { Metadata } from "next";
import { Suspense } from "react";
import { CofnijUsuniecie } from "@/components/koszyk/Cofnij";
import { StronaKoszyka } from "@/components/koszyk/StronaKoszyka";

// Koszyk czyta ciasteczko (dynamiczne przy cacheComponents) — treść w <Suspense>.

export const metadata: Metadata = {
  title: "Koszyk",
  robots: { index: false },
};

// Szkielet sięga poza dolną krawędź ekranu: pusty i pełny koszyk są wyższe niż ekran,
// więc stopka nie mignie na ekranie przed podmianą treści (CLS, faza 9).
function Szkielet() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-360 flex-col gap-s px-s pb-s" aria-busy>
      <div className="h-64 rounded-tile bg-surface-card md:h-72" />
      <div className="flex flex-col gap-s md:flex-row">
        <div className="h-96 rounded-tile bg-surface-card md:flex-1" />
        <div className="h-96 rounded-tile bg-surface-card md:w-118" />
      </div>
    </div>
  );
}

export default function Koszyk() {
  return (
    <CofnijUsuniecie>
      <Suspense fallback={<Szkielet />}>
        <StronaKoszyka />
      </Suspense>
    </CofnijUsuniecie>
  );
}

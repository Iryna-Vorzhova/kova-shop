import type { Metadata } from "next";
import { Suspense } from "react";
import { WynikDoboru, WynikDoboruSzkielet } from "@/components/dobor/WynikDoboru";

// Wynik doboru wagi (Mapa nawigacji: /dobierz-wage/wynik). Osobisty wynik — bez indeksowania.

export const metadata: Metadata = {
  title: "Twoja waga",
  robots: { index: false, follow: true },
};

export default function StronaWyniku() {
  return (
    <Suspense fallback={<WynikDoboruSzkielet />}>
      <WynikDoboru />
    </Suspense>
  );
}

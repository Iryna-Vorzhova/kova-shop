import type { Metadata } from "next";
import { Quiz } from "@/components/dobor/Quiz";

// Dobór wagi (Mapa nawigacji: /dobierz-wage). Własny układ z „Paskiem quizu” zamiast nawigacji sklepu.

export const metadata: Metadata = {
  title: "Dobór wagi",
  description: "Trzy pytania i minuta. Podpowiemy, od jakiej wagi kettlebella zacząć — i dlaczego.",
  alternates: { canonical: "/dobierz-wage" },
};

export default function DoborWagi() {
  return <Quiz />;
}

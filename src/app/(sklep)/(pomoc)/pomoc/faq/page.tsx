import type { Metadata } from "next";
import { ListaFaq } from "@/components/pomoc/ListaFaq";
import { pobierzFaqStrony } from "@/lib/faq";

// Figma: „Moje konto — Pomoc — FAQ” (desktop 1131:16176, mobile 1131:16506).
// Pytania z bazy (tabela `faq`, tag 'strona-faq'), szukanie po stronie klienta.

export const metadata: Metadata = {
  title: "FAQ",
  description: "Najczęstsze pytania o zamówienia, dostawę, zwroty, produkt i konto.",
  alternates: { canonical: "C:/Program Files/Git/pomoc/faq" },
};

export default async function StronaFaq() {
  const grupy = await pobierzFaqStrony();
  return (
    <ListaFaq
      grupy={grupy}
      naglowek={{
        biezaca: "FAQ",
        tytul: "Pytania i odpowiedzi.",
        tytulMuted: "Wszystkie w jednym miejscu.",
        lead: "Najczęstsze pytania o zamówienia, dostawę, zwroty, produkt i konto.",
      }}
    />
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { FormularzProduktu } from "@/components/admin/FormularzProduktu";
import { wymagajAdmina } from "@/lib/admin/dostep";
import { wykonczenia } from "@/lib/admin/produkt";

// „Admin — Dodaj produkt”: brak ramki w Figmie — ten sam formularz co „Edytuj produkt”, pusty
// (propozycja z docs/decyzje.md C, decyzja M).

export const metadata: Metadata = { title: "Dodaj produkt" };

async function Tresc() {
  await wymagajAdmina();
  return <FormularzProduktu produkt={null} wykonczenia={await wykonczenia()} />;
}

export default function NowyProdukt() {
  return (
    <Suspense fallback={<div className="h-160 rounded-tile bg-surface-card" aria-busy />}>
      <Tresc />
    </Suspense>
  );
}

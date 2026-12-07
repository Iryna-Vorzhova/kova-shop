import type { Metadata } from "next";
import { Suspense } from "react";
import { ListaProduktow } from "@/components/admin/ListaProduktow";
import { wymagajAdmina } from "@/lib/admin/dostep";
import { wierszeProduktow } from "@/lib/admin/produkty";

export const metadata: Metadata = { title: "Produkty" };

async function Tresc() {
  await wymagajAdmina();
  return <ListaProduktow wiersze={await wierszeProduktow()} />;
}

export default function Produkty() {
  return (
    <Suspense fallback={<div className="h-160 rounded-tile bg-surface-card" aria-busy />}>
      <Tresc />
    </Suspense>
  );
}

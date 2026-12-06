import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FormularzProduktu } from "@/components/admin/FormularzProduktu";
import { wymagajAdmina } from "@/lib/admin/dostep";
import { produktDoEdycji, wykonczenia } from "@/lib/admin/produkt";

// Figma: „Admin — Edytuj produkt — Ślady” (1127:15611 / mobile 1127:15757). [id] = wariant.

export const instant = false;
export const metadata: Metadata = { title: "Edytuj produkt" };

async function Tresc({ params, searchParams }: PageProps<"/admin/produkty/[id]">) {
  await wymagajAdmina();
  const [{ id }, p] = await Promise.all([params, searchParams]);
  const [produkt, listaWykonczen] = await Promise.all([produktDoEdycji(id), wykonczenia()]);
  if (!produkt) notFound();
  return (
    <FormularzProduktu
      key={produkt.wariantId}
      produkt={produkt}
      wykonczenia={listaWykonczen}
      zapisano={p.zapisano === "1"}
    />
  );
}

export default function EdytujProdukt(props: PageProps<"/admin/produkty/[id]">) {
  return (
    <Suspense fallback={<div className="h-160 rounded-tile bg-surface-card" aria-busy />}>
      <Tresc {...props} />
    </Suspense>
  );
}

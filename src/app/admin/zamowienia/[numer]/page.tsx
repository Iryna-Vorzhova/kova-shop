import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SzczegolyZamowieniaAdmina } from "@/components/admin/SzczegolyZamowieniaAdmina";
import { wymagajAdmina } from "@/lib/admin/dostep";
import { zamowienieAdmina } from "@/lib/admin/zamowienia";

export const instant = false;
export const metadata: Metadata = { title: "Szczegóły zamówienia" };

async function Tresc({ params }: PageProps<"/admin/zamowienia/[numer]">) {
  await wymagajAdmina();
  const { numer } = await params;
  const z = await zamowienieAdmina(numer);
  if (!z) notFound();
  return <SzczegolyZamowieniaAdmina z={z} />;
}

export default function SzczegolyZamowienia(props: PageProps<"/admin/zamowienia/[numer]">) {
  return (
    <Suspense fallback={<div className="h-160 rounded-tile bg-surface-card" aria-busy />}>
      <Tresc {...props} />
    </Suspense>
  );
}

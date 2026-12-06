import type { Metadata } from "next";
import { Suspense } from "react";
import { ListaZamowienAdmina } from "@/components/admin/ListaZamowienAdmina";
import { wymagajAdmina } from "@/lib/admin/dostep";
import { listaZamowien, wymianyDoObslugi } from "@/lib/admin/zamowienia";

export const metadata: Metadata = { title: "Zamówienia" };

async function Tresc() {
  await wymagajAdmina();
  const [zamowienia, wymiany] = await Promise.all([listaZamowien(), wymianyDoObslugi()]);
  return <ListaZamowienAdmina zamowienia={zamowienia} wymiany={wymiany} />;
}

export default function Zamowienia() {
  return (
    <Suspense fallback={<div className="h-160 rounded-tile bg-surface-card" aria-busy />}>
      <Tresc />
    </Suspense>
  );
}

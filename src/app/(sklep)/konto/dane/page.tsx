import type { Metadata } from "next";
import { Suspense } from "react";
import { FormularzDanych } from "@/components/konto/FormularzDanych";
import { adresZdjeciaProfilowego } from "@/lib/konto/adresy";
import { adresTekstem, inicjaly, wymagajUzytkownika } from "@/lib/konto/sesja";

export const metadata: Metadata = { title: "Dane konta", robots: { index: false } };

async function Tresc() {
  const u = await wymagajUzytkownika("/konto/dane");
  return (
    <FormularzDanych
      dane={{
        id: u.id,
        inicjaly: inicjaly(u),
        zdjecie: adresZdjeciaProfilowego(u.zdjecie),
        nazwa: [u.imie, u.nazwisko].filter(Boolean).join(" "),
        email: u.email,
        adres: adresTekstem(u.adres),
      }}
    />
  );
}

export default function DaneKonta() {
  return (
    <Suspense fallback={<div className="h-160 rounded-tile bg-surface-card" aria-busy />}>
      <Tresc />
    </Suspense>
  );
}

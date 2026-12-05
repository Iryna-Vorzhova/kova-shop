import type { Metadata } from "next";
import { Suspense } from "react";
import { FormularzDanych } from "@/components/kasa/FormularzDanych";
import { RamaKasy } from "@/components/kasa/RamaKasy";
import { SzkieletKasy } from "@/components/kasa/SzkieletKasy";
import { daneKroku } from "@/lib/kasa/strony";

// Kasa — krok 1: Dane i adres (Mapa nawigacji: /checkout).

export const metadata: Metadata = { title: "Kasa — dane", robots: { index: false } };

async function Krok() {
  const { widok, stan } = await daneKroku(1);
  return (
    <RamaKasy krok={1} widok={widok} dostawa={{ cena: 0, nazwa: null }}>
      <FormularzDanych poczatkowe={stan.dane} />
    </RamaKasy>
  );
}

export default function KasaDane() {
  return (
    <Suspense fallback={<SzkieletKasy />}>
      <Krok />
    </Suspense>
  );
}

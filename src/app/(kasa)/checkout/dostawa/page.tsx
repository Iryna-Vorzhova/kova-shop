import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";
import { FormularzDostawy, type OpcjaDostawy } from "@/components/kasa/FormularzDostawy";
import { RamaKasy } from "@/components/kasa/RamaKasy";
import { SzkieletKasy } from "@/components/kasa/SzkieletKasy";
import { KrokUkonczony } from "@/components/procesy/KrokUkonczony";
import { podsumowanieDanych } from "@/lib/kasa/dane";
import { DOMYSLNA_DOSTAWA, dostepnoscDostaw, opisDostawy } from "@/lib/kasa/dostawa";
import { daneKroku } from "@/lib/kasa/strony";
import { kosztDostawy } from "@/lib/kasa/widok";

// Kasa — krok 2: Dostawa (/checkout/dostawa).

export const metadata: Metadata = { title: "Kasa — dostawa", robots: { index: false } };

async function Krok() {
  const { widok, stan } = await daneKroku(2);
  await io();
  const teraz = new Date();
  const wagaRazem = widok.wagiSztuk.reduce((s, w) => s + w, 0);

  const opcje: OpcjaDostawy[] = dostepnoscDostaw(widok.wagiSztuk).map((d) => ({
    id: d.metoda.id,
    nazwa: d.metoda.nazwa,
    opis: opisDostawy(d.metoda.id, teraz),
    cena: d.metoda.cena,
    dostepna: d.dostepna,
    uwaga: !d.dostepna
      ? `Do ${d.metoda.limitPaczki} kg — twoje zamówienie waży ${wagaRazem} kg.`
      : d.liczbaPaczek > 1
        ? `Przyjedzie w ${d.liczbaPaczek} paczkach.`
        : null,
  }));

  const zapisana = stan.dostawa?.metoda;
  const wybrana =
    zapisana && opcje.find((o) => o.id === zapisana)?.dostepna ? zapisana : DOMYSLNA_DOSTAWA;
  const koszt = kosztDostawy(widok, wybrana);

  return (
    <RamaKasy krok={2} widok={widok} dostawa={{ cena: koszt.cena, nazwa: koszt.metoda.nazwa }}>
      <KrokUkonczony
        tytul="Dane i adres"
        podsumowanie={podsumowanieDanych(stan.dane!)}
        hrefZmien="/checkout"
        className="-mt-s"
      />
      <FormularzDostawy opcje={opcje} wybrana={wybrana} paczkomat={stan.dostawa?.paczkomat ?? ""} />
    </RamaKasy>
  );
}

export default function KasaDostawa() {
  return (
    <Suspense fallback={<SzkieletKasy />}>
      <Krok />
    </Suspense>
  );
}

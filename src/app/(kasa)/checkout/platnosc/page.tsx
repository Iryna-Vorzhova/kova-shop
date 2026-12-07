import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Komunikat } from "@/components/formularze/Komunikat";
import { FormularzPlatnosci } from "@/components/kasa/FormularzPlatnosci";
import { RamaKasy } from "@/components/kasa/RamaKasy";
import { SzkieletKasy } from "@/components/kasa/SzkieletKasy";
import { KrokUkonczony } from "@/components/procesy/KrokUkonczony";
import { podsumowanieDanych } from "@/lib/kasa/dane";
import { dzienDostawy, wDzien } from "@/lib/kasa/dostawa";
import { daneKroku } from "@/lib/kasa/strony";
import { kosztDostawy } from "@/lib/kasa/widok";
import { formatujCene } from "@/lib/cena";

// Kasa — krok 3: Płatność (/checkout/platnosc). Baner „To sklep demonstracyjny” z Figmy.

export const metadata: Metadata = { title: "Kasa — płatność", robots: { index: false } };

async function Krok() {
  const { widok, stan } = await daneKroku(3);
  const dane = stan.dane!;
  const dostawa = stan.dostawa!;
  const koszt = kosztDostawy(widok, dostawa.metoda);
  if (!koszt.dostepna) redirect("/checkout/dostawa");
  await io();
  const kiedy = wDzien(dzienDostawy(dostawa.metoda, new Date()));
  const cena = koszt.cena === 0 ? "Gratis" : formatujCene(koszt.cena);
  const paczkomat = dostawa.paczkomat ? ` · ${dostawa.paczkomat}` : "";

  return (
    <RamaKasy krok={3} widok={widok} dostawa={{ cena: koszt.cena, nazwa: koszt.metoda.nazwa }}>
      <div className="-mt-s flex flex-col">
        <KrokUkonczony
          tytul="Dane i adres"
          podsumowanie={podsumowanieDanych(dane)}
          hrefZmien="/checkout"
        />
        <KrokUkonczony
          tytul="Dostawa"
          podsumowanie={`${koszt.metoda.nazwa}${paczkomat} · ${kiedy} · ${cena}`}
          hrefZmien="/checkout/dostawa"
        />
      </div>
      <h1 className="type-h3 text-text-primary">Płatność</h1>
      <Komunikat
        typ="info"
        tytul="To sklep demonstracyjny."
        opis="Nie pobieramy prawdziwych płatności. Użyj karty testowej 4242 4242 4242 4242, data 12/30, CVC 123"
      />
      <FormularzPlatnosci
        razem={widok.suma + koszt.cena}
        imie={`${dane.imie} ${dane.nazwisko}`}
        email={dane.email}
      />
    </RamaKasy>
  );
}

export default function KasaPlatnosc() {
  return (
    <Suspense fallback={<SzkieletKasy />}>
      <Krok />
    </Suspense>
  );
}

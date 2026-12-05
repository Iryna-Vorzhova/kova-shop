import type { Metadata } from "next";
import { Suspense } from "react";
import { FormularzDanych } from "@/components/kasa/FormularzDanych";
import { RamaKasy } from "@/components/kasa/RamaKasy";
import { SzkieletKasy } from "@/components/kasa/SzkieletKasy";
import { daneKroku } from "@/lib/kasa/strony";
import { pobierzUzytkownika } from "@/lib/konto/sesja";

// Kasa — krok 1: Dane i adres (Mapa nawigacji: /checkout).
// Zalogowana osoba: pola wypełnione danymi z konta (domyślny adres z Danych konta), o ile w tej
// kasie nic jeszcze nie wpisano.

export const metadata: Metadata = { title: "Kasa — dane", robots: { index: false } };

async function Krok() {
  const [{ widok, stan }, u] = await Promise.all([daneKroku(1), pobierzUzytkownika()]);
  const zKonta = u
    ? {
        email: u.email,
        imie: u.imie ?? "",
        nazwisko: u.nazwisko ?? "",
        telefon: u.telefon ?? "",
        ulica: u.adres?.street ?? "",
        kod: u.adres?.postal_code ?? "",
        miasto: u.adres?.city ?? "",
      }
    : undefined;
  return (
    <RamaKasy krok={1} widok={widok} dostawa={{ cena: 0, nazwa: null }}>
      <FormularzDanych poczatkowe={stan.dane ?? zKonta} zalogowany={Boolean(u)} />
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

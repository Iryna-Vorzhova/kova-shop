import type { Metadata } from "next";
import { PotwierdzenieZamowienia } from "@/components/zamowienie/PotwierdzenieZamowienia";
import { dzienDostawy, wDzien } from "@/lib/kasa/dostawa";
import { pobierzKatalogKoszyka } from "@/lib/kasa/katalog-koszyka";
import type { Zamowienie } from "@/lib/zamowienia/odczyt";

// Podgląd ekranu „Potwierdzenie zamówienia” z danymi z Figmy (1088:7680) — do porównania zrzutów.
// Prawdziwe potwierdzenie: /zamowienie/[id] (tylko dla przeglądarki, która złożyła zamówienie).

export const metadata: Metadata = {
  title: "Styleguide — potwierdzenie zamówienia",
  robots: { index: false, follow: false },
};

// Czwartek 3 grudnia 2026, 10:00 w Warszawie — jak w Figmie.
const CZWARTEK = new Date("2026-12-03T09:00:00Z");

export default async function PodgladPotwierdzenia() {
  const katalog = await pobierzKatalogKoszyka();
  const kettlebell = Object.values(katalog.warianty).find(
    (w) => w.nazwa === "KOVA Kettlebell 16 kg" && w.opis === "Czarny mat",
  );
  const z: Zamowienie = {
    id: "00000000-0000-4000-8000-000000010482",
    numer: "KV-10482",
    status: "oplacone",
    email: "anna@email.com",
    imie: "Anna",
    nazwisko: "Nowak",
    adres: "ul. Długa 5/2, 00-950 Warszawa",
    firma: null,
    nip: null,
    dostawa: {
      id: "kurier",
      nazwa: "Kurier InPost",
      kiedy: wDzien(dzienDostawy("kurier", CZWARTEK)),
      cena: 0,
      paczkomat: null,
    },
    platnosc: "Karta •••• 4242 (test)",
    suma: 86800,
    razem: 86800,
    utworzone: CZWARTEK,
    pozycje: [
      {
        id: "1",
        nazwa: "KOVA Kettlebell 16 kg",
        opis: "Czarny mat",
        cena: 51900,
        ilosc: 1,
        wariant: kettlebell?.id ?? null,
      },
      {
        id: "2",
        nazwa: "Mata KOVA",
        opis: "6 mm",
        cena: 34900,
        ilosc: 1,
        wariant: katalog.mata?.id ?? null,
      },
    ],
  };
  return (
    <main className="bg-surface-page py-s">
      <PotwierdzenieZamowienia z={z} katalog={katalog} teraz={CZWARTEK} />
    </main>
  );
}

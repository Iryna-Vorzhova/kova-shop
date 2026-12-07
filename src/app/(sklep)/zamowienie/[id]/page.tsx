import type { Metadata } from "next";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Komunikat } from "@/components/formularze/Komunikat";
import { LinkTekstowy } from "@/components/nawigacja/LinkTekstowy";
import { PotwierdzenieZamowienia } from "@/components/zamowienie/PotwierdzenieZamowienia";
import { pobierzKatalogKoszyka } from "@/lib/kasa/katalog-koszyka";
import { zamowienieZalogowanego } from "@/lib/konto/zamowienia";
import { pobierzZamowienie } from "@/lib/zamowienia/odczyt";
import { mojeZamowienia, potwierdzZamowienie } from "@/lib/zamowienia/serwer";

// Potwierdzenie zamówienia (Figma 1088:7680 / 1088:7954).
// Dostęp z przeglądarki, która złożyła zamówienie (ciasteczko „kova_zamowienia”), albo dla
// zalogowanego właściciela zamówienia — inaczej 404.

// Adres zawsze dynamiczny (id zamówienia nieznane przy buildzie): strona blokująca, bez prerenderu
// powłoki — inaczej nagłówek z usePathname() wymagałby <Suspense> w układzie całego sklepu.
export const instant = false;

export const metadata: Metadata = {
  title: "Potwierdzenie zamówienia",
  robots: { index: false },
};

type Props = { params: Promise<{ id: string }> };

async function Tresc({ params }: Props) {
  const { id } = await params;
  if (!(await mojeZamowienia()).includes(id) && !(await zamowienieZalogowanego(id))) notFound();

  let z = await pobierzZamowienie(id);
  if (!z) notFound();

  // BLIK bywa potwierdzany z opóźnieniem — sprawdzamy w Stripe, zanim pokażemy „czekamy”.
  if (z.status === "oczekuje_na_platnosc" && (await potwierdzZamowienie(id)) === "oplacone") {
    z = (await pobierzZamowienie(id)) ?? z;
  }

  if (z.status === "oczekuje_na_platnosc" || z.status === "anulowane") {
    const anulowane = z.status === "anulowane";
    return (
      <div className="mx-auto w-full max-w-360 px-s pb-s">
        <section className="flex flex-col gap-l rounded-tile bg-surface-card p-l md:p-2xl">
          <h1 className="type-h2 text-text-primary">Zamówienie #{z.numer}</h1>
          <Komunikat
            typ={anulowane ? "blad" : "info"}
            tytul={anulowane ? "Płatność nie przeszła." : "Czekamy na potwierdzenie płatności."}
            opis={
              anulowane
                ? "Nic nie zostało pobrane. Twój koszyk czeka — spróbuj jeszcze raz."
                : "Zwykle trwa to kilka sekund. Odśwież stronę za chwilę."
            }
          />
          <LinkTekstowy href={anulowane ? "/koszyk" : `/zamowienie/${z.id}`}>
            {anulowane ? "Wróć do koszyka →" : "Odśwież →"}
          </LinkTekstowy>
        </section>
      </div>
    );
  }

  const katalog = await pobierzKatalogKoszyka();
  await io();
  return <PotwierdzenieZamowienia z={z} katalog={katalog} teraz={new Date()} />;
}

function Szkielet() {
  return (
    <div className="mx-auto flex w-full max-w-360 flex-col gap-s px-s pb-s" aria-busy>
      <div className="h-120 rounded-tile bg-surface-card" />
      <div className="h-180 rounded-tile bg-surface-card" />
    </div>
  );
}

export default function Potwierdzenie(props: Props) {
  return (
    <Suspense fallback={<Szkielet />}>
      <Tresc {...props} />
    </Suspense>
  );
}

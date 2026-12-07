import type { Metadata } from "next";
import { Ikona, type NazwaIkony } from "@/components/ikony/Ikona";
import { LinkTekstowy } from "@/components/nawigacja/LinkTekstowy";
import { KafelTresci } from "@/components/pomoc/KafelTresci";
import { NaglowekPomocy } from "@/components/pomoc/NaglowekPomocy";
import { ParallaxImage } from "@/components/ui/ParallaxImage";

// Figma: „Moje konto — Pomoc — Dostawa i zwroty” (desktop 1106:12639, mobile 1106:12831).

export const metadata: Metadata = {
  title: "Dostawa i zwroty",
  description:
    "Wszystko o tym, jak kettlebell do ciebie dojedzie — i co zrobić, jeśli waga nie pasuje.",
  alternates: { canonical: "C:/Program Files/Git/pomoc/dostawa" },
};

const FAKTY: { ikona: NazwaIkony; wartosc: string; opis: string }[] = [
  {
    ikona: "local_shipping",
    wartosc: "Gratis",
    opis: "Kurier i paczkomat, przy każdym zamówieniu.",
  },
  {
    ikona: "calendar_month",
    wartosc: "1–2 dni",
    opis: "Dostawa w Polsce. Zamówienia do 13:00 wysyłamy tego samego dnia.",
  },
  {
    ikona: "sync_alt",
    wartosc: "30 dni",
    opis: "Na wymianę wagi. Na zwrot masz 14 dni, etykieta gratis.",
  },
];

export default function StronaDostawy() {
  return (
    <>
      <NaglowekPomocy
        biezaca="Dostawa i zwroty"
        tytul="Dostawa i zwroty."
        tytulMuted="Bez drobnego druku."
        lead="Wszystko o tym, jak kettlebell do ciebie dojedzie — i co zrobić, jeśli waga nie pasuje."
      />

      <ul className="flex flex-col gap-s md:flex-row">
        {FAKTY.map((f) => (
          <li
            key={f.wartosc}
            className="flex flex-1 flex-col gap-m rounded-tile bg-surface-card px-l py-xl md:p-xl"
          >
            <Ikona nazwa={f.ikona} rozmiar={32} className="text-action-primary" />
            <p className="type-h2 text-text-primary">{f.wartosc}</p>
            <p className="type-body text-text-secondary">{f.opis}</p>
          </li>
        ))}
      </ul>

      <KafelTresci
        sekcje={[
          {
            tytul: "Dostawa",
            tresc:
              "Wysyłamy w całej Polsce i do innych krajów UE. Dostawa kurierem i do paczkomatu jest darmowa przy każdym zamówieniu. Zamówienia złożone do 13:00 wysyłamy tego samego dnia. Numer przesyłki dostajesz mailem.",
          },
          {
            tytul: "Zwroty",
            tresc:
              "Zmiana planów? Masz 14 dni od dostawy. Kettlebell powinien być nieużywany i w oryginalnym pudełku. Wyślemy ci darmową etykietę zwrotną — kettlebelle są ciężkie i nie musisz za to płacić. Pieniądze oddajemy w ciągu 5 dni od odbioru paczki.",
          },
        ]}
      />

      <section
        id="wymiana"
        aria-labelledby="wymiana-tytul"
        className="flex scroll-mt-32 flex-col gap-s md:flex-row"
      >
        <div className="flex min-w-0 flex-1 flex-col items-start gap-l rounded-tile bg-surface-highlight px-l py-xl md:p-2xl">
          <h2 id="wymiana-tytul" className="type-h3 text-text-primary">
            Waga nie pasuje? <span className="text-text-muted">To nie zwrot, to wymiana.</span>
          </h2>
          <p className="type-body-l text-text-primary">
            Wymienimy ją na inną za darmo w 30 dni od dostawy. Nową wysyłamy od razu — nie czekasz,
            aż wróci stara.
          </p>
          {/* TODO(Figma): brak adresu w Mapie nawigacji — wymiana startuje z zamówienia w Moim koncie. */}
          <LinkTekstowy href="/konto">Jak działa wymiana →</LinkTekstowy>
        </div>
        <ParallaxImage
          src="/zdjecia/pomoc/pudelko-kova.webp"
          alt="Kartonowe pudełko KOVA Kettlebell na drewnianym stole"
          sizes="(width < 48rem) 100vw, 360px"
          className="h-60 w-full shrink-0 rounded-tile md:h-auto md:min-h-[296px] md:w-[360px]"
        />
      </section>
    </>
  );
}

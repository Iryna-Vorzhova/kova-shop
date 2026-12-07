import type { Metadata } from "next";
import { Ikona } from "@/components/ikony/Ikona";
import { KrokiZgloszenia } from "@/components/pomoc/KrokiZgloszenia";
import { NaglowekPomocy } from "@/components/pomoc/NaglowekPomocy";
import { ButtonSplit } from "@/components/ui/ButtonSplit";

// Figma: „Moje konto — Pomoc — Gwarancja” (desktop 1106:13006, mobile 1106:13221).

export const metadata: Metadata = {
  title: "Gwarancja",
  description: "Żeliwo nie ma daty ważności. Dlatego gwarancja na odlew też jej nie ma.",
  alternates: { canonical: "C:/Program Files/Git/pomoc/gwarancja" },
};

export default function StronaGwarancji() {
  return (
    <>
      <NaglowekPomocy
        biezaca="Gwarancja"
        tytul="Gwarancja dożywotnia."
        tytulMuted="Na odlew, nie na rok."
        lead="Żeliwo nie ma daty ważności. Dlatego gwarancja na odlew też jej nie ma."
      />

      <div className="flex flex-col gap-s md:flex-row md:items-start">
        <section className="flex flex-1 flex-col gap-m rounded-tile bg-surface-card px-l py-xl md:p-2xl">
          <Ikona nazwa="check-circle-outline" rozmiar={32} className="text-feedback-success-text" />
          <h2 className="type-h3 text-text-primary">Co obejmuje</h2>
          <p className="type-body-l text-text-secondary">
            Jeśli odlew pęknie albo uchwyt się uszkodzi, wymienimy twój kettlebell. Bez limitu czasu
            i bez szukania paragonu sprzed lat — wystarczy numer zamówienia.
          </p>
        </section>
        <section className="flex flex-1 flex-col gap-m rounded-tile bg-surface-card px-l py-xl md:p-2xl">
          <Ikona nazwa="close" rozmiar={32} className="text-text-secondary" />
          <h2 className="type-h3 text-text-primary">Czego nie obejmuje</h2>
          <p className="type-body-l text-text-secondary">
            Rys i śladów po normalnym używaniu. To nie uszkodzenie. To charakter.
          </p>
        </section>
      </div>

      <section
        aria-labelledby="jak-zglosic"
        className="flex flex-col gap-xl rounded-tile bg-surface-card px-l py-xl md:flex-row md:gap-2xl md:p-2xl"
      >
        <div className="flex flex-col items-start gap-l md:w-[320px] md:shrink-0">
          <h2 id="jak-zglosic" className="type-h3 text-text-primary">
            Jak zgłosić? <span className="text-text-muted">Trzy kroki.</span>
          </h2>
          <p className="type-body text-text-secondary">
            Zajmuje to dwie minuty. Nowy kettlebell wysyłamy, zanim kurier odbierze stary.
          </p>
          {/* TODO(Figma): brak adresu „Zgłoś reklamację” w Mapie nawigacji — roboczo /kontakt. */}
          <ButtonSplit href="/kontakt" pelnaSzerokosc>
            Zgłoś reklamację
          </ButtonSplit>
        </div>
        <KrokiZgloszenia
          kroki={[
            {
              kiedy: "Krok 1",
              tytul: "Podaj numer zamówienia",
              opis: "Znajdziesz go w mailu z potwierdzeniem albo w Moim koncie.",
            },
            {
              kiedy: "Krok 2",
              tytul: "Dodaj zdjęcie uszkodzenia",
              opis: "Jedno wyraźne zdjęcie wystarczy.",
            },
            {
              kiedy: "Krok 3",
              tytul: "Nowy kettlebell w drodze",
              opis: "Wysyłamy go od razu, kurier odbiera stary. Ty nic nie płacisz.",
            },
          ]}
        />
      </section>
    </>
  );
}

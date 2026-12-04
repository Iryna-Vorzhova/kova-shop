import type { Metadata } from "next";
import { Ikona } from "@/components/ikony/Ikona";
import type { NazwaIkony } from "@/components/ikony/sciezki";
import { KafelZdjecia } from "@/components/o-marce/KafelZdjecia";
import { NaglowekSekcji } from "@/components/o-marce/NaglowekSekcji";
import { PodpisZdjecia } from "@/components/o-marce/PodpisZdjecia";
import { ButtonSplit } from "@/components/ui/ButtonSplit";

// Figma: 🎨UI → „O marce — Desktop — Ślady” (1123:14988, treść 1123:14993)
// i „O marce — Mobile — Ślady” (1123:15185). Teksty 1:1 z Figmy.

const LEAD =
  "KOVA zaczęło się od prostej myśli: najlepszy trening to ten, który naprawdę robisz. A dużo łatwiej go robić, kiedy twoja siłownia mieści się w kącie pokoju.";

export const metadata: Metadata = {
  title: "O marce",
  description: LEAD,
  alternates: { canonical: "/o-marce" },
};

const KROKI = [
  {
    numer: "01",
    tytul: "Odlew",
    opis: "Jedno wylanie żeliwa w odlewni na Litwie. Bez spawów, więc uchwyt nigdy nie odpadnie.",
  },
  {
    numer: "02",
    tytul: "Frezowanie",
    opis: "Podstawę szlifujemy na płasko, żeby kettlebell nigdy się nie kiwał.",
  },
  {
    numer: "03",
    tytul: "Wykończenie",
    opis: "Powłoka proszkowa nakładana ręcznie. Matowa, lekko szorstka, trzyma magnezję.",
  },
  {
    numer: "04",
    tytul: "Ważenie",
    opis: "Ważymy każdy egzemplarz. Jeśli różni się o więcej niż 1%, nie wysyłamy go.",
  },
];

const WARTOSCI: { ikona: NazwaIkony; tytul: string; opis: string }[] = [
  {
    ikona: "local_shipping",
    tytul: "Wolność",
    opis: "Trenuj, gdzie chcesz i kiedy chcesz. W salonie, na balkonie, w parku.",
  },
  {
    ikona: "all_inclusive",
    tytul: "Trwałość",
    opis: "Kupujesz raz. Używasz przez dekady. Dlatego gwarancja na odlew jest dożywotnia.",
  },
  {
    ikona: "calendar_month",
    tytul: "Bez wymówek",
    opis: "Bez dojazdów, bez karnetu, bez godzin otwarcia. 20 minut w domu wystarczy.",
  },
];

const ZDJECIE_KAFLA = "(min-width: 768px) 560px, 100vw";

export default function OMarce() {
  return (
    <div className="mt-s flex flex-col gap-s px-s pb-4xl">
      {/* Kafel — manifest (parallax) */}
      <KafelZdjecia
        src="/zdjecia/o-marce/manifest.webp"
        alt="Dwa żeliwne kettlebelle na ziemi przy konstrukcji siłowni pod gołym niebem"
        sizes="100vw"
        przyciemnienie
        className="h-160 gap-l px-l pt-l pb-xl md:h-200 md:p-3xl"
      >
        <p className="type-label text-text-on-image-muted">O KOVA</p>
        <h1 className="max-w-225 type-h1 text-text-on-image">
          <span className="block">To nie siłownia.</span>
          <span className="block text-text-on-image-muted">To otwarta droga.</span>
        </h1>
        <p className="max-w-160 type-body-l text-text-on-image">{LEAD}</p>
      </KafelZdjecia>

      {/* Bento — historia */}
      <section aria-labelledby="historia" className="flex flex-col gap-s md:flex-row">
        <div className="flex flex-1 flex-col justify-between gap-xl rounded-tile bg-surface-card px-l py-xl md:p-2xl">
          <div className="flex flex-col gap-m">
            <p className="type-label text-text-secondary">Nasza historia</p>
            <h2 id="historia" className="type-h2 text-text-primary">
              Dlaczego go zrobiliśmy?{" "}
              <span className="text-text-muted">Bo sami go chcieliśmy.</span>
            </h2>
          </div>
          <div className="flex flex-col gap-m type-body-l text-text-secondary">
            <p>
              Mieliśmy dość płacenia za siłownię, na którą nie chodziliśmy. I tanich kettlebelli,
              które kiwały się na podłodze i miały ostre łączenia na uchwycie.
            </p>
            <p>
              Więc zrobiliśmy taki, jakiego sami chcieliśmy: z jednego odlewu, płaski od spodu,
              gładki tam, gdzie trzymasz. Było sporo prototypów. Było warto.
            </p>
          </div>
        </div>
        <KafelZdjecia
          src="/zdjecia/o-marce/prototyp.webp"
          alt="Surowy odlew kettlebella na warsztacie, obok szkice i suwmiarka"
          sizes={ZDJECIE_KAFLA}
          className="h-80 p-l md:size-140 md:shrink-0 md:p-2xl"
        >
          <PodpisZdjecia>Prototyp nr 7 · 2024</PodpisZdjecia>
        </KafelZdjecia>
      </section>

      {/* Proces */}
      <section aria-labelledby="proces" className="flex flex-col gap-s">
        <NaglowekSekcji
          id="proces"
          etykieta="Proces"
          tytul="Od płynnego żeliwa"
          dopisek="do twojej podłogi."
        />
        <div className="flex flex-col gap-s md:flex-row">
          <KafelZdjecia
            src="/zdjecia/o-marce/odlewnia.webp"
            alt="Płynne żeliwo wlewane do form w odlewni"
            sizes={ZDJECIE_KAFLA}
            className="h-100 p-l md:h-auto md:w-140 md:shrink-0 md:p-2xl"
          >
            <PodpisZdjecia>Odlewnia · Litwa</PodpisZdjecia>
          </KafelZdjecia>
          <ol className="grid flex-1 gap-s md:grid-cols-2">
            {KROKI.map((k, i) => (
              <li
                key={k.numer}
                className="flex flex-col gap-m rounded-tile bg-surface-card p-l md:p-xl"
              >
                <p
                  aria-hidden
                  className={
                    i === KROKI.length - 1
                      ? "type-h1 text-action-primary"
                      : "type-h1 text-text-muted"
                  }
                >
                  {k.numer}
                </p>
                <h3 className="type-h3 text-text-primary">{k.tytul}</h3>
                <p className="type-body text-text-secondary">{k.opis}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Wartości */}
      <section aria-labelledby="wartosci" className="flex flex-col gap-s">
        <NaglowekSekcji
          id="wartosci"
          etykieta="Wartości"
          tytul="Trzy rzeczy,"
          dopisek="których się trzymamy."
        />
        <div className="grid gap-s md:grid-cols-4">
          {WARTOSCI.map((w) => (
            <div
              key={w.tytul}
              className="flex flex-col gap-m rounded-tile bg-surface-card px-l py-xl md:p-xl"
            >
              <Ikona nazwa={w.ikona} rozmiar={32} className="text-action-primary" />
              <h3 className="type-h3 text-text-primary">{w.tytul}</h3>
              <p className="type-body text-text-secondary">{w.opis}</p>
            </div>
          ))}
          <div className="flex flex-col justify-between gap-l rounded-tile bg-surface-inverse px-l py-xl md:p-xl">
            <p className="type-h3 text-text-inverse">
              Twoja siłownia. <span className="text-text-inverse-muted">Wszędzie.</span>
            </p>
            <ButtonSplit href="/sklep?kategoria=kettlebelle" pelnaSzerokosc>
              Zobacz kettlebelle
            </ButtonSplit>
          </div>
        </div>
      </section>
    </div>
  );
}

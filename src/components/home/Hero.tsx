import Link from "next/link";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { ParallaxImage } from "@/components/ui/ParallaxImage";
import { formatujCene } from "@/lib/cena";
import { cn } from "@/lib/cn";
import { pobierzKafle, type KafelProduktuDane } from "@/lib/katalog";
import { HeroKlipy, type KlipHero } from "./HeroKlipy";
import { HeroOdjazd } from "./HeroOdjazd";

// Figma: 🎨UI → „Hero — bento (Kalstore)” (desktop 933:2588, mobile 1041:3245).
// 3 kafle na 100vh, odstęp 8, promień 8. Pływająca nawigacja z layoutu leży nad lewym kaflem
// (desktop top 24, mobile top 16) — tak jak w Figmie, kafle zaczynają się 8 px od góry.
// Tu jest h1 strony. Cena „od” i wagi z bazy (kettlebelle).

const KLIPY: KlipHero[] = [
  {
    src: "/zdjecia/home/hero-park.webp",
    alt: "Mężczyzna robi swing kettlebellem na trawie w parku, o wschodzie słońca",
    podpis: "2 × 24 kg · Park Skaryszewski · 7:15",
  },
  {
    src: "/zdjecia/home/hero-balkon-swing.webp",
    alt: "",
    podpis: "12 kg · Balkon, 9. piętro · 6:40",
  },
  {
    src: "/zdjecia/home/hero-dom-bialy-kettlebell.webp",
    alt: "",
    podpis: "16 kg · Salon · 21:30",
  },
];

/** Wyróżniony chip (biały) — jak w Figmie. */
const WYROZNIONA_WAGA = 16;

/** Dane kettlebelli do Home: zakres wag, najniższa cena, wagi z adresami PDP. */
export async function daneKettlebelli() {
  const kettle = (await pobierzKafle()).filter(
    (k): k is KafelProduktuDane & { wagi: [number] } =>
      k.rodzaj === "kettlebell" && k.wagi.length === 1,
  );
  const wagi = kettle.map((k) => ({ kg: k.wagi[0], href: k.href })).sort((a, b) => a.kg - b.kg);
  const cenaOd = kettle.length ? Math.min(...kettle.map((k) => k.cena)) : null;
  const zakres = wagi.length ? `${wagi[0].kg}–${wagi[wagi.length - 1].kg} kg` : null;
  return { wagi, cenaOd, zakres };
}

export async function Hero() {
  const { wagi, cenaOd, zakres } = await daneKettlebelli();

  return (
    <section aria-labelledby="hero-tytul" className="p-s">
      <HeroOdjazd className="flex flex-col gap-s md:grid md:h-[calc(100svh-16px)] md:min-h-160 md:grid-cols-2">
        <HeroKlipy klipy={KLIPY} />

        <div className="flex min-h-0 flex-col gap-s">
          {/* Kafel — produkt */}
          <div className="relative isolate h-110 overflow-hidden rounded-tile bg-surface-inverse md:h-auto md:min-h-0 md:flex-1">
            <div className="absolute inset-0 -z-10">
              <ParallaxImage
                src="/zdjecia/home/hero-kettlebelle.webp"
                alt="Rząd żeliwnych kettlebelli na gumowej podłodze siłowni"
                sizes="(min-width: 768px) 50vw, 100vw"
                className="size-full"
              />
            </div>
            <div className="absolute inset-x-m bottom-l flex flex-col gap-m md:right-auto md:left-l">
              {zakres && <p className="type-h3 text-text-inverse">Kettlebelle {zakres}</p>}
              <ul className="flex flex-wrap gap-s" aria-label="Wagi kettlebelli">
                {wagi.map((w) => (
                  <li key={w.kg}>
                    <Link
                      href={w.href}
                      className={cn(
                        "flex items-center rounded-pill border border-text-inverse-muted px-m py-s type-label transition-colors duration-200",
                        w.kg === WYROZNIONA_WAGA
                          ? "bg-surface-card text-text-primary"
                          : "text-text-inverse hover:bg-surface-card hover:text-text-primary",
                      )}
                    >
                      {w.kg} kg
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            {cenaOd !== null && (
              <Link
                href="/sklep?kategoria=kettlebelle"
                className="absolute top-m right-m flex items-center gap-s rounded-pill bg-surface-card px-m py-s whitespace-nowrap md:right-l xl:top-auto xl:bottom-7"
              >
                <span className="type-label text-text-primary">od {formatujCene(cenaOd)}</span>
                <span aria-hidden className="type-body-s text-text-accent">
                  →
                </span>
              </Link>
            )}
          </div>

          {/* Kafel — hasło */}
          <div className="flex flex-col items-center justify-center gap-l rounded-tile bg-surface-inverse p-3xl text-center md:min-h-91 md:shrink-0">
            <p className="type-label text-text-inverse-muted">Żeliwo. Na całe życie.</p>
            <h1 id="hero-tytul" className="type-h2 text-text-inverse">
              Twoja siłownia. <span className="text-text-inverse-muted">Wszędzie.</span>
            </h1>
            <p className="type-body text-text-inverse-muted">
              Jeden kettlebell zamiast stojaka sprzętu. Bez karnetu i bez grafiku.
            </p>
            <div className="flex w-full flex-col items-start gap-s pt-s md:w-auto md:flex-row md:items-center">
              <ButtonSplit href="/sklep?kategoria=kettlebelle">Zobacz kettlebelle</ButtonSplit>
              <ButtonSplit href="/dobierz-wage" wariant="secondary">
                Dobierz wagę w minutę
              </ButtonSplit>
            </div>
          </div>
        </div>
      </HeroOdjazd>
    </section>
  );
}

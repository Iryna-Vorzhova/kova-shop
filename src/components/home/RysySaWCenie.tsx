import Image from "next/image";
import Link from "next/link";
import { StrzalkaKafla } from "@/components/nawigacja/StrzalkaKafla";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { ParallaxImage } from "@/components/ui/ParallaxImage";
import { formatujCene } from "@/lib/cena";
import { kafleWedlug } from "@/lib/katalog";
import { daneKettlebelli } from "./Hero";
import { RysySaWCenieScena } from "./RysySaWCenieScena";
import { RysySaWCenieWejscie } from "./RysySaWCenieWejscie";

// Figma: 🎨UI → „Bento — Rysy są w cenie (scroll)” (desktop 956:2257, mobile 1041:3285),
// kartka 957:2268, storyboard 956:2295. Desktop: scroll story (RysySaWCenieScena).
// Mobile: bez pinowania — okno pełnej szerokości od razu, tekst nad i pod nim.
// Kafle bento: adresy z Mapy nawigacji.

const ZDJECIE = {
  src: "/zdjecia/home/rysy-okno.webp",
  // Podpis i alt zmienione 7.12.2026 (zdjęcie pokazuje boisko w parku, nie balkon).
  alt: "Mężczyzna trzyma kettlebell 12 kg na boisku w parku",
  podpis: "12 kg · Boisko w parku · 6:40",
};
const ETYKIETA = "Filozofia KOVA";
const GORNE = "Żeliwo w jednym kawałku.";
const DOLNE = "Rysy są w cenie.";

type KafelBento = { href: string; tytul: string; opis: string; src: string; alt: string };

export async function RysySaWCenie() {
  const [{ zakres, cenaOd }, [kettle16]] = await Promise.all([
    daneKettlebelli(),
    kafleWedlug(["kova-kettlebell-16"]),
  ]);

  const kafle: KafelBento[] = [
    {
      href: "/sklep?kategoria=kettlebelle",
      tytul: "Zobacz kettlebelle",
      opis: [zakres, cenaOd !== null ? `od ${formatujCene(cenaOd)}` : null]
        .filter(Boolean)
        .join(" · "),
      src: kettle16?.kafel?.src ?? "/zdjecia/home/hero-kettlebelle.webp",
      alt: "",
    },
    {
      href: "/dobierz-wage",
      tytul: "Jak dobrać wagę?",
      opis: "3 pytania · minuta",
      src: "/zdjecia/home/rysy-dobor-wagi.webp",
      alt: "",
    },
    {
      href: "/konto/plan",
      tytul: "Plan „Pierwsze 30 dni”",
      opis: "12 treningów po 20 min",
      src: "/zdjecia/home/rysy-plan-pompki.webp",
      alt: "",
    },
  ];

  return (
    <section aria-label={ETYKIETA} className="flex flex-col gap-s px-s pb-s">
      {/* Desktop: scroll story */}
      <div className="hidden md:block">
        <RysySaWCenieScena {...ZDJECIE} etykieta={ETYKIETA} gorne={GORNE} dolne={DOLNE} />
      </div>

      {/* Mobile: stan 1 bez animacji */}
      <div className="flex flex-col items-center gap-xl rounded-tile bg-surface-inverse p-4xl text-center md:hidden">
        <p className="type-label text-text-inverse-muted">{ETYKIETA}</p>
        <h2 className="type-h1 text-text-inverse">{GORNE}</h2>
        <figure className="relative h-54 w-full">
          <ParallaxImage
            src={ZDJECIE.src}
            alt={ZDJECIE.alt}
            sizes="100vw"
            className="size-full rounded-tile"
          />
        </figure>
        <h2 className="type-h1 text-text-inverse-muted">{DOLNE}</h2>
      </div>

      {/* Stan 3: kafel z tekstem i przyciskiem */}
      <RysySaWCenieWejscie className="flex flex-col items-center justify-center gap-xl rounded-tile bg-surface-card px-4xl py-30 text-center">
        <p className="max-w-260 type-h2 text-text-primary">
          Za rok twój kettle będzie porysowany.{" "}
          <span className="text-text-muted">To dobrze — znaczy, że trenujesz.</span>
        </p>
        <p className="max-w-160 type-body-l text-text-secondary">
          Zrobiliśmy KOVA dla ludzi, którzy wolą trenować, niż dojeżdżać na trening. Tylko ty,
          kawałek żeliwa i tyle miejsca, ile masz.
        </p>
        <ButtonSplit href="/o-marce" wariant="ciemny">
          Poznaj naszą historię
        </ButtonSplit>
      </RysySaWCenieWejscie>

      {/* Bento — dalej */}
      <ul className="grid gap-s md:grid-cols-3">
        {kafle.map((k, i) => (
          <li key={k.href}>
            <RysySaWCenieWejscie kolejnosc={i + 1} className="h-full">
              <Link
                href={k.href}
                className="group flex h-full items-center gap-l rounded-tile bg-surface-card p-xl md:p-m"
              >
                <Image
                  src={k.src}
                  alt={k.alt}
                  width={96}
                  height={96}
                  sizes="96px"
                  className="size-18 shrink-0 rounded-tile object-cover md:size-24"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-s">
                  <h3 className="type-h4 text-text-primary">{k.tytul}</h3>
                  <span className="type-label text-text-secondary">{k.opis}</span>
                </div>
                <StrzalkaKafla />
              </Link>
            </RysySaWCenieWejscie>
          </li>
        ))}
      </ul>
    </section>
  );
}

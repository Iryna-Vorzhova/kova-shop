import Link from "next/link";
import { StrzalkaKafla } from "@/components/nawigacja/StrzalkaKafla";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { ParallaxImage } from "@/components/ui/ParallaxImage";
import { formatujCene } from "@/lib/cena";
import { cn } from "@/lib/cn";
import { kafleWedlug, type KafelProduktuDane } from "@/lib/katalog";
import { daneKettlebelli } from "./Hero";

// Figma: 🎨UI → „Bento — Zacznij tutaj (produkty)” (desktop 961:2273, mobile 1041:3330),
// kartka 961:2327. Rząd 1 (640): 16 kg 2fr + 12 kg 1fr. Rząd 2 (520): 8 kg 1fr + dobór wagi 2fr.
// Mobile: jedna kolumna. Nazwy, oceny, ceny i zdjęcia z bazy (kafleWedlug).
// Kafel jak „Kafel produktu” (1038:2499), ale z paralaksą i hover-zoomem z kartki — dlatego
// własny wariant zamiast KafelProduktu (tam brak paralaksy, a „materiał” jest wymagany).

const formatOceny = new Intl.NumberFormat("pl-PL", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** Etykiety nad nazwą (teksty z Figmy) i układ kafli. */
const KAFLE: { slug: string; naglowek: string; klasy: string; sizes: string }[] = [
  {
    slug: "kova-kettlebell-16",
    naglowek: "Najczęściej wybierany na start",
    klasy: "h-110 md:col-span-2 md:h-160",
    sizes: "(min-width: 768px) 66vw, 100vw",
  },
  {
    slug: "kova-kettlebell-12",
    naglowek: "Pierwszy kettle",
    klasy: "h-100 md:h-160",
    sizes: "(min-width: 768px) 33vw, 100vw",
  },
  {
    slug: "kova-kettlebell-8",
    naglowek: "Lekki początek",
    klasy: "h-100 md:h-130",
    sizes: "(min-width: 768px) 33vw, 100vw",
  },
];

function KafelKettla({
  dane,
  naglowek,
  klasy,
  sizes,
}: {
  dane: KafelProduktuDane;
  naglowek: string;
  klasy: string;
  sizes: string;
}) {
  const cena = formatujCene(dane.cena);
  const meta = [
    dane.podtytul,
    dane.ocena !== null ? `★ ${formatOceny.format(dane.ocena)}` : null,
    cena,
  ].filter(Boolean);

  return (
    <Link
      href={dane.href}
      className={cn(
        "group relative isolate flex flex-col justify-between overflow-hidden rounded-tile bg-surface-inverse p-xl",
        klasy,
      )}
    >
      {dane.kafel && (
        <div className="absolute inset-0 -z-10 transition-transform duration-600 ease-out group-hover:scale-104 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
          <ParallaxImage src={dane.kafel.src} alt="" sizes={sizes} className="size-full" />
        </div>
      )}
      <span aria-hidden className="absolute inset-0 -z-10 bg-(image:--gradient-przyciemnienie)" />
      <p className="type-label text-text-inverse-muted">{naglowek}</p>
      <div className="flex items-end justify-between gap-m text-text-inverse">
        <div className="flex min-w-0 flex-col gap-s">
          <h3 className="type-h3">{dane.nazwa}</h3>
          <p className="type-label whitespace-pre">{meta.join("  ·  ")}</p>
        </div>
        <StrzalkaKafla styl="przezroczysty" />
      </div>
    </Link>
  );
}

export async function ZacznijTutaj() {
  const [kafle, { wagi }] = await Promise.all([
    kafleWedlug(KAFLE.map((k) => k.slug)),
    daneKettlebelli(),
  ]);

  const produkty = KAFLE.flatMap((k) => {
    const dane = kafle.find((d) => d.slug === k.slug);
    return dane ? [{ ...k, dane }] : [];
  });

  return (
    <section aria-labelledby="zacznij-tytul" className="px-s pb-s">
      <header className="flex flex-col items-center gap-m px-m pt-4xl pb-xl text-center md:pt-section md:pb-4xl">
        <p className="type-label text-text-secondary">Najczęściej wybierane</p>
        <h2 id="zacznij-tytul" className="type-h1 text-text-primary">
          Zacznij <span className="text-text-muted">tutaj.</span>
        </h2>
        <p className="type-body-l text-text-secondary">
          Wagi, które ludzie kupują na start — i używają latami.
        </p>
      </header>

      <div className="grid gap-s md:grid-cols-3">
        {produkty.map((p) => (
          <KafelKettla key={p.slug} {...p} />
        ))}

        {/* Kafel — dobór wagi */}
        <div className="flex flex-col justify-between gap-xl rounded-tile bg-(image:--gradient-zeliwo-iskra) p-3xl text-text-on-image md:col-span-2 md:h-130">
          <div className="flex flex-col gap-m">
            <p className="type-label opacity-72">Nie wiesz, którą wagę?</p>
            <h3 className="flex flex-col type-h1">
              <span>3 pytania. Minuta.</span>
              <span className="text-text-on-image-muted">Twoja waga.</span>
            </h3>
            <p className="type-body-l opacity-85">
              Powiedz nam, ile trenujesz i gdzie. Podpowiemy wagę i wyjaśnimy dlaczego. Nie trafimy?
              Wymienisz za darmo w 30 dni.
            </p>
          </div>
          <div className="flex flex-col items-start gap-s md:flex-row md:items-center md:justify-between">
            <ul className="flex flex-wrap gap-s" aria-label="Dostępne wagi">
              {wagi.map((w) => (
                <li
                  key={w.kg}
                  className="rounded-pill border border-(--glass-border) px-m py-s type-label"
                >
                  {w.kg} kg
                </li>
              ))}
            </ul>
            <ButtonSplit href="/dobierz-wage" wariant="secondary">
              Dobierz wagę
            </ButtonSplit>
          </div>
        </div>
      </div>
    </section>
  );
}

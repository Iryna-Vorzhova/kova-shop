import { LinkTekstowy } from "@/components/nawigacja/LinkTekstowy";
import { ListaKorzysci } from "@/components/produkt/Korzysc";
import { ParallaxImage } from "@/components/ui/ParallaxImage";
import { formatujCene } from "@/lib/cena";
import type { SkladnikZestawu } from "@/lib/produkt";
import { ZESTAW, type TekstyZestawu } from "./dane";
import { nazwaSkladnika } from "./formaty";
import { NaglowekSekcjiPdp } from "./Sekcje";

// Figma: PDP zestawu — „Bento — co w zestawie” (1112:14456 / 1112:14815)
// i „Bento — ile oszczędzasz” (1112:14483 / 1112:14841). Teksty opisowe ma tylko Performance.

export function CoWZestawie({
  sklad,
  teksty,
}: {
  sklad: SkladnikZestawu[];
  teksty: TekstyZestawu;
}) {
  const kafle = sklad.flatMap((s) => {
    const t = teksty.skladniki[s.slug];
    return t ? [{ ...s, ...t }] : [];
  });
  if (kafle.length === 0) return null;
  return (
    <section aria-labelledby="w-zestawie" className="px-s pb-s">
      <NaglowekSekcjiPdp
        id="w-zestawie"
        etykieta={teksty.sekcja.etykieta}
        tytul={teksty.sekcja.tytul}
        dopisek={teksty.sekcja.dopisek}
      />
      <ul className="grid gap-s md:grid-cols-2">
        {kafle.map((k) => (
          <li
            key={k.slug}
            className="flex flex-col gap-s rounded-tile bg-surface-card p-s md:h-94 md:flex-row"
          >
            <div className="relative h-60 shrink-0 overflow-hidden rounded-tile bg-surface-inverse md:h-auto md:w-70">
              <ParallaxImage
                src={k.zdjecie.src}
                alt={k.zdjecie.alt}
                sizes="(min-width: 768px) 280px, 100vw"
                className="size-full"
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-l p-l">
              <div className="flex flex-col gap-s">
                <p className="type-label text-text-accent">{k.waga} kg</p>
                <h3 className="type-h3 text-text-primary">{k.tytul}</h3>
                <p className="type-body text-text-secondary">{k.opis}</p>
              </div>
              <div className="flex flex-col items-start">
                <p className="type-label text-text-secondary">
                  {formatujCene(k.cena)} {ZESTAW.osobno}
                </p>
                <LinkTekstowy href={k.href}>{ZESTAW.zobacz(k.nazwa)}</LinkTekstowy>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CenaIDlaKogo({
  nazwa,
  cena,
  sklad,
  sumaOsobno,
  teksty,
}: {
  nazwa: string;
  cena: number;
  sklad: SkladnikZestawu[];
  sumaOsobno: number;
  teksty: TekstyZestawu | null;
}) {
  const oszczednosc = sumaOsobno - cena;
  return (
    <section aria-labelledby="cena-dla-kogo" className="px-s pb-s">
      <NaglowekSekcjiPdp
        id="cena-dla-kogo"
        etykieta={ZESTAW.cena.etykieta}
        tytul={ZESTAW.cena.tytul}
        dopisek={ZESTAW.cena.dopisek}
      />
      <div className="flex flex-col gap-s md:flex-row md:items-start">
        <div className="flex flex-col gap-m rounded-tile bg-surface-card p-2xl md:flex-1">
          <h3 className="type-label text-text-secondary">{ZESTAW.kafelOsobno}</h3>
          <dl className="flex flex-col">
            {sklad.map((s) => (
              <div
                key={s.slug}
                className="flex items-baseline justify-between gap-m border-b border-border-default py-m type-body text-text-primary first:pt-0"
              >
                <dt>
                  {s.ilosc > 1 && `${s.ilosc} × `}
                  {nazwaSkladnika(s.nazwa, s.rodzaj)}
                </dt>
                <dd className="whitespace-nowrap">{formatujCene(s.cena * s.ilosc)}</dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-m pt-m">
              <dt className="type-body text-text-secondary">{ZESTAW.razem}</dt>
              <dd className="type-h4 whitespace-nowrap text-text-secondary">
                <del>{formatujCene(sumaOsobno)}</del>
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col gap-m rounded-tile bg-(image:--gradient-zeliwo-iskra) p-2xl text-text-on-image md:flex-1">
          <h3 className="type-label text-text-on-image-muted">{nazwa}</h3>
          {teksty && <p className="type-body-l">{teksty.podpisCeny}</p>}
          <p className="type-h1">{formatujCene(cena)}</p>
          {oszczednosc > 0 && (
            <p className="type-h4">{ZESTAW.wKieszeni(formatujCene(oszczednosc))}</p>
          )}
        </div>

        {teksty && (
          <div className="flex flex-col gap-l rounded-tile bg-surface-card p-2xl md:w-118 md:shrink-0 md:self-stretch">
            <p className="type-label text-text-secondary">{teksty.dlaKogo.etykieta}</p>
            <h3 className="type-h4 text-text-primary">{teksty.dlaKogo.tytul}</h3>
            <ListaKorzysci korzysci={teksty.dlaKogo.punkty} zamknieta />
            <div className="mt-auto flex flex-col items-start gap-s">
              <p className="type-body-s text-text-secondary">{teksty.dlaKogo.alternatywa}</p>
              <LinkTekstowy href="/dobierz-wage">{ZESTAW.dobierz.link}</LinkTekstowy>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";
import { LinkTekstowy } from "@/components/nawigacja/LinkTekstowy";
import { StrzalkaKafla } from "@/components/nawigacja/StrzalkaKafla";
import { AkordeonWiersz, ListaSpecyfikacji } from "@/components/produkt/AkordeonWiersz";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { ParallaxImage } from "@/components/ui/ParallaxImage";
import { formatujCene } from "@/lib/cena";
import { cn } from "@/lib/cn";
import type { KafelProduktuDane } from "@/lib/katalog";
import type { PytanieProduktu } from "@/lib/produkt";
import {
  ETYKIETY_ZESTAWOW,
  KTORA_WAGA,
  POROWNANIE,
  PYTANIA,
  SPECYFIKACJA,
  UPSELL,
  ZESTAW,
  type TekstRwd,
} from "./dane";

// Sekcje treści PDP (Figma 1061:3652 / 1062:3871) i PDP zestawu (1112:14237 / 1112:14616).
// Każda sekcja ma margines 0 8 px 8 px jak bento na Home.

/** Tekst z wersją mobile (gdy Figma ma krótszy tekst na 390). */
export function Rwd({ tekst }: { tekst: string | TekstRwd }) {
  if (typeof tekst === "string") return <>{tekst}</>;
  if (!tekst.mobile) return <>{tekst.desktop}</>;
  return (
    <>
      <span className="md:hidden">{tekst.mobile}</span>
      <span className="hidden md:inline">{tekst.desktop}</span>
    </>
  );
}

/** Figma: „Nagłówek sekcji” — label + H2 w dwóch tonach, opcjonalnie akcja z prawej. */
export function NaglowekSekcjiPdp({
  id,
  etykieta,
  tytul,
  dopisek,
  akcja,
  className,
}: {
  id: string;
  etykieta: string;
  tytul: string;
  dopisek: ReactNode;
  akcja?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "flex flex-col gap-l px-l pt-4xl pb-l md:flex-row md:items-end md:justify-between md:px-2xl",
        className,
      )}
    >
      <div className="flex flex-col gap-m">
        <p className="type-label text-text-secondary">{etykieta}</p>
        <h2 id={id} className="type-h2 text-text-primary">
          {tytul} <span className="text-text-muted">{dopisek}</span>
        </h2>
      </div>
      {akcja}
    </header>
  );
}

// ─── Która waga? ───────────────────────────────────────────────────────────────

export function KtoraWaga({ waga }: { waga: number | null }) {
  const t = KTORA_WAGA;
  return (
    <section aria-labelledby="ktora-waga" className="px-s pb-s">
      <NaglowekSekcjiPdp
        id="ktora-waga"
        etykieta={t.etykieta}
        tytul={t.tytul}
        dopisek={t.dopisek}
        akcja={
          <div className="hidden md:block">
            <ButtonSplit href="/dobierz-wage" wariant="ciemny">
              {t.przycisk}
            </ButtonSplit>
          </div>
        }
      />
      <ul className="grid grid-cols-2 gap-s md:grid-cols-4">
        {t.kafle.map((k) => {
          const biezaca = waga !== null && k.wagi.includes(waga);
          return (
            <li
              key={k.waga}
              aria-current={biezaca ? "true" : undefined}
              className={cn(
                "flex h-50 flex-col justify-between gap-l rounded-tile p-l md:h-80 md:p-2xl",
                biezaca
                  ? "bg-(image:--gradient-zeliwo-iskra) text-text-on-image"
                  : "bg-surface-card text-text-primary",
              )}
            >
              <div className="flex flex-col gap-s">
                <p className={cn("type-label", !biezaca && "text-text-secondary")}>{k.etykieta}</p>
                <p className="type-h2 max-md:type-h3">{k.waga}</p>
              </div>
              <p className={cn("type-body max-md:type-body-s", !biezaca && "text-text-secondary")}>
                <Rwd tekst={k.opis} />
              </p>
            </li>
          );
        })}
      </ul>
      <ButtonSplit href="/dobierz-wage" wariant="ciemny" className="mt-s md:hidden">
        {t.przycisk}
      </ButtonSplit>
    </section>
  );
}

// ─── Porównanie ────────────────────────────────────────────────────────────────

export function Porownanie() {
  const t = POROWNANIE;
  return (
    <section aria-labelledby="porownanie" className="px-s pb-s">
      <NaglowekSekcjiPdp
        id="porownanie"
        etykieta={t.etykieta}
        tytul={t.tytul}
        dopisek={t.dopisek}
      />
      <div className="flex flex-col gap-s md:flex-row">
        <div className="rounded-tile bg-surface-card px-l py-m md:flex-2 md:p-2xl">
          <table className="w-full table-fixed border-collapse text-left">
            <caption className="sr-only">
              {t.kolumny.kova} — <Rwd tekst={t.kolumny.zwykly} />
            </caption>
            <thead>
              <tr className="type-label text-text-secondary">
                <td className="py-m pr-l" />
                <th scope="col" className="py-m pr-l type-label">
                  {t.kolumny.kova}
                </th>
                <th scope="col" className="py-m type-label">
                  <Rwd tekst={t.kolumny.zwykly} />
                </th>
              </tr>
            </thead>
            <tbody>
              {t.wiersze.map((w) => (
                <tr
                  key={w.cecha}
                  className={cn(
                    "border-t border-border-default align-top",
                    w.tylkoDesktop && "hidden md:table-row",
                  )}
                >
                  <th scope="row" className="py-m pr-l type-label text-text-primary">
                    {w.cecha}
                  </th>
                  <td className="py-m pr-l type-body text-text-primary">
                    <Rwd tekst={w.kova} />
                  </td>
                  <td className="py-m type-body text-text-secondary">
                    <Rwd tekst={w.zwykly} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col justify-between gap-l rounded-tile bg-surface-inverse p-2xl md:w-118 md:shrink-0">
          <div className="flex flex-col gap-m">
            <p className="type-label text-text-inverse-muted">{t.gwarancja.etykieta}</p>
            <h3 className="type-h3 text-text-inverse">
              {t.gwarancja.tytul}{" "}
              <span className="text-text-inverse-muted">{t.gwarancja.dopisek}</span>
            </h3>
            <p className="type-body text-text-inverse-muted">
              <Rwd tekst={t.gwarancja.opis} />
            </p>
          </div>
          <LinkTekstowy href="/pomoc/dostawa#wymiana" naCiemnym className="self-start">
            {t.gwarancja.link}
          </LinkTekstowy>
        </div>
      </div>
    </section>
  );
}

// ─── Specyfikacja ──────────────────────────────────────────────────────────────

export function Specyfikacja({
  rodzaj,
  opis,
  wiersze,
}: {
  rodzaj: "kettlebell" | "zestaw";
  /** Np. „Przy tolerancji ±1% twoje 16 kg waży od 15,84 do 16,16 kg. Sprawdzamy każdy odlew.” */
  opis: string | null;
  wiersze: [string, string][];
}) {
  if (wiersze.length === 0) return null;
  return (
    <section aria-labelledby="specyfikacja" className="flex flex-col gap-s px-s pb-s md:flex-row">
      {/* Mobile: Figma ma tylko akordeon — opis jest dla czytnika ekranu. */}
      <div className="flex flex-col gap-l rounded-tile bg-surface-card p-2xl max-md:sr-only md:w-118 md:shrink-0">
        <p className="type-label text-text-secondary">{SPECYFIKACJA.etykieta}</p>
        <h2 id="specyfikacja" className="type-h3 text-text-primary">
          {SPECYFIKACJA.tytul[rodzaj]}{" "}
          <span className="text-text-muted">{SPECYFIKACJA.dopisek[rodzaj]}</span>
        </h2>
        {opis && <p className="type-body text-text-secondary">{opis}</p>}
      </div>
      <div className="min-w-0 flex-1 rounded-tile bg-surface-card px-l py-s md:px-2xl md:py-l [&>div:first-child]:border-t-0">
        <AkordeonWiersz tytul={SPECYFIKACJA.akordeon} domyslnieOtwarty>
          <ListaSpecyfikacji pary={wiersze} />
        </AkordeonWiersz>
      </div>
    </section>
  );
}

// ─── Pytania ───────────────────────────────────────────────────────────────────

export function Pytania({
  rodzaj,
  faq,
}: {
  rodzaj: "kettlebell" | "zestaw";
  faq: PytanieProduktu[];
}) {
  if (faq.length === 0) return null;
  return (
    <section aria-labelledby="pytania" className="flex flex-col gap-s px-s pb-s md:flex-row">
      {/* Desktop: kafel opisu; mobile: nagłówek sekcji „Zanim zapytasz. Krótko.” */}
      <div className="flex flex-col gap-m px-l pt-4xl pb-l md:w-118 md:shrink-0 md:gap-l md:rounded-tile md:bg-surface-card md:p-2xl">
        <p className="type-label text-text-secondary">{PYTANIA.etykieta}</p>
        <h2 id="pytania" className="type-h2 text-text-primary md:type-h3">
          {PYTANIA.tytul[rodzaj]}
          <span className="text-text-muted md:hidden"> {PYTANIA.dopiseMobile}</span>
        </h2>
        <p className="hidden type-body text-text-secondary md:block">{PYTANIA.opis}</p>
        <div className="hidden md:block">
          <LinkTekstowy href="/kontakt">{PYTANIA.link}</LinkTekstowy>
        </div>
      </div>
      <div className="min-w-0 flex-1 rounded-tile bg-surface-card px-l py-s md:px-2xl md:py-l [&>div:first-child]:border-t-0">
        {faq.map((f, i) => (
          <AkordeonWiersz key={f.id} tytul={f.pytanie} domyslnieOtwarty={i === 0}>
            <p className="text-text-secondary">{f.odpowiedz}</p>
          </AkordeonWiersz>
        ))}
        <LinkTekstowy href="/kontakt" className="mb-s md:hidden">
          {PYTANIA.link}
        </LinkTekstowy>
      </div>
    </section>
  );
}

// ─── Upsell ────────────────────────────────────────────────────────────────────

function etykietaKafla(k: KafelProduktuDane, rodzajStrony: "kettlebell" | "zestaw") {
  if (k.rodzaj === "akcesorium") return "Akcesoria";
  if (rodzajStrony === "zestaw" && ETYKIETY_ZESTAWOW[k.slug]) return ETYKIETY_ZESTAWOW[k.slug]!;
  const oszczednosc = k.cenaPrzed !== null ? k.cenaPrzed - k.cena : 0;
  if (k.plakietka && oszczednosc > 0) return `${k.plakietka} · −${formatujCene(oszczednosc)}`;
  if (oszczednosc > 0) return ZESTAW.oszczedzasz(formatujCene(oszczednosc));
  return k.plakietka ?? "";
}

export function Upsell({
  rodzaj,
  kafle,
}: {
  rodzaj: "kettlebell" | "zestaw";
  kafle: KafelProduktuDane[];
}) {
  if (kafle.length === 0) return null;
  const t = UPSELL[rodzaj];
  const dwa = kafle.length === 2;
  return (
    <section aria-labelledby="upsell" className="pb-s md:px-s">
      <NaglowekSekcjiPdp
        id="upsell"
        etykieta={t.etykieta}
        tytul={t.tytul}
        dopisek={t.dopisek}
        className="mx-s md:mx-0"
      />
      <ul
        className={cn(
          "flex snap-x snap-mandatory scroll-px-s [scrollbar-width:none] gap-s overflow-x-auto px-s md:grid md:overflow-visible md:px-0",
          dwa ? "md:grid-cols-2" : "md:grid-cols-3",
        )}
      >
        {kafle.map((k) => {
          const meta = [k.sklad ?? k.podtytul, formatujCene(k.cena)].filter(Boolean).join("  ·  ");
          return (
            <li key={k.slug} className="w-75 shrink-0 snap-start md:w-auto">
              <Link
                href={k.href}
                className="group relative isolate flex h-90 flex-col justify-between overflow-hidden rounded-tile bg-surface-inverse p-l md:h-110 md:p-xl"
              >
                {k.kafel && (
                  <div className="absolute inset-0 -z-10 transition-transform duration-600 ease-out group-hover:scale-104 motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                    <ParallaxImage
                      src={k.kafel.src}
                      alt=""
                      sizes={
                        dwa ? "(min-width: 768px) 50vw, 300px" : "(min-width: 768px) 33vw, 300px"
                      }
                      className="size-full"
                    />
                  </div>
                )}
                <span
                  aria-hidden
                  className="absolute inset-0 -z-10 bg-(image:--gradient-przyciemnienie)"
                />
                <p className="type-label text-text-inverse-muted">{etykietaKafla(k, rodzaj)}</p>
                <div className="flex items-end justify-between gap-m text-text-inverse">
                  <div className="flex min-w-0 flex-col gap-s">
                    <h3 className="type-h3">{k.nazwaPelna}</h3>
                    <p className="type-label whitespace-pre">{meta}</p>
                  </div>
                  <StrzalkaKafla styl="przezroczysty" />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

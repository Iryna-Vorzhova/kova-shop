import type { CSSProperties } from "react";
import { Hotspot } from "@/components/produkt/Hotspot";
import { ParallaxImage } from "@/components/ui/ParallaxImage";
import { cn } from "@/lib/cn";

// Figma: „Bento — Zobacz z bliska (hotspoty)” — desktop 920:2149, mobile 1041:3358.
// Kartka: „Kartka dla Claude Code / Hotspoty” (964:2314). Sekcja wraca na PDP (faza 4) — dane przez
// propsy (Home: dane-hotspotow.ts).
// Kafel: zdjęcie na całość (ParallaxImage), lewa góra: label + H2, lewy dół: podpowiedź na szkle.
// Punkty w % zdjęcia: warstwa punktów ma rozmiar zdjęcia po object-cover (× skala paralaksy 1.12),
// więc punkty trzymają się odlewu przy każdej szerokości kafla.
// Desktop: karta obok punktu (hover/Enter). Mobile: tap, karta jako „bottom sheet” na dole kafla.
// Najechanie/otwarcie punktu lekko przybliża zdjęcie (scale 1.04).

export type PunktHotspotu = {
  tytul: string;
  opis: string;
  /** Pozycja środka punktu w % szerokości zdjęcia. */
  x: number;
  /** Pozycja środka punktu w % wysokości zdjęcia. */
  y: number;
  /** Strona karty na desktopie (gdy karta wyszłaby za kafel — „lewo”). */
  strona?: "prawo" | "lewo";
  /** Inna pozycja na mobile (< 768 px), w % zdjęcia — np. żeby punkt nie wchodził na nagłówek. */
  mobile?: { x: number; y: number };
};

export type ZobaczZBliskaDane = {
  etykieta: string;
  /** H2 w dwóch tonach: [jasny, przygaszony]. */
  naglowek: [string, string];
  podpowiedz: string;
  zdjecie: { src: string; alt: string; width: number; height: number };
  /** Maks. 4 punkty (Figma: Hotspot). */
  punkty: PunktHotspotu[];
};

// Puls punktów z przesunięciem 0,4 s, żeby nie migały razem (kartka).
const opoznieniaPulsu = [
  "",
  "[&_span]:[animation-delay:400ms]",
  "[&_span]:[animation-delay:800ms]",
  "[&_span]:[animation-delay:1200ms]",
];

// Rozmiar zdjęcia po object-cover w kaflu (jednostki kontenera kafla) × skala paralaksy.
const szerokoscZdjecia = "calc(max(100cqw, 100cqh * var(--proporcja)) * var(--skala))";
const wysokoscZdjecia = "calc(max(100cqh, 100cqw / var(--proporcja)) * var(--skala))";

export function ZobaczZBliska({
  dane,
  id = "zobacz-z-bliska",
  className,
}: {
  dane: ZobaczZBliskaDane;
  /** Id sekcji (nagłówek dostaje `${id}-naglowek`). */
  id?: string;
  className?: string;
}) {
  const { etykieta, naglowek, podpowiedz, zdjecie, punkty } = dane;

  return (
    <section id={id} aria-labelledby={`${id}-naglowek`} className={cn("px-s pb-s", className)}>
      <div
        className="group/scena relative isolate h-120 overflow-hidden rounded-tile bg-surface-inverse [--skala:1.12] motion-reduce:[--skala:1] md:h-[calc(100svh-2*var(--spacing-s))] md:max-h-250 md:min-h-150"
        style={
          {
            containerType: "size",
            "--proporcja": zdjecie.width / zdjecie.height,
          } as CSSProperties
        }
      >
        {/* Zdjęcie + punkty desktopowe: wspólne przybliżenie przy otwartym punkcie. */}
        <div className="absolute inset-0 transition-transform duration-500 ease-out group-has-[[aria-expanded=true]]/scena:scale-104">
          <ParallaxImage
            src={zdjecie.src}
            alt={zdjecie.alt}
            sizes="(min-width: 768px) calc(100vw - 16px), 643px"
            className="size-full"
          />
          <div
            className="absolute top-1/2 left-1/2 hidden -translate-1/2 md:block"
            style={{ width: szerokoscZdjecia, height: wysokoscZdjecia }}
          >
            {punkty.map((p, i) => (
              <Hotspot
                key={p.tytul}
                tytul={p.tytul}
                opis={p.opis}
                x={p.x}
                y={p.y}
                strona={p.strona}
                className={opoznieniaPulsu[i]}
              />
            ))}
          </div>
        </div>

        {/* Mobile: gradient pod nagłówkiem (Figma 1044:4237). */}
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 h-55 bg-linear-to-b from-[rgb(0_0_0/0.64)] to-transparent md:hidden"
        />

        <div className="absolute top-12 left-5 flex flex-col md:top-24 md:left-20">
          <p className="type-label text-text-inverse-muted">{etykieta}</p>
          <h2 id={`${id}-naglowek`} className="flex flex-col type-h1 md:mt-[18px]">
            <span className="text-text-inverse">{naglowek[0]}</span>
            <span className="text-text-inverse-muted">{naglowek[1]}</span>
          </h2>
        </div>

        <p className="absolute bottom-m left-m flex max-w-[calc(100%-2*var(--spacing-m))] items-center gap-s rounded-pill px-m py-s type-body-s text-text-on-image glass md:bottom-20 md:left-20">
          <span aria-hidden className="size-2 shrink-0 rounded-pill bg-text-on-image-muted" />
          {podpowiedz}
        </p>

        {/* Mobile: punkty w siatce (bez transformów), karta otwiera się na dole kafla. */}
        <div className="absolute inset-0 grid md:hidden">
          {punkty.map((p, i) => {
            const { x, y } = p.mobile ?? p;
            return (
              <div
                key={p.tytul}
                className="z-0 self-start justify-self-start [grid-area:1/1] has-[[aria-expanded=true]]:z-10"
                style={{
                  marginLeft: `calc(50% + (${x / 100} - 0.5) * ${szerokoscZdjecia} - 20px)`,
                  marginTop: `calc(50cqh + (${y / 100} - 0.5) * ${wysokoscZdjecia} - 20px)`,
                }}
              >
                <Hotspot
                  tytul={p.tytul}
                  opis={p.opis}
                  className={cn(
                    opoznieniaPulsu[i],
                    "[&>div]:absolute [&>div]:inset-x-m [&>div]:bottom-m [&>div]:w-auto [&>div]:max-w-none",
                  )}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

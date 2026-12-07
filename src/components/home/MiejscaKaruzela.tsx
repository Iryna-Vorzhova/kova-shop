"use client";

import useEmblaCarousel from "embla-carousel-react";
import { useReducedMotion } from "motion/react";
import { useCallback, useEffect, useState, type KeyboardEvent } from "react";
import { StrzalkaKafla } from "@/components/nawigacja/StrzalkaKafla";
import { KafelMiejsca } from "@/components/produkt/KafelMiejsca";
import { KursorPrzeciagnij } from "@/components/produkt/KursorPrzeciagnij";
import { cn } from "@/lib/cn";
import type { MiejsceDane } from "./dane-miejsc";

// Wyspa kliencka sekcji „Miejsca” (Figma 967:3572 / 1041:3404, kartka 968:3573).
// Embla (dragFree, trimSnaps): przeciąganie myszą i palcem, strzałki o jeden kafel, licznik
// i pasek postępu na bieżąco, klawiatura ←/→ gdy tor ma fokus. Paralaksa pozioma zdjęć ±4%
// przy przesuwaniu toru (bez niej przy prefers-reduced-motion).

const szerokosci: Record<MiejsceDane["szerokosc"], string> = {
  440: "md:w-110",
  560: "md:w-140",
  680: "md:w-170",
};

const PARALAKSA = 4; // %
const SKALA_PARALAKSY = 1 + (2 * PARALAKSA) / 100;

function dwieCyfry(n: number) {
  return String(n).padStart(2, "0");
}

export function MiejscaKaruzela({
  etykieta,
  naglowek,
  kursor,
  miejsca,
}: {
  etykieta: string;
  naglowek: [string, string];
  kursor: string;
  miejsca: MiejsceDane[];
}) {
  const [torRef, api] = useEmblaCarousel({
    align: "start",
    dragFree: true,
    containScroll: "trimSnaps",
  });
  const bezRuchu = useReducedMotion();
  const [postep, ustawPostep] = useState(0);
  const [mozeWstecz, ustawMozeWstecz] = useState(false);
  const [mozeDalej, ustawMozeDalej] = useState(true);

  const odswiez = useCallback(() => {
    if (!api) return;
    const p = Math.min(1, Math.max(0, api.scrollProgress()));
    ustawPostep(p);
    ustawMozeWstecz(api.canScrollPrev());
    ustawMozeDalej(api.canScrollNext());

    // Paralaksa pozioma: obraz przesuwa się przeciwnie do ruchu toru.
    const okno = api.rootNode().getBoundingClientRect();
    api.slideNodes().forEach((slajd) => {
      const img = slajd.querySelector("img");
      if (!img) return;
      if (bezRuchu) {
        img.style.transform = "";
        return;
      }
      const r = slajd.getBoundingClientRect();
      const srodek = r.left + r.width / 2 - (okno.left + okno.width / 2);
      const roznica = Math.max(-1, Math.min(1, srodek / okno.width));
      img.style.transform = `translateX(${(-roznica * PARALAKSA).toFixed(2)}%) scale(${SKALA_PARALAKSY})`;
    });
  }, [api, bezRuchu]);

  useEffect(() => {
    if (!api) return;
    // Pierwszy odczyt w następnej klatce (Embla już zmierzyła tor).
    const klatka = requestAnimationFrame(odswiez);
    api.on("scroll", odswiez).on("reInit", odswiez).on("select", odswiez);
    return () => {
      cancelAnimationFrame(klatka);
      api.off("scroll", odswiez).off("reInit", odswiez).off("select", odswiez);
    };
  }, [api, odswiez]);

  // Strzałki przesuwają o jeden kafel (Embla: następny/poprzedni punkt zatrzymania).
  const przesun = useCallback(
    (kierunek: 1 | -1) => {
      if (!api) return;
      if (kierunek === 1) api.scrollNext();
      else api.scrollPrev();
    },
    [api],
  );

  function klawisz(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      przesun(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      przesun(-1);
    }
  }

  const liczba = miejsca.length;
  const biezace = Math.round(postep * (liczba - 1)) + 1;
  const wypelnienie = 1 / liczba + postep * (1 - 1 / liczba);

  return (
    <>
      <div className="flex flex-col gap-10 px-m pt-4xl pb-xl md:flex-row md:items-end md:justify-between md:px-2xl md:pt-section md:pb-4xl">
        <div className="flex flex-col gap-m">
          <p className="type-label text-text-secondary">{etykieta}</p>
          <h2 id="miejsca-naglowek" className="flex flex-col type-h1">
            <span className="text-text-primary">{naglowek[0]}</span>
            <span className="text-text-muted">{naglowek[1]}</span>
          </h2>
        </div>
        <div className="flex items-center gap-s">
          <p className="w-16 type-label text-text-secondary" aria-live="polite" aria-atomic>
            {dwieCyfry(biezace)} / {dwieCyfry(liczba)}
          </p>
          <button
            type="button"
            aria-label="Poprzednie miejsce"
            disabled={!mozeWstecz}
            onClick={() => przesun(-1)}
            className="group cursor-pointer rounded-control disabled:cursor-default"
          >
            <StrzalkaKafla styl="ciemny" wylaczona={!mozeWstecz} className="rotate-180" />
          </button>
          <button
            type="button"
            aria-label="Następne miejsce"
            disabled={!mozeDalej}
            onClick={() => przesun(1)}
            className="group cursor-pointer rounded-control disabled:cursor-default"
          >
            <StrzalkaKafla styl="ciemny" wylaczona={!mozeDalej} />
          </button>
        </div>
      </div>

      <div
        role="region"
        aria-label="Miejsca treningów"
        aria-roledescription="karuzela"
        tabIndex={0}
        onKeyDown={klawisz}
        className={cn(
          "relative overflow-hidden rounded-tile",
          bezRuchu ? "cursor-grab active:cursor-grabbing" : "",
        )}
      >
        <div ref={torRef} className="overflow-hidden">
          <ul className="flex touch-pan-y gap-s">
            {miejsca.map((m, i) => (
              <li
                key={m.miejsce}
                aria-roledescription="slajd"
                aria-label={`${i + 1} z ${liczba}`}
                className={cn("w-70 min-w-0 shrink-0 select-none", szerokosci[m.szerokosc])}
              >
                <KafelMiejsca
                  src={m.src}
                  alt={m.alt}
                  podpis={m.podpis}
                  miejsce={m.miejsce}
                  zdanie={m.zdanie}
                  sizes={`(min-width: 768px) ${m.szerokosc}px, 280px`}
                  className="max-md:h-100 [&_img]:will-change-transform"
                />
              </li>
            ))}
          </ul>
        </div>
        {!bezRuchu && <KursorPrzeciagnij etykieta={kursor} />}
      </div>

      <div aria-hidden className="px-2xl py-l">
        <div className="relative h-0.5 bg-progress-track">
          <span
            className="absolute inset-y-0 left-0 w-full origin-left bg-progress-done"
            style={{ transform: `scaleX(${wypelnienie})` }}
          />
        </div>
      </div>
    </>
  );
}

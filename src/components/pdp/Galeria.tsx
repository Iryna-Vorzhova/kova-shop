"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Ikona } from "@/components/ikony/Ikona";
import { usePoZaladowaniu } from "@/components/ui/usePoZaladowaniu";
import { useZamknijOknoPrzyUkryciu } from "@/components/ui/useZamknijOknoPrzyUkryciu";
import { cn } from "@/lib/cn";
import { useWybraneWykonczenie } from "./WybraneWykonczenie";

// Figma: PDP — „Kolumna galerii (sticky: top 8 px, wys. 100vh − 16 px)” (1117:14819),
// mobile „Kafel — galeria (przewijana w bok)” (1062:3877), stany 1119:14819 / 14880 / 14941 / 14950,
// „Notatki UX — Galeria” (1116:14819):
// 01 sticky na desktopie (top 88, 100vh − 96 px: pod przyklejoną nawigacją, decyzja w
// docs/decyzje.md; Figma: top 8, 100vh − 16 px; min. 720, maks. 960), 02 bez autoplay,
// 03 miniatury, strzałki ← → (także klawiatura, gdy galeria ma fokus), przewijanie w bok gładzikiem;
//    mobile: swipe + kropki, 04 aktywna miniatura z obrysem Iskry + licznik „1 / 5”, „←” nieaktywna na 1.,
// 05 klik w zdjęcie albo lupę → pełny ekran, Esc zamyka, 07 > 5 zdjęć: 5 miniatur + 6. wystaje do połowy
//    z wygaszeniem, 08 strzałki bez pętli, rząd miniatur sam się przesuwa, 09 mobile: do 6 — kropki, od 7 — licznik.
// Packshoty PDP bez paralaksy (wyjątek z kartki „Zasada: paralaksa zdjęć”).

export type ZdjecieGalerii = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Zdjęcie konkretnego wykończenia (kettlebell) — galeria przełącza się razem z próbką. */
  wykonczenie?: string;
};

const ROZMIARY = "(min-width: 768px) 66vw, 100vw";

function Licznik({
  biezace,
  wszystkie,
  className,
}: {
  biezace: number;
  wszystkie: number;
  className?: string;
}) {
  return (
    <p
      aria-hidden
      className={cn(
        "rounded-pill px-m py-s type-label whitespace-nowrap text-text-on-image glass",
        className,
      )}
    >
      {biezace} / {wszystkie}
    </p>
  );
}

function PrzyciskStrzalki({
  kierunek,
  wylaczony,
  onClick,
}: {
  kierunek: "lewo" | "prawo";
  wylaczony: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={kierunek === "lewo" ? "Poprzednie zdjęcie" : "Następne zdjęcie"}
      disabled={wylaczony}
      onClick={onClick}
      className={cn(
        "flex size-(--size-control) shrink-0 cursor-pointer items-center justify-center rounded-control border border-border-default text-text-primary transition-colors duration-200 disabled:cursor-not-allowed",
        wylaczony
          ? "bg-action-disabled text-text-muted"
          : "bg-surface-card hover:border-border-strong",
      )}
    >
      <Ikona nazwa={kierunek === "lewo" ? "arrow-left" : "arrow-right"} />
    </button>
  );
}

export function Galeria({
  zdjecia,
  nazwa,
  domyslneWykonczenie = null,
}: {
  zdjecia: ZdjecieGalerii[];
  nazwa: string;
  domyslneWykonczenie?: string | null;
}) {
  // Wybrane wykończenie (wspólne z kaflem zakupu): aktywne jest zdjęcie tego koloru.
  const wspolne = useWybraneWykonczenie();
  const wybrane = wspolne?.wykonczenie ?? domyslneWykonczenie;
  const indeksWykonczenia = (w: string | null) => {
    const i = w ? zdjecia.findIndex((z) => z.wykonczenie === w) : -1;
    return i === -1 ? 0 : i;
  };
  const [aktywne, ustawAktywne] = useState(() => indeksWykonczenia(wybrane));
  const indeksWykonczeniaRef = useRef(indeksWykonczenia);
  useEffect(() => {
    indeksWykonczeniaRef.current = indeksWykonczenia;
  });
  const [poprzednie, ustawPoprzednie] = useState(wybrane);
  if (poprzednie !== wybrane) {
    ustawPoprzednie(wybrane);
    ustawAktywne(indeksWykonczenia(wybrane));
  }
  const [powiekszone, ustawPowiekszone] = useState(false);
  // Mobile: kolejne zdjęcia przewijaka po zdarzeniu load (pierwsze = LCP ładuje się samo).
  const reszta = usePoZaladowaniu();
  const miniatury = useRef<HTMLDivElement>(null);
  const przewijak = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const blokadaKolka = useRef(0);
  const ile = zdjecia.length;
  const wiele = ile > 1;
  const zdjecie = zdjecia[aktywne] ?? zdjecia[0];

  const ustawWspolne = wspolne?.ustaw;
  const idz = useCallback(
    (i: number) => {
      const n = Math.max(0, Math.min(ile - 1, i));
      ustawAktywne(n);
      // Miniatura innego koloru = wybór tego wykończenia (kafel zakupu i adres idą za nią).
      const w = zdjecia[n]?.wykonczenie;
      if (w && ustawWspolne) {
        ustawPoprzednie(w);
        ustawWspolne(w);
      }
    },
    [ile, zdjecia, ustawWspolne],
  );

  // Rząd miniatur dosuwa aktywną do widoku (bez przewijania strony).
  useEffect(() => {
    const rzad = miniatury.current;
    const el = rzad?.children[aktywne] as HTMLElement | undefined;
    if (!rzad || !el) return;
    const lewo = el.offsetLeft - rzad.offsetLeft;
    if (lewo < rzad.scrollLeft) rzad.scrollTo({ left: lewo, behavior: "smooth" });
    else if (lewo + el.offsetWidth > rzad.scrollLeft + rzad.clientWidth)
      rzad.scrollTo({ left: lewo + el.offsetWidth - rzad.clientWidth, behavior: "smooth" });
  }, [aktywne]);

  // Mobile: po zmianie wykończenia przewijak pokazuje zdjęcie tego koloru.
  useEffect(() => {
    const p = przewijak.current;
    if (!p) return;
    const i = indeksWykonczeniaRef.current(wybrane);
    if (Math.round(p.scrollLeft / p.clientWidth) !== i) p.scrollTo({ left: i * p.clientWidth });
  }, [wybrane]);

  // Pełny ekran: natywny <dialog> (pułapka fokusu, Esc zamyka).
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (powiekszone && !d.open) d.showModal();
    if (!powiekszone && d.open) d.close();
  }, [powiekszone]);
  useZamknijOknoPrzyUkryciu(dialog);

  function klawisz(e: KeyboardEvent) {
    if (!wiele) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      idz(aktywne - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      idz(aktywne + 1);
    }
  }

  // Mobile: aktywne zdjęcie z pozycji przewijania (swipe).
  function przewiniecie() {
    const p = przewijak.current;
    if (!p) return;
    ustawAktywne(Math.round(p.scrollLeft / p.clientWidth));
  }

  if (!zdjecie) return null;
  const wiecejNizPiec = ile > 5;

  return (
    <div
      role="region"
      aria-roledescription="galeria"
      aria-label={nazwa}
      onKeyDown={klawisz}
      className="flex min-w-0 flex-col gap-s md:sticky md:top-22 md:h-[clamp(720px,calc(100vh-96px),960px)]"
    >
      {/* Desktop: zdjęcie główne + kafel miniatur */}
      <div
        className="relative hidden min-h-0 flex-1 overflow-hidden rounded-tile bg-surface-inverse md:block"
        onWheel={(e) => {
          // Przewijanie w bok gładzikiem zmienia zdjęcie (z blokadą, żeby jeden gest = jedno zdjęcie).
          if (!wiele || Math.abs(e.deltaX) < 30 || Math.abs(e.deltaX) < Math.abs(e.deltaY)) return;
          const teraz = Date.now();
          if (teraz - blokadaKolka.current < 500) return;
          blokadaKolka.current = teraz;
          idz(aktywne + (e.deltaX > 0 ? 1 : -1));
        }}
      >
        <button
          type="button"
          onClick={() => ustawPowiekszone(true)}
          className="absolute inset-0 cursor-zoom-in"
          aria-label={`Powiększ: ${zdjecie.alt}`}
        >
          <Image
            key={zdjecie.src}
            src={zdjecie.src}
            alt={zdjecie.alt}
            fill
            sizes={ROZMIARY}
            preload={aktywne === 0}
            className="object-cover"
          />
        </button>
        {wiele && (
          <Licznik biezace={aktywne + 1} wszystkie={ile} className="absolute bottom-l left-l" />
        )}
        <button
          type="button"
          onClick={() => ustawPowiekszone(true)}
          aria-label="Powiększ zdjęcie"
          className="absolute top-30 right-l flex size-(--size-control) cursor-pointer items-center justify-center rounded-control text-text-on-image glass"
        >
          <Ikona nazwa="magnify" />
        </button>
      </div>

      {wiele && (
        <div className="hidden items-center gap-s rounded-tile bg-surface-card p-m md:flex">
          <div
            ref={miniatury}
            className={cn(
              "flex min-w-0 flex-1 [scrollbar-width:none] gap-s overflow-x-auto",
              wiecejNizPiec &&
                "[mask-image:linear-gradient(to_right,#000_calc(100%-48px),transparent)]",
            )}
          >
            {zdjecia.map((z, i) => (
              <button
                key={z.src}
                type="button"
                aria-current={i === aktywne ? "true" : undefined}
                aria-label={z.alt}
                onClick={() => idz(i)}
                className={cn(
                  "relative aspect-4/3 cursor-pointer overflow-hidden rounded-control transition-opacity duration-200",
                  wiecejNizPiec
                    ? "shrink-0 basis-[calc((100%-5*var(--spacing-s))/5.5)]"
                    : "min-w-0 flex-1 basis-0",
                  i === aktywne
                    ? "border-2 border-action-primary"
                    : "border border-(--glass-border) opacity-72 hover:opacity-100",
                )}
              >
                <Image src={z.src} alt="" fill sizes="160px" className="object-cover" />
              </button>
            ))}
            {/* Puste miejsca, żeby 2–4 miniatury miały szerokość jak przy 5 (Figma). */}
            {!wiecejNizPiec &&
              Array.from({ length: 5 - ile }, (_, i) => (
                <span key={i} aria-hidden className="min-w-0 flex-1 basis-0" />
              ))}
          </div>
          <PrzyciskStrzalki
            kierunek="lewo"
            wylaczony={aktywne === 0}
            onClick={() => idz(aktywne - 1)}
          />
          <PrzyciskStrzalki
            kierunek="prawo"
            wylaczony={aktywne === ile - 1}
            onClick={() => idz(aktywne + 1)}
          />
        </div>
      )}

      {/* Mobile: przewijana w bok (swipe), kropki do 6 zdjęć, od 7 licznik */}
      <div className="relative md:hidden">
        <div
          ref={przewijak}
          onScroll={przewiniecie}
          tabIndex={wiele ? 0 : undefined}
          aria-label={wiele ? "Zdjęcia — przewiń w bok" : undefined}
          className="flex h-110 snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto rounded-tile bg-surface-inverse"
        >
          {zdjecia.map((z, i) => (
            <button
              key={z.src}
              type="button"
              onClick={() => {
                ustawAktywne(i);
                ustawPowiekszone(true);
              }}
              aria-label={`Powiększ: ${z.alt}`}
              className="relative h-full w-full shrink-0 snap-center"
            >
              {(i === 0 || i === aktywne || reszta) && (
                <Image
                  src={z.src}
                  alt={z.alt}
                  fill
                  sizes={ROZMIARY}
                  preload={i === 0}
                  loading={i === 0 ? undefined : "eager"}
                  className="object-cover"
                />
              )}
            </button>
          ))}
        </div>
        {wiele &&
          (ile <= 6 ? (
            <div
              aria-hidden
              className="pointer-events-none absolute bottom-m left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-pill px-s py-2 glass"
            >
              {zdjecia.map((z, i) => (
                <span
                  key={z.src}
                  className={cn(
                    "h-1.5 rounded-pill transition-[width,background-color] duration-200",
                    i === aktywne ? "w-4 bg-action-primary" : "w-1.5 bg-text-on-image",
                  )}
                />
              ))}
            </div>
          ) : (
            <Licznik
              biezace={aktywne + 1}
              wszystkie={ile}
              className="pointer-events-none absolute bottom-m left-1/2 -translate-x-1/2"
            />
          ))}
      </div>

      {/* Pełny ekran */}
      <dialog
        ref={dialog}
        aria-label={nazwa}
        onClose={() => {
          ustawPowiekszone(false);
          // Mobile: po zamknięciu pełnego ekranu przewijany rząd pokazuje to samo zdjęcie.
          const p = przewijak.current;
          if (p) p.scrollTo({ left: aktywne * p.clientWidth });
        }}
        onKeyDown={klawisz}
        className="m-0 size-full max-h-none max-w-none bg-surface-inverse p-0 backdrop:bg-surface-inverse"
      >
        {powiekszone && (
          <div className="relative size-full">
            <Image
              src={zdjecie.src}
              alt={zdjecie.alt}
              fill
              sizes="100vw"
              className="object-contain"
            />
            <button
              type="button"
              autoFocus
              onClick={() => ustawPowiekszone(false)}
              aria-label="Zamknij"
              className="absolute top-m right-m flex size-(--size-control) cursor-pointer items-center justify-center rounded-control text-text-on-image glass"
            >
              <Ikona nazwa="close" />
            </button>
            {wiele && (
              <div className="absolute bottom-m left-1/2 flex -translate-x-1/2 items-center gap-s">
                <PrzyciskStrzalki
                  kierunek="lewo"
                  wylaczony={aktywne === 0}
                  onClick={() => idz(aktywne - 1)}
                />
                <Licznik biezace={aktywne + 1} wszystkie={ile} />
                <PrzyciskStrzalki
                  kierunek="prawo"
                  wylaczony={aktywne === ile - 1}
                  onClick={() => idz(aktywne + 1)}
                />
              </div>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}

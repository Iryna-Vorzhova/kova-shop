"use client";

import Image from "next/image";
import { useActionState, useEffect, useRef, useState } from "react";
import { PoleTekstowe } from "@/components/formularze/PoleTekstowe";
import { PodpisZdjecia } from "@/components/o-marce/PodpisZdjecia";
import { OdpowiedziQuizu } from "@/components/procesy/OdpowiedzQuizu";
import { PasekQuizu, type PostepQuizu } from "@/components/procesy/PasekQuizu";
import { WskaznikLadowania } from "@/components/procesy/WskaznikLadowania";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { pokazWage } from "@/lib/akcje/dobor";
import { cn } from "@/lib/cn";
import { MAKS_NOTATKI, PYTANIA, type IdPytania } from "@/lib/dobor/pytania";

// Figma: 🎨UI → „Dobór wagi — 1 Wstęp … 5 Ładowanie — Ślady” (desktop 1065:4137–4351,
// mobile 1065:4457–4661). Wszystkie kroki pod jednym adresem /dobierz-wage (Mapa nawigacji).
// Wynik liczy akcja serwera (Claude API albo zapasowe reguły) i przechodzi na /dobierz-wage/wynik.

type Krok = 0 | 1 | 2 | 3;

const ZDJECIA: Record<Krok | "ladowanie", { src: string; podpis: string }> = {
  0: { src: "/zdjecia/dobor/wstep.webp", podpis: "2 × 24 kg · Park Skaryszewski · 7:15" },
  1: { src: "/zdjecia/dobor/pytanie-1.webp", podpis: "16 kg · Pole Mokotowskie · 18:20" },
  2: { src: "/zdjecia/dobor/pytanie-2-balkon.webp", podpis: "12 kg · Balkon, 9. piętro · 6:40" },
  3: { src: "/zdjecia/dobor/pytanie-3-salon.webp", podpis: "8 kg · Salon · 21:30" },
  ladowanie: {
    src: "/zdjecia/dobor/ladowanie-dwa-kettlebelle.webp",
    podpis: "2 × 16 kg · Mieszkanie · 19:00",
  },
};

type Odpowiedzi = Record<IdPytania, string | null>;

export function Quiz() {
  const [krok, setKrok] = useState<Krok>(0);
  const [odpowiedzi, setOdpowiedzi] = useState<Odpowiedzi>({
    czestotliwosc: null,
    doswiadczenie: null,
    cel: null,
  });
  const [stan, wyslij, trwa] = useActionState(pokazWage, null);
  const naglowek = useRef<HTMLHeadingElement>(null);
  const pierwszyRender = useRef(true);
  const dalej = useRef<number | undefined>(undefined);
  const [notatka, ustawNotatke] = useState(false);
  useEffect(() => () => window.clearTimeout(dalej.current), []);

  // Po zmianie kroku fokus na nagłówek — czytnik ekranu czyta nowe pytanie.
  useEffect(() => {
    if (pierwszyRender.current) {
      pierwszyRender.current = false;
      return;
    }
    naglowek.current?.focus();
  }, [krok]);

  const pytanie = krok > 0 ? PYTANIA[krok - 1] : null;
  const wybrana = pytanie ? odpowiedzi[pytanie.id] : null;
  const zdjecie = trwa ? ZDJECIA.ladowanie : ZDJECIA[krok];
  const tekstKroku = trwa ? "Liczymy…" : krok === 0 ? "Dobór wagi" : `Pytanie ${krok} z 3`;
  const postep: PostepQuizu = trwa ? 3 : krok;

  return (
    <div className="flex min-h-dvh flex-col gap-s p-s">
      <PasekQuizu krok={tekstKroku} postep={postep} />

      <main className="flex flex-1 flex-col gap-s md:flex-row">
        {/* Zdjęcie: desktop zawsze, mobile tylko na Wstępie (Figma). */}
        <div
          className={cn(
            "relative shrink-0 flex-col justify-end overflow-clip rounded-tile p-l md:flex md:min-h-[640px] md:w-2/5",
            krok === 0 && !trwa ? "flex h-[230px] md:h-auto" : "hidden",
          )}
        >
          <Image
            key={zdjecie.src}
            src={zdjecie.src}
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 40vw, 100vw"
            className="object-cover"
          />
          <PodpisZdjecia className="relative max-w-full">{zdjecie.podpis}</PodpisZdjecia>
        </div>

        <div className="flex flex-1 flex-col items-center overflow-clip rounded-tile bg-surface-card px-l pt-l pb-l md:justify-center md:p-l">
          {trwa ? (
            <WskaznikLadowania
              tytul="Chwilę się zastanawiamy…"
              opis="Porównujemy twoje odpowiedzi z tym, jak zaczynali inni. To potrwa kilka sekund."
              className="my-auto max-w-[560px]"
            />
          ) : krok === 0 ? (
            <div className="flex w-full max-w-[560px] flex-col gap-xl">
              <div className="flex flex-col gap-m">
                <p className="type-label text-text-secondary">Dobór wagi · 3 pytania · 1 minuta</p>
                <h1 ref={naglowek} tabIndex={-1} className="type-h1 text-text-primary outline-none">
                  Znajdźmy <span className="text-text-muted">twoją wagę.</span>
                </h1>
              </div>
              <p className="type-body-l text-text-secondary">
                Nie ma złych odpowiedzi. Chcemy tylko wiedzieć, od czego zaczynasz — resztę
                policzymy za ciebie.
              </p>
              <ButtonSplit
                onClick={() => setKrok(1)}
                className="md:w-auto md:self-start"
                pelnaSzerokosc
              >
                Zaczynamy
              </ButtonSplit>
              <p className="type-body-s text-text-secondary">
                Nie trafimy? Wymienisz wagę za darmo w 30 dni.
              </p>
            </div>
          ) : null}

          {/* Formularz zostaje w DOM także podczas liczenia (akcja trwa). */}
          {pytanie && (
            <form
              action={wyslij}
              className={cn("flex w-full max-w-[560px] flex-col gap-l md:gap-xl", trwa && "hidden")}
              onSubmit={(e) => {
                if (krok < 3) {
                  e.preventDefault();
                  if (wybrana) setKrok((k) => (k + 1) as Krok);
                }
              }}
            >
              <div className="flex flex-col gap-m">
                {/* Mobile: „Pytanie X z 3” jest już w pasku quizu — bez powtórki, żeby zmieścić ekran. */}
                <p className="hidden type-label text-text-secondary md:block">Pytanie {krok} z 3</p>
                <h1
                  ref={naglowek}
                  id="pytanie"
                  tabIndex={-1}
                  className="type-h2 text-text-primary outline-none"
                >
                  {pytanie.pytanie}
                </h1>
              </div>

              <OdpowiedziQuizu
                key={pytanie.id}
                etykietaId="pytanie"
                opcje={pytanie.odpowiedzi.map((o) => ({ wartosc: o.id, tekst: o.tekst }))}
                wartosc={wybrana}
                onZmiana={(w) => setOdpowiedzi((o) => ({ ...o, [pytanie.id]: w }))}
                onWybor={() => {
                  // Pytania 1–2: po wyborze od razu dalej (uwagi z testów: „po 2 razy klikam”).
                  // Krótka pauza, żeby było widać zaznaczenie. Pytanie 3 ma jeszcze notatkę i wynik.
                  if (krok >= 3) return;
                  window.clearTimeout(dalej.current);
                  dalej.current = window.setTimeout(
                    () => setKrok((k) => (k === krok ? ((k + 1) as Krok) : k)),
                    250,
                  );
                }}
                className="max-w-none"
              />

              {PYTANIA.map((p) => (
                <input key={p.id} type="hidden" name={p.id} value={odpowiedzi[p.id] ?? ""} />
              ))}

              {krok === 3 &&
                (notatka ? (
                  <PoleTekstowe
                    name="notatka"
                    label="Coś, o czym warto wiedzieć? (opcjonalnie)"
                    placeholder="np. bolące kolano albo niedawna kontuzja"
                    maxLength={MAKS_NOTATKI}
                    autoComplete="off"
                    autoFocus
                  />
                ) : (
                  // Pole opcjonalne zwinięte — pytanie 3 mieści się na ekranie telefonu bez przewijania.
                  <button
                    type="button"
                    onClick={() => ustawNotatke(true)}
                    className="cursor-pointer self-start py-xs text-left type-body-s text-text-secondary underline underline-offset-4 transition-colors duration-200 hover:text-text-primary"
                  >
                    + Coś, o czym warto wiedzieć? (opcjonalnie)
                  </button>
                ))}

              {stan?.status === "blad" && (
                <p role="alert" className="type-body-s text-feedback-error-text">
                  {stan.komunikat}
                </p>
              )}

              {/* Pytania 1–2 bez przycisku „Dalej” — klik w odpowiedź (albo Spacja/Enter) przechodzi
                  dalej. Przycisk zostaje tylko na pytaniu 3, gdzie jest jeszcze notatka (Figma 1065:4235). */}
              {krok > 1 && (
                <div className="flex items-center justify-between gap-m">
                  <button
                    type="button"
                    onClick={() => setKrok((k) => (k - 1) as Krok)}
                    className="cursor-pointer py-s type-label text-text-primary underline underline-offset-4 transition-colors duration-200 hover:text-text-accent hover:no-underline"
                  >
                    ← Wstecz
                  </button>
                  {krok === 3 && (
                    <ButtonSplit type="submit" disabled={!wybrana}>
                      Pokaż moją wagę
                    </ButtonSplit>
                  )}
                </div>
              )}
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

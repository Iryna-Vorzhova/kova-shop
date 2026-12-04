"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState, type ComponentProps } from "react";
import { PoleTekstowe } from "@/components/formularze/PoleTekstowe";
import { AkordeonWiersz } from "@/components/produkt/AkordeonWiersz";
import type { GrupaFaq } from "@/lib/faq";
import { NaglowekPomocy } from "./NaglowekPomocy";

// Figma: „Moje konto — Pomoc — FAQ” (1131:16176 / 1131:16506): pole „Szukaj w pytaniach” w kaflu nagłówka,
// pod nim kafle kategorii (desktop: tytuł H3 260 px po lewej, akordeony po prawej; mobile: pionowo).
// Szukanie po stronie klienta: pytanie + odpowiedź, bez wielkości liter i polskich znaków.
// Brak wyników — tekstu nie ma w Figmie; roboczo tekst z „Kafla — pomoc” + link do /kontakt.

function doWyszukiwania(tekst: string): string {
  return tekst.toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/\p{M}/gu, "");
}

/**
 * Słowa zapytania jako rdzenie: od 4 liter bez ostatniej litery, żeby „faktura” znalazło „fakturę”,
 * a „waga” — „wagę”. Wszystkie słowa muszą wystąpić.
 */
function rdzenie(zapytanie: string): string[] {
  return doWyszukiwania(zapytanie)
    .split(/s+/)
    .filter(Boolean)
    .map((s) => (s.length >= 4 ? s.slice(0, -1) : s));
}

function WyszukiwarkaFaq({
  wartosc,
  onZmiana,
}: {
  wartosc: string;
  onZmiana: (v: string) => void;
}) {
  return (
    <div role="search" className="w-full">
      <PoleTekstowe
        label="Szukaj w pytaniach"
        type="search"
        placeholder="np. zwrot, faktura, waga"
        value={wartosc}
        onChange={(e) => onZmiana(e.target.value)}
        aria-controls="faq-wyniki"
      />
    </div>
  );
}

export function ListaFaq({
  grupy,
  naglowek,
}: {
  grupy: GrupaFaq[];
  /** Teksty kafla nagłówka — wyszukiwarka trafia do jego slotu „dodatki”. */
  naglowek: Omit<ComponentProps<typeof NaglowekPomocy>, "dodatki">;
}) {
  const [fraza, ustawFraze] = useState("");
  const odroczona = useDeferredValue(fraza);

  const indeks = useMemo(
    () =>
      grupy.map((g) => ({
        ...g,
        pytania: g.pytania.map((p) => ({
          ...p,
          szukaj: doWyszukiwania(`${p.pytanie} ${p.odpowiedz}`),
        })),
      })),
    [grupy],
  );

  const szukane = rdzenie(odroczona);
  const wyniki = szukane.length
    ? indeks
        .map((g) => ({
          ...g,
          pytania: g.pytania.filter((p) => szukane.every((r) => p.szukaj.includes(r))),
        }))
        .filter((g) => g.pytania.length > 0)
    : indeks;

  return (
    <>
      <NaglowekPomocy
        {...naglowek}
        dodatki={<WyszukiwarkaFaq wartosc={fraza} onZmiana={ustawFraze} />}
      />
      <div id="faq-wyniki" className="flex flex-col gap-s">
        {wyniki.length === 0 ? (
          <div
            role="status"
            className="flex flex-col items-start gap-m rounded-tile bg-surface-card px-l py-xl md:p-xl"
          >
            {/* TODO(Figma): brak tekstu „brak wyników” w Figmie — roboczo tekst z „Kafla — pomoc”. */}
            <p className="type-h4 text-text-primary">
              Nie ma tu twojej odpowiedzi?{" "}
              <Link
                href="/kontakt"
                className="text-text-muted underline underline-offset-4 hover:text-text-accent"
              >
                Napisz.
              </Link>
            </p>
          </div>
        ) : (
          wyniki.map((g, i) => (
            <section
              key={g.kategoria}
              aria-labelledby={`faq-grupa-${i}`}
              className="flex flex-col gap-l rounded-tile bg-surface-card px-l py-xl md:flex-row md:p-xl"
            >
              <h2
                id={`faq-grupa-${i}`}
                className="type-h3 text-text-primary md:w-[260px] md:shrink-0"
              >
                {g.kategoria}
              </h2>
              <div className="flex min-w-0 flex-1 flex-col">
                {g.pytania.map((p, j) => (
                  <AkordeonWiersz key={p.id} tytul={p.pytanie} domyslnieOtwarty={j === 0}>
                    <p className="text-text-secondary">{p.odpowiedz}</p>
                  </AkordeonWiersz>
                ))}
              </div>
            </section>
          ))
        )}
        <p className="px-l pt-s type-body-s text-text-secondary md:px-xl">
          Te same odpowiedzi widzisz przy produktach — tam pokazujemy tylko pytania, które dotyczą
          danego produktu.
        </p>
      </div>
    </>
  );
}

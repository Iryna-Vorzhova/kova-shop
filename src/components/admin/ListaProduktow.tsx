"use client";

import Image from "next/image";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { PoleTekstowe } from "@/components/formularze/PoleTekstowe";
import { TytulKafla } from "@/components/konto/ZamowieniaKonta";
import { ChipFiltra } from "@/components/produkt/ChipFiltra";
import { Plakietka } from "@/components/produkt/Plakietka";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import type { WierszProduktu } from "@/lib/admin/produkty";
import {
  pasuje,
  podsumowanieListy,
  stanMagazynu,
  type FiltrStatusu,
} from "@/lib/admin/produkty-logika";
import { formatujCene } from "@/lib/cena";

// Figma: „Admin — Produkty — Ślady” (1127:15366 / mobile 1127:15494).
// Szukanie i filtr statusu działają od razu w przeglądarce (lista ma kilkadziesiąt wierszy).
// Cały wiersz jest klikalny (link „Edytuj →” rozciągnięty na wiersz).

const FILTRY: { id: FiltrStatusu; etykieta: string }[] = [
  { id: "wszystkie", etykieta: "Wszystkie" },
  { id: "aktywne", etykieta: "Aktywne" },
  { id: "ukryte", etykieta: "Ukryte" },
];

export function ListaProduktow({ wiersze }: { wiersze: WierszProduktu[] }) {
  const [szukaj, ustawSzukaj] = useState("");
  const [filtr, ustawFiltr] = useState<FiltrStatusu>("wszystkie");
  const s = useDeferredValue(szukaj);

  const ukryte = wiersze.filter((w) => !w.aktywny).length;
  const widoczne = wiersze.filter(
    (w) =>
      (filtr === "wszystkie" || (filtr === "aktywne") === w.aktywny) &&
      pasuje(s, w.nazwa, w.opis, w.sku),
  );

  return (
    <>
      <section className="flex flex-col gap-l rounded-tile bg-surface-card p-l md:p-xl">
        <div className="flex flex-col gap-m md:flex-row md:items-center md:justify-between">
          <TytulKafla
            tag="h1"
            rozmiar="h2"
            pierwsze="Produkty."
            drugie={podsumowanieListy(wiersze.length, ukryte)}
          />
          <ButtonSplit
            href="/admin/produkty/nowy"
            className="md:inline-flex md:w-auto md:shrink-0"
            pelnaSzerokosc
          >
            Dodaj produkt
          </ButtonSplit>
        </div>
        <div className="flex flex-col gap-m md:flex-row md:items-end">
          <PoleTekstowe
            type="search"
            label="Szukaj"
            placeholder="Nazwa albo wariant"
            value={szukaj}
            onChange={(e) => ustawSzukaj(e.target.value)}
            className="md:w-90"
          />
          <div role="group" aria-label="Status" className="flex flex-wrap gap-xs md:pb-2">
            {FILTRY.map((f) => (
              <ChipFiltra key={f.id} aktywny={filtr === f.id} onZmiana={() => ustawFiltr(f.id)}>
                {f.etykieta}
              </ChipFiltra>
            ))}
          </div>
        </div>
      </section>

      <section
        aria-label="Lista produktów"
        className="flex flex-col gap-l rounded-tile bg-surface-card px-l py-m md:px-xl"
      >
        <div aria-hidden className="flex gap-m py-s type-label text-text-secondary max-md:hidden">
          <span className="w-12" />
          <span className="w-75">Produkt</span>
          <span className="w-30">Cena</span>
          <span className="w-35">Stan</span>
          <span className="w-35">Status</span>
        </div>
        {widoczne.length === 0 ? (
          <p
            className="border-t border-border-default py-l type-body text-text-secondary"
            role="status"
          >
            Nic nie pasuje do wyszukiwania.
          </p>
        ) : (
          <ul className="flex flex-col gap-l">
            {widoczne.map((w) => (
              <Wiersz key={w.id} w={w} />
            ))}
          </ul>
        )}
        <p className="type-body-s text-text-secondary">
          Kliknięcie w wiersz otwiera edycję. Stan poniżej 5 sztuk oznaczamy na żółto, żeby było
          widać, co domówić.
        </p>
      </section>
    </>
  );
}

function Wiersz({ w }: { w: WierszProduktu }) {
  const stan = stanMagazynu(w.stan);
  return (
    <li className="relative grid grid-cols-[48px_1fr_auto] items-center gap-x-m gap-y-s border-t border-border-default py-m transition-colors duration-200 hover:bg-surface-page md:flex">
      <span className="relative size-12 shrink-0 overflow-hidden rounded-control bg-surface-page">
        {w.zdjecie && <Image src={w.zdjecie} alt="" fill sizes="48px" className="object-cover" />}
      </span>
      <span className="flex min-w-0 flex-col gap-xs md:w-75">
        <span className="type-body text-text-primary">{w.nazwa}</span>
        <span className="type-body-s text-text-secondary">{w.opis}</span>
      </span>
      <span className="type-body text-text-primary md:w-30">
        <span className="sr-only">Cena: </span>
        {formatujCene(w.cena)}
      </span>
      <span className="col-span-3 flex items-center gap-m md:contents">
        <span className="flex md:w-35">
          <span className="sr-only">Stan: </span>
          {stan.plakietka ? (
            <Plakietka kolor={stan.plakietka}>{stan.tekst}</Plakietka>
          ) : (
            <span className="type-body text-text-primary">{stan.tekst}</span>
          )}
        </span>
        <span className="flex md:w-35">
          <span className="sr-only">Status: </span>
          <Plakietka kolor={w.aktywny ? "swit" : "zeliwo"}>
            {w.aktywny ? "Aktywny" : "Ukryty"}
          </Plakietka>
        </span>
        <Link
          href={`/admin/produkty/${w.id}`}
          className="ml-auto inline-flex items-center py-s type-label whitespace-nowrap text-text-primary transition-colors duration-200 after:absolute after:inset-0 hover:text-text-accent"
        >
          Edytuj →<span className="sr-only">: {`${w.nazwa}, ${w.opis}`}</span>
        </Link>
      </span>
    </li>
  );
}

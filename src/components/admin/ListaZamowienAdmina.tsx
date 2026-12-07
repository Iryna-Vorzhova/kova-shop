"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Komunikat } from "@/components/formularze/Komunikat";
import { TytulKafla } from "@/components/konto/ZamowieniaKonta";
import { WyborStatusu } from "@/components/procesy/WyborStatusu";
import {
  formatujDate,
  NAZWA_STATUSU,
  STATUSY,
  type StatusZamowienia,
} from "@/components/procesy/zamowienie";
import { ChipFiltra } from "@/components/produkt/ChipFiltra";
import type { WierszZamowieniaAdmina, WymianaAdmina } from "@/lib/admin/zamowienia";
import { zmienStatus, type WynikZmiany } from "@/lib/akcje/admin-zamowienia";
import { formatujCene } from "@/lib/cena";
import { KafelWymian } from "./KafelWymian";

// Figma: „Admin — Zamówienia — Ślady” (1127:15894 / mobile 1127:16025).
// Chipy statusów z liczbą zamówień do obsłużenia, zmiana statusu od razu w wierszu
// (Wybór statusu) z komunikatem „Status zmieniony.”, kafel „Wymiany wagi do obsłużenia”.

type Filtr = "wszystkie" | StatusZamowienia;
const Z_LICZBA: StatusZamowienia[] = ["oplacone", "spakowane", "wyslane"];

export function ListaZamowienAdmina({
  zamowienia,
  wymiany,
}: {
  zamowienia: WierszZamowieniaAdmina[];
  wymiany: WymianaAdmina[];
}) {
  const [filtr, ustawFiltr] = useState<Filtr>("wszystkie");
  const [wynik, ustawWynik] = useState<WynikZmiany | null>(null);
  const [, start] = useTransition();

  const liczba = (s: StatusZamowienia) => zamowienia.filter((z) => z.status === s).length;
  const widoczne = zamowienia.filter((z) => filtr === "wszystkie" || z.status === filtr);

  function zmien(id: string, status: StatusZamowienia) {
    start(async () => ustawWynik(await zmienStatus(id, status)));
  }

  return (
    <>
      <section className="flex flex-col gap-l rounded-tile bg-surface-card p-l md:p-xl">
        <TytulKafla
          tag="h1"
          rozmiar="h2"
          pierwsze="Zamówienia."
          drugie={`${liczba("oplacone")} do spakowania.`}
        />
        <div role="group" aria-label="Status" className="flex flex-wrap gap-xs">
          <ChipFiltra aktywny={filtr === "wszystkie"} onZmiana={() => ustawFiltr("wszystkie")}>
            Wszystkie
          </ChipFiltra>
          {STATUSY.map((s) => {
            const n = liczba(s);
            return (
              <ChipFiltra
                key={s}
                aktywny={filtr === s}
                onZmiana={(a) => ustawFiltr(a ? s : "wszystkie")}
              >
                {Z_LICZBA.includes(s) && n > 0 ? `${NAZWA_STATUSU[s]} · ${n}` : NAZWA_STATUSU[s]}
              </ChipFiltra>
            );
          })}
        </div>
        <div aria-live="polite" className="empty:hidden">
          {wynik && (
            <Komunikat typ={wynik.ok ? "sukces" : "blad"} tytul={wynik.tytul} opis={wynik.opis} />
          )}
        </div>
      </section>

      <section
        aria-label="Lista zamówień"
        className="flex flex-col rounded-tile bg-surface-card px-l py-m md:px-xl"
      >
        <div
          aria-hidden
          className="flex gap-m pt-s pb-l type-label text-text-secondary max-md:hidden"
        >
          <span className="w-31">Zamówienie</span>
          <span className="w-48">Klient</span>
          <span className="w-31">Data</span>
          <span className="w-25">Razem</span>
          <span>Status</span>
        </div>
        {widoczne.length === 0 ? (
          <p className="border-t border-border-default py-l type-body text-text-secondary">
            Brak zamówień w tym statusie.
          </p>
        ) : (
          <ul className="flex flex-col">
            {widoczne.map((z) => (
              <li
                key={z.id}
                className="grid grid-cols-[1fr_auto] items-center gap-x-m gap-y-s border-t border-border-default py-l md:flex md:gap-m md:py-xl"
              >
                <span className="type-label text-text-primary md:w-31">#{z.numer}</span>
                <span className="type-body text-text-primary md:hidden">
                  {formatujCene(z.razem)}
                </span>
                <span className="col-span-2 type-body text-text-secondary md:w-48 md:text-text-primary">
                  {z.klient}
                  <span className="md:hidden"> · {formatujDate(z.data)}</span>
                </span>
                <span className="type-body text-text-secondary max-md:hidden md:w-31">
                  <time dateTime={z.data.toISOString()}>{formatujDate(z.data)}</time>
                </span>
                <span className="type-body text-text-primary max-md:hidden md:w-25">
                  {formatujCene(z.razem)}
                </span>
                <WyborStatusu
                  key={`${z.id}-${z.status}`}
                  etykieta={`Status zamówienia #${z.numer}`}
                  domyslnyStatus={z.status}
                  onZmiana={(s) => zmien(z.id, s)}
                  className="justify-self-start"
                />
                <Link
                  href={`/admin/zamowienia/${z.numer}`}
                  className="ml-auto inline-flex items-center py-s type-label whitespace-nowrap text-text-primary transition-colors duration-200 hover:text-text-accent"
                >
                  Szczegóły →<span className="sr-only"> zamówienia #{z.numer}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {wymiany.length > 0 && <KafelWymian wymiany={wymiany} />}
    </>
  );
}

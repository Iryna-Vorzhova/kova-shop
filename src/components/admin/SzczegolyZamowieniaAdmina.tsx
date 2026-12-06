"use client";

import { useActionState, useState, useTransition, type ReactNode } from "react";
import { Komunikat } from "@/components/formularze/Komunikat";
import { PoleTekstowe } from "@/components/formularze/PoleTekstowe";
import { TytulKafla } from "@/components/konto/ZamowieniaKonta";
import { LinkTekstowy } from "@/components/nawigacja/LinkTekstowy";
import { OsCzasuKrok } from "@/components/procesy/OsCzasuKrok";
import { WyborStatusu } from "@/components/procesy/WyborStatusu";
import {
  formatujDate,
  NAZWA_STATUSU,
  type StatusZamowienia,
} from "@/components/procesy/zamowienie";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import type { SzczegolyAdmina, StatusWymiany, WymianaAdmina } from "@/lib/admin/zamowienia";
import {
  zapiszSledzenie,
  zmienStatus,
  zmienWymiane,
  type WynikZmiany,
} from "@/lib/akcje/admin-zamowienia";
import { formatujCene } from "@/lib/cena";
import { opisWymiany } from "./KafelWymian";

// „Admin — Szczegóły zamówienia”: brak ramki w Figmie — propozycja z docs/decyzje.md C (decyzja M):
// układ „Szczegółów zamówienia” klienta + kolumna admina (status, link do śledzenia, klient,
// dostawa, historia statusów). Teksty robocze, do akceptacji w PR.

const NAZWA_STATUSU_WYMIANY: Record<StatusWymiany, string> = {
  zgloszona: "Zgłoszona",
  nowa_wyslana: "Nowa waga wysłana",
  zakonczona: "Zakończona",
  anulowana: "Anulowana",
};

const NAZWA_HISTORII: Record<string, string> = {
  ...NAZWA_STATUSU,
  oczekuje_na_platnosc: "Czeka na płatność",
  anulowane: "Anulowane",
};

function Kafel({ tytul, children }: { tytul: string; children: ReactNode }) {
  return (
    <section
      aria-label={tytul}
      className="flex flex-col gap-l rounded-tile bg-surface-card p-l md:p-xl"
    >
      <h2 className="type-label text-text-secondary">{tytul}</h2>
      {children}
    </section>
  );
}

function Wynik({ wynik }: { wynik: WynikZmiany | null }) {
  return (
    <div aria-live="polite" className="empty:hidden">
      {wynik && (
        <Komunikat typ={wynik.ok ? "sukces" : "blad"} tytul={wynik.tytul} opis={wynik.opis} />
      )}
    </div>
  );
}

function Wiersz({ etykieta, children }: { etykieta: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-m type-body">
      <dt className="text-text-secondary">{etykieta}</dt>
      <dd className="text-right text-text-primary">{children}</dd>
    </div>
  );
}

export function SzczegolyZamowieniaAdmina({ z }: { z: SzczegolyAdmina }) {
  const [wynikStatusu, ustawWynikStatusu] = useState<WynikZmiany | null>(null);
  const [, start] = useTransition();
  const [wynikLinku, akcjaLinku, trwaLink] = useActionState(zapiszSledzenie.bind(null, z.id), null);

  return (
    <>
      <header className="flex flex-col gap-l rounded-tile bg-surface-card p-l md:p-xl">
        <LinkTekstowy href="/admin/zamowienia" className="self-start no-underline">
          ← Wszystkie zamówienia
        </LinkTekstowy>
        <TytulKafla
          tag="h1"
          rozmiar="h2"
          pierwsze={`Zamówienie #${z.numer}.`}
          drugie={`${NAZWA_STATUSU[z.status]}.`}
        />
        <p className="type-body text-text-secondary">
          Złożone {formatujDate(z.utworzone)} · {z.klient} · {z.konto ? "z kontem" : "jako gość"}
        </p>
      </header>

      <div className="flex flex-col gap-s lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-s">
          <Kafel tytul="W paczce">
            <ul className="flex flex-col">
              {z.pozycje.map((p) => (
                <li
                  key={p.id}
                  className="flex justify-between gap-m border-t border-border-default py-m first:border-t-0 first:pt-0"
                >
                  <span className="flex flex-col gap-xs">
                    <span className="type-body text-text-primary">{p.nazwa}</span>
                    <span className="type-body-s text-text-secondary">
                      {[p.opis, `${p.ilosc} szt.`].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <span className="type-body text-text-primary">
                    {formatujCene(p.cenaSztuki * p.ilosc)}
                  </span>
                </li>
              ))}
            </ul>
            <dl className="flex flex-col gap-s border-t border-border-default pt-l">
              <Wiersz etykieta="Produkty">{formatujCene(z.suma)}</Wiersz>
              <Wiersz etykieta={z.dostawa.nazwa}>
                {z.dostawa.cena ? formatujCene(z.dostawa.cena) : "Gratis"}
              </Wiersz>
              {z.rabat > 0 && <Wiersz etykieta="Rabat">−{formatujCene(z.rabat)}</Wiersz>}
              <Wiersz etykieta="Razem">{formatujCene(z.razem)}</Wiersz>
            </dl>
          </Kafel>

          {z.wymiany.length > 0 && <Wymiany wymiany={z.wymiany} />}

          <Kafel tytul="Historia statusów">
            <ol className="flex flex-col">
              {z.historia.map((h, i) => (
                <OsCzasuKrok
                  key={`${h.status}-${h.kiedy.toISOString()}`}
                  stan={i === z.historia.length - 1 ? "teraz" : "zrobione"}
                  data={h.kiedy}
                  tytul={NAZWA_HISTORII[h.status] ?? h.status}
                  pokazLinie={i < z.historia.length - 1}
                />
              ))}
            </ol>
          </Kafel>
        </div>

        <div className="flex flex-col gap-s lg:w-100 lg:shrink-0">
          <Kafel tytul="Status">
            <WyborStatusu
              key={z.status}
              etykieta={`Status zamówienia #${z.numer}`}
              domyslnyStatus={z.status}
              onZmiana={(s: StatusZamowienia) =>
                start(async () => ustawWynikStatusu(await zmienStatus(z.id, s)))
              }
              className="self-start"
            />
            {z.status === "wyslane" && !z.sledzenie && (
              <p className="type-body-s text-text-secondary">
                Dodaj link do śledzenia — klient zobaczy „Śledź paczkę”.
              </p>
            )}
            <Wynik wynik={wynikStatusu} />
          </Kafel>

          <Kafel tytul="Śledzenie paczki">
            <form action={akcjaLinku} className="flex flex-col gap-l" noValidate>
              <PoleTekstowe
                name="sledzenie"
                type="url"
                label="Link do śledzenia"
                placeholder="https://"
                defaultValue={z.sledzenie ?? ""}
                podpowiedz="Link od przewoźnika, np. z InPost."
              />
              <ButtonSplit type="submit" wariant="secondary" disabled={trwaLink}>
                Zapisz link
              </ButtonSplit>
              <Wynik wynik={wynikLinku} />
            </form>
          </Kafel>

          <Kafel tytul="Klient">
            <dl className="flex flex-col gap-s">
              <Wiersz etykieta="Imię i nazwisko">{z.klient}</Wiersz>
              <Wiersz etykieta="E-mail">
                <a href={`mailto:${z.email}`} className="underline underline-offset-4">
                  {z.email}
                </a>
              </Wiersz>
              {z.telefon && <Wiersz etykieta="Telefon">{z.telefon}</Wiersz>}
              {z.firma && <Wiersz etykieta="Firma">{z.firma}</Wiersz>}
              {z.nip && <Wiersz etykieta="NIP">{z.nip}</Wiersz>}
            </dl>
          </Kafel>

          <Kafel tytul="Dostawa">
            <dl className="flex flex-col gap-s">
              <Wiersz etykieta="Sposób">{z.dostawa.nazwa}</Wiersz>
              {z.paczkomat ? (
                <Wiersz etykieta="Paczkomat">{z.paczkomat}</Wiersz>
              ) : (
                <Wiersz etykieta="Adres">{z.adres}</Wiersz>
              )}
              {z.platnosc && <Wiersz etykieta="Płatność">{z.platnosc}</Wiersz>}
            </dl>
          </Kafel>
        </div>
      </div>
    </>
  );
}

function Wymiany({ wymiany }: { wymiany: WymianaAdmina[] }) {
  const [wynik, ustawWynik] = useState<WynikZmiany | null>(null);
  const [trwa, start] = useTransition();
  const zmien = (id: string, z: "nowa_wyslana" | "zakonczona" | "anulowana") =>
    start(async () => ustawWynik(await zmienWymiane(id, z)));
  return (
    <Kafel tytul="Wymiany wagi">
      <ul className="flex flex-col gap-l">
        {wymiany.map((w) => {
          const otwarta = w.status === "zgloszona" || w.status === "nowa_wyslana";
          return (
            <li key={w.id} className="flex flex-col gap-m">
              <div className="flex flex-col gap-xs">
                <p className="type-body text-text-primary">
                  {opisWymiany(w)} · {NAZWA_STATUSU_WYMIANY[w.status]}
                </p>
                <p className="type-body-s text-text-secondary">
                  {w.roznica > 0
                    ? `Do zwrotu klientowi: ${formatujCene(w.roznica)}.`
                    : w.roznica < 0
                      ? `Dopłata klienta: ${formatujCene(-w.roznica)}.`
                      : "Bez różnicy w cenie."}
                </p>
              </div>
              {otwarta && (
                <div className="flex flex-wrap gap-s">
                  {w.status === "zgloszona" && (
                    <ButtonSplit
                      type="button"
                      disabled={trwa}
                      onClick={() => zmien(w.id, "nowa_wyslana")}
                    >
                      Oznacz nową jako wysłaną
                    </ButtonSplit>
                  )}
                  <ButtonSplit
                    type="button"
                    wariant="secondary"
                    disabled={trwa}
                    onClick={() => zmien(w.id, "zakonczona")}
                  >
                    Zakończ wymianę
                  </ButtonSplit>
                  <ButtonSplit
                    type="button"
                    wariant="secondary"
                    disabled={trwa}
                    onClick={() => zmien(w.id, "anulowana")}
                  >
                    Anuluj wymianę
                  </ButtonSplit>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <Wynik wynik={wynik} />
    </Kafel>
  );
}

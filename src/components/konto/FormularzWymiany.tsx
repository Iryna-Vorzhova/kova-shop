"use client";

import { useActionState, useState, type ReactNode } from "react";
import { Komunikat } from "@/components/formularze/Komunikat";
import { OsCzasuKrok } from "@/components/procesy/OsCzasuKrok";
import { WyborWagi } from "@/components/produkt/SegmentWagi";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { zglosWymiane, type StanAkcji } from "@/lib/akcje/moje-konto";
import { formatujCene } from "@/lib/cena";
import { notkaRoznicy } from "@/lib/konto/wymiana";

// Figma: „Wymiana wagi — Ślady” (1103:11386 / mobile 1103:11620) — wybór wagi i dnia odbioru
// oraz „Co dalej” po prawej (oś czasu zmienia się razem z wyborem).

export type OpcjaWymiany = { wariant: string; waga: number; roznica: number; dostepna: boolean };
export type DzienOdbioru = { wartosc: string; etykieta: string; data: string };

const START: StanAkcji<"wariant" | "dzien"> = { status: "start" };

export function FormularzWymiany({
  numer,
  pozycja,
  staraWaga,
  opcje,
  dni,
  dzis,
  jutro,
  zostalo,
  naglowek,
}: {
  numer: string;
  pozycja: string;
  staraWaga: number;
  opcje: OpcjaWymiany[];
  dni: DzienOdbioru[];
  /** ISO dat „Dziś” i „Jutro” (do atrybutu dateTime osi). */
  dzis: string;
  jutro: string;
  zostalo: number;
  /** Link powrotu, nagłówek, pozycja koszyka — z serwera. */
  naglowek: ReactNode;
}) {
  const [stan, akcja, trwa] = useActionState(zglosWymiane.bind(null, numer), START);
  const [wariant, setWariant] = useState<string>();
  const [dzien, setDzien] = useState<string>(dni[0]?.wartosc ?? "");
  // Błąd z serwera znika, gdy po nim zmienisz wybór (do kolejnego wysłania).
  const [zmianaPo, setZmianaPo] = useState<object | null>(null);
  const bledy = zmianaPo === stan ? undefined : stan.bledy;
  const wybrana = opcje.find((o) => o.wariant === wariant);
  const wybranyDzien = dni.find((d) => d.wartosc === dzien);

  return (
    <div className="flex flex-col gap-s md:flex-row md:items-start">
      <form
        action={akcja}
        noValidate
        aria-busy={trwa || undefined}
        className="flex min-w-0 flex-1 flex-col gap-xl rounded-tile bg-surface-card px-l py-xl md:p-2xl"
      >
        {naglowek}
        <input type="hidden" name="pozycja" value={pozycja} />
        <input type="hidden" name="wariant" value={wariant ?? ""} />
        <input type="hidden" name="dzien" value={dzien} />
        {stan.komunikat && (
          <Komunikat typ="blad" tytul={stan.komunikat.tytul} opis={stan.komunikat.opis} />
        )}

        <div className="flex flex-col gap-s">
          <p className="type-label text-text-primary">Nowa waga</p>
          <WyborWagi
            etykieta="Nowa waga"
            opcje={opcje.map((o) => ({
              wartosc: o.wariant,
              etykieta: `${o.waga} kg`,
              dostepna: o.dostepna,
            }))}
            wartosc={wariant}
            onZmiana={(w) => {
              setWariant(w);
              setZmianaPo(stan);
            }}
            className="grid grid-cols-4 gap-xs [&>button]:w-auto"
          />
          {bledy?.wariant ? (
            <p role="alert" className="type-body-s text-feedback-error-text">
              {bledy.wariant}
            </p>
          ) : wybrana ? (
            <p className="type-body-s text-text-secondary" aria-live="polite">
              {wybrana.dostepna
                ? notkaRoznicy(wybrana.waga, wybrana.roznica, formatujCene)
                : `${wybrana.waga} kg chwilowo nie ma. Wybierz inną wagę.`}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-s">
          <p className="type-label text-text-primary">Kiedy kurier ma odebrać {staraWaga} kg?</p>
          <WyborWagi
            etykieta={`Kiedy kurier ma odebrać ${staraWaga} kg?`}
            opcje={dni.map((d) => ({ wartosc: d.wartosc, etykieta: d.etykieta }))}
            wartosc={dzien}
            onZmiana={(d) => {
              setDzien(d);
              setZmianaPo(stan);
            }}
            className="grid grid-cols-2 gap-xs md:flex md:flex-wrap [&>button]:w-auto md:[&>button]:px-m"
          />
          {bledy?.dzien && (
            <p role="alert" className="type-body-s text-feedback-error-text">
              {bledy.dzien}
            </p>
          )}
        </div>

        <ButtonSplit
          type="submit"
          pelnaSzerokosc
          className="w-full"
          disabled={trwa || (wybrana !== undefined && !wybrana.dostepna)}
        >
          Zgłoś wymianę
        </ButtonSplit>
      </form>

      <section className="flex flex-col gap-l rounded-tile bg-surface-card px-l py-xl md:w-100 md:shrink-0 md:p-2xl">
        <h2 className="type-label text-text-secondary">Co dalej</h2>
        <ol>
          <OsCzasuKrok
            stan="zrobione"
            data={new Date(dzis)}
            kiedy="Dziś"
            tytul="Zgłaszasz wymianę"
            opis="Dostajesz maila z potwierdzeniem."
          />
          <OsCzasuKrok
            stan="zrobione"
            data={new Date(jutro)}
            kiedy="Jutro"
            tytul="Nowa waga wyjeżdża"
            opis={`${wybrana ? `${wybrana.waga} kg` : "Nowa waga"} jedzie do ciebie kurierem. Gratis.`}
          />
          <OsCzasuKrok
            stan="zrobione"
            data={new Date(wybranyDzien?.data ?? jutro)}
            kiedy={wybranyDzien?.etykieta ?? "—"}
            tytul={`Kurier odbiera ${staraWaga} kg`}
            opis="Zapakuj ją w karton, w którym przyszła. Etykietę przyniesie kurier."
            pokazLinie={false}
          />
        </ol>
        <Komunikat
          typ="info"
          tytul={`Masz jeszcze ${zostalo} ${zostalo === 1 ? "dzień" : "dni"}.`}
          opis="Po 30 dniach od dostawy wymiany już nie zrobimy. Gwarancja na odlew działa dalej."
        />
      </section>
    </div>
  );
}

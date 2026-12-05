"use client";

import { useState, useTransition } from "react";
import { LicznikIlosci } from "@/components/formularze/LicznikIlosci";
import { PozycjaKoszyka } from "@/components/produkt/PozycjaKoszyka";
import { ogloszZmianeKoszyka } from "@/components/uklad/useLiczbaKoszyka";
import { usunZKoszyka, zmienIlosc, zamienNaZestaw } from "@/lib/akcje/koszyk";
import { cn } from "@/lib/cn";
import type { PodpowiedzZestawu } from "@/lib/kasa/widok";
import { useCofnij } from "./Cofnij";

// Figma: „Koszyk — Desktop/Mobile — Ślady” (1073:5575 / 1073:6736) i „Notatki UX — Koszyk” (1076:6709).
// Ilość i „Usuń” zmieniamy w miejscu (akcja serwera odświeża stronę). Przy 1 sztuce minus wyszarzony.
// Po usunięciu: „Usunięto · Cofnij” przez 5 s. Błędy stanu przy pozycji („Mamy tylko 3 szt. …”).

export type LiniaWidoku = {
  id: string;
  href: string;
  nazwa: string;
  opis: string;
  razem: number;
  ilosc: number;
  maks: number;
  problem: "brak" | "mniej" | null;
  stan: number;
  zdjecie: { src: string; alt: string } | null;
};

export function ListaKoszyka({
  linie,
  podpowiedz,
}: {
  linie: LiniaWidoku[];
  podpowiedz: PodpowiedzZestawu | null;
}) {
  const [trwa, startTransition] = useTransition();
  const [bledy, ustawBledy] = useState<Record<string, string>>({});
  const pokazCofnij = useCofnij();

  function wykonaj(id: string, akcja: () => Promise<{ ok: boolean; komunikat?: string }>) {
    startTransition(async () => {
      const wynik = await akcja();
      ustawBledy((b) => {
        const { [id]: _, ...reszta } = b;
        return wynik.ok ? reszta : { ...reszta, [id]: wynik.komunikat ?? "" };
      });
      if (wynik.ok) ogloszZmianeKoszyka();
    });
  }

  function usun(linia: LiniaWidoku, indeks: number) {
    wykonaj(linia.id, async () => {
      const wynik = await usunZKoszyka(linia.id);
      if (wynik.ok) pokazCofnij({ id: linia.id, nazwa: linia.nazwa, ilosc: linia.ilosc, indeks });
      return wynik;
    });
  }

  return (
    <div className="flex flex-col">
      <ul aria-busy={trwa || undefined} className="flex flex-col">
        {linie.map((l, i) => {
          const blad =
            bledy[l.id] ??
            (l.problem === "brak"
              ? "Ten wariant właśnie się wyprzedał. Usuń go, żeby przejść do kasy."
              : l.problem === "mniej"
                ? `Mamy tylko ${l.stan} szt. Zmniejsz ilość, żeby przejść do kasy.`
                : null);
          return (
            <li
              key={l.id}
              className={cn(i === 0 && "[&>div:first-child]:border-t-0 [&>div:first-child]:pt-0")}
            >
              <PozycjaKoszyka
                href={l.href}
                src={l.zdjecie?.src ?? null}
                alt={l.zdjecie?.alt ?? ""}
                nazwa={l.nazwa}
                opisWariantu={l.opis}
                cena={l.razem}
                licznik={
                  <LicznikIlosci
                    etykieta={`Ilość: ${l.nazwa}`}
                    wartosc={l.ilosc}
                    max={Math.max(l.maks, l.ilosc)}
                    disabled={trwa || l.problem === "brak"}
                    etykietaMniej={`Mniej: ${l.nazwa}`}
                    etykietaWiecej={`Więcej: ${l.nazwa}`}
                    onZmiana={(n) => wykonaj(l.id, () => zmienIlosc(l.id, n))}
                  />
                }
                etykietaUsun="Usuń"
                onUsun={() => usun(l, i)}
              />
              {blad && (
                <p role="alert" className="-mt-s pb-m type-body-s text-feedback-error-text">
                  {blad}
                </p>
              )}
            </li>
          );
        })}
      </ul>

      {podpowiedz && (
        <div className="mt-l flex flex-col gap-m rounded-control bg-surface-highlight px-l py-l md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 flex-col gap-xs">
            <p className="type-body-l text-text-primary">{podpowiedz.naglowek}</p>
            <p className="type-body-s text-text-secondary">{podpowiedz.opis}</p>
          </div>
          <button
            type="button"
            disabled={trwa}
            onClick={() =>
              wykonaj(podpowiedz.zamien, () => zamienNaZestaw(podpowiedz.zamien, podpowiedz.na))
            }
            className="flex shrink-0 cursor-pointer items-center gap-s self-start py-s type-label text-text-primary hover:text-text-accent disabled:cursor-wait md:self-auto"
          >
            Zamień <span aria-hidden>→</span>
          </button>
        </div>
      )}
    </div>
  );
}

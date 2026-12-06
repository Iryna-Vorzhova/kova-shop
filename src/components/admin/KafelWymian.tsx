"use client";

import { useState, useTransition } from "react";
import { Komunikat } from "@/components/formularze/Komunikat";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import type { WymianaAdmina } from "@/lib/admin/zamowienia";
import { zmienWymiane, type WynikZmiany } from "@/lib/akcje/admin-zamowienia";
import { etykietaDnia } from "@/lib/konto/wymiana";

// Figma: kafel „Wymiany wagi do obsłużenia · 1” (tło Świt) w „Admin — Zamówienia”:
// „#KV-10311 · Anna Nowak”, „16 kg → 12 kg · kurier odbiera starą: wt 8.12”,
// przycisk „Oznacz nową jako wysłaną”.

export function opisWymiany(w: Pick<WymianaAdmina, "stara" | "nowa" | "odbior">): string {
  const dzien = etykietaDnia(new Date(`${w.odbior}T00:00:00Z`));
  const wagi = `${w.stara ?? "?"} kg → ${w.nowa ?? "?"} kg`;
  return `${wagi} · kurier odbiera starą: ${dzien.charAt(0).toLowerCase()}${dzien.slice(1)}`;
}

export function KafelWymian({ wymiany }: { wymiany: WymianaAdmina[] }) {
  const [wynik, ustawWynik] = useState<WynikZmiany | null>(null);
  const [trwa, start] = useTransition();
  return (
    <section
      aria-labelledby="wymiany-tytul"
      className="flex flex-col gap-l rounded-tile bg-surface-highlight p-l md:p-xl"
    >
      <h2 id="wymiany-tytul" className="type-label text-text-secondary">
        Wymiany wagi do obsłużenia · {wymiany.length}
      </h2>
      <ul className="flex flex-col gap-l">
        {wymiany.map((w) => (
          <li
            key={w.id}
            className="flex flex-col gap-m md:flex-row md:items-center md:justify-between"
          >
            <div className="flex flex-col gap-xs">
              <p className="type-body text-text-primary">
                #{w.numer} · {w.klient}
              </p>
              <p className="type-body-s text-text-secondary">{opisWymiany(w)}</p>
            </div>
            <ButtonSplit
              type="button"
              disabled={trwa}
              pelnaSzerokosc
              className="md:w-auto"
              onClick={() =>
                start(async () => ustawWynik(await zmienWymiane(w.id, "nowa_wyslana")))
              }
            >
              Oznacz nową jako wysłaną
            </ButtonSplit>
          </li>
        ))}
      </ul>
      <div aria-live="polite" className="empty:hidden">
        {wynik && (
          <Komunikat typ={wynik.ok ? "sukces" : "blad"} tytul={wynik.tytul} opis={wynik.opis} />
        )}
      </div>
    </section>
  );
}

"use client";

import { useActionState, useState } from "react";
import { GrupaOpcji, OpcjaWyboru } from "@/components/formularze/OpcjaWyboru";
import { PoleTekstowe } from "@/components/formularze/PoleTekstowe";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { zapiszDostawe } from "@/lib/akcje/kasa";
import { formatujCene } from "@/lib/cena";
import type { IdDostawy } from "@/lib/kasa/dostawa";

// Figma: „Kasa — 2 Dostawa — Desktop/Mobile” (1079:7103 / 1079:7659). Opcje i teksty z Figmy,
// daty liczone (dni robocze). Paczkomat do 25 kg — cięższe zamówienie: opcja wyszarzona (decyzja K).
// Kod paczkomatu: pole pod opcją, gdy jest wybrana (decyzja K, bez mapy InPost).

export type OpcjaDostawy = {
  id: IdDostawy;
  nazwa: string;
  opis: string;
  cena: number;
  dostepna: boolean;
  /** Dopisek, gdy opcja jest niedostępna albo przyjedzie w kilku paczkach. */
  uwaga: string | null;
};

export function FormularzDostawy({
  opcje,
  wybrana,
  paczkomat,
}: {
  opcje: OpcjaDostawy[];
  wybrana: IdDostawy;
  paczkomat: string;
}) {
  const [stan, wyslij, trwa] = useActionState(zapiszDostawe, null);
  const [metoda, ustawMetode] = useState<IdDostawy>(
    (stan?.wartosci.metoda as IdDostawy | undefined) ?? wybrana,
  );
  const kodPaczkomatu =
    typeof stan?.wartosci.paczkomat === "string" ? stan.wartosci.paczkomat : paczkomat;

  return (
    <form action={wyslij} noValidate className="flex flex-col gap-l">
      <h1 className="type-h3 text-text-primary">Dostawa</h1>
      <GrupaOpcji legenda="Sposób dostawy" ukryjLegende blad={stan?.bledy.metoda}>
        {opcje.map((o) => (
          <div key={o.id} className="flex flex-col gap-s">
            <OpcjaWyboru
              name="metoda"
              value={o.id}
              checked={metoda === o.id}
              onChange={() => ustawMetode(o.id)}
              disabled={!o.dostepna}
              tytul={o.nazwa}
              opis={
                <>
                  {o.opis}
                  {o.uwaga && <span className="block">{o.uwaga}</span>}
                </>
              }
              wartosc={o.cena === 0 ? "Gratis" : formatujCene(o.cena)}
            />
            {o.id === "paczkomat" && metoda === "paczkomat" && (
              <PoleTekstowe
                name="paczkomat"
                label="Kod paczkomatu"
                podpowiedz="Np. WAW01M — znajdziesz go na mapie InPost."
                autoCapitalize="characters"
                defaultValue={kodPaczkomatu}
                blad={stan?.bledy.paczkomat}
                className="pl-l"
              />
            )}
          </div>
        ))}
      </GrupaOpcji>
      <p className="type-body-s text-text-secondary">
        Kettlebelle są ciężkie, więc pakujemy je w podwójny karton. Dojadą w całości.
      </p>
      <ButtonSplit type="submit" pelnaSzerokosc disabled={trwa}>
        Przejdź do płatności
      </ButtonSplit>
    </form>
  );
}

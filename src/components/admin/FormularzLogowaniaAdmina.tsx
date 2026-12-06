"use client";

import { useActionState } from "react";
import { Komunikat } from "@/components/formularze/Komunikat";
import { PoleHasla } from "@/components/formularze/PoleHasla";
import { PoleTekstowe } from "@/components/formularze/PoleTekstowe";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { zaloguj, type StanFormularza } from "@/lib/akcje/konto";

// „Ten sam formularz co dla klientów” — ta sama akcja logowania (limit zapytań, te same
// komunikaty), tylko e-mail i hasło. Po zalogowaniu wracamy do panelu.

const START: StanFormularza = { status: "start" };

export function FormularzLogowaniaAdmina() {
  const [stan, akcja, trwa] = useActionState(zaloguj, START);
  return (
    <form action={akcja} noValidate className="flex flex-col gap-xl" aria-busy={trwa || undefined}>
      {stan.komunikat && (
        <Komunikat typ="blad" tytul={stan.komunikat.tytul} opis={stan.komunikat.opis} />
      )}
      <input type="hidden" name="dalej" value="/admin/produkty" />
      <div className="flex flex-col gap-l">
        <PoleTekstowe
          name="email"
          type="email"
          label="E-mail"
          autoComplete="email"
          required
          defaultValue={stan.wartosci?.email}
          blad={stan.bledy?.email}
        />
        <PoleHasla
          name="haslo"
          label="Hasło"
          autoComplete="current-password"
          required
          blad={stan.bledy?.haslo}
        />
      </div>
      <ButtonSplit type="submit" pelnaSzerokosc disabled={trwa}>
        Zaloguj się
      </ButtonSplit>
    </form>
  );
}

"use client";

import { useActionState, useId } from "react";
import { Komunikat } from "@/components/formularze/Komunikat";
import { PoleTekstowe } from "@/components/formularze/PoleTekstowe";
import { PoleWieloliniowe } from "@/components/formularze/PoleWieloliniowe";
import {
  Etykieta,
  KomunikatPola,
  klasyRamki,
  klasyTekstu,
  opisPola,
} from "@/components/formularze/wspolne";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { wyslijKontakt, type StanKontaktu } from "@/lib/akcje/kontakt";
import { cn } from "@/lib/cn";

// Figma: „Kafel — formularz” na stronie Kontakt (1106:13419 / 1106:13633).
// Pola: Imię, E-mail, Numer zamówienia (opcjonalnie) z prefiksem „#KV-”, Wiadomość; „Wyślij wiadomość”;
// po wysłaniu Komunikat Sukces „Mamy to.” pod przyciskiem. Błędy pod polami (aria-describedby).

const start: StanKontaktu = { status: "start" };

/** „Pole tekstowe” z prefiksem „#KV-” (stały tekst przed wartością, poza wartością pola). */
function PoleZamowienia({ blad, defaultValue }: { blad?: string; defaultValue?: string }) {
  const id = useId();
  const { idBledu, describedBy } = opisPola(id, undefined, blad);
  return (
    <div className="flex w-full flex-col items-start gap-s">
      <Etykieta htmlFor={id}>Numer zamówienia (opcjonalnie)</Etykieta>
      <div
        className={cn(
          klasyRamki({ blad: !!blad, wewnatrz: true }),
          "flex h-12 items-center gap-xs px-m",
        )}
      >
        <span aria-hidden className="type-body text-text-secondary">
          #KV-
        </span>
        <input
          id={id}
          name="zamowienie"
          inputMode="numeric"
          autoComplete="off"
          defaultValue={defaultValue}
          aria-invalid={blad ? true : undefined}
          aria-describedby={describedBy}
          className={cn(klasyTekstu, "h-full min-w-0 flex-1 bg-transparent")}
        />
      </div>
      <KomunikatPola idPodpowiedzi={`${id}-podpowiedz`} idBledu={idBledu} blad={blad} />
    </div>
  );
}

export function FormularzKontaktu() {
  const [stan, akcja, wysylanie] = useActionState(wyslijKontakt, start);
  const bledy = stan.status === "blad" ? stan.bledy : undefined;
  const wartosci = stan.status === "blad" ? stan.wartosci : undefined;

  return (
    <form action={akcja} noValidate className="flex w-full flex-col items-start gap-xl">
      <div className="flex w-full flex-col gap-l">
        <PoleTekstowe
          label="Imię"
          name="imie"
          autoComplete="given-name"
          placeholder="Anna"
          required
          maxLength={100}
          defaultValue={wartosci?.imie}
          blad={bledy?.imie}
        />
        <PoleTekstowe
          label="E-mail"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="anna@email.com"
          required
          maxLength={254}
          defaultValue={wartosci?.email}
          blad={bledy?.email}
        />
        <PoleZamowienia defaultValue={wartosci?.zamowienie} blad={bledy?.zamowienie} />
        <PoleWieloliniowe
          label="Wiadomość"
          name="wiadomosc"
          placeholder="W czym możemy pomóc?"
          podpowiedz="Im więcej szczegółów, tym szybciej pomożemy."
          required
          maxLength={5000}
          defaultValue={wartosci?.wiadomosc}
          blad={bledy?.wiadomosc}
        />
      </div>
      <ButtonSplit
        type="submit"
        disabled={wysylanie}
        className="md:inline-flex md:w-auto"
        pelnaSzerokosc
      >
        Wyślij wiadomość
      </ButtonSplit>
      <div aria-live="polite" className="w-full empty:hidden">
        {stan.status === "ok" && (
          <Komunikat
            typ="sukces"
            tytul="Mamy to."
            opis="Odezwiemy się w ciągu jednego dnia roboczego. Kopię wiadomości wysłaliśmy ci na maila."
          />
        )}
      </div>
      {stan.status === "blad" && stan.komunikat && <Komunikat typ="blad" tytul={stan.komunikat} />}
    </form>
  );
}

"use client";

import { useActionState } from "react";
import { Komunikat } from "@/components/formularze/Komunikat";
import { PoleHasla } from "@/components/formularze/PoleHasla";
import { PoleTekstowe } from "@/components/formularze/PoleTekstowe";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { przypomnijHaslo, ustawNoweHaslo, type StanFormularza } from "@/lib/akcje/konto";
import { MIN_HASLO } from "@/lib/konto/teksty";

// Figma: „Reset hasła — Ślady” (1093:9292 / 1093:9447) i „Nowe hasło — Ślady” (1093:9586 / 1093:9750).

const START_EMAIL: StanFormularza<"email"> = { status: "start" };
const START_HASLO: StanFormularza<"haslo" | "powtorz"> = { status: "start" };

export function FormularzResetu() {
  const [stan, akcja, trwa] = useActionState(przypomnijHaslo, START_EMAIL);
  return (
    <form action={akcja} noValidate className="flex flex-col gap-xl" aria-busy={trwa || undefined}>
      <PoleTekstowe
        name="email"
        type="email"
        label="E-mail"
        autoComplete="email"
        required
        defaultValue={stan.wartosci?.email ?? stan.email}
        blad={stan.bledy?.email}
      />
      <ButtonSplit type="submit" pelnaSzerokosc disabled={trwa}>
        Wyślij link
      </ButtonSplit>
      <div aria-live="polite">
        {stan.status === "wyslano" && (
          <Komunikat
            typ="sukces"
            tytul="Sprawdź skrzynkę."
            opis="Jeśli mamy konto z tym adresem, link jest już w drodze. Działa przez godzinę."
          />
        )}
        {stan.komunikat && (
          <Komunikat typ="blad" tytul={stan.komunikat.tytul} opis={stan.komunikat.opis} />
        )}
      </div>
    </form>
  );
}

export function FormularzNowegoHasla() {
  const [stan, akcja, trwa] = useActionState(ustawNoweHaslo, START_HASLO);
  return (
    <form action={akcja} noValidate className="flex flex-col gap-xl" aria-busy={trwa || undefined}>
      {stan.komunikat && (
        <Komunikat typ="blad" tytul={stan.komunikat.tytul} opis={stan.komunikat.opis} />
      )}
      <div className="flex flex-col gap-l">
        <PoleHasla
          name="haslo"
          label="Nowe hasło"
          autoComplete="new-password"
          required
          minLength={MIN_HASLO}
          podpowiedz="Minimum 8 znaków."
          blad={stan.bledy?.haslo}
        />
        <PoleHasla
          name="powtorz"
          label="Powtórz hasło"
          autoComplete="new-password"
          required
          podpowiedz="Wpisz to samo hasło jeszcze raz."
          blad={stan.bledy?.powtorz}
        />
      </div>
      <div className="flex flex-col gap-m">
        <ButtonSplit type="submit" pelnaSzerokosc disabled={trwa}>
          Zapisz hasło
        </ButtonSplit>
        <p className="type-body-s text-text-secondary">Po zapisaniu zalogujemy cię od razu.</p>
      </div>
    </form>
  );
}

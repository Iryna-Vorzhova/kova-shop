"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Komunikat } from "@/components/formularze/Komunikat";
import { PoleHasla } from "@/components/formularze/PoleHasla";
import { PoleTekstowe } from "@/components/formularze/PoleTekstowe";
import { PoleWyboru } from "@/components/formularze/PoleWyboru";
import { Ikona } from "@/components/ikony/Ikona";
import { ListaKorzysci } from "@/components/produkt/Korzysc";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import {
  wyslijPotwierdzenieRaz,
  zarejestruj,
  type PoleRejestracji,
  type StanFormularza,
} from "@/lib/akcje/konto";
import { KOMUNIKATY_KONTA as K, MIN_HASLO } from "@/lib/konto/teksty";
import { PrzelacznikKonta, TytulAuth } from "./KafelAuth";

// Figma: „Rejestracja — Ślady” (1093:8668 / mobile 1093:8848) i po wysłaniu
// „Rejestracja — sprawdź skrzynkę — Ślady” (1093:9013 / 1093:9160).

const START: StanFormularza<PoleRejestracji> = { status: "start" };
const START_PONOWNIE: StanFormularza<"email"> = { status: "start" };

const KORZYSCI = [
  "Plan „Pierwsze 30 dni” i twój postęp",
  "Historia zamówień i szybka wymiana wagi",
  "Zapisany adres przy kolejnych zakupach",
];

/** Link tekstowy w wyglądzie, ale to akcja na stronie — więc przycisk. */
export const klasyLinkuTekstowego =
  "inline-flex cursor-pointer items-center self-start py-s type-label whitespace-nowrap text-text-primary underline underline-offset-4 transition-colors duration-200 hover:text-text-accent hover:no-underline";

export function Rejestracja({ dalej }: { dalej?: string }) {
  // Zmiana klucza = świeży formularz („Zmień adres e-mail”), z poprzednim adresem w polu.
  const [proba, setProba] = useState({ klucz: 0, email: "" });
  return (
    <FormularzRejestracji
      key={proba.klucz}
      dalej={dalej}
      poczatkowyEmail={proba.email}
      zmienEmail={(email) => setProba((p) => ({ klucz: p.klucz + 1, email }))}
    />
  );
}

function FormularzRejestracji({
  dalej,
  poczatkowyEmail,
  zmienEmail,
}: {
  dalej?: string;
  poczatkowyEmail: string;
  zmienEmail: (email: string) => void;
}) {
  const [stan, akcja, trwa] = useActionState(zarejestruj, START);

  if (stan.status === "wyslano" && stan.email) {
    return <SprawdzSkrzynke email={stan.email} zmienEmail={() => zmienEmail(stan.email ?? "")} />;
  }

  return (
    <>
      <PrzelacznikKonta aktywny="rejestracja" dalej={dalej} />
      <TytulAuth pierwsze="Załóż konto." drugie="Zajmie minutę." />
      {stan.komunikat && (
        <Komunikat typ="blad" tytul={stan.komunikat.tytul} opis={stan.komunikat.opis} />
      )}
      <form
        action={akcja}
        noValidate
        className="flex flex-col gap-xl"
        aria-busy={trwa || undefined}
      >
        <div className="flex flex-col gap-l">
          <PoleTekstowe
            name="email"
            type="email"
            label="E-mail"
            autoComplete="email"
            required
            defaultValue={stan.wartosci?.email ?? poczatkowyEmail}
            blad={stan.bledy?.email}
          />
          <PoleHasla
            name="haslo"
            label="Hasło"
            autoComplete="new-password"
            required
            minLength={MIN_HASLO}
            podpowiedz="Minimum 8 znaków. Najlepiej całe zdanie."
            blad={stan.bledy?.haslo}
          />
          <PoleWyboru
            name="porady"
            label="Wysyłajcie mi porady treningowe i nowości (opcjonalnie)"
          />
        </div>
        <div className="flex flex-col gap-m">
          <ButtonSplit type="submit" pelnaSzerokosc disabled={trwa}>
            Załóż konto
          </ButtonSplit>
          <p className="type-body-s text-text-secondary">
            Zakładając konto, akceptujesz{" "}
            <Link href="/regulamin" className="underline underline-offset-2">
              Regulamin
            </Link>{" "}
            i{" "}
            <Link href="/polityka-prywatnosci" className="underline underline-offset-2">
              Politykę prywatności
            </Link>
            .
          </p>
        </div>
      </form>
      <div className="flex flex-col pt-s">
        <p className="pb-s type-label text-text-secondary">Co daje konto</p>
        <ListaKorzysci korzysci={KORZYSCI} />
      </div>
    </>
  );
}

function SprawdzSkrzynke({ email, zmienEmail }: { email: string; zmienEmail: () => void }) {
  const [stan, akcja, trwa] = useActionState(wyslijPotwierdzenieRaz, START_PONOWNIE);
  return (
    <>
      <Ikona nazwa="mark_email_read" rozmiar={56} className="text-text-primary" />
      <TytulAuth pierwsze="Prawie gotowe." drugie="Sprawdź skrzynkę." />
      <p className="type-body-l text-text-secondary" role="status">
        Wysłaliśmy maila na {email}. Kliknij link w środku, żeby potwierdzić adres. Link działa
        przez 24 godziny.
      </p>
      {stan.status === "wyslano" && (
        <Komunikat typ="sukces" tytul={K.wyslanoPonownie.tytul} opis={K.wyslanoPonownie.opis} />
      )}
      {stan.komunikat && (
        <Komunikat typ="blad" tytul={stan.komunikat.tytul} opis={stan.komunikat.opis} />
      )}
      <form action={akcja} className="flex flex-col gap-m">
        <input type="hidden" name="email" value={email} />
        <ButtonSplit type="submit" wariant="secondary" pelnaSzerokosc disabled={trwa}>
          Wyślij link jeszcze raz
        </ButtonSplit>
        <p className="type-body-s text-text-secondary">
          Nie widzisz maila? Zajrzyj do spamu albo poczekaj minutę.
        </p>
      </form>
      <button type="button" onClick={zmienEmail} className={klasyLinkuTekstowego}>
        Zmień adres e-mail →
      </button>
    </>
  );
}

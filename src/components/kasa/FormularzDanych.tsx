"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ListaRozwijana } from "@/components/formularze/ListaRozwijana";
import { PoleTekstowe } from "@/components/formularze/PoleTekstowe";
import { PoleWyboru } from "@/components/formularze/PoleWyboru";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { zapiszDane } from "@/lib/akcje/kasa";
import type { DaneKasy } from "@/lib/kasa/dane";

// Figma: „Kasa — 1 Dane — Desktop/Mobile” (1079:6957 / 1079:7550). Etykiety z Figmy.
// „Kupuję na firmę” → Nazwa firmy + NIP (decyzja C, suma kontrolna NIP na serwerze).

export function FormularzDanych({
  poczatkowe,
  zalogowany,
}: {
  poczatkowe?: Partial<DaneKasy>;
  /** Zalogowana osoba: bez paska „Kupujesz bez zakładania konta”, dane z konta w polach. */
  zalogowany?: boolean;
}) {
  const [stan, wyslij, trwa] = useActionState(zapiszDane, null);
  const w = (pole: keyof DaneKasy) => {
    const z = stan?.wartosci[pole];
    if (typeof z === "string") return z;
    const p = poczatkowe?.[pole];
    return typeof p === "string" ? p : "";
  };
  const [naFirme, ustawNaFirme] = useState(Boolean(stan?.wartosci.naFirme ?? poczatkowe?.naFirme));
  const b = (pole: string) => stan?.bledy[pole];

  return (
    <>
      {!zalogowany && (
        <div className="flex flex-col gap-m rounded-control bg-surface-page p-l md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-xs">
            <p className="type-body text-text-primary">Kupujesz bez zakładania konta.</p>
            <p className="type-body-s text-text-secondary">
              Konto możesz założyć po zapłacie, jednym kliknięciem.
            </p>
          </div>
          <Link
            href="/logowanie?dalej=%2Fcheckout"
            className="shrink-0 py-s type-label text-text-primary transition-colors duration-200 hover:text-text-accent"
          >
            Masz konto? Zaloguj się →
          </Link>
        </div>
      )}

      <form action={wyslij} noValidate className="flex flex-col gap-l">
        <div className="flex flex-col gap-xs">
          <h1 className="type-h3 text-text-primary">Dane i adres</h1>
          {/* Uwagi z testów: formularz brano za rejestrację. */}
          <p className="type-body-s text-text-secondary">
            Tylko do wysyłki i potwierdzenia zamówienia — to nie jest zakładanie konta.
          </p>
        </div>
        <PoleTekstowe
          name="email"
          type="email"
          label="E-mail"
          autoComplete="email"
          required
          defaultValue={w("email")}
          blad={b("email")}
        />
        <div className="grid gap-l md:grid-cols-2 md:gap-m">
          <PoleTekstowe
            name="imie"
            label="Imię"
            autoComplete="given-name"
            required
            defaultValue={w("imie")}
            blad={b("imie")}
          />
          <PoleTekstowe
            name="nazwisko"
            label="Nazwisko"
            autoComplete="family-name"
            required
            defaultValue={w("nazwisko")}
            blad={b("nazwisko")}
          />
        </div>
        <PoleTekstowe
          name="telefon"
          type="tel"
          label="Telefon (tylko dla kuriera)"
          autoComplete="tel"
          required
          defaultValue={w("telefon")}
          blad={b("telefon")}
        />
        <PoleTekstowe
          name="ulica"
          label="Ulica i numer"
          autoComplete="street-address"
          required
          defaultValue={w("ulica")}
          blad={b("ulica")}
        />
        <div className="grid gap-l md:grid-cols-[200px_1fr] md:gap-m">
          <PoleTekstowe
            name="kod"
            label="Kod pocztowy"
            autoComplete="postal-code"
            inputMode="numeric"
            required
            defaultValue={w("kod")}
            blad={b("kod")}
          />
          <PoleTekstowe
            name="miasto"
            label="Miasto"
            autoComplete="address-level2"
            required
            defaultValue={w("miasto")}
            blad={b("miasto")}
          />
        </div>
        <ListaRozwijana name="kraj" label="Kraj" autoComplete="country" defaultValue="PL">
          <option value="PL">Polska</option>
        </ListaRozwijana>

        <PoleWyboru
          name="naFirme"
          label="Kupuję na firmę"
          checked={naFirme}
          onChange={(e) => ustawNaFirme(e.target.checked)}
        />
        {naFirme && (
          <div className="grid gap-l md:grid-cols-2 md:gap-m">
            <PoleTekstowe
              name="firma"
              label="Nazwa firmy"
              autoComplete="organization"
              defaultValue={w("firma")}
              blad={b("firma")}
            />
            <PoleTekstowe
              name="nip"
              label="NIP"
              inputMode="numeric"
              defaultValue={w("nip")}
              blad={b("nip")}
            />
          </div>
        )}

        <ButtonSplit type="submit" pelnaSzerokosc disabled={trwa}>
          Przejdź do dostawy
        </ButtonSplit>
      </form>
    </>
  );
}

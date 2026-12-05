"use client";

import { useActionState, useRef } from "react";
import { Komunikat } from "@/components/formularze/Komunikat";
import { PoleHasla } from "@/components/formularze/PoleHasla";
import { PoleTekstowe } from "@/components/formularze/PoleTekstowe";
import { SeparatorAlbo } from "@/components/formularze/SeparatorAlbo";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { wyslijLinkLogowania, zaloguj, type StanFormularza } from "@/lib/akcje/konto";

// Figma: „Logowanie — błąd — Ślady” (1096:9854) bez komunikatu (decyzja L1), mobile 1093:8501.
// Dwie drogi: hasło albo link na maila (ten sam e-mail z pola powyżej).

const START: StanFormularza = { status: "start" };

export function FormularzLogowania({ dalej, bladLinku }: { dalej?: string; bladLinku?: boolean }) {
  const [stan, akcja, trwa] = useActionState(zaloguj, START);
  const [stanLinku, akcjaLinku, trwaLink] = useActionState(wyslijLinkLogowania, START);
  const email = useRef<HTMLInputElement>(null);

  const komunikat =
    stanLinku.status === "wyslano" ? null : (stan.komunikat ?? stanLinku.komunikat ?? null);

  return (
    <>
      {bladLinku && stan.status === "start" && stanLinku.status === "start" && (
        <Komunikat
          typ="blad"
          tytul="Link wygasł albo już był użyty."
          opis="Zaloguj się hasłem albo poproś o nowy link."
        />
      )}
      {komunikat && <Komunikat typ="blad" tytul={komunikat.tytul} opis={komunikat.opis} />}
      {stanLinku.status === "wyslano" && (
        <Komunikat
          typ="sukces"
          tytul="Sprawdź skrzynkę."
          opis={`Jeśli ${stanLinku.email} ma konto w KOVA, za chwilę dostaniesz link do logowania.`}
        />
      )}

      <form
        action={akcja}
        noValidate
        className="flex flex-col gap-xl"
        aria-busy={trwa || undefined}
      >
        <input type="hidden" name="dalej" value={dalej ?? ""} />
        <div className="flex flex-col gap-l">
          <PoleTekstowe
            ref={email}
            name="email"
            type="email"
            label="E-mail"
            autoComplete="email"
            required
            defaultValue={stan.wartosci?.email ?? stanLinku.wartosci?.email}
            blad={stan.bledy?.email ?? stanLinku.bledy?.email}
          />
          <PoleHasla
            name="haslo"
            label="Hasło"
            placeholder="Wpisz hasło"
            autoComplete="current-password"
            required
            linkPrzypomnienia={{ href: "/reset-hasla", tekst: "Nie pamiętasz hasła?" }}
            blad={stan.bledy?.haslo}
          />
        </div>
        <ButtonSplit type="submit" pelnaSzerokosc disabled={trwa}>
          Zaloguj się
        </ButtonSplit>
      </form>

      <SeparatorAlbo tekst="albo" />

      <form
        action={(dane) => {
          dane.set("email", email.current?.value ?? "");
          akcjaLinku(dane);
        }}
        className="flex flex-col gap-s"
      >
        <input type="hidden" name="dalej" value={dalej ?? ""} />
        <ButtonSplit type="submit" wariant="secondary" pelnaSzerokosc disabled={trwaLink}>
          Wyślij mi link do logowania
        </ButtonSplit>
        <p className="type-body-s text-text-secondary">Link działa przez godzinę. Bez hasła.</p>
      </form>
    </>
  );
}

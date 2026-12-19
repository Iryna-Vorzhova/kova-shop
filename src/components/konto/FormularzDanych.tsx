"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import { Komunikat } from "@/components/formularze/Komunikat";
import { PoleTekstowe } from "@/components/formularze/PoleTekstowe";
import { LinkTekstowy } from "@/components/nawigacja/LinkTekstowy";
import { Awatar } from "@/components/procesy/Awatar";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { useZamknijOknoPrzyUkryciu } from "@/components/ui/useZamknijOknoPrzyUkryciu";
import {
  type StanAkcji,
  ustawZdjecie,
  usunKonto,
  usunZdjecie,
  zapiszDaneKonta,
} from "@/lib/akcje/moje-konto";
import { klientPrzegladarki } from "@/lib/supabase/przegladarka";
import { klasyLinkuTekstowego } from "./FormularzRejestracji";
import { TytulKafla } from "./ZamowieniaKonta";

// Figma: „Dane konta — Ślady” (1103:12317 / mobile 1103:12521).
// „Kafel — stany” z makiety to pokaz komunikatów — u nas pojawiają się przy formularzu po akcji.
// Zdjęcie idzie z przeglądarki prosto do Storage (polityki RLS: tylko własny folder, JPG/PNG, 2 MB).

const MAKS_ZDJECIE = 2 * 1024 * 1024;
const START: StanAkcji<"nazwa" | "email" | "adres"> = { status: "start" };
const START_USUN: StanAkcji = { status: "start" };

type Dane = {
  id: string;
  inicjaly: string;
  zdjecie?: string;
  nazwa: string;
  email: string;
  adres: string;
};

function ZdjecieProfilowe({ dane }: { dane: Dane }) {
  const plik = useRef<HTMLInputElement>(null);
  const [blad, setBlad] = useState<{ tytul: string; opis: string } | null>(null);
  const [trwa, startTransition] = useTransition();

  function wybrano(f: File | undefined) {
    if (!f) return;
    setBlad(null);
    if (f.type !== "image/jpeg" && f.type !== "image/png") {
      setBlad({
        tytul: "To nie jest JPG ani PNG.",
        opis: "Wybierz zdjęcie w formacie JPG albo PNG.",
      });
      return;
    }
    if (f.size > MAKS_ZDJECIE) {
      setBlad({ tytul: "Ten plik jest za duży.", opis: "Wybierz zdjęcie mniejsze niż 2 MB." });
      return;
    }
    startTransition(async () => {
      const sciezka = `${dane.id}/${crypto.randomUUID()}.${f.type === "image/png" ? "png" : "jpg"}`;
      const { error } = await klientPrzegladarki()
        .storage.from("zdjecia-profilowe")
        .upload(sciezka, f, { contentType: f.type, upsert: false });
      if (error) {
        setBlad({ tytul: "Nie udało się wysłać zdjęcia.", opis: "Spróbuj za chwilę." });
        return;
      }
      const wynik = await ustawZdjecie(sciezka);
      if (wynik.status === "blad" && wynik.komunikat) {
        setBlad({ tytul: wynik.komunikat.tytul, opis: wynik.komunikat.opis ?? "" });
      }
    });
    if (plik.current) plik.current.value = "";
  }

  return (
    <div className="flex flex-col gap-m">
      <div className="flex items-center gap-l">
        <Awatar inicjaly={dane.inicjaly} src={dane.zdjecie} alt="Twoje zdjęcie profilowe" />
        <div className="flex min-w-0 flex-col gap-s">
          <div className="flex flex-wrap items-center gap-m">
            <input
              ref={plik}
              type="file"
              accept="image/jpeg,image/png"
              className="sr-only"
              tabIndex={-1}
              aria-hidden
              onChange={(e) => wybrano(e.target.files?.[0])}
            />
            <ButtonSplit
              type="button"
              wariant="secondary"
              disabled={trwa}
              onClick={() => plik.current?.click()}
            >
              Dodaj zdjęcie
            </ButtonSplit>
            {dane.zdjecie && (
              <button
                type="button"
                className={klasyLinkuTekstowego}
                disabled={trwa}
                onClick={() => startTransition(async () => void (await usunZdjecie()))}
              >
                Usuń
              </button>
            )}
          </div>
          <p className="type-body-s text-text-secondary">JPG albo PNG, do 2 MB.</p>
        </div>
      </div>
      {blad && <Komunikat typ="blad" tytul={blad.tytul} opis={blad.opis} />}
    </div>
  );
}

function UsunKonto() {
  const okno = useRef<HTMLDialogElement>(null);
  const [stan, akcja, trwa] = useActionState(usunKonto, START_USUN);
  useZamknijOknoPrzyUkryciu(okno);
  return (
    <div className="flex flex-col items-start gap-xs border-t border-border-default pt-l">
      <button
        type="button"
        className={klasyLinkuTekstowego}
        onClick={() => okno.current?.showModal()}
      >
        Usuń konto
      </button>
      <p className="type-body-s text-text-secondary">
        Poprosimy o potwierdzenie. Historię zamówień trzymamy 5 lat — tak wymagają przepisy.
      </p>
      <dialog
        ref={okno}
        aria-labelledby="usun-konto-tytul"
        className="backdrop:bg-black/50 m-auto w-[calc(100%-16px)] max-w-120 rounded-tile bg-surface-card p-l md:p-xl"
      >
        <form action={akcja} className="flex flex-col gap-l">
          <input type="hidden" name="potwierdzam" value="tak" />
          <h2 id="usun-konto-tytul" className="type-h4 text-text-primary">
            Usunąć konto?
          </h2>
          <p className="type-body text-text-secondary">
            Stracisz plan treningowy i zapisane dane. Zamówienia zostaną w naszej historii przez 5
            lat — tak wymagają przepisy. Tego nie da się cofnąć.
          </p>
          {stan.komunikat && (
            <Komunikat typ="blad" tytul={stan.komunikat.tytul} opis={stan.komunikat.opis} />
          )}
          <div className="flex flex-col gap-s md:flex-row">
            <ButtonSplit type="submit" wariant="ciemny" disabled={trwa}>
              Tak, usuń konto
            </ButtonSplit>
            <ButtonSplit type="button" wariant="secondary" onClick={() => okno.current?.close()}>
              Zostaw konto
            </ButtonSplit>
          </div>
        </form>
      </dialog>
    </div>
  );
}

export function FormularzDanych({ dane }: { dane: Dane }) {
  const [stan, akcja, trwa] = useActionState(zapiszDaneKonta, START);
  return (
    <section className="flex flex-col gap-xl rounded-tile bg-surface-card px-l py-xl md:p-2xl">
      <TytulKafla
        tag="h1"
        rozmiar="h2"
        pierwsze="Dane konta."
        drugie="Wszystko w jednym miejscu."
      />
      <ZdjecieProfilowe dane={dane} />
      <form
        action={akcja}
        noValidate
        aria-busy={trwa || undefined}
        className="flex flex-col gap-xl"
      >
        <div aria-live="polite" className="empty:hidden">
          {stan.komunikat && (
            <Komunikat
              typ={stan.status === "ok" ? "sukces" : "blad"}
              tytul={stan.komunikat.tytul}
              opis={stan.komunikat.opis}
            />
          )}
        </div>
        <div className="flex flex-col gap-l">
          <PoleTekstowe
            name="nazwa"
            label="Imię i nazwisko"
            autoComplete="name"
            defaultValue={dane.nazwa}
            blad={stan.bledy?.nazwa}
          />
          <PoleTekstowe
            name="email"
            type="email"
            label="E-mail"
            autoComplete="email"
            required
            defaultValue={dane.email}
            blad={stan.bledy?.email}
          />
          <PoleTekstowe
            name="adres"
            label="Domyślny adres dostawy"
            autoComplete="street-address"
            defaultValue={dane.adres}
            blad={stan.bledy?.adres}
          />
        </div>
        <div className="flex flex-col items-start gap-l md:flex-row md:items-center">
          <ButtonSplit type="submit" disabled={trwa} pelnaSzerokosc className="w-full md:w-auto">
            Zapisz zmiany
          </ButtonSplit>
          <LinkTekstowy href="/reset-hasla/nowe">Zmień hasło →</LinkTekstowy>
        </div>
      </form>
      <UsunKonto />
    </section>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { Komunikat } from "@/components/formularze/Komunikat";
import { ListaMenuKonta, Powitanie } from "@/components/konto/MenuKonta";
import { ZamowieniaKonta } from "@/components/konto/ZamowieniaKonta";
import { LinkTekstowy } from "@/components/nawigacja/LinkTekstowy";
import { NAZWA_STATUSU, type StatusZamowienia } from "@/components/procesy/zamowienie";
import { Plakietka } from "@/components/produkt/Plakietka";
import { daneMenuKonta } from "@/lib/konto/menu";
import { wymagajUzytkownika } from "@/lib/konto/sesja";
import { zamowieniaKonta, type ZamowienieNaLiscie } from "@/lib/konto/zamowienia";

export const metadata: Metadata = { title: "Moje konto", robots: { index: false } };

// /konto. Mobile: „Moje konto — Ślady” (1135:16668) — powitanie, ostatnie zamówienie, lista menu.
// Desktop: Figma nie ma osobnego startu — pokazujemy Zamówienia (aktywna pierwsza pozycja menu).

const W_ZDANIU: Record<StatusZamowienia, string> = {
  oplacone: "opłacone",
  spakowane: "spakowane",
  wyslane: "w drodze",
  dostarczone: "dostarczone",
};

function OstatnieZamowienie({ z }: { z: ZamowienieNaLiscie }) {
  return (
    <section className="flex flex-col items-start gap-s rounded-tile bg-surface-card p-l">
      <h2 className="type-label text-text-secondary">Ostatnie zamówienie</h2>
      <div className="flex w-full items-center justify-between gap-m">
        <p className="type-body text-text-primary">
          #{z.numer} · {W_ZDANIU[z.status]}
        </p>
        <Plakietka kolor={z.status === "dostarczone" ? "zeliwo" : "swit"}>
          {NAZWA_STATUSU[z.status]}
        </Plakietka>
      </div>
      {z.sledzenie && z.status === "wyslane" ? (
        <LinkTekstowy href={z.sledzenie} target="_blank" rel="noopener noreferrer">
          Śledź paczkę →
        </LinkTekstowy>
      ) : (
        <LinkTekstowy href={`/konto/zamowienia/${z.numer}`}>Zobacz zamówienie →</LinkTekstowy>
      )}
    </section>
  );
}

async function Tresc({ searchParams }: PageProps<"/konto">) {
  const [u, p] = await Promise.all([wymagajUzytkownika("/konto"), searchParams]);
  const zamowienia = await zamowieniaKonta(u.id);
  const komunikat =
    p.haslo === "zmienione" ? (
      <Komunikat
        typ="sukces"
        tytul="Hasło zmienione."
        opis="Następnym razem zaloguj się nowym hasłem."
      />
    ) : null;
  return (
    <>
      {komunikat}
      <div className="flex flex-col gap-s md:hidden">
        <section className="rounded-tile bg-surface-card px-l py-xl">
          <h1 className="sr-only">Moje konto</h1>
          <Powitanie dane={daneMenuKonta(u)} pytanie="Co dziś robimy?" />
        </section>
        {zamowienia[0] && <OstatnieZamowienie z={zamowienia[0]} />}
        <ListaMenuKonta admin={u.admin} />
      </div>
      <div className="hidden flex-col gap-s md:flex">
        <ZamowieniaKonta zamowienia={zamowienia} />
      </div>
    </>
  );
}

export default function MojeKonto(props: PageProps<"/konto">) {
  return (
    <Suspense fallback={<div className="h-140 rounded-tile bg-surface-card" aria-busy />}>
      <Tresc {...props} />
    </Suspense>
  );
}

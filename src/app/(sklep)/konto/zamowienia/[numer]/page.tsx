import type { Metadata } from "next";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Komunikat } from "@/components/formularze/Komunikat";
import { TytulKafla } from "@/components/konto/ZamowieniaKonta";
import { LinkTekstowy } from "@/components/nawigacja/LinkTekstowy";
import { EtapZamowienia, type StanEtapu } from "@/components/procesy/EtapZamowienia";
import { NAZWA_STATUSU, STATUSY, type StatusZamowienia } from "@/components/procesy/zamowienie";
import { PozycjaKoszyka } from "@/components/produkt/PozycjaKoszyka";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { kupPonownie } from "@/lib/akcje/moje-konto";
import { formatujCene } from "@/lib/cena";
import { cn } from "@/lib/cn";
import { dzienNadania, wDzien } from "@/lib/kasa/dostawa";
import { pobierzKatalogKoszyka } from "@/lib/kasa/katalog-koszyka";
import { wymagajUzytkownika } from "@/lib/konto/sesja";
import { zostaloDni } from "@/lib/konto/wymiana";
import { zamowienieKonta, type SzczegolyZamowienia } from "@/lib/konto/zamowienia";

// Figma: „Szczegóły zamówienia — Ślady” (1103:10951 / mobile 1103:11178).
// Teksty dla statusów innych niż „Wysłane” — robocze (Figma pokazuje tylko „W drodze”).

export const instant = false;
export const metadata: Metadata = { title: "Zamówienie", robots: { index: false } };

const NAGLOWEK: Record<StatusZamowienia, string> = {
  oplacone: "Opłacone.",
  spakowane: "Spakowane.",
  wyslane: "W drodze.",
  dostarczone: "Dostarczone.",
};

function dzienMiesiaca(d: Date) {
  return new Intl.DateTimeFormat("pl-PL", {
    day: "numeric",
    month: "long",
    timeZone: "Europe/Warsaw",
  }).format(d);
}

function opisStatusu(z: SzczegolyZamowienia): string {
  if (z.status === "dostarczone" && z.dostarczono)
    return `Dostarczone ${dzienMiesiaca(z.dostarczono)}.`;
  if (z.status === "wyslane" && z.wyslano) {
    const kto = z.paczkomat ? "Paczka będzie w paczkomacie" : "Kurier dostarczy je";
    return `Wysłane ${dzienMiesiaca(z.wyslano)}. ${kto} ${wDzien(z.doreczenie)}.`;
  }
  return `Zamówione ${dzienMiesiaca(z.utworzone)}. Wyślemy je ${wDzien(dzienNadania(z.utworzone))}.`;
}

function stanEtapu(status: StatusZamowienia, etap: StatusZamowienia): StanEtapu {
  const a = STATUSY.indexOf(status);
  const b = STATUSY.indexOf(etap);
  // Ostatni etap („Dostarczone”) po dostawie jest zrobiony, nie „teraz”.
  if (b < a || (b === a && status === "dostarczone")) return "zrobione";
  return b === a ? "teraz" : "przed";
}

async function Tresc({ params, searchParams }: PageProps<"/konto/zamowienia/[numer]">) {
  const [{ numer }, p] = await Promise.all([params, searchParams]);
  const u = await wymagajUzytkownika(`/konto/zamowienia/${numer}`);
  const [z, katalog] = await Promise.all([zamowienieKonta(u.id, numer), pobierzKatalogKoszyka()]);
  if (!z) notFound();
  await io();
  const teraz = new Date();

  const doWymiany = z.pozycje.filter(
    (q) =>
      q.wariant &&
      katalog.warianty[q.wariant]?.rodzaj === "kettlebell" &&
      !z.wymienione.includes(q.id),
  );
  const dni = z.dostarczono ? zostaloDni(z.dostarczono, teraz) : null;
  const pokazWymiane = doWymiany.length > 0 && (dni === null || dni > 0);
  const kupZnow = kupPonownie.bind(null, z.numer);

  return (
    <>
      {p.wymiana === "zgloszona" && (
        <Komunikat
          typ="sukces"
          tytul="Wymiana zgłoszona."
          opis="Potwierdzenie wysłaliśmy na maila. Nowa waga wyjeżdża jutro."
        />
      )}
      <section className="flex flex-col gap-xl rounded-tile bg-surface-card px-l py-xl md:p-2xl">
        <LinkTekstowy href="/konto/zamowienia" className="self-start">
          ← Wszystkie zamówienia
        </LinkTekstowy>
        <div className="flex flex-col gap-l md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-s">
            <TytulKafla
              tag="h1"
              rozmiar="h2"
              pierwsze={`Zamówienie #${z.numer}.`}
              drugie={NAGLOWEK[z.status]}
            />
            <p className="type-body text-text-secondary">{opisStatusu(z)}</p>
          </div>
          {z.sledzenie && z.status === "wyslane" && (
            <ButtonSplit
              href={z.sledzenie}
              target="_blank"
              rel="noopener noreferrer"
              wariant="secondary"
              pelnaSzerokosc
              className="w-full shrink-0 md:w-auto"
            >
              Śledź paczkę
            </ButtonSplit>
          )}
        </div>
        <ol className="flex gap-xs" aria-label="Status zamówienia">
          {STATUSY.map((s) => (
            <EtapZamowienia key={s} etykieta={NAZWA_STATUSU[s]} stan={stanEtapu(z.status, s)} />
          ))}
        </ol>
      </section>

      <div className="flex flex-col gap-s md:flex-row md:items-stretch">
        <section className="flex min-w-0 flex-1 flex-col gap-m rounded-tile bg-surface-card px-l py-xl md:p-2xl">
          <h2 className="type-label text-text-secondary">W paczce</h2>
          <ul>
            {z.pozycje.map((q, i) => {
              const w = q.wariant ? katalog.warianty[q.wariant] : undefined;
              return (
                <li key={q.id}>
                  <PozycjaKoszyka
                    wariant="kompaktowa"
                    href={w?.href ?? "/sklep"}
                    src={w?.zdjecie?.src ?? null}
                    alt={w?.zdjecie?.alt ?? ""}
                    nazwa={q.nazwa}
                    opisWariantu={[q.opis, `${q.ilosc} szt.`].filter(Boolean).join(" · ")}
                    cena={q.cenaSztuki * q.ilosc}
                    ilosc={q.ilosc}
                    className={cn(i === 0 && "border-t-0 pt-0")}
                  />
                </li>
              );
            })}
          </ul>
          <dl className="flex flex-col gap-s border-t border-border-default pt-m">
            <div className="flex justify-between gap-m">
              <dt className="type-body text-text-secondary">
                {z.paczkomat ? "Paczkomat" : "Adres"}
              </dt>
              <dd className="text-right type-body text-text-primary">{z.paczkomat ?? z.adres}</dd>
            </div>
            <div className="flex justify-between gap-m">
              <dt className="type-body text-text-secondary">Dostawa</dt>
              <dd className="text-right type-body text-text-primary">
                {z.dostawa.nazwa} · {z.dostawa.cena === 0 ? "Gratis" : formatujCene(z.dostawa.cena)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-m">
              <dt className="type-body text-text-secondary">Razem</dt>
              <dd className="type-h4 text-text-primary">{formatujCene(z.razem)}</dd>
            </div>
          </dl>
          <form action={kupZnow}>
            <ButtonSplit type="submit" wariant="secondary" pelnaSzerokosc className="w-full">
              Kup ponownie
            </ButtonSplit>
          </form>
        </section>

        {pokazWymiane && (
          <section className="flex flex-col gap-l rounded-tile bg-surface-highlight px-l py-xl md:w-[360px] md:shrink-0 md:p-2xl">
            <TytulKafla pierwsze="Waga nie pasuje?" drugie="Wymień ją." />
            <p className="type-body text-text-primary">
              Masz 30 dni od dostawy na darmową wymianę.
              {dni !== null && ` Zostało ${dni} ${dni === 1 ? "dzień" : "dni"}.`}
            </p>
            {dni !== null && (
              <ButtonSplit
                href={`/konto/zamowienia/${z.numer}/wymiana`}
                pelnaSzerokosc
                className="w-full"
              >
                Wymień wagę
              </ButtonSplit>
            )}
          </section>
        )}
      </div>

      <section className="flex flex-col gap-s rounded-tile bg-surface-card px-l py-xl md:flex-row md:items-center md:justify-between md:p-2xl">
        <p className="type-body text-text-primary">
          Coś nie tak z zamówieniem? Odpowiadamy w ciągu jednego dnia roboczego.
        </p>
        <LinkTekstowy href="/kontakt" className="self-start md:self-auto">
          Napisz do nas →
        </LinkTekstowy>
      </section>
    </>
  );
}

export default function SzczegolyZamowienia(props: PageProps<"/konto/zamowienia/[numer]">) {
  return (
    <Suspense fallback={<div className="h-160 rounded-tile bg-surface-card" aria-busy />}>
      <Tresc {...props} />
    </Suspense>
  );
}

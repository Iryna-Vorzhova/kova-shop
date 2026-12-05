import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FormularzWymiany, type OpcjaWymiany } from "@/components/konto/FormularzWymiany";
import { TytulKafla } from "@/components/konto/ZamowieniaKonta";
import { LinkTekstowy } from "@/components/nawigacja/LinkTekstowy";
import { formatujDate } from "@/components/procesy/zamowienie";
import { PozycjaKoszyka } from "@/components/produkt/PozycjaKoszyka";
import { dzienWPolsce } from "@/lib/kasa/dostawa";
import { pobierzKatalogKoszyka } from "@/lib/kasa/katalog-koszyka";
import { wymagajUzytkownika } from "@/lib/konto/sesja";
import { dataDnia, dniOdbioru, etykietaDnia, zostaloDni } from "@/lib/konto/wymiana";
import { zamowienieKonta } from "@/lib/konto/zamowienia";

// Figma: „Wymiana wagi — Ślady” (1103:11386 / mobile 1103:11620).
// Wymiana działa 30 dni od dostawy, tylko dla kettlebelli (ta sama wersja wykończenia, inna waga).

export const instant = false;
export const metadata: Metadata = { title: "Wymiana wagi", robots: { index: false } };

async function Tresc({ params, searchParams }: PageProps<"/konto/zamowienia/[numer]/wymiana">) {
  const [{ numer }, p] = await Promise.all([params, searchParams]);
  const u = await wymagajUzytkownika(`/konto/zamowienia/${numer}/wymiana`);
  const [z, katalog] = await Promise.all([zamowienieKonta(u.id, numer), pobierzKatalogKoszyka()]);
  if (!z) redirect("/konto/zamowienia");
  await io();
  const teraz = new Date();

  const zostalo = z.dostarczono ? zostaloDni(z.dostarczono, teraz) : 0;
  const kandydaci = z.pozycje.filter(
    (q) =>
      q.wariant &&
      katalog.warianty[q.wariant]?.rodzaj === "kettlebell" &&
      !z.wymienione.includes(q.id),
  );
  const pozycja = kandydaci.find((q) => q.id === p.pozycja) ?? kandydaci[0];
  const stary = pozycja?.wariant ? katalog.warianty[pozycja.wariant] : undefined;
  if (z.status !== "dostarczone" || zostalo === 0 || !pozycja || !stary?.waga || !z.dostarczono) {
    redirect(`/konto/zamowienia/${z.numer}`);
  }

  const opcje: OpcjaWymiany[] = Object.values(katalog.warianty)
    .filter(
      (w) =>
        w.rodzaj === "kettlebell" &&
        w.wykonczenie === stary.wykonczenie &&
        w.waga !== null &&
        w.waga !== stary.waga,
    )
    .sort((a, b) => (a.waga ?? 0) - (b.waga ?? 0))
    .map((w) => ({
      wariant: w.id,
      waga: w.waga ?? 0,
      roznica: pozycja.cenaSztuki - w.cena,
      dostepna: w.stan > 0,
    }));
  const dzis = dzienWPolsce(teraz);
  const jutro = new Date(dzis.getTime() + 24 * 60 * 60 * 1000);
  const dni = dniOdbioru(teraz).map((d) => ({
    wartosc: dataDnia(d),
    etykieta: etykietaDnia(d),
    data: d.toISOString(),
  }));
  const dostarczona = formatujDate(z.dostarczono).slice(0, 5);

  return (
    <FormularzWymiany
      numer={z.numer}
      pozycja={pozycja.id}
      staraWaga={stary.waga}
      opcje={opcje}
      dni={dni}
      dzis={dzis.toISOString()}
      jutro={jutro.toISOString()}
      zostalo={zostalo}
      naglowek={
        <>
          <LinkTekstowy href={`/konto/zamowienia/${z.numer}`} className="self-start">
            ← Zamówienie #{z.numer}
          </LinkTekstowy>
          <div className="flex flex-col gap-s">
            <TytulKafla tag="h1" rozmiar="h2" pierwsze="Na jaką wagę" drugie="wymieniamy?" />
            <p className="type-body-l text-text-secondary">
              Wybierz nową wagę i dzień odbioru obecnej. Nową wysyłamy od razu — nie czekasz na
              zwrot.
            </p>
          </div>
          <PozycjaKoszyka
            wariant="kompaktowa"
            href={stary.href}
            src={stary.zdjecie?.src ?? null}
            alt={stary.zdjecie?.alt ?? ""}
            nazwa={`Wymieniasz: KOVA ${stary.waga} kg`}
            opisWariantu={[pozycja.opis, `dostarczona ${dostarczona}`].filter(Boolean).join(" · ")}
            cena={pozycja.cenaSztuki}
            ilosc={1}
            className="border-t-0 py-0"
          />
        </>
      }
    />
  );
}

export default function Wymiana(props: PageProps<"/konto/zamowienia/[numer]/wymiana">) {
  return (
    <Suspense fallback={<div className="h-160 rounded-tile bg-surface-card" aria-busy />}>
      <Tresc {...props} />
    </Suspense>
  );
}

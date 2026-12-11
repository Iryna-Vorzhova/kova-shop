"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, type MouseEvent } from "react";
import { Komunikat } from "@/components/formularze/Komunikat";
import { Ikona, type NazwaIkony } from "@/components/ikony/Ikona";
import { LinkTekstowy } from "@/components/nawigacja/LinkTekstowy";
import { ListaKorzysci } from "@/components/produkt/Korzysc";
import { Plakietka } from "@/components/produkt/Plakietka";
import { ProbkaWykonczenia } from "@/components/produkt/ProbkaWykonczenia";
import { StanMagazynu } from "@/components/produkt/StanMagazynu";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { ogloszZmianeKoszyka } from "@/components/uklad/useLiczbaKoszyka";
import { MiniKoszyk } from "@/components/koszyk/MiniKoszyk";
import { dodajDoKoszyka, type PodgladDodania } from "@/lib/akcje/koszyk";
import { formatujCene } from "@/lib/cena";
import { cn } from "@/lib/cn";
import type { Wariant, Wykonczenie } from "@/lib/produkt";
import { KORZYSCI_KETTLEBELLA, KORZYSCI_ZESTAWU, ZESTAW } from "./dane";
import { formatujOcene, liczbaOpiniiTekst, stanMagazynu, wybierzWariant } from "./formaty";
import { OkruszkiProduktu, type Okruszek } from "./OkruszkiProduktu";
import { SegmentyWag, type OpcjaWagiLink } from "./SegmentyWag";
import { usePasekPoPrzewinieciu } from "./usePasekPoPrzewinieciu";
import { useWybraneWykonczenie } from "./WybraneWykonczenie";

// Figma: PDP „Kafel — zakup” (1061:3673, mobile 1062:3884), PDP zestawu (1112:14251, mobile 1112:14626)
// i „Pasek zakupu” po przewinięciu (1061:4093 / 1062:4169, zestaw 1115:14870 / 1115:14954).
// Wykończenie w adresie (?wykonczenie=) — link do skopiowania. Bez JS próbki są zwykłymi linkami,
// a „Dodaj do koszyka” zwykłym formularzem (akcja serwerowa dodajDoKoszyka, decyzja H).
// Pasek zakupu jak komponent „Pasek zakupu” (1060:465), ale wagi to linki do innych produktów,
// a zestaw ma „X zł osobno” zamiast Omnibusa (decyzja H) — dlatego własna wersja.

export type SkladnikZakupu = { href: string; nazwa: string; ilosc: number; ikona: NazwaIkony };

export type DaneZakupu = {
  rodzaj: "kettlebell" | "zestaw" | "akcesorium";
  /** Adres strony produktu, np. „/produkt/kova-kettlebell-16”. */
  adres: string;
  /** Np. „KOVA Kettlebell” / „Zestaw Performance”. */
  nazwa: string;
  /** Druga część H1 (muted), np. „16 kg” / „16 + 20 kg”. Mata: null. */
  dopisek: string | null;
  podtytul: string | null;
  ocena: number | null;
  liczbaOpinii: number;
  waga: number | null;
  sciezka: Okruszek[];
  biezaca: string;
  warianty: Wariant[];
  wykonczenia: Wykonczenie[];
  wagi: OpcjaWagiLink[];
  skladniki: SkladnikZakupu[];
  /** Zestaw: suma cen osobno. */
  sumaOsobno: number | null;
};

function Gwiazdki({ ocena, className }: { ocena: number; className?: string }) {
  const pelne = Math.round(ocena);
  return (
    <span role="img" aria-label={`Ocena ${formatujOcene(ocena)} na 5`} className={className}>
      {"★".repeat(pelne)}
    </span>
  );
}

function zapiszWAdresie(id: string, domyslne: string | undefined) {
  const url = new URL(window.location.href);
  if (id === domyslne) url.searchParams.delete("wykonczenie");
  else url.searchParams.set("wykonczenie", id);
  window.history.replaceState(window.history.state, "", url);
}

function hrefWykonczenia(adres: string, id: string, domyslne: string | undefined) {
  return id === domyslne ? adres : `${adres}?wykonczenie=${encodeURIComponent(id)}`;
}

export function ZakupProduktu({
  dane,
  wykonczenieStartowe,
}: {
  dane: DaneZakupu;
  /** Z adresu (?wykonczenie=). */
  wykonczenieStartowe?: string | null;
}) {
  const domyslne = dane.warianty[0]?.wykonczenie ?? undefined;
  // Wykończenie wspólne z galerią (kontekst z układu /produkt). Zastępczy kafel (bez adresu)
  // bierze to, co już wybrano na poprzedniej wadze — bez mignięcia domyślnego koloru.
  const wspolne = useWybraneWykonczenie();
  const zAdresu = wykonczenieStartowe !== undefined;
  const [lokalne, ustawLokalne] = useState(
    () =>
      wybierzWariant(dane.warianty, zAdresu ? wykonczenieStartowe : wspolne?.wykonczenie)
        .wykonczenie,
  );
  const zKontekstu =
    wspolne?.wykonczenie && dane.warianty.some((w) => w.wykonczenie === wspolne.wykonczenie)
      ? wspolne.wykonczenie
      : null;
  const wariant = wybierzWariant(dane.warianty, zKontekstu ?? lokalne);
  const wykonczenie = wariant.wykonczenie;
  const ustawWspolne = wspolne?.ustaw;

  // Kafel z adresu ogłasza swoje wykończenie galerii (wejście z linku z ?wykonczenie=).
  useEffect(() => {
    if (zAdresu && lokalne) ustawWspolne?.(lokalne);
  }, [zAdresu, lokalne, ustawWspolne]);

  // Wybór w galerii (miniatura innego koloru) zmienia też adres — link do skopiowania.
  useEffect(() => {
    if (zAdresu && wykonczenie) zapiszWAdresie(wykonczenie, domyslne);
  }, [zAdresu, wykonczenie, domyslne]);
  const nazwaWykonczenia = dane.wykonczenia.find((w) => w.id === wariant.wykonczenie)?.nazwa;
  const stan = stanMagazynu(wariant.stan);
  const zestaw = dane.rodzaj === "zestaw";

  const [wynik, dodaj, trwa] = useActionState(dodajDoKoszyka, null);
  // Po dodaniu — mini-koszyk (szuflada). Zamknięcie zeruje podgląd.
  const [zamkniety, ustawZamkniety] = useState<string | null>(null);
  useEffect(() => {
    if (wynik?.status === "ok") ogloszZmianeKoszyka();
  }, [wynik]);
  const podglad: PodgladDodania | null =
    wynik?.status === "ok" && wynik.podglad && wynik.podglad.znacznik !== zamkniety
      ? wynik.podglad
      : null;

  // Pasek zakupu: pojawia się, gdy przycisk w hero zniknie z ekranu; chowa się nad stopką.
  const przyciskHero = useRef<HTMLDivElement>(null);
  const pasekWidoczny = usePasekPoPrzewinieciu(przyciskHero);

  function wybierzWykonczenie(e: MouseEvent<HTMLAnchorElement>, id: string) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    ustawLokalne(id);
    ustawWspolne?.(id);
    zapiszWAdresie(id, domyslne);
  }

  const niedostepny = wariant.stan <= 0;
  const etykietaPrzycisku = niedostepny
    ? "Brak w magazynie"
    : trwa
      ? "Dodaję do koszyka…"
      : zestaw
        ? ZESTAW.przycisk
        : `Dodaj do koszyka — ${formatujCene(wariant.cena)}`;

  // Brak w magazynie: co jest dostępne zamiast (inne wykończenie tej wagi, najbliższa waga).
  const inneWykonczenia = dane.warianty
    .filter((v) => v.stan > 0 && v.wykonczenie && v.wykonczenie !== wariant.wykonczenie)
    .map((v) => dane.wykonczenia.find((w) => w.id === v.wykonczenie))
    .filter((w): w is Wykonczenie => Boolean(w));
  const wykDoSprawdzenia = wariant.wykonczenie ?? "";
  const najblizszaWaga =
    dane.waga === null
      ? undefined
      : dane.wagi
          .filter((o) => o.waga !== dane.waga && o.naStanie?.includes(wykDoSprawdzenia))
          .sort((a, b) => Math.abs(a.waga - dane.waga!) - Math.abs(b.waga - dane.waga!))[0];
  const tytulBraku =
    dane.rodzaj === "kettlebell" && dane.waga !== null && nazwaWykonczenia
      ? `${dane.waga} kg · ${nazwaWykonczenia} — chwilowo brak.`
      : "Ten wariant jest chwilowo niedostępny.";

  // Cena przed: zestaw — suma osobno („1128 zł osobno”, decyzja H); inne — cena przed obniżką.
  const cenaPrzed = zestaw ? (wariant.cenaPrzed ?? dane.sumaOsobno) : wariant.cenaPrzed;
  const oszczednosc = zestaw && cenaPrzed ? cenaPrzed - wariant.cena : 0;
  const meta =
    dane.ocena !== null && dane.liczbaOpinii > 0
      ? `★ ${formatujOcene(dane.ocena)} · ${liczbaOpiniiTekst(dane.liczbaOpinii)}`
      : null;

  const ukryte = (
    <>
      <input type="hidden" name="wariant" value={wariant.id} />
      <input type="hidden" name="ilosc" value="1" />
    </>
  );

  return (
    <>
      <div className="flex min-w-0 flex-col gap-xl rounded-tile bg-surface-card px-2xl pt-2xl pb-2xl md:w-118 md:shrink-0 md:pt-28">
        {/* Nagłówek, ocena, cena */}
        <div className="flex flex-col gap-m">
          <OkruszkiProduktu sciezka={dane.sciezka} biezaca={dane.biezaca} className="-my-s" />
          <h1 className="type-h2 text-text-primary">
            {dane.nazwa}.{dane.dopisek && <span className="text-text-muted"> {dane.dopisek}.</span>}
          </h1>
          {dane.podtytul && <p className="type-body text-text-secondary">{dane.podtytul}</p>}
          {dane.ocena !== null && dane.liczbaOpinii > 0 && (
            <p className="flex items-center gap-s type-body-s">
              <Gwiazdki ocena={dane.ocena} className="text-text-accent" />
              <a
                href="#opinie"
                className="text-text-primary underline underline-offset-2 hover:no-underline"
              >
                {formatujOcene(dane.ocena)} · {liczbaOpiniiTekst(dane.liczbaOpinii)}
              </a>
            </p>
          )}
          <div className="flex flex-col gap-xs">
            <p className="flex flex-wrap items-center gap-x-s gap-y-xs">
              <span className="type-h3 text-text-primary">{formatujCene(wariant.cena)}</span>
              {cenaPrzed !== null && (
                <span className="type-body-l text-text-secondary">
                  <del>{formatujCene(cenaPrzed)}</del>
                  {zestaw && ` ${ZESTAW.osobno}`}
                </span>
              )}
              {oszczednosc > 0 && (
                <Plakietka kolor="swit">{ZESTAW.oszczedzasz(formatujCene(oszczednosc))}</Plakietka>
              )}
            </p>
            {wariant.omnibus !== null && (
              <p className="type-label text-text-secondary">
                Najniższa cena z 30 dni przed obniżką: {formatujCene(wariant.omnibus)}
              </p>
            )}
          </div>
        </div>

        {/* Kettlebell: wybór wagi (linki do innych produktów) */}
        {dane.rodzaj === "kettlebell" && dane.wagi.length > 1 && (
          <div className="flex flex-col gap-s">
            <div className="flex items-start justify-between gap-m type-label">
              <p className="text-text-primary">Waga: {dane.waga} kg</p>
              <Link
                href="/dobierz-wage"
                className="text-text-secondary underline underline-offset-2 hover:no-underline"
              >
                <span className="md:hidden">Jaka dla mnie?</span>
                <span className="hidden md:inline">Jaka waga dla mnie?</span>
              </Link>
            </div>
            <SegmentyWag
              opcje={dane.wagi}
              biezaca={dane.waga}
              wykonczenie={wykonczenie !== domyslne ? wykonczenie : null}
              domyslne={domyslne}
            />
          </div>
        )}

        {/* Zestaw: skład */}
        {zestaw && dane.skladniki.length > 0 && (
          <div className="flex flex-col gap-s">
            <p className="type-label text-text-secondary">{ZESTAW.wZestawie}</p>
            <ul className="flex flex-col">
              {dane.skladniki.map((s) => (
                <li key={s.href} className="border-t border-border-default">
                  <Link
                    href={s.href}
                    className="flex items-center gap-m py-m type-body text-text-primary underline-offset-4 hover:underline"
                  >
                    <Ikona nazwa={s.ikona} rozmiar={20} className="shrink-0 text-text-secondary" />
                    {s.ilosc} × {s.nazwa}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Wykończenie */}
        {dane.wykonczenia.length > 0 && nazwaWykonczenia && (
          <div className="flex flex-col gap-s">
            <p className="type-label text-text-primary">
              {zestaw ? ZESTAW.wykonczenie : "Wykończenie"}: {nazwaWykonczenia}
              {niedostepny && <span className="text-feedback-error-text"> · brak</span>}
            </p>
            <ul aria-label={zestaw ? ZESTAW.wykonczenie : "Wykończenie"} className="flex gap-s">
              {dane.wykonczenia.map((w) => {
                const aktywna = w.id === wariant.wykonczenie;
                const brakWyk = !dane.warianty.some((v) => v.wykonczenie === w.id && v.stan > 0);
                return (
                  <li key={w.id} className="relative">
                    <Link
                      href={hrefWykonczenia(dane.adres, w.id, domyslne)}
                      replace
                      scroll={false}
                      aria-label={brakWyk ? `${w.nazwa} — chwilowo brak` : w.nazwa}
                      aria-current={aktywna ? "true" : undefined}
                      onClick={(e) => wybierzWykonczenie(e, w.id)}
                      className="block rounded-control"
                    >
                      <ProbkaWykonczenia kolor={w.hex ?? "transparent"} aktywna={aktywna} />
                      {brakWyk && (
                        <span
                          aria-hidden
                          className="pointer-events-none absolute inset-0 rounded-control bg-[linear-gradient(to_top_right,transparent_calc(50%-1px),var(--color-feedback-error-text)_calc(50%-1px),var(--color-feedback-error-text)_calc(50%+1px),transparent_calc(50%+1px))]"
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Zakup */}
        <div className="flex flex-col gap-m">
          <StanMagazynu stan={stan.stan}>{stan.tekst}</StanMagazynu>
          {niedostepny && (
            <Komunikat
              typ="info"
              tytul={tytulBraku}
              opis={
                <>
                  Tego wariantu nie dodasz teraz do koszyka.
                  {inneWykonczenia.length > 0 && (
                    <>
                      {" "}
                      Jest w magazynie w:{" "}
                      {inneWykonczenia.map((w, i) => (
                        <span key={w.id}>
                          {i > 0 && ", "}
                          <Link
                            href={hrefWykonczenia(dane.adres, w.id, domyslne)}
                            replace
                            scroll={false}
                            onClick={(e) => wybierzWykonczenie(e, w.id)}
                            className="text-text-primary underline underline-offset-2 hover:no-underline"
                          >
                            {w.nazwa}
                          </Link>
                        </span>
                      ))}
                      .
                    </>
                  )}
                  {inneWykonczenia.length === 0 && najblizszaWaga && (
                    <>
                      {" "}
                      <Link
                        href={
                          wykonczenie && wykonczenie !== domyslne
                            ? `${najblizszaWaga.href}?wykonczenie=${encodeURIComponent(wykonczenie)}`
                            : najblizszaWaga.href
                        }
                        scroll={false}
                        className="text-text-primary underline underline-offset-2 hover:no-underline"
                      >
                        Zobacz {najblizszaWaga.waga} kg
                      </Link>{" "}
                      — ta waga jest w magazynie.
                    </>
                  )}
                </>
              }
            />
          )}
          <form action={dodaj} className="flex flex-col">
            {ukryte}
            <div ref={przyciskHero}>
              <ButtonSplit
                type="submit"
                pelnaSzerokosc
                disabled={niedostepny}
                laduje={trwa}
                aria-disabled={trwa || undefined}
                onClick={(e: { preventDefault: () => void }) => {
                  if (trwa) e.preventDefault();
                }}
              >
                {etykietaPrzycisku}
              </ButtonSplit>
            </div>
          </form>
          <p
            aria-live="polite"
            className={cn(
              "type-body-s empty:hidden",
              wynik?.status === "blad" ? "text-feedback-error-text" : "text-feedback-success-text",
            )}
          >
            {wynik?.komunikat}
          </p>
          {zestaw && (
            <p className="flex flex-wrap items-center gap-x-s type-body-s text-text-secondary">
              {ZESTAW.dobierz.pytanie}
              <LinkTekstowy href="/dobierz-wage">{ZESTAW.dobierz.link}</LinkTekstowy>
            </p>
          )}
        </div>

        {/* Obietnice */}
        {zestaw ? (
          <ul className="flex w-full flex-col">
            {KORZYSCI_ZESTAWU.map((k) => (
              <li
                key={k.tekst}
                className="flex items-center gap-m border-t border-border-default py-m type-body text-text-primary"
              >
                <Ikona nazwa={k.ikona} rozmiar={20} className="shrink-0 text-text-accent" />
                <span className="min-w-0 flex-1">{k.tekst}</span>
              </li>
            ))}
          </ul>
        ) : (
          <ListaKorzysci korzysci={KORZYSCI_KETTLEBELLA} />
        )}
      </div>

      {/* Pasek zakupu po przewinięciu */}
      <div
        role="region"
        aria-label={`Pasek zakupu: ${dane.nazwa}`}
        inert={!pasekWidoczny}
        className={cn(
          "fixed inset-x-0 bottom-m z-40 mx-auto w-[calc(100%-var(--spacing-m))] max-w-[374px] rounded-tile border border-border-default bg-surface-card transition-[translate,opacity] duration-200 md:bottom-l md:max-w-[1280px]",
          !pasekWidoczny && "pointer-events-none translate-y-full opacity-0",
        )}
      >
        <form action={dodaj}>
          {ukryte}
          {/* Desktop */}
          <div className="hidden h-18 items-center justify-between gap-l py-s pr-s pl-l md:flex">
            <div className="flex min-w-0 shrink-0 flex-col">
              <p className="type-body whitespace-nowrap text-text-primary">
                {zestaw && dane.dopisek ? `${dane.nazwa} · ${dane.dopisek}` : dane.nazwa}
              </p>
              {meta && <p className="type-label whitespace-nowrap text-text-secondary">{meta}</p>}
            </div>
            {dane.rodzaj === "kettlebell" && dane.wagi.length > 1 && (
              <SegmentyWag
                opcje={dane.wagi}
                biezaca={dane.waga}
                wykonczenie={wykonczenie !== domyslne ? wykonczenie : null}
                domyslne={domyslne}
                waskie
                etykieta="Waga (pasek zakupu)"
              />
            )}
            <div className="flex shrink-0 items-center gap-l">
              <div className="flex flex-col items-end">
                <p className="type-h4 whitespace-nowrap text-text-primary">
                  {formatujCene(wariant.cena)}
                </p>
                {zestaw && cenaPrzed !== null ? (
                  <p className="type-label whitespace-nowrap text-text-secondary">
                    <del>{formatujCene(cenaPrzed)}</del> {ZESTAW.osobno}
                  </p>
                ) : (
                  wariant.omnibus !== null && (
                    <p className="type-label whitespace-nowrap text-text-secondary">
                      Najniższa z 30 dni: {formatujCene(wariant.omnibus)}
                    </p>
                  )
                )}
              </div>
              <ButtonSplit type="submit" disabled={niedostepny} laduje={trwa}>
                {niedostepny
                  ? "Brak w magazynie"
                  : trwa
                    ? "Dodaję…"
                    : zestaw
                      ? ZESTAW.przyciskPaska
                      : "Dodaj do koszyka"}
              </ButtonSplit>
            </div>
          </div>
          {/* Mobile */}
          <div className="flex h-16 items-center justify-between gap-m py-s pr-s pl-m md:hidden">
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="truncate type-body text-text-primary">{dane.nazwa}</p>
              <p className="truncate type-label text-text-secondary">
                {zestaw
                  ? dane.dopisek
                  : [dane.waga !== null ? `${dane.waga} kg` : null, nazwaWykonczenia]
                      .filter(Boolean)
                      .join(" · ")}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-s">
              <p className="type-h4 whitespace-nowrap text-text-primary">
                {formatujCene(wariant.cena)}
              </p>
              <ButtonSplit type="submit" disabled={niedostepny} laduje={trwa}>
                {niedostepny ? "Brak" : "Dodaj"}
              </ButtonSplit>
            </div>
          </div>
        </form>
      </div>
      <MiniKoszyk podglad={podglad} onZamknij={() => ustawZamkniety(podglad?.znacznik ?? null)} />
    </>
  );
}

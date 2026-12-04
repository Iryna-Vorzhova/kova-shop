"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";
import type { DaneNawigacji, LinkProsty } from "./dane";
import { IkonaNawigacji } from "./IkonaNawigacji";
import { LinkNawigacji, PrzyciskMenuNawigacji } from "./LinkNawigacji";
import { Logo } from "./Logo";
import { MenuKategoria } from "./MenuKategoria";
import { MenuPozycja } from "./MenuPozycja";

// Figma: 📒UI KIT → „Nav bar B — Pigułka” (931:2240).
// Pływająca karta na środku (top 16 px / 24 px pod paskiem informacyjnym — pozycję ustawia layout).
// „Sklep ▾” to button z aria-expanded: rozwija tę samą kartę w panel Sklep (300 ms),
// tło strony przyciemnia się do 40%. Klik ponownie, Esc albo klik poza kartą zamyka,
// fokus wraca na przycisk „Sklep”.

export type KartaQuizu = {
  href: string;
  zdjecie: { src: string; alt: string };
  /** „Quiz · 3 pytania · 1 min” */
  plakietka: string;
  /** „Jaka waga jest dla ciebie?” */
  tytul: string;
  /** „Odpowiedz na 3 pytania — polecimy wagę na start.” */
  tekst: string;
  /** „Zacznij quiz →” */
  cta: string;
};

export type LinkWymiany = {
  /** „Waga nie pasuje? Wymienimy ją gratis w 30 dni.” */
  tekst: string;
} & LinkProsty;

export function NavBarB({
  dane,
  kartaQuizu,
  wymiana,
  podgladOtwarty,
  className,
}: {
  dane: DaneNawigacji;
  kartaQuizu: KartaQuizu;
  wymiana: LinkWymiany;
  /** Tylko do styleguide: panel otwarty od startu, bez przyciemnienia strony. */
  podgladOtwarty?: boolean;
  className?: string;
}) {
  const [otwarty, ustawOtwarty] = useState(Boolean(podgladOtwarty));
  const przycisk = useRef<HTMLButtonElement>(null);
  const karta = useRef<HTMLDivElement>(null);
  const idPanelu = useId();

  const zamknij = useCallback(() => {
    ustawOtwarty(false);
    przycisk.current?.focus();
  }, []);

  useEffect(() => {
    // Podgląd w styleguide nie reaguje na Esc ani klik poza kartą (zamyka go tylko „Sklep”).
    if (!otwarty || podgladOtwarty) return;
    const naKlawisz = (e: KeyboardEvent) => {
      if (e.key === "Escape") zamknij();
    };
    const naKlik = (e: PointerEvent) => {
      if (karta.current && !karta.current.contains(e.target as Node)) zamknij();
    };
    document.addEventListener("keydown", naKlawisz);
    document.addEventListener("pointerdown", naKlik);
    return () => {
      document.removeEventListener("keydown", naKlawisz);
      document.removeEventListener("pointerdown", naKlik);
    };
  }, [otwarty, zamknij, podgladOtwarty]);

  // Wybór linku w panelu zamyka panel (nawigacja po stronie klienta nie przeładowuje strony).
  const naKlikPanelu = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("a")) ustawOtwarty(false);
  };

  const { logo, sklep, linki, zalogowany, konto, koszyk } = dane;

  return (
    <>
      {!podgladOtwarty && (
        <div
          aria-hidden
          className={cn(
            "fixed inset-0 z-40 bg-surface-inverse/40 transition-opacity duration-300",
            otwarty ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
          )}
        />
      )}
      <nav
        ref={karta}
        aria-label="Główna"
        className={cn(
          "relative z-50 flex w-[760px] max-w-full flex-col overflow-hidden rounded-tile border border-border-default bg-surface-card",
          className,
        )}
      >
        {/* Pasek */}
        <div className="flex items-center justify-between gap-m py-s pr-s pl-l">
          <Link href={logo.href} className="shrink-0 rounded-control">
            <Logo wysokosc={32} alt={logo.etykieta} priority />
          </Link>

          <ul className="flex items-center gap-s">
            <li>
              <PrzyciskMenuNawigacji
                ref={przycisk}
                etykieta={sklep.etykieta}
                otwarty={otwarty}
                aktywny={sklep.aktywny}
                aria-controls={idPanelu}
                onClick={() => (otwarty ? zamknij() : ustawOtwarty(true))}
              />
            </li>
            {linki.map((l) => (
              <li key={l.href}>
                <LinkNawigacji href={l.href} etykieta={l.etykieta} aktywny={l.aktywny} />
              </li>
            ))}
          </ul>

          <div className="flex items-center border-l border-border-default pl-s">
            <IkonaNawigacji
              href={zalogowany ? konto.hrefZalogowany : konto.hrefGosc}
              ikona="account-outline"
              etykieta={konto.etykieta}
            />
            <IkonaNawigacji
              href={koszyk.href}
              ikona="cart-outline"
              etykieta={koszyk.etykieta}
              licznik={koszyk.liczba}
            />
          </div>
        </div>

        {/* Panel Sklep — rozwijanie przez grid-template-rows 0fr → 1fr */}
        <div
          className={cn(
            "grid transition-[grid-template-rows] duration-300 ease-out",
            otwarty ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
          )}
        >
          <div
            id={idPanelu}
            inert={!otwarty}
            onClick={naKlikPanelu}
            className="min-h-0 overflow-hidden"
          >
            <div className="flex items-start gap-l border-t border-border-default p-l">
              <PanelSklepu sklep={sklep} />
              <PrawaKolumna kartaQuizu={kartaQuizu} wymiana={wymiana} />
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}

function PanelSklepu({ sklep }: { sklep: DaneNawigacji["sklep"] }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      {sklep.kategorie.map((k, i) => (
        <div
          key={k.href}
          className={cn("flex flex-col", i === 0 ? "pb-m" : "border-t border-border-default py-m")}
        >
          <MenuKategoria href={k.href} etykieta={k.etykieta} ikona={k.ikona} meta={k.meta} />
          <ul>
            {k.pozycje.map((p) => (
              <li key={p.href}>
                <MenuPozycja
                  href={p.href}
                  etykieta={p.etykieta}
                  cena={p.cena}
                  plakietka={p.plakietka}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="py-m">
        <Link
          href={sklep.wszystkie.href}
          className="inline-flex items-center gap-s rounded-control py-1.5 pl-s type-label text-text-primary transition-colors duration-200 hover:text-text-accent"
        >
          {sklep.wszystkie.etykieta}
          <Ikona nazwa="arrow-right" rozmiar={16} />
        </Link>
      </div>
    </div>
  );
}

function PrawaKolumna({ kartaQuizu, wymiana }: { kartaQuizu: KartaQuizu; wymiana: LinkWymiany }) {
  return (
    <div className="flex w-[336px] shrink-0 flex-col gap-m self-stretch pb-m">
      <Link href={kartaQuizu.href} className="group flex flex-col gap-m rounded-tile">
        <span className="relative block h-[360px] overflow-hidden rounded-tile">
          <Image
            src={kartaQuizu.zdjecie.src}
            alt={kartaQuizu.zdjecie.alt}
            fill
            sizes="336px"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          {/* Gradient pod podpisem: 0 → 56% czerni (Figma, brak tokenu) */}
          <span
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-[200px] bg-[linear-gradient(180deg,rgb(0_0_0/0)_0%,rgb(0_0_0/0.56)_100%)]"
          />
          <span className="absolute top-m left-m flex items-center gap-1.5 rounded-pill px-2.5 py-1.5 type-label text-[11px] text-text-on-image glass">
            <span aria-hidden className="size-1.5 rounded-pill bg-action-primary" />
            {kartaQuizu.plakietka}
          </span>
          <span className="absolute right-m bottom-m left-m type-h4 text-text-on-image">
            {kartaQuizu.tytul}
          </span>
        </span>
        <span className="flex flex-col gap-1.5">
          <span className="type-body-s text-text-primary">{kartaQuizu.tekst}</span>
          <span className="type-label text-text-accent">{kartaQuizu.cta}</span>
        </span>
      </Link>
      <div className="flex flex-col gap-xs border-t border-border-default pt-m type-body-s">
        <p className="text-text-secondary">{wymiana.tekst}</p>
        <Link
          href={wymiana.href}
          className="self-start text-text-primary underline underline-offset-2 transition-colors duration-200 hover:text-text-accent hover:no-underline"
        >
          {wymiana.etykieta}
        </Link>
      </div>
    </div>
  );
}

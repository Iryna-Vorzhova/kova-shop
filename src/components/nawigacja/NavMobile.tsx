"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent, type Ref } from "react";
import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";
import type { DaneNawigacji, LinkProsty } from "./dane";
import { IkonaNawigacji, klasyIkonyNawigacji } from "./IkonaNawigacji";
import { Logo } from "./Logo";

// Figma: 📒UI KIT → „Nav mobile — Pigułka” (1044:1588).
// Pigułka (8 px od krawędzi): logo 24, torba z licznikiem, menu.
// Otwarte: panel na całą wysokość ekranu (natywny <dialog> modalny — pułapka fokusu),
// skróty Sklepu, linki i karta quizu. Esc / × zamyka, body bez scrolla, fokus wraca na „Menu”.
// Odstępy ciaśniejsze niż w Figmie (uwagi z testów): całe menu mieści się na ekranie telefonu.

export type KartaQuizuMobile = {
  href: string;
  /** „Nie wiesz, jaką wagę wybrać?” */
  tekst: string;
  /** „3 pytania · 1 minuta →” */
  cta: string;
};

type Props = {
  dane: DaneNawigacji;
  /** Link „Pomoc” pod Sklepem (kolejność: linki z danych, Konto, Pomoc). */
  pomoc: LinkProsty;
  kartaQuizu: KartaQuizuMobile;
  /** aria-label przycisku menu i przycisku ×. */
  etykietaMenu?: string;
  etykietaZamknij?: string;
  /** Tylko do styleguide: pokazuje otwarty panel w miejscu, bez trybu modalnego. */
  podgladOtwarty?: boolean;
  className?: string;
};

function Pasek({
  dane,
  otwarty,
  etykieta,
  onPrzelacz,
  przyciskRef,
  fokusNaPrzycisku,
}: {
  dane: DaneNawigacji;
  otwarty: boolean;
  etykieta: string;
  onPrzelacz: () => void;
  przyciskRef?: Ref<HTMLButtonElement>;
  /** W otwartym dialogu fokus startuje na ×. */
  fokusNaPrzycisku?: boolean;
}) {
  const { logo, koszyk } = dane;
  return (
    <div className="flex items-center justify-between py-s pr-s pl-m">
      <Link href={logo.href} className="shrink-0 rounded-control">
        <Logo wysokosc={24} alt={logo.etykieta} priority />
      </Link>
      <div className="flex items-center">
        <IkonaNawigacji
          href={koszyk.href}
          ikona="cart-outline"
          etykieta={koszyk.etykieta}
          licznik={otwarty ? undefined : koszyk.liczba}
        />
        <button
          ref={przyciskRef}
          autoFocus={fokusNaPrzycisku}
          type="button"
          aria-label={etykieta}
          aria-expanded={otwarty}
          onClick={onPrzelacz}
          className={cn(klasyIkonyNawigacji, "cursor-pointer", otwarty && "bg-surface-page")}
        >
          {otwarty ? <Ikona nazwa="close" rozmiar={20} /> : <Ikona nazwa="menu" rozmiar={20} />}
        </button>
      </div>
    </div>
  );
}

function Panel({
  dane,
  linkiMenu,
  kartaQuizu,
}: {
  dane: DaneNawigacji;
  linkiMenu: LinkProsty[];
  kartaQuizu: KartaQuizuMobile;
}) {
  const { sklep } = dane;
  return (
    <div className="flex flex-col gap-l border-t border-border-default px-l pt-m pb-l">
      <section aria-label={sklep.etykieta} className="flex flex-col">
        <p aria-hidden className="pb-s type-label text-text-secondary">
          {sklep.etykieta}
        </p>
        <ul>
          {sklep.kategorie.map((k) => (
            <li key={k.href}>
              <Link
                href={k.href}
                className="flex items-center justify-between border-b border-border-default py-3 text-text-primary"
              >
                <span className="type-h3">{k.etykieta}</span>
                <Ikona nazwa="arrow-right" rozmiar={20} className="text-text-secondary" />
              </Link>
            </li>
          ))}
        </ul>
        <Link href={sklep.wszystkie.href} className="self-start pt-m type-label text-text-primary">
          {sklep.wszystkie.etykieta} <span aria-hidden>→</span>
        </Link>
      </section>

      <ul className="flex flex-col">
        {linkiMenu.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="flex py-2 type-body text-text-primary">
              {l.etykieta}
            </Link>
          </li>
        ))}
      </ul>

      <Link
        href={kartaQuizu.href}
        className="flex flex-col gap-xs rounded-tile bg-surface-page p-m text-text-primary"
      >
        <span className="type-body">{kartaQuizu.tekst}</span>
        <span className="type-label text-text-accent">{kartaQuizu.cta}</span>
      </Link>
    </div>
  );
}

export function NavMobile({
  dane,
  pomoc,
  kartaQuizu,
  etykietaMenu = "Menu",
  etykietaZamknij = "Zamknij menu",
  podgladOtwarty,
  className,
}: Props) {
  const { linki, konto, zalogowany } = dane;
  const linkiMenu: LinkProsty[] = [
    ...linki,
    { etykieta: konto.etykieta, href: zalogowany ? konto.hrefZalogowany : konto.hrefGosc },
    pomoc,
  ];
  const [otwarty, ustawOtwarty] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const przyciskMenu = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (otwarty && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = "hidden";
    }
    if (!otwarty && d.open) d.close();
  }, [otwarty]);

  // Zdarzenie „close” (×, Esc, wybór linku) — przywróć scroll i fokus.
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    const poZamknieciu = () => {
      document.documentElement.style.overflow = "";
      ustawOtwarty(false);
      przyciskMenu.current?.focus();
    };
    d.addEventListener("close", poZamknieciu);
    return () => {
      d.removeEventListener("close", poZamknieciu);
      // Strona ukryta albo odmontowana (zob. useZamknijOknoPrzyUkryciu): zamknij menu, żeby
      // otwarty modal nie blokował następnej strony i nie otworzył się sam po powrocie.
      if (d.open) d.close();
      ustawOtwarty(false);
      document.documentElement.style.overflow = "";
    };
  }, []);

  const naKlikPanelu = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("a")) ustawOtwarty(false);
  };

  if (podgladOtwarty) {
    return (
      <div
        className={cn(
          "flex w-full flex-col overflow-hidden rounded-tile border border-border-default bg-surface-card",
          className,
        )}
      >
        <Pasek dane={dane} otwarty etykieta={etykietaZamknij} onPrzelacz={() => {}} />
        <Panel dane={dane} linkiMenu={linkiMenu} kartaQuizu={kartaQuizu} />
      </div>
    );
  }

  return (
    <nav aria-label="Główna" className={className}>
      <div className="overflow-hidden rounded-tile border border-border-default bg-surface-card">
        <Pasek
          dane={dane}
          otwarty={false}
          etykieta={etykietaMenu}
          onPrzelacz={() => ustawOtwarty(true)}
          przyciskRef={przyciskMenu}
        />
      </div>

      <dialog
        ref={dialog}
        aria-label={etykietaMenu}
        className="fixed inset-2 m-0 size-auto max-h-none max-w-none flex-col overflow-hidden rounded-tile border border-border-default bg-surface-card p-0 text-text-primary backdrop:bg-transparent open:flex"
      >
        <Pasek
          dane={dane}
          otwarty
          etykieta={etykietaZamknij}
          onPrzelacz={() => ustawOtwarty(false)}
          fokusNaPrzycisku
        />
        <div onClick={naKlikPanelu} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <Panel dane={dane} linkiMenu={linkiMenu} kartaQuizu={kartaQuizu} />
        </div>
      </dialog>
    </nav>
  );
}

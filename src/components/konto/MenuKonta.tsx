"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ikona } from "@/components/ikony/Ikona";
import { TEMATY_POMOCY } from "@/components/pomoc/tematy";
import { Awatar } from "@/components/procesy/Awatar";
import { MenuKontaPodpozycja, MenuKontaPozycja } from "@/components/procesy/MenuKonta";
import { MenuKontaGrupa } from "@/components/procesy/MenuKontaGrupa";
import { Plakietka } from "@/components/produkt/Plakietka";
import { wyloguj } from "@/lib/akcje/konto";
import { cn } from "@/lib/cn";

// Figma: „Kafel — menu konta” w ramkach „Zamówienia — Ślady” (1103:10567), widok admina 1137:16629,
// „Moje konto — Ślady” mobile (1135:16668 / admin 1137:16678).
// „Panel admina” tylko dla roli admin (rola z profiles, sprawdzana na serwerze) — nigdzie indziej
// w sklepie nie ma linku do /admin.

export type DaneMenuKonta = {
  imie: string | null;
  email: string;
  inicjaly: string;
  zdjecie?: string;
  admin: boolean;
};

const POZYCJE = [
  { href: "/konto/zamowienia", etykieta: "Zamówienia" },
  { href: "/konto/plan", etykieta: "Mój plan 30 dni" },
  { href: "/konto/dane", etykieta: "Dane konta" },
] as const;

function aktywnaPozycja(sciezka: string, href: string) {
  if (href === "/konto/zamowienia") return sciezka === "/konto" || sciezka.startsWith(href);
  return sciezka.startsWith(href);
}

export function Powitanie({
  dane,
  pytanie,
  className,
}: {
  dane: DaneMenuKonta;
  /** Mobile start: „Co dziś robimy?” w kolorze muted. */
  pytanie?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-m", className)}>
      <Awatar maly inicjaly={dane.inicjaly} src={dane.zdjecie} />
      <div className="flex min-w-0 flex-col">
        <p className="type-h4 text-text-primary">
          {dane.imie ? `Cześć, ${dane.imie}.` : "Cześć."}
          {pytanie && <span className="text-text-secondary"> {pytanie}</span>}
        </p>
        <p className="truncate type-body-s text-text-secondary">{dane.email}</p>
      </div>
    </div>
  );
}

const klasyLinkuTekstowego =
  "inline-flex cursor-pointer items-center py-s type-label text-text-primary underline underline-offset-4 transition-colors duration-200 hover:text-text-accent hover:no-underline";

function PrzyciskWyloguj() {
  return (
    <form action={wyloguj}>
      <button
        type="submit"
        className="flex min-h-12 w-full cursor-pointer items-center rounded-control px-m text-left type-body text-text-secondary transition-colors duration-200 hover:bg-surface-page hover:text-text-primary"
      >
        Wyloguj
      </button>
    </form>
  );
}

function PanelAdmina({ strzalka }: { strzalka?: boolean }) {
  return (
    <Link
      href="/admin"
      className="flex min-h-12 items-center gap-3 rounded-control bg-surface-inverse pr-3 pl-m type-body text-text-inverse"
    >
      <span className="min-w-0 flex-1">Panel admina</span>
      <Plakietka kolor="iskra">Admin</Plakietka>
      {strzalka && <Ikona nazwa="arrow-right" rozmiar={20} />}
    </Link>
  );
}

/** Desktop: kafel 320 px po lewej. */
export function KafelMenuKonta({ dane }: { dane: DaneMenuKonta }) {
  const sciezka = usePathname();
  const wPomocy = TEMATY_POMOCY.some((t) => t.href === sciezka);
  return (
    <nav
      aria-label="Moje konto"
      className="flex w-full flex-col gap-xl rounded-tile bg-surface-card px-l py-xl"
    >
      <Powitanie dane={dane} className="pl-s" />
      <ul className="flex flex-col gap-xs">
        {POZYCJE.map((p) => (
          <MenuKontaPozycja
            key={p.href}
            href={p.href}
            etykieta={p.etykieta}
            aktywna={aktywnaPozycja(sciezka, p.href)}
          />
        ))}
        <MenuKontaGrupa etykieta="Pomoc" rozwinieta={wPomocy}>
          {TEMATY_POMOCY.map((t) => (
            <MenuKontaPodpozycja
              key={t.href}
              href={t.href}
              etykieta={t.etykieta}
              aktywna={sciezka === t.href}
            />
          ))}
        </MenuKontaGrupa>
      </ul>
      <div className="flex flex-col gap-s border-t border-border-default pt-s">
        {dane.admin && <PanelAdmina />}
        <PrzyciskWyloguj />
      </div>
    </nav>
  );
}

function WierszListy({
  href,
  children,
  podpozycja,
}: {
  href: string;
  children: string;
  podpozycja?: boolean;
}) {
  return (
    <li>
      <Link
        href={href}
        className={cn(
          "flex w-full items-center gap-3 rounded-control pr-3 text-text-secondary transition-colors duration-200 hover:bg-surface-page hover:text-text-primary",
          podpozycja ? "min-h-10 pl-[52px] type-body-s" : "min-h-12 pl-m type-body",
        )}
      >
        <span className="min-w-0 flex-1">{children}</span>
        <Ikona nazwa="arrow-right" rozmiar={20} />
      </Link>
    </li>
  );
}

/** Mobile, strona startowa /konto: lista bez aktywnej pozycji, „Pomoc” rozwinięta. */
export function ListaMenuKonta({ admin }: { admin: boolean }) {
  return (
    <nav aria-label="Moje konto" className="rounded-tile bg-surface-card p-s">
      <ul className="flex flex-col">
        <li>
          <ul className="flex flex-col divide-y divide-border-default border-b border-border-default">
            {POZYCJE.map((p) => (
              <WierszListy key={p.href} href={p.href}>
                {p.etykieta}
              </WierszListy>
            ))}
          </ul>
        </li>
        <MenuKontaGrupa etykieta="Pomoc" rozwinieta>
          {TEMATY_POMOCY.map((t) => (
            <WierszListy key={t.href} href={t.href} podpozycja>
              {t.etykieta}
            </WierszListy>
          ))}
        </MenuKontaGrupa>
        {admin && (
          <li className="pt-s">
            <PanelAdmina strzalka />
          </li>
        )}
        <li className="mt-s border-t border-border-default pt-s">
          <PrzyciskWyloguj />
        </li>
      </ul>
    </nav>
  );
}

/** Mobile, podstrony konta: „← Moje konto” u góry (na samym /konto — nie). */
export function KafelPowrotu() {
  const sciezka = usePathname();
  if (sciezka === "/konto") return null;
  return (
    <div className="rounded-tile bg-surface-card px-l py-m md:hidden">
      <Link href="/konto" className={klasyLinkuTekstowego}>
        ← Moje konto
      </Link>
    </div>
  );
}

/** Mobile, podstrony konta: „Wyloguj” na dole. */
export function KafelWyloguj() {
  const sciezka = usePathname();
  if (sciezka === "/konto") return null;
  return (
    <form action={wyloguj} className="rounded-tile bg-surface-card p-l md:hidden">
      <button type="submit" className={klasyLinkuTekstowego}>
        Wyloguj
      </button>
    </form>
  );
}

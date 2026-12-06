"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/nawigacja/Logo";
import { MenuKontaPozycja } from "@/components/procesy/MenuKonta";
import { wyloguj } from "@/lib/akcje/konto";

// Figma: „Kafel — menu admina” (Admin — Produkty — Desktop 1127:15367, mobile 1127:15494).
// Desktop: kafel 264 px na całą wysokość — logo + „Panel admina”, Produkty / Zamówienia,
// na dole „← Wróć do sklepu” i „Wyloguj”. Mobile: logo + „Admin” + „Wyloguj” w rzędzie,
// pod spodem dwie pozycje menu obok siebie.

const POZYCJE = [
  { href: "/admin/produkty", etykieta: "Produkty" },
  { href: "/admin/zamowienia", etykieta: "Zamówienia" },
] as const;

const klasyPozycji =
  "flex min-h-12 w-full cursor-pointer items-center rounded-control px-m text-left type-body text-text-secondary transition-colors duration-200 hover:bg-surface-page hover:text-text-primary";

export function MenuAdmina() {
  const sciezka = usePathname();
  const menu = (
    <nav aria-label="Panel admina">
      <ul className="grid grid-cols-2 gap-xs md:flex md:flex-col">
        {POZYCJE.map((p) => (
          <MenuKontaPozycja
            key={p.href}
            href={p.href}
            etykieta={p.etykieta}
            aktywna={sciezka.startsWith(p.href)}
          />
        ))}
      </ul>
    </nav>
  );

  return (
    <aside className="flex shrink-0 flex-col gap-l rounded-tile bg-surface-card p-l md:sticky md:top-s md:h-[calc(100dvh-16px)] md:w-66 md:justify-between md:gap-xl md:px-l md:py-xl">
      <div className="flex flex-col gap-l md:gap-xl">
        <div className="flex items-center justify-between gap-m md:flex-col md:items-start md:gap-xs md:pl-s">
          <div className="flex items-end gap-s md:flex-col md:items-start md:gap-xs">
            <Logo wysokosc={48} />
            <p className="type-label text-text-secondary max-md:pb-1">
              <span className="md:hidden">Admin</span>
              <span className="max-md:hidden">Panel admina</span>
            </p>
          </div>
          <form action={wyloguj} className="md:hidden">
            <button
              type="submit"
              className="inline-flex min-h-8 cursor-pointer items-center type-label text-text-primary"
            >
              Wyloguj
            </button>
          </form>
        </div>
        {menu}
      </div>
      <ul className="flex flex-col gap-xs border-t border-border-default pt-s max-md:hidden">
        <li>
          <Link href="/" className={klasyPozycji}>
            ← Wróć do sklepu
          </Link>
        </li>
        <li>
          <form action={wyloguj}>
            <button type="submit" className={klasyPozycji}>
              Wyloguj
            </button>
          </form>
        </li>
      </ul>
    </aside>
  );
}

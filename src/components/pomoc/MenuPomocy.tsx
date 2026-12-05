"use client";

import { usePathname } from "next/navigation";
import { MenuKontaPodpozycja, MenuKontaPozycja } from "@/components/procesy/MenuKonta";
import { MenuKontaGrupa } from "@/components/procesy/MenuKontaGrupa";
import { TEMATY_POMOCY } from "./tematy";

// Boczne menu Pomocy dla gościa (desktop). Figma: „Kafel — menu konta” w ramkach „Moje konto — Pomoc — …”
// + decyzja G (docs/decyzje.md) i „Notatki UX — Pomoc w Moim koncie” (1132:17223, pkt 03):
// bez powitania i pozycji konta — tylko grupa „Pomoc” (rozwinięta, aktywna podpozycja z kropką)
// i „Zaloguj się” w miejscu „Wyloguj”. Wersja z kontem — KafelMenuKonta (components/konto).

export function MenuPomocy() {
  const sciezka = usePathname();
  return (
    <nav
      aria-label="Pomoc"
      className="flex w-full flex-col gap-xl rounded-tile bg-surface-card px-l py-xl"
    >
      <ul className="flex flex-col gap-xs">
        <MenuKontaGrupa etykieta="Pomoc" rozwinieta>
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
      <ul className="flex flex-col border-t border-border-default pt-s">
        <MenuKontaPozycja href="/logowanie" etykieta="Zaloguj się" />
      </ul>
    </nav>
  );
}

import Link from "next/link";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Menu konta — pozycja” (1100:629) i „Menu konta — podpozycja” (1132:16772).
// Pozycja: min. 48 px. Aktywna: tło Beton + pomarańczowa kropka (aria-current="page").
// Podpozycja: wcięta pod etykietą grupy, min. 40 px, aktywna jak pozycja.
// Desktop: pionowa lista w kaflu po lewej. Mobile: przewijany poziomo rząd pod powitaniem
// (układ listy należy do ekranu Moje konto). Oba komponenty to <li> — wstaw je do <ul>.
// Grupa (rozwijana) — MenuKontaGrupa.tsx.

function Kropka() {
  return <span aria-hidden className="size-1.5 shrink-0 rounded-pill bg-action-primary" />;
}

type Props = {
  href: string;
  etykieta: string;
  aktywna?: boolean;
  className?: string;
};

export function MenuKontaPozycja({ href, etykieta, aktywna, className }: Props) {
  return (
    <li className={cn("flex", className)}>
      <Link
        href={href}
        aria-current={aktywna ? "page" : undefined}
        className={cn(
          "flex min-h-12 w-full items-center gap-3 rounded-control px-m type-body whitespace-nowrap transition-colors duration-200",
          aktywna
            ? "bg-surface-page text-text-primary"
            : "text-text-secondary hover:bg-surface-page hover:text-text-primary",
        )}
      >
        {aktywna && <Kropka />}
        {etykieta}
      </Link>
    </li>
  );
}

export function MenuKontaPodpozycja({ href, etykieta, aktywna, className }: Props) {
  return (
    <li className={cn("flex", className)}>
      <Link
        href={href}
        aria-current={aktywna ? "page" : undefined}
        className={cn(
          "flex min-h-10 w-full items-center gap-3 rounded-control pr-3 type-body-s whitespace-nowrap transition-colors duration-200",
          // Wcięcie 52 px = 34 px + kropka 6 px + odstęp 12 px (tekst w jednej linii w obu stanach).
          aktywna
            ? "bg-surface-page pl-[34px] text-text-primary"
            : "pl-[52px] text-text-secondary hover:bg-surface-page hover:text-text-primary",
        )}
      >
        {aktywna && <Kropka />}
        {etykieta}
      </Link>
    </li>
  );
}

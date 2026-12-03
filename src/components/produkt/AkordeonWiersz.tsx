"use client";

import { useId, useState, type ReactNode } from "react";
import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Akordeon — wiersz” (1068:469).
// Nagłówek H4 + chevron 24, cały nagłówek to <button aria-expanded>. Otwarty: treść w slocie
// (wiersze klucz–wartość albo tekst). Animacja wysokości 200 ms (grid-template-rows).
// Wiele sekcji może być otwartych. Tytuł zawija się do kolejnej linii.

type Props = {
  tytul: string;
  children: ReactNode;
  domyslnieOtwarty?: boolean;
  /** Poziom nagłówka, w którym siedzi przycisk. Domyślnie h3. */
  poziom?: 2 | 3 | 4;
  className?: string;
};

export function AkordeonWiersz({
  tytul,
  children,
  domyslnieOtwarty = false,
  poziom = 3,
  className,
}: Props) {
  const [otwarty, ustawOtwarty] = useState(domyslnieOtwarty);
  const id = useId();
  const Naglowek = `h${poziom}` as const;

  return (
    <div className={cn("w-full border-t border-border-default", className)}>
      <Naglowek className="type-h4">
        <button
          type="button"
          id={`${id}-przycisk`}
          aria-expanded={otwarty}
          aria-controls={`${id}-tresc`}
          onClick={() => ustawOtwarty(!otwarty)}
          className="flex w-full cursor-pointer items-start justify-between gap-m py-m text-left text-text-primary"
        >
          <span className="min-w-0 flex-1">{tytul}</span>
          <Ikona
            nazwa="chevron-down"
            rozmiar={24}
            className={cn(
              "mt-1 shrink-0 transition-transform duration-200",
              otwarty && "rotate-180",
            )}
          />
        </button>
      </Naglowek>
      <div
        id={`${id}-tresc`}
        role="region"
        aria-labelledby={`${id}-przycisk`}
        inert={!otwarty}
        className={cn(
          "grid transition-[grid-template-rows] duration-200 ease-out",
          otwarty ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="pb-m type-body">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** Treść akordeonu: wiersze klucz–wartość (np. specyfikacja PDP). */
export function ListaSpecyfikacji({ pary }: { pary: [klucz: string, wartosc: string][] }) {
  return (
    <dl className="flex flex-col gap-s">
      {pary.map(([klucz, wartosc]) => (
        <div key={klucz} className="flex items-start justify-between gap-m">
          <dt className="text-text-secondary">{klucz}</dt>
          <dd className="text-right text-text-primary">{wartosc}</dd>
        </div>
      ))}
    </dl>
  );
}

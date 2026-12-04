import type { ReactNode } from "react";
import { Okruszki } from "@/components/nawigacja/Okruszki";
import { PrzelacznikTematu } from "./PrzelacznikTematu";

// Figma: „Kafel — nagłówek” w ramkach „Moje konto — Pomoc — …”.
// Desktop: okruszki „Strona główna / Pomoc / <strona>”, H1 (druga część muted), lead Body L, meta.
// Mobile: bez okruszków i bez „← Moje konto” (gość), H1 w rozmiarze H2 mobile (32/40 jak w Figmie),
// pod leadem przełącznik „Temat pomocy”, potem meta. `dodatki` = np. wyszukiwarka FAQ (pod przełącznikiem).

type Props = {
  biezaca: string;
  tytul: string;
  tytulMuted: string;
  lead: string;
  /** Np. „Ostatnia aktualizacja: 1 grudnia 2026”. */
  meta?: string;
  dodatki?: ReactNode;
};

export function NaglowekPomocy({ biezaca, tytul, tytulMuted, lead, meta, dodatki }: Props) {
  return (
    <header className="flex w-full flex-col gap-l rounded-tile bg-surface-card px-l py-xl md:p-2xl">
      <Okruszki
        sciezka={[
          { etykieta: "Strona główna", href: "/" },
          { etykieta: "Pomoc", href: "/pomoc/dostawa" },
        ]}
        biezaca={biezaca}
        className="hidden md:block"
      />
      <h1 className="type-h2 text-text-primary md:type-h1">
        {tytul} <span className="text-text-muted">{tytulMuted}</span>
      </h1>
      <p className="type-body-l text-text-secondary">{lead}</p>
      <PrzelacznikTematu />
      {meta && <p className="type-label text-text-secondary">{meta}</p>}
      {dodatki}
    </header>
  );
}

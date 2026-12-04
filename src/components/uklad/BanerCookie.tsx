"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { odczytajZgode, zapiszZgode, type Zgoda } from "@/lib/zgoda";

// Figma (Analiza inspiracji UI): „Mały pasek na dole, „Odrzuć” na równi z „Akceptuj”.”
// Teksty robocze, zaakceptowane w fazie 3 (docs/decyzje.md G). Oba przyciski w tym samym wariancie.

export function BanerCookie() {
  const [widoczny, ustawWidoczny] = useState(false);

  useEffect(() => {
    // Stan zależy od ciasteczka przeglądarki — znany dopiero po hydratacji.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    ustawWidoczny(odczytajZgode(document.cookie) === null);
  }, []);

  if (!widoczny) return null;

  const wybierz = (zgoda: Zgoda) => {
    zapiszZgode(zgoda);
    ustawWidoczny(false);
  };

  return (
    <section
      aria-label="Pliki cookie"
      className="fixed inset-x-s bottom-s z-50 flex flex-col gap-m rounded-tile border border-border-default bg-surface-card p-m shadow-lg md:left-auto md:max-w-[560px] md:flex-row md:items-center"
    >
      <p className="type-body-s text-text-primary">
        Używamy plików cookie do analityki — tylko jeśli się zgodzisz. Szczegóły w{" "}
        <Link href="/polityka-prywatnosci#cookie" className="underline underline-offset-2">
          polityce prywatności
        </Link>
        .
      </p>
      <div className="flex shrink-0 gap-s">
        <ButtonSplit wariant="ciemny" onClick={() => wybierz("odrzucona")}>
          Odrzuć
        </ButtonSplit>
        <ButtonSplit wariant="ciemny" onClick={() => wybierz("analityka")}>
          Akceptuj
        </ButtonSplit>
      </div>
    </section>
  );
}

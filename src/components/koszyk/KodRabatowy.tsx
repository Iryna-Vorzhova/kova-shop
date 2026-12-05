"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import {
  Etykieta,
  KomunikatPola,
  klasyRamki,
  klasyTekstu,
  opisPola,
} from "@/components/formularze/wspolne";
import { sprawdzKodRabatowy } from "@/lib/akcje/koszyk";
import { cn } from "@/lib/cn";

// „+ Mam kod rabatowy” (notatka UX: pole schowane pod linkiem). Rozwija pole tylko na kliknięcie.
// Etykieta „Kod rabatowy”, przycisk „Użyj” i komunikaty — robocze (Figma pokazuje tylko link).

export function KodRabatowy() {
  const [otwarte, ustawOtwarte] = useState(false);
  const [stan, sprawdz, trwa] = useActionState(sprawdzKodRabatowy, null);
  const pole = useRef<HTMLInputElement>(null);
  const id = useId();
  const { idPodpowiedzi, idBledu, describedBy } = opisPola(id, undefined, stan?.komunikat);

  useEffect(() => {
    if (otwarte) pole.current?.focus();
  }, [otwarte]);

  if (!otwarte) {
    return (
      <button
        type="button"
        aria-expanded={false}
        onClick={() => ustawOtwarte(true)}
        className="cursor-pointer self-start py-s type-label text-text-primary underline transition-colors duration-200 hover:text-text-accent hover:no-underline"
      >
        + Mam kod rabatowy
      </button>
    );
  }

  return (
    <form action={sprawdz} className="flex flex-col gap-s">
      <Etykieta htmlFor={id}>Kod rabatowy</Etykieta>
      <div className="flex gap-s">
        <input
          ref={pole}
          id={id}
          name="kod"
          autoComplete="off"
          aria-invalid={stan?.komunikat ? true : undefined}
          aria-describedby={describedBy}
          className={cn(klasyRamki({ blad: !!stan?.komunikat }), klasyTekstu, "h-12 min-w-0 px-m")}
        />
        <button
          type="submit"
          disabled={trwa}
          className="h-12 shrink-0 cursor-pointer rounded-control border border-border-default bg-surface-card px-m type-label text-text-primary transition-colors duration-200 hover:border-border-strong disabled:cursor-wait"
        >
          Użyj
        </button>
      </div>
      <KomunikatPola idPodpowiedzi={idPodpowiedzi} idBledu={idBledu} blad={stan?.komunikat} />
    </form>
  );
}

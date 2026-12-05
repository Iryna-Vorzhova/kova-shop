"use client";

import { useActionState, useEffect, useState } from "react";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { ogloszZmianeKoszyka } from "@/components/uklad/useLiczbaKoszyka";
import { MiniKoszyk } from "@/components/koszyk/MiniKoszyk";
import { dodajDoKoszyka, type PodgladDodania } from "@/lib/akcje/koszyk";
import { cn } from "@/lib/cn";

// „Dodaj 12 kg do koszyka · 429 zł” na wyniku doboru wagi (ta sama akcja co na stronie produktu).

export function DodajWage({
  wariant,
  etykieta,
  niedostepny,
}: {
  wariant: string;
  etykieta: string;
  niedostepny?: boolean;
}) {
  const [wynik, dodaj, trwa] = useActionState(dodajDoKoszyka, null);
  const [zamkniety, ustawZamkniety] = useState<string | null>(null);
  useEffect(() => {
    if (wynik?.status === "ok") ogloszZmianeKoszyka();
  }, [wynik]);
  const podglad: PodgladDodania | null =
    wynik?.status === "ok" && wynik.podglad && wynik.podglad.znacznik !== zamkniety
      ? wynik.podglad
      : null;

  return (
    <form action={dodaj} className="flex w-full flex-col gap-s md:w-auto">
      <input type="hidden" name="wariant" value={wariant} />
      <input type="hidden" name="ilosc" value={1} />
      <ButtonSplit type="submit" disabled={niedostepny || trwa} pelnaSzerokosc>
        {etykieta}
      </ButtonSplit>
      <p
        aria-live="polite"
        className={cn(
          "type-body-s empty:hidden",
          wynik?.status === "blad" ? "text-feedback-error-text" : "text-feedback-success-text",
        )}
      >
        {wynik?.komunikat}
      </p>
      <MiniKoszyk podglad={podglad} onZamknij={() => ustawZamkniety(podglad?.znacznik ?? null)} />
    </form>
  );
}

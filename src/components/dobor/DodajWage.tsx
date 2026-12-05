"use client";

import { useActionState, useEffect } from "react";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { ogloszZmianeKoszyka } from "@/components/uklad/useLiczbaKoszyka";
import { dodajDoKoszyka } from "@/lib/akcje/koszyk";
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
  useEffect(() => {
    if (wynik?.status === "ok") ogloszZmianeKoszyka();
  }, [wynik]);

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
    </form>
  );
}

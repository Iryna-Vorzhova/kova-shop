"use client";

import { useActionState } from "react";
import { FormularzNewslettera } from "@/components/formularze/FormularzNewslettera";
import { zapiszNewsletter, type StanNewslettera } from "@/lib/akcje/newsletter";

const start: StanNewslettera = { status: "start" };

/** Formularz newslettera w stopce, podpięty do akcji serwera. */
export function NewsletterStopki() {
  const [stan, akcja, wysylanie] = useActionState(zapiszNewsletter, start);
  return (
    <div className="flex flex-col gap-s">
      <FormularzNewslettera
        action={akcja}
        label="Twój e-mail"
        przycisk="Zapisz się"
        disabled={wysylanie}
        blad={stan.status === "blad" ? stan.komunikat : undefined}
      />
      <p aria-live="polite" className="type-body-s text-text-inverse empty:hidden">
        {stan.status === "ok" ? stan.komunikat : ""}
      </p>
    </div>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { Komunikat } from "@/components/formularze/Komunikat";
import { FormularzNowegoHasla } from "@/components/konto/FormularzResetu";
import { KafelAuth, TytulAuth } from "@/components/konto/KafelAuth";
import { LinkTekstowy } from "@/components/nawigacja/LinkTekstowy";
import { pobierzUzytkownika } from "@/lib/konto/sesja";
import { KOMUNIKATY_KONTA as K } from "@/lib/konto/teksty";

export const metadata: Metadata = { title: "Ustaw nowe hasło", robots: { index: false } };

// Tu trafia się z linku w mailu (/auth/potwierdz ustawia sesję). Bez sesji — link wygasł.
async function Tresc() {
  if (!(await pobierzUzytkownika())) {
    return (
      <>
        <Komunikat typ="blad" tytul={K.linkWygasl.tytul} opis={K.linkWygasl.opis} />
        <LinkTekstowy href="/reset-hasla" className="self-start">
          Wyślij nowy link →
        </LinkTekstowy>
      </>
    );
  }
  return <FormularzNowegoHasla />;
}

export default function NoweHaslo() {
  return (
    <KafelAuth>
      <TytulAuth pierwsze="Ustaw nowe hasło." drugie="I wracaj do treningu." />
      <Suspense fallback={<div className="h-80" aria-busy />}>
        <Tresc />
      </Suspense>
    </KafelAuth>
  );
}

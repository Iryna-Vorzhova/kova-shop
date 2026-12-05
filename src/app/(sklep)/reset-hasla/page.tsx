import type { Metadata } from "next";
import { FormularzResetu } from "@/components/konto/FormularzResetu";
import { KafelAuth, TytulAuth } from "@/components/konto/KafelAuth";
import { LinkTekstowy } from "@/components/nawigacja/LinkTekstowy";

export const metadata: Metadata = { title: "Nie pamiętasz hasła?", robots: { index: false } };

export default function ResetHasla() {
  return (
    <KafelAuth>
      <LinkTekstowy href="/logowanie" className="self-start">
        ← Wróć do logowania
      </LinkTekstowy>
      <div className="flex flex-col gap-m">
        <TytulAuth pierwsze="Nie pamiętasz hasła?" drugie="Zdarza się." />
        <p className="type-body-l text-text-secondary">
          Wpisz e-mail, a wyślemy ci link do ustawienia nowego hasła.
        </p>
      </div>
      <FormularzResetu />
    </KafelAuth>
  );
}

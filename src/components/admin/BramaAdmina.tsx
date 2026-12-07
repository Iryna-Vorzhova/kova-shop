import type { ReactNode } from "react";
import { Komunikat } from "@/components/formularze/Komunikat";
import { TytulAuth } from "@/components/konto/KafelAuth";
import { Logo } from "@/components/nawigacja/Logo";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { FormularzLogowaniaAdmina } from "./FormularzLogowaniaAdmina";

// Figma: „Admin — Logowanie” (1127:15234 / mobile 1127:15272) i „Admin — Brak dostępu”
// (1127:15310 / 1127:15338). Kafel 480 px na środku, padding 48, odstępy 32.

function KafelBramy({ children }: { children: ReactNode }) {
  return (
    <main id="tresc" className="flex flex-1 items-center justify-center p-s">
      <div className="flex w-full max-w-120 flex-col gap-xl rounded-tile bg-surface-card p-l md:p-3xl">
        <div className="flex items-center gap-s">
          <Logo wysokosc={48} />
          <span className="type-label text-text-secondary">· Panel admina</span>
        </div>
        {children}
      </div>
    </main>
  );
}

export function LogowanieAdmina() {
  return (
    <KafelBramy>
      <TytulAuth pierwsze="Zaloguj się." drugie="Tylko dla zespołu." />
      <FormularzLogowaniaAdmina />
      <p className="type-body-s text-text-secondary">
        Ten sam formularz co dla klientów. Wejdziesz tylko z rolą admin.
      </p>
    </KafelBramy>
  );
}

export function BrakDostepu() {
  return (
    <KafelBramy>
      <TytulAuth pierwsze="Nie masz dostępu." drugie="Jeszcze." />
      <Komunikat
        typ="blad"
        tytul="To konto nie ma roli admin."
        opis="Jeśli to pomyłka, napisz do osoby, która zarządza sklepem."
      />
      <ButtonSplit href="/" wariant="secondary" pelnaSzerokosc>
        Wróć do sklepu
      </ButtonSplit>
    </KafelBramy>
  );
}

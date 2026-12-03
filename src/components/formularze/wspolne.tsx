import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

// Wspólne klocki pól formularzy (📒UI KIT → Formularze).
// Stany pola wg „Pole tekstowe” (1068:487):
// default: Kreda + obrys border/default 1 px; focus: obrys 2 px border/strong;
// błąd: tło i obrys 2 px feedback/error; disabled: tło action/disabled.
// Obrys 2 px = border 1 px + ring inset 1 px (bez skoku układu).

/** Klasy ramki pola. `wewnatrz` = ramka jest wrapperem (focus-within), a nie samym inputem. */
export function klasyRamki({ blad, wewnatrz }: { blad?: boolean; wewnatrz?: boolean }) {
  return cn(
    "w-full rounded-control border transition-colors duration-200",
    blad
      ? "border-feedback-error-border bg-feedback-error-surface ring-1 ring-feedback-error-border ring-inset"
      : cn(
          "border-border-default bg-surface-card",
          wewnatrz
            ? "focus-within:border-border-strong focus-within:ring-1 focus-within:ring-border-strong focus-within:ring-inset"
            : "focus:border-border-strong focus:ring-1 focus:ring-border-strong focus:ring-inset",
        ),
  );
}

/** Tekst w polu: Body, placeholder muted, bez domyślnego obrysu (fokus pokazuje ramka). */
export const klasyTekstu =
  "type-body text-text-primary placeholder:text-text-muted focus-visible:outline-none disabled:cursor-not-allowed disabled:text-text-muted";

/** Identyfikatory komunikatów pod polem i wartość aria-describedby. */
export function opisPola(id: string, podpowiedz?: ReactNode, blad?: ReactNode) {
  const idPodpowiedzi = `${id}-podpowiedz`;
  const idBledu = `${id}-blad`;
  return {
    idPodpowiedzi,
    idBledu,
    describedBy: blad ? idBledu : podpowiedz ? idPodpowiedzi : undefined,
  };
}

/** Etykieta Label nad polem — zawsze widoczna. */
export function Etykieta({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="type-label text-text-secondary">
      {children}
    </label>
  );
}

/** Komunikat pod polem: błąd (feedback/error/text) zastępuje podpowiedź (text/secondary). */
export function KomunikatPola({
  idPodpowiedzi,
  idBledu,
  podpowiedz,
  blad,
}: {
  idPodpowiedzi: string;
  idBledu: string;
  podpowiedz?: ReactNode;
  blad?: ReactNode;
}) {
  if (blad) {
    return (
      <p id={idBledu} className="type-body-s text-feedback-error-text">
        {blad}
      </p>
    );
  }
  if (podpowiedz) {
    return (
      <p id={idPodpowiedzi} className="type-body-s text-text-secondary">
        {podpowiedz}
      </p>
    );
  }
  return null;
}

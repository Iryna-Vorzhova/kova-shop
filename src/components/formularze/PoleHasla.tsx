"use client";

import Link from "next/link";
import { useId, useState, type ComponentProps, type ReactNode } from "react";
import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";
import { useBladPola } from "./useBladPola";
import { Etykieta, KomunikatPola, klasyRamki, klasyTekstu, opisPola } from "./wspolne";

// Figma: 📒UI KIT → „Pole hasła” (1092:646).
// Przycisk „pokaż hasło” (oko, aria-label „Pokaż hasło”) w polu 48 px.
// Link „Nie pamiętasz hasła?” obok etykiety — opcjonalny. Komunikat pod polem: podpowiedź albo błąd.
// Nie blokujemy wklejania (menedżery haseł).

type Props = Omit<ComponentProps<"input">, "children" | "type"> & {
  label: ReactNode;
  podpowiedz?: ReactNode;
  blad?: ReactNode;
  /** Link „Nie pamiętasz hasła?” — bez niego link jest ukryty. */
  linkPrzypomnienia?: { href: string; tekst: ReactNode };
  /** aria-label przycisku z okiem. */
  etykietaPokaz?: string;
};

export function PoleHasla({
  label,
  podpowiedz,
  blad: bladZProps,
  linkPrzypomnienia,
  etykietaPokaz = "Pokaż hasło",
  id,
  onChange,
  className,
  disabled,
  ...inputProps
}: Props) {
  const autoId = useId();
  const { blad, onChange: przyZmianie } = useBladPola<HTMLInputElement>(bladZProps, onChange);
  const poleId = id ?? autoId;
  const { idPodpowiedzi, idBledu, describedBy } = opisPola(poleId, podpowiedz, blad);
  const [widoczne, setWidoczne] = useState(false);

  return (
    <div className={cn("flex w-full flex-col items-start gap-s", className)}>
      <div className="flex w-full items-start justify-between gap-m">
        <Etykieta htmlFor={poleId}>{label}</Etykieta>
        {linkPrzypomnienia && (
          <Link
            href={linkPrzypomnienia.href}
            className="type-label text-text-primary underline decoration-from-font underline-offset-2"
          >
            {linkPrzypomnienia.tekst}
          </Link>
        )}
      </div>
      <div
        className={cn(
          klasyRamki({ blad: !!blad, wewnatrz: true }),
          "flex h-12 items-center gap-s pr-s pl-m has-disabled:bg-action-disabled",
        )}
      >
        <input
          {...inputProps}
          onChange={przyZmianie}
          id={poleId}
          type={widoczne ? "text" : "password"}
          disabled={disabled}
          aria-invalid={blad ? true : undefined}
          aria-describedby={describedBy}
          className={cn(klasyTekstu, "h-full min-w-0 flex-1 bg-transparent")}
        />
        <button
          type="button"
          aria-label={etykietaPokaz}
          aria-pressed={widoczne}
          aria-controls={poleId}
          disabled={disabled}
          onClick={() => setWidoczne((w) => !w)}
          className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-control text-text-secondary transition-colors duration-200 hover:text-text-primary disabled:cursor-not-allowed disabled:text-text-muted aria-pressed:text-text-primary"
        >
          <Ikona nazwa="visibility" rozmiar={20} />
        </button>
      </div>
      <KomunikatPola
        idPodpowiedzi={idPodpowiedzi}
        idBledu={idBledu}
        podpowiedz={podpowiedz}
        blad={blad}
      />
    </div>
  );
}

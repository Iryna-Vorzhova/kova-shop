"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useBladPola } from "./useBladPola";
import { Etykieta, KomunikatPola, klasyRamki, klasyTekstu, opisPola } from "./wspolne";

// Figma: 📒UI KIT → „Pole tekstowe” (1068:487).
// Etykieta Label nad polem (zawsze widoczna), pole 48 px, promień 4.
// Focus: obrys 2 px border/strong. Błąd: tło i obrys feedback/error + komunikat pod polem
// (aria-describedby). Disabled: tło action/disabled. Na Żeliwie: Formularz newslettera.

type Props = Omit<ComponentProps<"input">, "children"> & {
  label: ReactNode;
  podpowiedz?: ReactNode;
  /** Treść błędu. Ustawia aria-invalid i zastępuje podpowiedź. */
  blad?: ReactNode;
};

export function PoleTekstowe({
  label,
  podpowiedz,
  blad: bladZProps,
  id,
  onChange,
  className,
  type = "text",
  ...inputProps
}: Props) {
  const autoId = useId();
  const { blad, onChange: przyZmianie } = useBladPola<HTMLInputElement>(bladZProps, onChange);
  const poleId = id ?? autoId;
  const { idPodpowiedzi, idBledu, describedBy } = opisPola(poleId, podpowiedz, blad);

  return (
    <div className={cn("flex w-full flex-col items-start gap-s", className)}>
      <Etykieta htmlFor={poleId}>{label}</Etykieta>
      <input
        {...inputProps}
        onChange={przyZmianie}
        id={poleId}
        type={type}
        aria-invalid={blad ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          klasyRamki({ blad: !!blad }),
          klasyTekstu,
          "h-12 px-m disabled:bg-action-disabled",
        )}
      />
      <KomunikatPola
        idPodpowiedzi={idPodpowiedzi}
        idBledu={idBledu}
        podpowiedz={podpowiedz}
        blad={blad}
      />
    </div>
  );
}

"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";
import { useBladPola } from "./useBladPola";
import { Etykieta, KomunikatPola, klasyRamki, opisPola } from "./wspolne";

// Figma: 📒UI KIT → „Lista rozwijana” (1126:645).
// Natywny <select>: etykieta nad polem, wartość, chevron. Wysokość 48 px.
// Default / Focus (obrys 2 px) / Disabled (tło surface/page, tekst i chevron muted).

type Props = ComponentProps<"select"> & {
  label: ReactNode;
  podpowiedz?: ReactNode;
  blad?: ReactNode;
};

export function ListaRozwijana({
  label,
  podpowiedz,
  blad: bladZProps,
  id,
  onChange,
  className,
  children,
  ...selectProps
}: Props) {
  const autoId = useId();
  const { blad, onChange: przyZmianie } = useBladPola<HTMLSelectElement>(bladZProps, onChange);
  const poleId = id ?? autoId;
  const { idPodpowiedzi, idBledu, describedBy } = opisPola(poleId, podpowiedz, blad);

  return (
    <div className={cn("flex w-full flex-col items-start gap-s", className)}>
      <Etykieta htmlFor={poleId}>{label}</Etykieta>
      <div className="group relative w-full">
        <select
          {...selectProps}
          onChange={przyZmianie}
          id={poleId}
          aria-invalid={blad ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            klasyRamki({ blad: !!blad }),
            "h-12 cursor-pointer appearance-none pr-10 pl-m type-body text-text-primary focus-visible:outline-none",
            "disabled:cursor-not-allowed disabled:bg-surface-page disabled:text-text-muted",
          )}
        >
          {children}
        </select>
        <Ikona
          nazwa="chevron-down"
          rozmiar={20}
          className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-text-primary group-has-disabled:text-text-muted"
        />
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

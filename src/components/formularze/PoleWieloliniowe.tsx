import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Etykieta, KomunikatPola, klasyRamki, klasyTekstu, opisPola } from "./wspolne";

// Figma: 📒UI KIT → „Pole wieloliniowe” (1105:645).
// Textarea, min. 160 px wysokości, rośnie z treścią (field-sizing: content).
// Etykieta nad polem, podpowiedź/błąd pod polem. Stany jak w Polu tekstowym.

type Props = Omit<ComponentProps<"textarea">, "children"> & {
  label: ReactNode;
  podpowiedz?: ReactNode;
  blad?: ReactNode;
};

export function PoleWieloliniowe({ label, podpowiedz, blad, id, className, ...poleProps }: Props) {
  const autoId = useId();
  const poleId = id ?? autoId;
  const { idPodpowiedzi, idBledu, describedBy } = opisPola(poleId, podpowiedz, blad);

  return (
    <div className={cn("flex w-full flex-col items-start gap-s", className)}>
      <Etykieta htmlFor={poleId}>{label}</Etykieta>
      <textarea
        {...poleProps}
        id={poleId}
        aria-invalid={blad ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          klasyRamki({ blad: !!blad }),
          klasyTekstu,
          "field-sizing-content min-h-40 resize-y px-m py-3 disabled:bg-action-disabled",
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

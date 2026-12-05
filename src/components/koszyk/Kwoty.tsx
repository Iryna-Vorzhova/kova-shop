import type { ReactNode } from "react";
import { formatujCene } from "@/lib/cena";
import { cn } from "@/lib/cn";

// Wiersze kwot i „Razem” — podsumowanie koszyka (1073:5575) i „Twoje zamówienie” w kasie (1079:6957).

export function WierszKwoty({ etykieta, wartosc }: { etykieta: ReactNode; wartosc: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-m type-body">
      <dt className="text-text-secondary">{etykieta}</dt>
      <dd className="text-right text-text-primary">{wartosc}</dd>
    </div>
  );
}

export function Razem({
  kwota,
  dopisek,
  className,
}: {
  kwota: number;
  dopisek: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-l border-t border-border-default pt-l", className)}>
      <p className="flex items-baseline justify-between gap-m">
        <span className="type-h4 text-text-primary">Razem</span>
        <span className="type-h3 text-text-primary">{formatujCene(kwota)}</span>
      </p>
      <p className="type-body-s text-text-secondary">{dopisek}</p>
    </div>
  );
}

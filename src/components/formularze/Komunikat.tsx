import type { ReactNode } from "react";
import { Ikona, type NazwaIkony } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Komunikat” (1078:715).
// Komunikat w treści strony (nie toast): Błąd / Sukces / Info. Ikona 20 + tytuł + jedno zdanie,
// co zrobić dalej. role="alert" dla błędu. Pokazujemy przy elemencie, którego dotyczy.

export type TypKomunikatu = "blad" | "sukces" | "info";

const wyglad: Record<TypKomunikatu, { ramka: string; ikona: NazwaIkony; kolorIkony: string }> = {
  blad: {
    ramka: "bg-feedback-error-surface border border-feedback-error-border",
    ikona: "error",
    kolorIkony: "text-feedback-error-text",
  },
  sukces: {
    ramka: "bg-feedback-success-surface",
    ikona: "check-circle-outline",
    kolorIkony: "text-feedback-success-text",
  },
  info: {
    ramka: "bg-feedback-warning-surface",
    ikona: "error",
    kolorIkony: "text-feedback-warning-text",
  },
};

export function Komunikat({
  typ,
  tytul,
  opis,
  className,
}: {
  typ: TypKomunikatu;
  tytul: ReactNode;
  opis?: ReactNode;
  className?: string;
}) {
  const w = wyglad[typ];
  return (
    <div
      role={typ === "blad" ? "alert" : undefined}
      className={cn("flex w-full items-start gap-3 rounded-control p-m", w.ramka, className)}
    >
      <Ikona nazwa={w.ikona} rozmiar={20} className={cn("mt-0.5 shrink-0", w.kolorIkony)} />
      <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
        <p className="type-body text-text-primary">{tytul}</p>
        {opis && <p className="type-body-s text-text-secondary">{opis}</p>}
      </div>
    </div>
  );
}

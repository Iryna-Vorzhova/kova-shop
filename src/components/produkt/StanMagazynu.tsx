import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Stan magazynu” (1068:520).
// Kropka 8 px w kolorze feedback + tekst Body S. Pod ceną w kaflu zakupu PDP.
// Niedostępny: przycisk zmienia się na „Powiadom o dostępności” (robi to rodzic).

export type Dostepnosc = "dostepny" | "niski" | "niedostepny";

const kropka: Record<Dostepnosc, string> = {
  dostepny: "bg-feedback-success-text",
  niski: "bg-feedback-warning-text",
  niedostepny: "bg-feedback-error-text",
};

export function StanMagazynu({
  stan,
  children,
  className,
}: {
  stan: Dostepnosc;
  children: string;
  className?: string;
}) {
  return (
    <p className={cn("flex items-center gap-s type-body-s text-text-primary", className)}>
      <span aria-hidden className={cn("size-2 shrink-0 rounded-pill", kropka[stan])} />
      {children}
    </p>
  );
}

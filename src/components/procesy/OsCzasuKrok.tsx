import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";
import { dataIso, formatujDzien } from "./zamowienie";

// Figma: 📒UI KIT → „Oś czasu — krok” (1087:8026), stany Zrobione / Teraz / Później.
// Zrobione: ✓ na Żeliwie. Teraz: Iskra + kropka, data w kolorze akcentu. Później: pusty obrys.
// „Pokaż linię” wyłącz w ostatnim kroku. Daty zawsze konkretne.
// Element <li> — układaj kroki w <ol>.

export type StanOsiCzasu = "zrobione" | "teraz" | "pozniej";

type Props = {
  stan: StanOsiCzasu;
  data: Date;
  /** Np. „Dziś” → „Dziś, czwartek 3 grudnia”. */
  przedrostek?: string;
  /** Własny opis dnia zamiast daty, np. „Dziś do 18:00” (data zostaje w atrybucie dateTime). */
  kiedy?: string;
  tytul: string;
  opis?: string;
  pokazLinie?: boolean;
  className?: string;
};

export function OsCzasuKrok({
  stan,
  data,
  przedrostek,
  kiedy,
  tytul,
  opis,
  pokazLinie = true,
  className,
}: Props) {
  const dzien = formatujDzien(data);
  return (
    <li
      aria-current={stan === "teraz" ? "step" : undefined}
      className={cn("flex w-full items-stretch gap-m", className)}
    >
      <div aria-hidden className="flex shrink-0 flex-col items-center gap-xs">
        <span
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-pill",
            stan === "zrobione" && "bg-surface-inverse text-text-inverse",
            stan === "teraz" && "bg-surface-accent",
            stan === "pozniej" && "border-[1.5px] border-border-strong",
          )}
        >
          {stan === "zrobione" && <Ikona nazwa="check" rozmiar={16} />}
          {stan === "teraz" && <span className="size-2 rounded-pill bg-surface-inverse" />}
        </span>
        {pokazLinie && (
          <span
            className={cn(
              "min-h-px w-px flex-1",
              stan === "zrobione" ? "bg-surface-inverse" : "bg-border-default",
            )}
          />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-xs pb-l">
        <p
          className={cn(
            "type-label",
            stan === "teraz" ? "text-text-accent" : "text-text-secondary",
          )}
        >
          <time dateTime={dataIso(data)}>
            {kiedy ?? (przedrostek ? `${przedrostek}, ${dzien}` : dzien)}
          </time>
        </p>
        <p
          className={cn(
            "type-h4",
            stan === "pozniej" ? "text-text-secondary" : "text-text-primary",
          )}
        >
          {tytul}
        </p>
        {opis && <p className="type-body text-text-secondary">{opis}</p>}
      </div>
    </li>
  );
}

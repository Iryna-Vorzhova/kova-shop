import { Ikona } from "@/components/ikony/Ikona";

// Figma: „Oś czasu — krok” (1087:8026) w stanie „Zrobione”, z „Kiedy” = „Krok 1…3” zamiast daty.
// Komponent OsCzasuKrok z fazy 1 przyjmuje tylko datę (Date), więc kroki gwarancji składamy tutaj
// tym samym układem (✓ na Żeliwie, linia, Label + H4 + Body). Ostatni krok bez linii.

export type KrokZgloszenia = { kiedy: string; tytul: string; opis: string };

export function KrokiZgloszenia({ kroki }: { kroki: KrokZgloszenia[] }) {
  return (
    <ol className="flex w-full min-w-0 flex-1 flex-col">
      {kroki.map((k, i) => (
        <li key={k.kiedy} className="flex w-full items-stretch gap-m">
          <div aria-hidden className="flex shrink-0 flex-col items-center gap-xs">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-pill bg-surface-inverse text-text-inverse">
              <Ikona nazwa="check" rozmiar={16} />
            </span>
            {i < kroki.length - 1 && <span className="min-h-px w-px flex-1 bg-surface-inverse" />}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-xs pb-l">
            <p className="type-label text-text-secondary">{k.kiedy}</p>
            <h3 className="type-h4 text-text-primary">{k.tytul}</h3>
            <p className="type-body text-text-secondary">{k.opis}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

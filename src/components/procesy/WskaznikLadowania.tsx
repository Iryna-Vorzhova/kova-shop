import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Wskaźnik ładowania” (1068:499).
// Spinner 48 px: tor progress/track + łuk Iskra (3/4 koła), obrót 1 s liniowo w pętli.
// Zawsze z tekstem obok (co się dzieje). prefers-reduced-motion: pulsowanie krycia zamiast obrotu.
// aria-live="polite" — tekst jest ogłaszany, gdy się zmieni.
// Układ (spinner nad tekstem, wyśrodkowany) — jak na ekranie „Dobór wagi — 5 Ładowanie” (1065:4351).

const R = 22.56; // 48 px, grubość 2,88 px (6% średnicy) jak w Figmie
const OBWOD = 2 * Math.PI * R;

type Props = {
  tytul: string;
  opis?: string;
  className?: string;
};

export function WskaznikLadowania({ tytul, opis, className }: Props) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex flex-col items-center gap-l text-center", className)}
    >
      <svg
        width={48}
        height={48}
        viewBox="0 0 48 48"
        aria-hidden
        focusable="false"
        data-ruch-ograniczony
        className="shrink-0 animate-spin motion-reduce:animate-pulse"
      >
        <circle
          cx={24}
          cy={24}
          r={R}
          fill="none"
          strokeWidth={2.88}
          className="stroke-progress-track"
        />
        <circle
          cx={24}
          cy={24}
          r={R}
          fill="none"
          strokeWidth={2.88}
          strokeDasharray={`${OBWOD * 0.75} ${OBWOD}`}
          className="stroke-progress-done"
        />
      </svg>
      <div className="flex max-w-[480px] flex-col gap-s">
        <p className="type-h3 text-text-primary">{tytul}</p>
        {opis && <p className="type-body-s text-text-secondary">{opis}</p>}
      </div>
    </div>
  );
}

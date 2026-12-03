import Link from "next/link";
import { Logo } from "@/components/nawigacja/Logo";
import { cn } from "@/lib/cn";
import { ZamknijQuiz } from "./ZamknijQuiz";

// Figma: 📒UI KIT → „Pasek quizu” (1064:479), warianty Desktop/Mobile × Postęp 0–3.
// Logo → Home, krok „Pytanie X z 3”, × zamyka quiz (wraca do poprzedniej strony).
// Pod spodem pasek postępu 4 px w Iskrze, szerokość wypełnienia = krok / 3.
// Desktop/Mobile przełącza się na 768 px.

export type PostepQuizu = 0 | 1 | 2 | 3;

type Props = {
  /** Np. „Pytanie 1 z 3”. */
  krok: string;
  /** 0 (wstęp), 1, 2, 3 (koniec). */
  postep: PostepQuizu;
  /** aria-label przycisku × (Figma: „Zamknij (aria-label)”). */
  etykietaZamknij?: string;
  className?: string;
};

export function PasekQuizu({ krok, postep, etykietaZamknij = "Zamknij", className }: Props) {
  return (
    <div
      className={cn("flex w-full flex-col overflow-clip rounded-tile bg-surface-card", className)}
    >
      <div className="flex items-center justify-between gap-m py-s pr-s pl-m md:pl-l">
        <Link href="/" className="flex shrink-0 items-center">
          <Logo wysokosc={24} />
        </Link>
        <p className="min-w-0 truncate type-label text-text-primary">{krok}</p>
        <ZamknijQuiz etykieta={etykietaZamknij} />
      </div>
      <div
        role="progressbar"
        aria-label="Postęp"
        aria-valuemin={0}
        aria-valuemax={3}
        aria-valuenow={postep}
        aria-valuetext={krok}
        className="relative h-xs w-full bg-progress-track"
      >
        <div
          className="absolute inset-y-0 left-0 bg-progress-done transition-[width] duration-300"
          style={{ width: `${(postep / 3) * 100}%` }}
        />
      </div>
    </div>
  );
}

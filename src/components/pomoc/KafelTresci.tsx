import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

// Figma: „Kafel — treść” w ramkach Pomocy: sekcje H3 + Body L (text/secondary).
// Desktop: padding 40, odstęp 40. Mobile: padding 32/24, odstęp 32.
// `id` sekcji = kotwica ze spisu treści (Polityka, Regulamin).

export type SekcjaTresci = { id?: string; tytul: string; tresc: ReactNode };

export function KafelTresci({
  sekcje,
  stopka,
  className,
}: {
  sekcje: SekcjaTresci[];
  /** Np. link „Zobacz też: …”. */
  stopka?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex w-full min-w-0 flex-col items-start gap-xl rounded-tile bg-surface-card px-l py-xl md:gap-2xl md:p-2xl",
        className,
      )}
    >
      {sekcje.map((s) => (
        <section key={s.tytul} id={s.id} className="flex w-full scroll-mt-32 flex-col gap-m">
          <h2 className="type-h3 text-text-primary">{s.tytul}</h2>
          <p className="type-body-l text-text-secondary">{s.tresc}</p>
        </section>
      ))}
      {stopka}
    </div>
  );
}

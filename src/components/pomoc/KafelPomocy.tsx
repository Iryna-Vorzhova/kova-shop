"use client";

import { usePathname } from "next/navigation";
import { LinkTekstowy } from "@/components/nawigacja/LinkTekstowy";
import { cn } from "@/lib/cn";

// Figma: „Kafel — pomoc” (Żeliwo) w ramkach „Moje konto — Pomoc — …”.
// Desktop: pod menu w kolumnie bocznej. Mobile: ostatni kafel treści. Na stronie Kontakt go nie ma.

export function KafelPomocy({ className }: { className?: string }) {
  if (usePathname() === "/kontakt") return null;
  return (
    <aside
      aria-label="Kontakt"
      className={cn(
        "flex w-full flex-col items-start gap-m rounded-tile bg-surface-inverse px-l py-xl",
        className,
      )}
    >
      <p className="type-h4 text-text-inverse">
        Nie ma tu twojej odpowiedzi? <span className="text-text-inverse-muted">Napisz.</span>
      </p>
      <p className="type-body-s text-text-inverse-muted">
        Odpowiada prawdziwy człowiek, w ciągu jednego dnia roboczego.
      </p>
      <LinkTekstowy href="/kontakt" naCiemnym className="px-s">
        Napisz do nas →
      </LinkTekstowy>
    </aside>
  );
}

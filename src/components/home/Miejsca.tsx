import { cn } from "@/lib/cn";
import { miejscaHome } from "./dane-miejsc";
import { MiejscaKaruzela } from "./MiejscaKaruzela";

// Figma: „Bento — Miejsca (drag)” — desktop 967:3572, mobile 1041:3404.
// Kartka: „Kartka dla Claude Code / Miejsca (drag)” (968:3573).
// Nagłówek (label, H2 w dwóch tonach, licznik i strzałki), tor kafli do przeciągania, pasek postępu.
// Interakcja w wyspie MiejscaKaruzela.

export function Miejsca({ className }: { className?: string }) {
  return (
    <section
      aria-labelledby="miejsca-naglowek"
      className={cn("flex flex-col px-s pb-s", className)}
    >
      <MiejscaKaruzela
        etykieta={miejscaHome.etykieta}
        naglowek={miejscaHome.naglowek}
        kursor={miejscaHome.kursor}
        miejsca={miejscaHome.miejsca}
      />
    </section>
  );
}

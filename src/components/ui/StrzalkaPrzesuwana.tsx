import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: animacja strzałki w „Button — split” (953:3577) i „Strzałka kafla” (963:3603).
// Dwie strzałki 16 px w kwadracie 40 px: przy hover/fokus rodzica (`group`) pierwsza wyjeżdża w prawo
// (left 12 → calc(50% + 28px)), druga wjeżdża z lewej (left −16 → 12). Bez ruchu przy reduced motion.

const ruch = "transition-transform duration-300 ease-out motion-reduce:transition-none";

/** Przesuwana strzałka — wstaw w element `relative overflow-hidden` wewnątrz rodzica z klasą `group`. */
export function StrzalkaPrzesuwana({ aktywna = true }: { aktywna?: boolean }) {
  if (!aktywna) return <Ikona nazwa="arrow-right" rozmiar={16} />;
  return (
    <>
      <Ikona
        nazwa="arrow-right"
        rozmiar={16}
        className={cn(
          ruch,
          "group-hover:translate-x-9 group-focus-visible:translate-x-9 group-active:translate-x-9",
        )}
      />
      <Ikona
        nazwa="arrow-right"
        rozmiar={16}
        className={cn(
          ruch,
          "absolute top-1/2 left-[-16px] -translate-y-1/2 group-hover:translate-x-7 group-focus-visible:translate-x-7 group-active:translate-x-7",
        )}
      />
    </>
  );
}

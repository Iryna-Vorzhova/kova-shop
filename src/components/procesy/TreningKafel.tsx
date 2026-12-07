import Link from "next/link";
import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Trening — kafel” (1100:679), stany Ukończony / Dziś / Zablokowany.
// Kafel treningu w planie „Pierwsze 30 dni”. Ukończony: zielony check.
// Dziś: Żeliwo + Iskra, klikalny. Zablokowany: sam obrys, kłódka, nieklikalny.

export type StanTreningu = "ukonczony" | "dzis" | "zablokowany";

const ETYKIETA: Record<StanTreningu, string> = {
  ukonczony: "Ukończony",
  dzis: "Dziś",
  zablokowany: "Zablokowany",
};

type Props = {
  tytul: string;
  stan: StanTreningu;
  /** Adres treningu — używany tylko w stanie „Dziś”. */
  href?: string;
  className?: string;
};

export function TreningKafel({ tytul, stan, href, className }: Props) {
  const klasy = cn(
    "flex w-full flex-col items-start gap-m rounded-tile p-m",
    stan === "ukonczony" && "bg-surface-card text-text-primary",
    stan === "dzis" && "bg-surface-inverse text-text-inverse",
    stan === "zablokowany" && "border border-border-default text-text-secondary",
    className,
  );
  const tresc = (
    <>
      {stan === "ukonczony" && (
        <Ikona nazwa="check-circle-outline" className="text-feedback-success-text" />
      )}
      {stan === "dzis" && <Ikona nazwa="play_arrow" className="text-action-primary" />}
      {stan === "zablokowany" && <Ikona nazwa="lock" />}
      <span className="flex flex-col gap-xs">
        <span className="type-body">{tytul}</span>
        <span
          className={cn(
            "type-label",
            stan === "ukonczony" && "text-text-secondary",
            stan === "dzis" && "text-action-primary",
          )}
        >
          {ETYKIETA[stan]}
        </span>
      </span>
    </>
  );

  if (stan === "dzis" && href) {
    return (
      <Link href={href} className={klasy}>
        {tresc}
      </Link>
    );
  }
  return <div className={klasy}>{tresc}</div>;
}

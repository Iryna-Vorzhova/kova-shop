"use client";

import { useRef, useState, type KeyboardEvent, type Ref } from "react";
import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Odpowiedź quizu” (1064:438).
// Cała karta klikalna (role="radio"), min. 64 px. Wybrana: obrys Żeliwo 2 px + ✓.
// Klawiatura: strzałki zmieniają wybór (wzorzec radiogroup z „wędrującym” tabindex).

export type Opcja = { wartosc: string; tekst: string };

type Props = {
  /** Pytanie — nazwa grupy dla czytnika ekranu (aria-labelledby wskazuje nagłówek pytania). */
  etykietaId?: string;
  etykieta?: string;
  opcje: Opcja[];
  /** Tryb kontrolowany. Bez niego komponent sam pamięta wybór (start: `domyslnaWartosc`). */
  wartosc?: string | null;
  domyslnaWartosc?: string | null;
  onZmiana?: (wartosc: string) => void;
  /**
   * Świadomy wybór: klik / dotyk albo Enter / spacja (nie strzałki, które tylko przesuwają wybór).
   * Quiz przechodzi wtedy od razu do następnego pytania.
   */
  onWybor?: (wartosc: string) => void;
  /** Nazwa pola w formularzu (ukryty input z wybraną wartością). */
  name?: string;
  className?: string;
};

export function OdpowiedziQuizu({
  etykietaId,
  etykieta,
  opcje,
  wartosc: wartoscZewn,
  domyslnaWartosc = null,
  onZmiana,
  onWybor,
  name,
  className,
}: Props) {
  const [wartoscWewn, setWartoscWewn] = useState<string | null>(domyslnaWartosc);
  const wartosc = wartoscZewn !== undefined ? wartoscZewn : wartoscWewn;
  const refy = useRef<(HTMLDivElement | null)[]>([]);
  const indeksWybranej = opcje.findIndex((o) => o.wartosc === wartosc);
  // Do grupy wchodzi się Tabem na wybraną odpowiedź (albo pierwszą, gdy brak wyboru).
  const indeksTab = indeksWybranej === -1 ? 0 : indeksWybranej;

  function wybierz(i: number) {
    const n = (i + opcje.length) % opcje.length;
    setWartoscWewn(opcje[n].wartosc);
    onZmiana?.(opcje[n].wartosc);
    refy.current[n]?.focus();
  }

  function klawisz(e: KeyboardEvent<HTMLDivElement>, i: number) {
    switch (e.key) {
      case "ArrowDown":
      case "ArrowRight":
        e.preventDefault();
        wybierz(i + 1);
        break;
      case "ArrowUp":
      case "ArrowLeft":
        e.preventDefault();
        wybierz(i - 1);
        break;
      case " ":
      case "Enter":
        e.preventDefault();
        wybierz(i);
        onWybor?.(opcje[i].wartosc);
        break;
    }
  }

  return (
    <div
      role="radiogroup"
      aria-labelledby={etykietaId}
      aria-label={etykietaId ? undefined : etykieta}
      className={cn("flex w-full max-w-[560px] flex-col gap-s", className)}
    >
      {opcje.map((opcja, i) => (
        <OdpowiedzQuizu
          key={opcja.wartosc}
          ref={(el) => {
            refy.current[i] = el;
          }}
          tekst={opcja.tekst}
          wybrana={opcja.wartosc === wartosc}
          tabIndex={i === indeksTab ? 0 : -1}
          onClick={() => {
            wybierz(i);
            onWybor?.(opcja.wartosc);
          }}
          onKeyDown={(e) => klawisz(e, i)}
        />
      ))}
      {name && <input type="hidden" name={name} value={wartosc ?? ""} />}
    </div>
  );
}

/** Pojedyncza karta odpowiedzi. Używaj w `OdpowiedziQuizu` (tam jest obsługa klawiatury). */
export function OdpowiedzQuizu({
  tekst,
  wybrana,
  ref,
  tabIndex,
  onClick,
  onKeyDown,
}: {
  tekst: string;
  wybrana: boolean;
  ref?: Ref<HTMLDivElement>;
  tabIndex?: number;
  onClick?: () => void;
  onKeyDown?: (e: KeyboardEvent<HTMLDivElement>) => void;
}) {
  return (
    <div
      ref={ref}
      role="radio"
      aria-checked={wybrana}
      tabIndex={tabIndex}
      onClick={onClick}
      onKeyDown={onKeyDown}
      className={cn(
        "group flex min-h-14 w-full cursor-pointer items-center gap-m rounded-tile border px-l py-m transition-colors duration-200 select-none md:min-h-16 md:py-[20px]",
        wybrana
          ? "border-surface-inverse bg-surface-card ring-1 ring-surface-inverse ring-inset"
          : "border-border-default bg-surface-card hover:border-border-strong hover:bg-surface-page",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-pill transition-colors duration-200",
          wybrana
            ? "bg-surface-inverse text-text-inverse"
            : "border-[1.5px] border-border-default group-hover:border-border-strong",
        )}
      >
        {wybrana && <Ikona nazwa="check" rozmiar={16} />}
      </span>
      <span className="min-w-0 flex-1 type-body-l text-text-primary">{tekst}</span>
    </div>
  );
}

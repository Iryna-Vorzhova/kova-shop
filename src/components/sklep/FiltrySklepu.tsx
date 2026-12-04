import Link from "next/link";
import { cn } from "@/lib/cn";
import { ChipLinku } from "./ChipLinku";
import {
  KATEGORIE,
  adresSklepu,
  bezFiltrow,
  liczbaAktywnych,
  przelacz,
  type StanFiltrow,
  type Wykonczenie,
} from "./filtry";
import { SortowanieSklepu } from "./SortowanieSklepu";

// Figma: „Kafel — filtry” (desktop 1052:4152, mobile 1054:3546).
// Desktop: rząd 1 — Rodzaj + Sortowanie; linia; rząd 2 — Waga, Wykończenie, „Wyczyść filtry”.
// Mobile: Rodzaj i Waga — chipy przewijane w poziomie (aktywne na początku), pod nimi
// Sortowanie + „Filtry (N)”, który rozwija resztę (Wykończenie, „Wyczyść filtry”) — <details>,
// więc działa bez JS. Wartości bez produktów są wyłączone (Disabled).

type Props = {
  stan: StanFiltrow;
  wagi: number[];
  wykonczenia: Wykonczenie[];
  /** Rodzaje, które mają produkty (np. „zestaw”). */
  rodzaje: string[];
};

function Grupa({
  id,
  etykieta,
  szerokoscEtykiety = "md:w-30",
  children,
  className,
}: {
  id: string;
  etykieta: string;
  szerokoscEtykiety?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-labelledby={id}
      className={cn("flex min-w-0 flex-col gap-s md:flex-row md:items-center", className)}
    >
      <p
        id={id}
        className={cn("shrink-0 px-l type-label text-text-secondary md:px-0", szerokoscEtykiety)}
      >
        {etykieta}
      </p>
      <div className="flex [scrollbar-width:none] gap-s overflow-x-auto px-l md:overflow-visible md:px-0">
        {children}
      </div>
    </div>
  );
}

function ChipyWykonczenia({ stan, wykonczenia }: Pick<Props, "stan" | "wykonczenia">) {
  return wykonczenia.map((w) => {
    const aktywny = stan.wykonczenie.includes(w.id);
    return (
      <ChipLinku
        key={w.id}
        aktywny={aktywny}
        href={aktywny || w.wSprzedazy ? adresSklepu(przelacz(stan, "wykonczenie", w.id)) : null}
      >
        {w.nazwa}
      </ChipLinku>
    );
  });
}

function WyczyscFiltry({ stan, className }: { stan: StanFiltrow; className?: string }) {
  return (
    <Link
      href={adresSklepu(bezFiltrow(stan))}
      scroll={false}
      className={cn(
        "inline-flex py-s type-label whitespace-nowrap text-text-primary underline underline-offset-4 hover:text-text-secondary",
        className,
      )}
    >
      Wyczyść filtry
    </Link>
  );
}

export function FiltrySklepu({ stan, wagi, wykonczenia, rodzaje }: Props) {
  const aktywne = liczbaAktywnych(stan);

  return (
    <section
      aria-label="Filtry"
      className="flex flex-col gap-l rounded-tile bg-surface-card py-l md:px-2xl md:py-xl"
    >
      {/* Rząd 1 */}
      <div className="flex flex-col gap-l md:flex-row md:items-center md:justify-between">
        <Grupa id="filtr-rodzaj" etykieta="Rodzaj">
          <ChipLinku
            aktywny={stan.kategoria.length === 0}
            bezUsun
            href={adresSklepu({ ...stan, kategoria: [] })}
          >
            Wszystkie
          </ChipLinku>
          {KATEGORIE.map((k) => {
            const aktywny = stan.kategoria.includes(k.wartosc);
            return (
              <ChipLinku
                key={k.wartosc}
                aktywny={aktywny}
                href={
                  aktywny || rodzaje.includes(k.rodzaj)
                    ? adresSklepu(przelacz(stan, "kategoria", k.wartosc))
                    : null
                }
              >
                {k.etykieta}
              </ChipLinku>
            );
          })}
        </Grupa>
        <SortowanieSklepu stan={stan} className="max-md:hidden" />
      </div>

      <hr aria-hidden className="border-border-default max-md:hidden" />

      {/* Rząd 2 */}
      <div className="flex flex-col gap-l md:flex-row md:items-center md:gap-2xl">
        <Grupa id="filtr-waga" etykieta="Waga">
          {wagi.map((w) => (
            <ChipLinku
              key={w}
              aktywny={stan.waga.includes(w)}
              href={adresSklepu(przelacz(stan, "waga", w))}
            >
              {`${w} kg`}
            </ChipLinku>
          ))}
        </Grupa>
        <Grupa
          id="filtr-wykonczenie"
          etykieta="Wykończenie"
          szerokoscEtykiety="md:w-24"
          className="max-md:hidden"
        >
          <ChipyWykonczenia stan={stan} wykonczenia={wykonczenia} />
        </Grupa>
        <WyczyscFiltry stan={stan} className="ml-auto max-md:hidden" />
      </div>

      {/* Mobile: Sortowanie + Filtry (N) */}
      <div className="relative flex items-start gap-s px-l md:hidden">
        <SortowanieSklepu stan={stan} className="min-w-0 flex-1" />
        <details className="group">
          <summary className="flex h-(--size-control) cursor-pointer list-none items-center rounded-control border border-border-default px-m type-label whitespace-nowrap text-text-primary [&::-webkit-details-marker]:hidden">
            Filtry ({aktywne})
          </summary>
          <div className="absolute inset-x-l top-full z-10 mt-s flex flex-col gap-m rounded-tile border border-border-default bg-surface-card py-l">
            <Grupa id="filtr-wykonczenie-mobile" etykieta="Wykończenie">
              <ChipyWykonczenia stan={stan} wykonczenia={wykonczenia} />
            </Grupa>
            <WyczyscFiltry stan={stan} className="mx-l self-start" />
          </div>
        </details>
      </div>
    </section>
  );
}

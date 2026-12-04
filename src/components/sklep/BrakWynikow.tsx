import Link from "next/link";
import { Ikona } from "@/components/ikony/Ikona";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import type { KafelProduktuDane } from "@/lib/katalog";
import {
  adresSklepu,
  aktywneFiltry,
  bezFiltrow,
  filtruj,
  liczbaProduktow,
  najblizsze,
  type StanFiltrow,
  type Wykonczenie,
} from "./filtry";
import { KafelSklepu } from "./KafelSklepu";

// Figma: „Pusty stan — bento” (desktop 1057:3690, mobile 1057:4059).
// Kafel z komunikatem: „0 wyników”, H2, tekst, lista „Usuń „<filtr>”” z liczbą produktów,
// które wrócą, „Wyczyść wszystkie filtry”, link do doboru wagi. Pod nim „Może te? Najbliżej
// Twoich filtrów.” i 3 kafle (desktop w rzędzie 360, mobile w kolumnie 280).
// Zdanie z Figmy „Zestawów 24 kg w kredowej bieli nie robimy.” jest przykładem dla jednego
// zestawu filtrów — zostaje tylko jego ogólna część „Zdejmij jeden filtr — pokażemy, ile
// produktów wróci.” (do decyzji: szablon zdania dla dowolnych filtrów).

type Props = {
  stan: StanFiltrow;
  kafle: KafelProduktuDane[];
  wykonczenia: Wykonczenie[];
};

export function BrakWynikow({ stan, kafle, wykonczenia }: Props) {
  const opcje = aktywneFiltry(stan, wykonczenia).map((f) => ({
    ...f,
    liczba: filtruj(kafle, f.bez).length,
  }));
  const propozycje = najblizsze(kafle, stan);

  return (
    <div className="flex flex-col gap-s">
      <section
        aria-labelledby="brak-wynikow"
        className="flex justify-center rounded-tile bg-surface-card px-xl py-l md:px-2xl md:py-4xl"
      >
        <div className="flex w-full max-w-140 flex-col items-center gap-l text-center">
          <p className="type-label text-text-secondary">0 wyników</p>
          <h2 id="brak-wynikow" className="type-h2 text-text-primary">
            Nic nie pasuje do tych filtrów.
          </h2>
          <p className="type-body-l text-text-secondary">
            Zdejmij jeden filtr — pokażemy, ile produktów wróci.
          </p>
          {opcje.length > 0 && (
            <ul className="flex w-full flex-col pt-s text-left">
              {opcje.map((o) => (
                <li key={o.etykieta} className="border-t border-border-default last:border-b">
                  <Link
                    href={adresSklepu(o.bez)}
                    scroll={false}
                    className="group flex items-center justify-between gap-m py-m"
                  >
                    <span className="type-body text-text-primary group-hover:underline">
                      Usuń „{o.etykieta}”
                    </span>
                    <span className="flex shrink-0 items-center gap-s type-label text-text-secondary">
                      {liczbaProduktow(o.liczba)}
                      <Ikona nazwa="arrow-right" rozmiar={16} className="text-text-primary" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <ButtonSplit href={adresSklepu(bezFiltrow(stan))}>Wyczyść wszystkie filtry</ButtonSplit>
          <p className="type-body-s text-text-secondary">
            Nie wiesz, co wybrać?{" "}
            <Link
              href="/dobierz-wage"
              className="text-text-primary underline underline-offset-2 hover:text-text-secondary"
            >
              Dobierz wagę w minutę →
            </Link>
          </p>
        </div>
      </section>

      {propozycje.length > 0 && (
        <section aria-labelledby="najblizej" className="flex flex-col gap-s">
          <h2
            id="najblizej"
            className="px-m pt-3xl pb-l type-h3 text-text-primary md:px-2xl md:pt-4xl"
          >
            Może te? <span className="text-text-muted">Najbliżej Twoich filtrów.</span>
          </h2>
          <ul className="grid gap-s md:grid-cols-3">
            {propozycje.map((k) => (
              <li key={k.slug}>
                <KafelSklepu
                  dane={k}
                  poziom="h3"
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="h-70 md:h-90"
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

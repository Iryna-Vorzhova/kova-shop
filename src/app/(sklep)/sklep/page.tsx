import type { Metadata } from "next";
import { Suspense } from "react";
import { Okruszki } from "@/components/nawigacja/Okruszki";
import { BrakWynikow } from "@/components/sklep/BrakWynikow";
import {
  filtruj,
  liczbaProduktow,
  odczytajFiltry,
  wagiWSprzedazy,
} from "@/components/sklep/filtry";
import { FiltrySklepu } from "@/components/sklep/FiltrySklepu";
import { Gwarancje } from "@/components/sklep/Gwarancje";
import { SiatkaSklepu } from "@/components/sklep/SiatkaSklepu";
import { pobierzKafle, pobierzWykonczenia } from "@/lib/katalog";

// Figma: 🎨UI → „Sklep — Desktop — Ślady” (1052:4097), „Sklep — Mobile — Ślady” (1054:3535),
// „Sklep — brak wyników” (1057:3352 / 1057:3752).
// Filtry i sortowanie w adresie (src/components/sklep/filtry.ts) — adres można skopiować i wkleić.
// searchParams jest dynamiczne (cacheComponents): kafel tytułu z h1 to statyczna powłoka,
// liczba produktów, filtry i siatka strumieniują się w <Suspense>.
// Zastępstwem siatki jest widok domyślny (bez filtrów, z katalogu w cache) — trafia do statycznej
// powłoki, więc pierwsze zdjęcie (LCP) jest w pierwszej porcji HTML. Adres z parametrami (filtry,
// sortowanie): skrypt w powłoce ukrywa ten widok przed pierwszym malowaniem — bez mignięcia pełnej
// listy, zanim przyjdzie przefiltrowana.

export const metadata: Metadata = {
  title: "Sklep",
  description:
    "Kettlebelle z żeliwa 8–24 kg, zestawy dwóch wag i mata KOVA. Wysyłka w 24 h, darmowa dostawa w UE.",
  alternates: { canonical: "/sklep" },
};

type Parametry = Promise<Record<string, string | string[] | undefined>>;

type Dane = Awaited<ReturnType<typeof dane>>;

async function dane(searchParams: Parametry | Record<string, never>) {
  const [parametry, kafle, wykonczenia] = await Promise.all([
    searchParams,
    pobierzKafle(),
    pobierzWykonczenia(),
  ]);
  const wagi = wagiWSprzedazy(kafle);
  const stan = odczytajFiltry(parametry, { wagi, wykonczenia });
  return { kafle, wykonczenia, wagi, stan, wyniki: filtruj(kafle, stan) };
}

async function LiczbaProduktow({ searchParams }: { searchParams: Parametry }) {
  const { wyniki } = await dane(searchParams);
  return <>{liczbaProduktow(wyniki.length)}</>;
}

async function Tresc({ searchParams }: { searchParams: Parametry }) {
  return <Widok {...await dane(searchParams)} />;
}

const UKRYJ_PRZY_FILTRACH =
  "if(location.search.length>1)document.currentScript.previousElementSibling.style.visibility='hidden'";

/** Widok bez filtrów — zastępstwo w statycznej powłoce (dane z cache, bez searchParams). */
async function WidokDomyslny() {
  return (
    <>
      <div className="sklep-domyslny contents">
        <Widok {...await dane({})} />
      </div>
      <script dangerouslySetInnerHTML={{ __html: UKRYJ_PRZY_FILTRACH }} />
    </>
  );
}

function Widok({ kafle, wykonczenia, wagi, stan, wyniki }: Dane) {
  return (
    <>
      <FiltrySklepu
        stan={stan}
        wagi={wagi}
        wykonczenia={wykonczenia}
        rodzaje={[...new Set(kafle.map((k) => k.rodzaj))]}
      />
      {wyniki.length > 0 ? (
        <>
          <SiatkaSklepu produkty={wyniki} wszystkich={kafle.length} wagi={wagi} />
          <Gwarancje />
        </>
      ) : (
        <BrakWynikow stan={stan} kafle={kafle} wykonczenia={wykonczenia} />
      )}
    </>
  );
}

export default function StronaSklepu({ searchParams }: PageProps<"/sklep">) {
  return (
    <div className="flex flex-col gap-s px-s pb-s">
      <header className="flex flex-col gap-l rounded-tile bg-surface-card px-xl pt-28 pb-xl md:px-2xl md:pt-32 md:pb-2xl">
        <Okruszki sciezka={[{ etykieta: "Strona główna", href: "/" }]} biezaca="Sklep" />
        <h1 className="type-h2 text-text-primary">
          Sklep. <span className="text-text-muted">Kettlebelle, zestawy i mata.</span>
        </h1>
        <p className="flex flex-wrap gap-m type-label text-text-primary">
          <Suspense fallback={<span className="invisible">0 produktów</span>}>
            <span>
              <LiczbaProduktow searchParams={searchParams} />
            </span>
          </Suspense>
          <span aria-hidden className="text-text-muted">
            ·
          </span>
          <span>Wysyłka w 24 h</span>
          <span aria-hidden className="text-text-muted max-md:hidden">
            ·
          </span>
          <span className="max-md:hidden">Darmowa dostawa w UE</span>
        </p>
      </header>

      <Suspense fallback={<WidokDomyslny />}>
        <Tresc searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

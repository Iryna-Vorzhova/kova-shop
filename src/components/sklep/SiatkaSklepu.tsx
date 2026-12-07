import { formatujCene } from "@/lib/cena";
import { cn } from "@/lib/cn";
import type { KafelProduktuDane } from "@/lib/katalog";
import { pakuj } from "./filtry";
import { KafelQuizu } from "./KafelQuizu";
import { KafelSklepu, oszczednosc } from "./KafelSklepu";

// Figma: „Siatka produktów — bento” (desktop 1052:4197, mobile 1054:3585).
// Desktop (3 kolumny): 16 kg 2fr + 12 kg 1fr (560) · 8 / 20 / 24 kg (520) · dobór wagi 2fr + mata
// (520) · nagłówek „Zestawy. Dwie wagi taniej.” · 3 zestawy (520) · licznik.
// Mobile (2 kolumny): pierwszy kafel na całą szerokość (440), potem pary (300), dobór wagi,
// mata (320), zestawy po jednym w rzędzie (320).
// Przy filtrach Figma nie pokazuje układu — reguła (spójna z obiema ramkami):
// - produkty pojedyncze (kettlebelle, akcesoria) idą pierwsze, zestawy w swojej sekcji;
// - pierwszy pojedynczy kafel jest duży (2 kolumny), gdy pojedynczych jest ≥ 2;
// - kafel doboru wagi wchodzi przed ostatni pojedynczy kafel (przy 1–2 — za nimi);
//   bez pojedynczych produktów — na koniec sekcji zestawów;
// - kafel, który nie mieści się w rzędzie, zaczyna nowy, a poprzedni rozciąga się do końca rzędu.
// Sortowanie działa w obrębie sekcji.

const MD_SPAN: Record<number, string> = {
  1: "md:col-span-1",
  2: "md:col-span-2",
  3: "md:col-span-3",
};
const SPAN: Record<number, string> = { 1: "col-span-1", 2: "col-span-2" };

type Element = { typ: "produkt"; dane: KafelProduktuDane; duzy: boolean } | { typ: "quiz" };

function szerokosci(el: Element): { desktop: number; mobile: number } {
  if (el.typ === "quiz") return { desktop: 2, mobile: 2 };
  if (el.dane.rodzaj === "zestaw") return { desktop: 1, mobile: 2 };
  return el.duzy ? { desktop: 2, mobile: 2 } : { desktop: 1, mobile: 1 };
}

function Siatka({
  elementy,
  wagi,
  pierwszaSekcja,
}: {
  elementy: Element[];
  wagi: number[];
  pierwszaSekcja: boolean;
}) {
  const desktop = pakuj(
    elementy.map((e) => ({ element: e, szerokosc: szerokosci(e).desktop })),
    3,
  );
  const mobile = pakuj(
    elementy.map((e) => ({ element: e, szerokosc: szerokosci(e).mobile })),
    2,
  );

  return (
    <ul className="grid grid-cols-2 gap-s md:grid-cols-3">
      {elementy.map((el, i) => {
        const d = desktop[i];
        const m = mobile[i];
        const klasy = cn(SPAN[m.szerokosc], MD_SPAN[d.szerokosc]);
        if (el.typ === "quiz") {
          return (
            <li key="quiz" className={klasy}>
              <KafelQuizu wagi={wagi} className="h-full md:h-130" />
            </li>
          );
        }
        const malyMobile = m.szerokosc === 1;
        const zestaw = el.dane.rodzaj === "zestaw";
        const wysokosc = malyMobile ? "h-75" : el.duzy && m.rzad === 0 ? "h-110" : "h-80";
        const wysokoscMd = pierwszaSekcja && d.rzad === 0 ? "md:h-140" : "md:h-130";
        return (
          <li key={el.dane.slug} className={klasy}>
            <KafelSklepu
              dane={el.dane}
              malyMobile={malyMobile}
              poziom={zestaw ? "h3" : "h2"}
              priorytet={pierwszaSekcja && i === 0}
              sizes={`(min-width: 768px) ${Math.round((d.szerokosc / 3) * 100)}vw, ${m.szerokosc === 1 ? 50 : 100}vw`}
              className={cn(wysokosc, wysokoscMd)}
            />
          </li>
        );
      })}
    </ul>
  );
}

export function SiatkaSklepu({
  produkty,
  wszystkich,
  wagi,
}: {
  /** Produkty po filtrach i sortowaniu. */
  produkty: KafelProduktuDane[];
  /** Liczba wszystkich produktów (licznik „Wyświetlono X z Y”). */
  wszystkich: number;
  /** Wagi do kafla doboru wagi. */
  wagi: number[];
}) {
  const pojedyncze = produkty.filter((p) => p.rodzaj !== "zestaw");
  const zestawy = produkty.filter((p) => p.rodzaj === "zestaw");

  const gora: Element[] = pojedyncze.map((dane, i) => ({
    typ: "produkt",
    dane,
    duzy: i === 0 && pojedyncze.length >= 2,
  }));
  const dol: Element[] = zestawy.map((dane) => ({ typ: "produkt", dane, duzy: false }));
  if (gora.length === 0) dol.push({ typ: "quiz" });
  else if (gora.length >= 3 || gora.length === 1) gora.splice(gora.length - 1, 0, { typ: "quiz" });
  else gora.push({ typ: "quiz" });

  const maxOszczednosc = Math.max(0, ...zestawy.map(oszczednosc));

  return (
    <div className="flex flex-col gap-s">
      {gora.length > 0 && <Siatka elementy={gora} wagi={wagi} pierwszaSekcja />}

      {zestawy.length > 0 && (
        <div className="flex flex-col gap-s px-m pt-3xl pb-l md:flex-row md:items-end md:justify-between md:px-2xl">
          <h2 className="type-h2 text-text-primary">
            Zestawy. <span className="text-text-muted">Dwie wagi taniej.</span>
          </h2>
          {maxOszczednosc > 0 && (
            <p className="type-label text-text-accent">
              Oszczędzasz do {formatujCene(maxOszczednosc)}
            </p>
          )}
        </div>
      )}
      {dol.length > 0 && <Siatka elementy={dol} wagi={wagi} pierwszaSekcja={gora.length === 0} />}

      <p className="flex justify-center py-l type-label text-text-secondary md:py-xl">
        Wyświetlono {produkty.length} z {wszystkich} {wszystkich === 1 ? "produktu" : "produktów"}
      </p>
    </div>
  );
}

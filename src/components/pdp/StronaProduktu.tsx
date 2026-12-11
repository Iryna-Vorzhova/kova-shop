import type { Metadata } from "next";
import { Suspense } from "react";
import { ZobaczZBliska } from "@/components/home/ZobaczZBliska";
import { kafleWedlug, pobierzKafle } from "@/lib/katalog";
import type { Produkt } from "@/lib/produkt";
import {
  hotspotyProduktu,
  KORZYSCI_KETTLEBELLA,
  KORZYSCI_ZESTAWU,
  TEKSTY_ZESTAWOW,
  UPSELL,
} from "./dane";
import {
  nazwaPelna,
  nazwaSkladnika,
  skladTekst,
  sumaOsobno,
  tolerancja,
  wagaProduktu,
  wagiZestawu,
  wierszeSpecyfikacji,
  zakresWagi,
} from "./formaty";
import { Galeria, type ZdjecieGalerii } from "./Galeria";
import { JsonLdProduktu } from "./JsonLdProduktu";
import { sciezkaProduktu } from "./OkruszkiProduktu";
import { OpinieProduktu } from "./OpinieProduktu";
import { KtoraWaga, Porownanie, Pytania, Specyfikacja, Upsell } from "./Sekcje";
import { CenaIDlaKogo, CoWZestawie } from "./SekcjeZestawu";
import { ZakupProduktu, type DaneZakupu } from "./ZakupProduktu";
import { ZDJECIA_ZASTAPIONE, zdjeciaWykonczen } from "./zdjecia-wykonczen";

// Strona produktu (PDP) i PDP zestawu — wspólny układ z Figmy:
// hero (galeria sticky + kafel zakupu), Zobacz z bliska, sekcje treści, Opinie, Pytania, upsell.
// Wszystko poza kaflem zakupu jest w statycznej powłoce (dane z „use cache”). Kafel zakupu czyta
// ?wykonczenie= (dynamiczne), więc jest w <Suspense> — zastępczo ten sam kafel z domyślnym
// wykończeniem (bez skoku układu).

/** Kolejność zdjęć: galeria, a zdjęcie z kafla Sklepu na końcu (Figma zaczyna od zdjęcia 1 z 5). */
function zdjeciaGalerii(p: Produkt): ZdjecieGalerii[] {
  const reszta = p.zdjecia.filter((z) => !z.src.includes("/kafel-"));
  const kafel = p.zdjecia.filter((z) => z.src.includes("/kafel-"));
  const bazowe = [...reszta, ...kafel].map(({ src, alt, width, height }) => ({
    src,
    alt,
    width,
    height,
  }));
  // Kettlebell: najpierw ta sama scena w każdym wykończeniu (zmiana próbki = zmiana zdjęcia),
  // potem zdjęcia z bazy, które nie powtarzają tych ujęć.
  const wykonczenia = zdjeciaWykonczen(
    p.rodzaj === "kettlebell" ? wagaProduktu(p) : null,
    p.wykonczenia.map((w) => w.id),
  );
  if (wykonczenia.length === 0) return bazowe;
  return [
    ...wykonczenia,
    ...bazowe.filter((z) => !ZDJECIA_ZASTAPIONE.some((h) => z.src.includes(h))),
  ];
}

async function daneZakupu(p: Produkt): Promise<DaneZakupu> {
  const kafle = await pobierzKafle();
  const wagi = kafle
    .filter((k) => k.rodzaj === "kettlebell" && k.wagi.length === 1)
    .map((k) => ({ waga: k.wagi[0]!, href: k.href, naStanie: k.naStanie }))
    .sort((a, b) => a.waga - b.waga);
  const waga = wagaProduktu(p);
  const zestaw = p.rodzaj === "zestaw";
  return {
    rodzaj: p.rodzaj,
    adres: p.href,
    nazwa: p.nazwa,
    dopisek: zestaw ? skladTekst(p) : waga !== null ? `${waga} kg` : null,
    podtytul: zestaw ? p.podtytul : null,
    ocena: p.ocena,
    liczbaOpinii: p.liczbaOpinii,
    waga,
    sciezka: sciezkaProduktu(p.rodzaj),
    biezaca: p.rodzaj === "kettlebell" ? p.nazwaKrotka : p.nazwa,
    warianty: p.warianty,
    wykonczenia: p.wykonczenia,
    wagi,
    skladniki: p.sklad.map((s) => ({
      href: s.href,
      nazwa: nazwaSkladnika(s.nazwa, s.rodzaj),
      ilosc: s.ilosc,
      ikona: s.rodzaj === "akcesorium" ? "yoga-mat-outline" : "kettlebell-outline",
    })),
    sumaOsobno: zestaw ? sumaOsobno(p) : null,
  };
}

async function Zakup({
  dane,
  wykonczenie,
}: {
  dane: DaneZakupu;
  wykonczenie: Promise<string | null>;
}) {
  return <ZakupProduktu dane={dane} wykonczenieStartowe={await wykonczenie} />;
}

/** Opis do specyfikacji, np. „Przy tolerancji ±1% twoje 16 kg waży od 15,84 do 16,16 kg. Sprawdzamy każdy odlew.” */
function opisTolerancji(p: Produkt, wagi: number[]): string | null {
  const t = tolerancja(p);
  if (t === null || wagi.length === 0) return null;
  const [pierwsza, ...reszta] = wagi;
  const czesci = [
    `twoje ${pierwsza} kg waży ${zakresWagi(pierwsza!, t)}`,
    ...reszta.map((w) => `a ${w} kg ${zakresWagi(w, t)}`),
  ];
  return `Przy tolerancji ±${t}% ${czesci.join(", ")}. Sprawdzamy każdy odlew.`;
}

export async function StronaProduktu({
  produkt: p,
  wykonczenie,
}: {
  produkt: Produkt;
  wykonczenie: Promise<string | null>;
}) {
  const zestaw = p.rodzaj === "zestaw";
  const kettlebell = p.rodzaj === "kettlebell";
  const wagi = zestaw
    ? wagiZestawu(p)
    : kettlebell && wagaProduktu(p) !== null
      ? [wagaProduktu(p)!]
      : [];
  const rodzajSekcji = zestaw ? "zestaw" : "kettlebell";
  const [dane, upsell] = await Promise.all([
    daneZakupu(p),
    kafleWedlug(UPSELL[rodzajSekcji].slugi.filter((s) => s !== p.slug)),
  ]);
  const hotspoty = hotspotyProduktu(wagi);
  const teksty = zestaw ? (TEKSTY_ZESTAWOW[p.slug] ?? null) : null;
  const wiersze = wierszeSpecyfikacji(p);
  const cenaZestawu = p.warianty[0]?.cena ?? 0;

  return (
    <>
      <JsonLdProduktu produkt={p} />
      <div className="flex flex-col gap-s p-s md:flex-row">
        <div className="min-w-0 md:flex-1">
          <Galeria
            zdjecia={zdjeciaGalerii(p)}
            nazwa={`Zdjęcia: ${nazwaPelna(p)}`}
            domyslneWykonczenie={p.warianty[0]?.wykonczenie ?? null}
          />
        </div>
        <Suspense fallback={<ZakupProduktu dane={dane} />}>
          <Zakup dane={dane} wykonczenie={wykonczenie} />
        </Suspense>
      </div>

      {hotspoty && <ZobaczZBliska dane={hotspoty} />}

      {kettlebell && <KtoraWaga waga={wagaProduktu(p)} />}
      {kettlebell && <Porownanie />}

      {zestaw && teksty && <CoWZestawie sklad={p.sklad} teksty={teksty} />}
      {zestaw && (
        <CenaIDlaKogo
          nazwa={p.nazwa}
          cena={cenaZestawu}
          sklad={p.sklad}
          sumaOsobno={sumaOsobno(p)}
          teksty={teksty}
        />
      )}

      {p.rodzaj !== "akcesorium" && (
        <Specyfikacja rodzaj={rodzajSekcji} opis={opisTolerancji(p, wagi)} wiersze={wiersze} />
      )}

      <OpinieProduktu
        slug={p.slug}
        ocena={p.ocena}
        liczbaOpinii={p.liczbaOpinii}
        etykieta={zestaw ? "Opinie o zestawie" : "Opinie"}
      />

      <Pytania rodzaj={rodzajSekcji} faq={p.faq} />

      <Upsell rodzaj={rodzajSekcji} kafle={upsell} />
    </>
  );
}

/** Metadane PDP: tytuł = nazwa produktu, opis, adres kanoniczny. */
export function metadaneProduktu(p: Produkt): Metadata {
  const nazwa = nazwaPelna(p);
  // Opis z bazy, a gdy go brak (decyzje F1) — podtytuł albo obietnice z kafla zakupu (teksty z Figmy).
  const obietnice =
    p.rodzaj === "zestaw" ? KORZYSCI_ZESTAWU.map((k) => k.tekst) : KORZYSCI_KETTLEBELLA;
  const opis = p.opis ?? p.podtytul ?? `${nazwa}. ${obietnice.join(". ")}.`;
  return {
    title: nazwa,
    description: opis,
    alternates: { canonical: p.href },
    openGraph: {
      title: nazwa,
      description: opis,
      url: p.href,
      images: p.zdjecia[0] ? [{ url: p.zdjecia[0].src, alt: p.zdjecia[0].alt }] : undefined,
    },
  };
}

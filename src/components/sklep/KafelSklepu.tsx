import { KafelProduktu } from "@/components/produkt/KafelProduktu";
import { formatujCene } from "@/lib/cena";
import type { KafelProduktuDane } from "@/lib/katalog";

// Dane z katalogu → „Kafel produktu” w Sklepie (teksty jak w ramkach „Sklep — … — Ślady”):
// - etykieta: plakietka z bazy; mata — „Akcesoria”; zestaw — „Oszczędzasz X zł”
//   albo „<plakietka> · −X zł” (X = cena osobno − cena zestawu);
// - opis: kettlebell „<podtytuł> · ★ ocena · cena”, mata „<podtytuł> · cena”, zestaw „<skład> · cena”.

export function oszczednosc(k: KafelProduktuDane): number {
  return k.cenaPrzed && k.cenaPrzed > k.cena ? k.cenaPrzed - k.cena : 0;
}

function etykieta(k: KafelProduktuDane): string | null {
  if (k.rodzaj === "zestaw") {
    const o = oszczednosc(k);
    if (!o) return k.plakietka;
    return k.plakietka ? `${k.plakietka} · −${formatujCene(o)}` : `Oszczędzasz ${formatujCene(o)}`;
  }
  return k.plakietka ?? (k.rodzaj === "akcesorium" ? "Akcesoria" : null);
}

type Props = {
  dane: KafelProduktuDane;
  /** Mały kafel na mobile (pół szerokości): krótka nazwa „12 kg”, bez etykiety. */
  malyMobile?: boolean;
  poziom?: "h2" | "h3";
  sizes: string;
  priorytet?: boolean;
  className?: string;
};

export function KafelSklepu({
  dane,
  malyMobile = false,
  poziom,
  sizes,
  priorytet,
  className,
}: Props) {
  const zestaw = dane.rodzaj === "zestaw";
  return (
    <KafelProduktu
      href={dane.href}
      src={dane.kafel?.src}
      alt={dane.kafel?.alt ?? ""}
      naglowek={etykieta(dane)}
      nazwa={dane.nazwa}
      nazwaMobile={
        malyMobile && dane.rodzaj === "kettlebell" && dane.wagi[0]
          ? `${dane.wagi[0]} kg`
          : undefined
      }
      bezNaglowkaMobile={malyMobile}
      material={zestaw ? dane.sklad : dane.podtytul}
      ocena={zestaw ? null : dane.ocena}
      cena={dane.cena}
      poziom={poziom}
      paralaksa
      sizes={sizes}
      priorytet={priorytet}
      className={className}
    />
  );
}

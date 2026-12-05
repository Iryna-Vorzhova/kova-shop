import { describe, expect, it } from "vitest";
import type { KatalogKoszyka, WariantKoszyka } from "./katalog-koszyka";
import { kosztDostawy, liczbaProduktow, widokKoszyka } from "./widok";

const U = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

function kettlebell(id: string, kg: number, cena: number, stan = 10): WariantKoszyka {
  return {
    id,
    sku: `KB-${kg}`,
    produkt: `kova-kettlebell-${kg}`,
    rodzaj: "kettlebell",
    href: `/produkt/kova-kettlebell-${kg}`,
    nazwa: `KOVA Kettlebell ${kg} kg`,
    opis: "Czarny mat",
    wykonczenie: "czarny-mat",
    cena,
    stan,
    waga: kg,
    wagiSztuk: [kg],
    zdjecie: null,
  };
}

const MATA: WariantKoszyka = {
  ...kettlebell(U(9), 2, 34900),
  sku: "MATA-6MM",
  produkt: "mata-kova",
  rodzaj: "akcesorium",
  nazwa: "Mata KOVA",
  opis: "6 mm · naturalna guma",
  wykonczenie: null,
  waga: null,
};

const KATALOG: KatalogKoszyka = {
  warianty: {
    [U(1)]: kettlebell(U(1), 16, 51900),
    [U(2)]: kettlebell(U(2), 20, 60900, 0),
    [U(9)]: MATA,
  },
  zestawy: [
    {
      slug: "performance",
      nazwa: "Zestaw Performance",
      skladniki: ["kova-kettlebell-16", "kova-kettlebell-20"],
      wagi: [16, 20],
      warianty: [{ id: U(5), wykonczenie: "czarny-mat", cena: 104900, stan: 18 }],
    },
  ],
  mata: MATA,
};

describe("widok koszyka", () => {
  it("sumy jak w Figmie: 16 kg + mata = 868 zł, 2 produkty", () => {
    const w = widokKoszyka(
      [
        { wariant: U(1), ilosc: 1 },
        { wariant: U(9), ilosc: 1 },
      ],
      KATALOG,
    );
    expect(w).toMatchObject({ suma: 86800, produkty: 2, sztuk: 2, gotowy: true });
    expect(w.wagiSztuk).toEqual([16, 2]);
  });

  it("podpowiada Zestaw Performance — 79 zł taniej", () => {
    const w = widokKoszyka([{ wariant: U(1), ilosc: 1 }], KATALOG);
    expect(w.podpowiedz).toEqual({
      zamien: U(1),
      na: U(5),
      naglowek: "Dobierz 20 kg w zestawie",
      opis: "Zestaw Performance (16 + 20 kg) wychodzi 79 zł taniej niż osobno.",
      oszczednosc: 7900,
    });
  });

  it("brak na stanie blokuje zamówienie, nieznany wariant znika", () => {
    const w = widokKoszyka(
      [
        { wariant: U(2), ilosc: 1 },
        { wariant: U(7), ilosc: 1 },
      ],
      KATALOG,
    );
    expect(w.linie).toHaveLength(1);
    expect(w.linie[0].problem).toBe("brak");
    expect(w.gotowy).toBe(false);
  });

  it("dostawa: paczkomat niedostępny przy 3 × 16 kg", () => {
    const w = widokKoszyka([{ wariant: U(1), ilosc: 3 }], KATALOG);
    expect(kosztDostawy(w, "paczkomat").dostepna).toBe(false);
    expect(kosztDostawy(w, "ekspres")).toMatchObject({
      dostepna: true,
      cena: 3900,
      liczbaPaczek: 3,
    });
  });

  it("odmiana „produkt”", () => {
    expect([1, 2, 5, 12, 22].map(liczbaProduktow)).toEqual([
      "1 produkt",
      "2 produkty",
      "5 produktów",
      "12 produktów",
      "22 produkty",
    ]);
  });
});

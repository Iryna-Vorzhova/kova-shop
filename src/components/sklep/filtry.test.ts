import { describe, expect, it } from "vitest";
import type { KafelProduktuDane } from "@/lib/katalog";
import {
  adresSklepu,
  filtruj,
  liczbaProduktow,
  odczytajFiltry,
  pakuj,
  przelacz,
  type StanFiltrow,
} from "./filtry";

function kafel(
  slug: string,
  rodzaj: KafelProduktuDane["rodzaj"],
  cena: number,
  kolejnosc: number,
  wagi: number[],
  idWykonczen = ["czarny-mat"],
): KafelProduktuDane {
  return {
    slug,
    rodzaj,
    href: `/produkt/${slug}`,
    nazwa: slug,
    nazwaPelna: slug,
    podtytul: null,
    plakietka: null,
    ocena: null,
    liczbaOpinii: 0,
    cena,
    cenaPrzed: null,
    wykonczenia: idWykonczen.length,
    idWykonczen,
    naStanie: idWykonczen,
    kolejnosc,
    wagi,
    sklad: null,
    kafel: null,
  };
}

const KAFLE = [
  kafel("k16", "kettlebell", 51900, 1, [16]),
  kafel("k8", "kettlebell", 34900, 2, [8], ["czarny-mat", "surowa-stal"]),
  kafel("mata", "akcesorium", 34900, 3, []),
  kafel("perf", "zestaw", 104900, 4, [16, 20]),
];
const OPCJE = {
  wagi: [8, 16, 20],
  wykonczenia: [
    { id: "czarny-mat", nazwa: "Czarny mat", wSprzedazy: true },
    { id: "surowa-stal", nazwa: "Surowa stal", wSprzedazy: true },
  ],
};
const PUSTY: StanFiltrow = { kategoria: [], waga: [], wykonczenie: [], sortuj: "popularne" };

describe("filtry Sklepu", () => {
  it("odczytuje adres i pomija nieznane wartości", () => {
    const stan = odczytajFiltry(
      { kategoria: "zestawy", waga: ["16", "99"], wykonczenie: "zloto", sortuj: "x" },
      OPCJE,
    );
    expect(stan).toEqual({ ...PUSTY, kategoria: ["zestawy"], waga: [16] });
  });

  it("adres ↔ stan w obie strony", () => {
    const stan: StanFiltrow = {
      kategoria: ["kettlebelle"],
      waga: [8, 16],
      wykonczenie: ["surowa-stal"],
      sortuj: "cena-rosnaco",
    };
    const adres = adresSklepu(stan);
    expect(adres).toBe(
      "/sklep?kategoria=kettlebelle&waga=8&waga=16&wykonczenie=surowa-stal&sortuj=cena-rosnaco",
    );
    const p = new URLSearchParams(adres.split("?")[1]);
    const parametry = Object.fromEntries([...p.keys()].map((k) => [k, p.getAll(k)]));
    expect(odczytajFiltry(parametry, OPCJE)).toEqual(stan);
    expect(adresSklepu(PUSTY)).toBe("/sklep");
  });

  it("OR w grupie, AND między grupami; zestaw pasuje po wadze składowej", () => {
    expect(filtruj(KAFLE, { ...PUSTY, waga: [16] }).map((k) => k.slug)).toEqual(["k16", "perf"]);
    expect(filtruj(KAFLE, { ...PUSTY, waga: [8, 16] }).map((k) => k.slug)).toEqual([
      "k16",
      "k8",
      "perf",
    ]);
    expect(
      filtruj(KAFLE, { ...PUSTY, kategoria: ["kettlebelle"], wykonczenie: ["surowa-stal"] }).map(
        (k) => k.slug,
      ),
    ).toEqual(["k8"]);
  });

  it("sortuje po cenie", () => {
    expect(filtruj(KAFLE, { ...PUSTY, sortuj: "cena-malejaco" })[0].slug).toBe("perf");
    expect(filtruj(KAFLE, { ...PUSTY, sortuj: "cena-rosnaco" }).map((k) => k.slug)).toEqual([
      "k8",
      "mata",
      "k16",
      "perf",
    ]);
  });

  it("przełącza wartość chipa", () => {
    const z = przelacz(PUSTY, "waga", 16);
    expect(z.waga).toEqual([16]);
    expect(przelacz(z, "waga", 16).waga).toEqual([]);
  });

  it("odmienia „produkt”", () => {
    expect([0, 1, 2, 5, 12, 22].map(liczbaProduktow)).toEqual([
      "0 produktów",
      "1 produkt",
      "2 produkty",
      "5 produktów",
      "12 produktów",
      "22 produkty",
    ]);
  });

  it("pakuje bento bez dziur (układ z Figmy)", () => {
    const sz = [2, 1, 1, 1, 1, 2, 1].map((szerokosc, element) => ({ element, szerokosc }));
    expect(pakuj(sz, 3).map((e) => [e.szerokosc, e.rzad])).toEqual([
      [2, 0],
      [1, 0],
      [1, 1],
      [1, 1],
      [1, 1],
      [2, 2],
      [1, 2],
    ]);
    // Mobile: dwie kolumny, ostatni samotny kafel na całą szerokość.
    const m = [2, 1, 1, 1, 1, 2, 1].map((szerokosc, element) => ({ element, szerokosc }));
    expect(pakuj(m, 2).map((e) => e.szerokosc)).toEqual([2, 1, 1, 1, 1, 2, 2]);
  });
});

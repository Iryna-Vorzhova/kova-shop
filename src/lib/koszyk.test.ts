import { describe, expect, it } from "vitest";
import {
  CIASTECZKO_LICZBY,
  MAKS_POZYCJI,
  dodajPozycje,
  liczbaSztuk,
  odczytajLiczbe,
  parsujKoszyk,
} from "./koszyk";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";

describe("parsujKoszyk", () => {
  it("pusty albo uszkodzony → pusty koszyk", () => {
    expect(parsujKoszyk(undefined)).toEqual([]);
    expect(parsujKoszyk("nie json")).toEqual([]);
    expect(parsujKoszyk(JSON.stringify([{ wariant: "x", ilosc: 1 }]))).toEqual([]);
    expect(parsujKoszyk(JSON.stringify([{ wariant: A, ilosc: 99 }]))).toEqual([]);
  });

  it("poprawny koszyk", () => {
    expect(parsujKoszyk(JSON.stringify([{ wariant: A, ilosc: 2 }]))).toEqual([
      { wariant: A, ilosc: 2 },
    ]);
  });
});

describe("dodajPozycje", () => {
  it("dodaje nową pozycję i zwiększa istniejącą", () => {
    const r1 = dodajPozycje([], A, 1, 5);
    expect(r1).toEqual({ ok: true, koszyk: [{ wariant: A, ilosc: 1 }] });
    if (!r1.ok) return;
    const r2 = dodajPozycje(r1.koszyk, A, 2, 5);
    expect(r2).toEqual({ ok: true, koszyk: [{ wariant: A, ilosc: 3 }] });
  });

  it("nie przekracza stanu magazynu", () => {
    expect(dodajPozycje([{ wariant: A, ilosc: 3 }], A, 1, 3)).toEqual({ ok: false, powod: "stan" });
    expect(dodajPozycje([], A, 1, 0)).toEqual({ ok: false, powod: "stan" });
  });

  it("ma limit pozycji", () => {
    const pelny = Array.from({ length: MAKS_POZYCJI }, (_, i) => ({
      wariant: `${String(i).padStart(8, "0")}-1111-4111-8111-111111111111`,
      ilosc: 1,
    }));
    expect(dodajPozycje(pelny, B, 1, 5)).toEqual({ ok: false, powod: "pelny" });
  });
});

describe("liczba sztuk", () => {
  it("sumuje i czyta z ciasteczka", () => {
    expect(
      liczbaSztuk([
        { wariant: A, ilosc: 2 },
        { wariant: B, ilosc: 1 },
      ]),
    ).toBe(3);
    expect(odczytajLiczbe(`a=1; ${CIASTECZKO_LICZBY}=3`)).toBe(3);
    expect(odczytajLiczbe(`${CIASTECZKO_LICZBY}=abc`)).toBe(0);
    expect(odczytajLiczbe("")).toBe(0);
  });
});

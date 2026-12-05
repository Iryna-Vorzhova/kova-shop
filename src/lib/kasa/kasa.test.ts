import { describe, expect, it } from "vitest";
import { daneSchemat, dostawaSchemat, parsujKase, poprawnyNip } from "./dane";
import { dostepnoscDostaw, dzienDostawy, opisDostawy, podzielNaPaczki, wDzien } from "./dostawa";

// Środa 2 grudnia 2026, 10:00 w Polsce (9:00 UTC) — jak na ekranie „Kasa — 2 Dostawa”.
const SRODA_RANO = new Date("2026-12-02T09:00:00Z");

describe("paczki i limity wagi", () => {
  it("kurier dzieli zamówienie na paczki do 30 kg", () => {
    expect(podzielNaPaczki([16, 20], 30)).toEqual([20, 16]);
    expect(podzielNaPaczki([8, 12, 2], 30)).toEqual([22]);
  });
  it("paczkomat znika powyżej 25 kg, kurier zostaje", () => {
    const d = dostepnoscDostaw([16, 20]);
    expect(d.find((x) => x.metoda.id === "paczkomat")?.dostepna).toBe(false);
    expect(d.find((x) => x.metoda.id === "kurier")).toMatchObject({
      dostepna: true,
      liczbaPaczek: 2,
    });
  });
  it("lekkie zamówienie: wszystkie metody, jedna paczka", () => {
    expect(dostepnoscDostaw([16, 2]).every((x) => x.dostepna && x.liczbaPaczek === 1)).toBe(true);
  });
});

describe("daty dostawy", () => {
  it("kurier i paczkomat — 2 dni robocze, ekspres — jutro", () => {
    expect(opisDostawy("kurier", SRODA_RANO)).toBe("U ciebie w piątek, 4 grudnia");
    expect(opisDostawy("paczkomat", SRODA_RANO)).toBe("W piątek, 4 grudnia");
    expect(opisDostawy("ekspres", SRODA_RANO)).toBe(
      "Jutro, w czwartek, 3 grudnia · zamów do 14:00",
    );
  });
  it("ekspres po 14:00 jedzie dzień później", () => {
    const popoludnie = new Date("2026-12-02T14:30:00Z"); // 15:30 w Polsce
    expect(wDzien(dzienDostawy("ekspres", popoludnie))).toBe("w piątek, 4 grudnia");
  });
  it("pomija weekend", () => {
    const piatek = new Date("2026-12-04T09:00:00Z");
    expect(wDzien(dzienDostawy("kurier", piatek))).toBe("we wtorek, 8 grudnia");
  });
});

describe("NIP", () => {
  it("sprawdza sumę kontrolną", () => {
    expect(poprawnyNip("5260250274")).toBe(true);
    expect(poprawnyNip("PL 526-025-02-74")).toBe(true);
    expect(poprawnyNip("5260250275")).toBe(false);
    expect(poprawnyNip("123")).toBe(false);
  });
});

const DANE = {
  email: "anna@email.com",
  imie: "Anna",
  nazwisko: "Nowak",
  telefon: "+48 600 000 000",
  ulica: "ul. Długa 5/2",
  kod: "00-950",
  miasto: "Warszawa",
};

describe("dane kasy", () => {
  it("przyjmuje dane z Figmy i czyści telefon", () => {
    const d = daneSchemat.parse(DANE);
    expect(d.telefon).toBe("+48600000000");
    expect(d.naFirme).toBe(false);
  });
  it("kod pocztowy — komunikat z Figmy", () => {
    const w = daneSchemat.safeParse({ ...DANE, kod: "00-95" });
    expect(w.error?.issues[0]).toMatchObject({
      path: ["kod"],
      message: "Kod pocztowy ma format 00-000.",
    });
  });
  it("na firmę wymaga nazwy i poprawnego NIP", () => {
    const zly = daneSchemat.safeParse({ ...DANE, naFirme: true, firma: "", nip: "1234567890" });
    expect(zly.error?.issues.map((i) => i.path[0]).sort()).toEqual(["firma", "nip"]);
    const ok = daneSchemat.parse({ ...DANE, naFirme: true, firma: "Firma", nip: "526-025-02-74" });
    expect(ok.nip).toBe("5260250274");
  });
  it("bez firmy zeruje pola firmy", () => {
    expect(daneSchemat.parse({ ...DANE, firma: "x", nip: "y" })).toMatchObject({
      firma: "",
      nip: "",
    });
  });
});

describe("dostawa kasy", () => {
  it("paczkomat wymaga kodu, normalizuje go", () => {
    expect(dostawaSchemat.safeParse({ metoda: "paczkomat", paczkomat: "" }).success).toBe(false);
    expect(dostawaSchemat.parse({ metoda: "paczkomat", paczkomat: "waw 01m" }).paczkomat).toBe(
      "WAW01M",
    );
    expect(dostawaSchemat.parse({ metoda: "kurier", paczkomat: "WAW01M" }).paczkomat).toBe("");
  });
  it("uszkodzone ciasteczko → pusty stan", () => {
    expect(parsujKase("{zepsute")).toEqual({});
    expect(parsujKase(JSON.stringify({ dane: { email: "x" } }))).toEqual({});
  });
});

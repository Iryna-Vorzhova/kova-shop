import { describe, expect, it } from "vitest";
import { osCzasu, wDzienTygodnia } from "./os-czasu";

// Czwartek 3 grudnia 2026, 10:00 w Warszawie (09:00 UTC) — jak w Figmie.
const CZWARTEK = new Date("2026-12-03T09:00:00Z");

describe("osCzasu", () => {
  it("odtwarza oś z Figmy dla kuriera zamówionego w czwartek", () => {
    const kroki = osCzasu({ status: "oplacone", utworzone: CZWARTEK, metoda: "kurier" }, CZWARTEK);
    expect(kroki.map((k) => k.stan)).toEqual(["zrobione", "teraz", "pozniej", "pozniej"]);
    expect(kroki[0].przedrostek).toBe("Dziś");
    expect(kroki[1].kiedy).toBe("Dziś do 18:00");
    expect(kroki[2].kiedy).toBe("Dziś wieczorem");
    expect(kroki[3].tytul).toBe("Paczka u ciebie");
    expect(kroki[3].kiedy).toMatch(/^W (poniedziałek|wtorek|środę|czwartek|piątek), \d+ grudnia$/);
  });

  it("następnego dnia nie pisze już „Dziś”", () => {
    const piatek = new Date("2026-12-04T09:00:00Z");
    const kroki = osCzasu({ status: "oplacone", utworzone: CZWARTEK, metoda: "kurier" }, piatek);
    expect(kroki[0].przedrostek).toBeUndefined();
  });

  it("po wysłaniu krok „Paczka u ciebie” jest bieżący, po doręczeniu wszystko zrobione", () => {
    const wyslane = osCzasu({ status: "wyslane", utworzone: CZWARTEK, metoda: "kurier" }, CZWARTEK);
    expect(wyslane.map((k) => k.stan)).toEqual(["zrobione", "zrobione", "zrobione", "teraz"]);
    const dostarczone = osCzasu(
      { status: "dostarczone", utworzone: CZWARTEK, metoda: "kurier" },
      CZWARTEK,
    );
    expect(dostarczone.every((k) => k.stan === "zrobione")).toBe(true);
  });

  it("zamówienie z soboty pakujemy najwcześniej w dzień roboczy", () => {
    const sobota = new Date("2026-12-05T09:00:00Z");
    const kroki = osCzasu({ status: "oplacone", utworzone: sobota, metoda: "kurier" }, sobota);
    expect([1, 2, 3, 4, 5]).toContain(kroki[1].data.getUTCDay());
    expect(kroki[1].kiedy).not.toMatch(/^Dziś/);
  });

  it("paczkomat ma własny ostatni krok", () => {
    const kroki = osCzasu(
      { status: "oplacone", utworzone: CZWARTEK, metoda: "paczkomat" },
      CZWARTEK,
    );
    expect(kroki[3].tytul).toBe("Paczka w paczkomacie");
  });
});

describe("wDzienTygodnia", () => {
  it("zwraca sam dzień tygodnia z przyimkiem", () => {
    expect(wDzienTygodnia(new Date(Date.UTC(2026, 11, 4)))).toBe("w piątek");
    expect(wDzienTygodnia(new Date(Date.UTC(2026, 11, 8)))).toBe("we wtorek");
  });
});

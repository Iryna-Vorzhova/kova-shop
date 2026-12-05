import { describe, expect, it } from "vitest";
import { formatujCene } from "@/lib/cena";
import { postepPlanu } from "./plan";
import { dataDnia, dniOdbioru, etykietaDnia, notkaRoznicy, zostaloDni } from "./wymiana";

describe("postepPlanu", () => {
  it("5 ukończonych → trening 6 dziś, reszta zablokowana", () => {
    const p = postepPlanu([1, 2, 3, 4, 5]);
    expect(p.ukonczone).toBe(5);
    expect(p.biezacy).toBe(6);
    expect(p.stany[5]).toEqual({ numer: 6, stan: "dzis" });
    expect(p.stany.filter((s) => s.stan === "zablokowany")).toHaveLength(6);
  });

  it("liczy tylko ciągłe ukończone od pierwszego", () => {
    expect(postepPlanu([1, 2, 4]).biezacy).toBe(3);
    expect(postepPlanu([]).biezacy).toBe(1);
  });

  it("cały plan za tobą", () => {
    const p = postepPlanu(Array.from({ length: 12 }, (_, i) => i + 1));
    expect(p.biezacy).toBeNull();
    expect(p.stany.every((s) => s.stan === "ukonczony")).toBe(true);
  });
});

describe("wymiana", () => {
  // Sobota 5.12.2026, 12:00 w Polsce.
  const sobota = new Date("2026-12-05T11:00:00Z");

  it("dni odbioru jak w Figmie: Pon 7.12 – Czw 10.12", () => {
    expect(dniOdbioru(sobota).map(etykietaDnia)).toEqual([
      "Pon 7.12",
      "Wt 8.12",
      "Śr 9.12",
      "Czw 10.12",
    ]);
    expect(dataDnia(dniOdbioru(sobota)[1])).toBe("2026-12-08");
  });

  it("w poniedziałek: jutro wysyłka, odbiór od środy", () => {
    const pon = new Date("2026-12-07T09:00:00Z");
    expect(dniOdbioru(pon).map(etykietaDnia)).toEqual([
      "Śr 9.12",
      "Czw 10.12",
      "Pt 11.12",
      "Pon 14.12",
    ]);
  });

  it("zostało dni od dostawy", () => {
    expect(zostaloDni(new Date("2026-11-14T10:00:00Z"), new Date("2026-11-18T10:00:00Z"))).toBe(26);
    expect(zostaloDni(new Date("2026-10-01T10:00:00Z"), sobota)).toBe(0);
  });

  it("notka o różnicy ceny", () => {
    expect(notkaRoznicy(12, 7000, formatujCene)).toBe(
      "Za 12 kg zwrócimy ci 70 zł różnicy na kartę, z której płacisz.",
    );
    expect(notkaRoznicy(20, -9000, formatujCene)).toContain("dopłacisz 90 zł");
  });
});

import { describe, expect, it } from "vitest";
import { odpowiedziSchemat, parsujWynik, wagiDoPorownania } from "./pytania";
import { wagaZRegul, wynikZRegul } from "./reguly";

describe("wagaZRegul", () => {
  it("bez doświadczenia, 2–3 razy w tygodniu, siła → 8 kg", () => {
    expect(wagaZRegul({ czestotliwosc: "tydzien", doswiadczenie: "zadne", cel: "sila" })).toBe(8);
  });
  it("kilka prób, 2–3 razy w tygodniu → 12 kg", () => {
    expect(wagaZRegul({ czestotliwosc: "tydzien", doswiadczenie: "proby", cel: "kondycja" })).toBe(
      12,
    );
  });
  it("powrót do ruchu obniża o stopień, ale nie poniżej 8 kg", () => {
    expect(wagaZRegul({ czestotliwosc: "wcale", doswiadczenie: "zadne", cel: "powrot" })).toBe(8);
    expect(wagaZRegul({ czestotliwosc: "miesiac", doswiadczenie: "podstawy", cel: "powrot" })).toBe(
      12,
    );
  });
  it("prawie codziennie, regularnie, pod sport → 24 kg (górna granica)", () => {
    expect(
      wagaZRegul({ czestotliwosc: "codziennie", doswiadczenie: "regularnie", cel: "sport" }),
    ).toBe(24);
  });
  it("sport nie podnosi wagi przy małym doświadczeniu", () => {
    expect(wagaZRegul({ czestotliwosc: "tydzien", doswiadczenie: "proby", cel: "sport" })).toBe(12);
  });
  it("wynik z reguł ma uzasadnienie z tą samą wagą", () => {
    const w = wynikZRegul({
      czestotliwosc: "tydzien",
      doswiadczenie: "podstawy",
      cel: "sila",
      notatka: "",
    });
    expect(w).toMatchObject({ waga: 16, zrodlo: "reguly" });
    expect(w.uzasadnienie).toContain("16 kg");
  });
});

describe("schematy doboru", () => {
  it("odrzuca nieznaną odpowiedź", () => {
    expect(
      odpowiedziSchemat.safeParse({ czestotliwosc: "x", doswiadczenie: "zadne", cel: "sila" })
        .success,
    ).toBe(false);
  });
  it("czyści i skraca notatkę", () => {
    const o = odpowiedziSchemat.parse({
      czestotliwosc: "tydzien",
      doswiadczenie: "zadne",
      cel: "sila",
      notatka: "  bolące\u0000 kolano\n\n" + "a".repeat(400),
    });
    expect(o.notatka.startsWith("bolące kolano a")).toBe(true);
    expect(o.notatka.length).toBe(300);
  });
  it("parsujWynik odrzuca wagę spoza sprzedaży i zepsuty JSON", () => {
    expect(parsujWynik(JSON.stringify({ waga: 14, uzasadnienie: "x", zrodlo: "ai" }))).toBeNull();
    expect(parsujWynik("{zepsute")).toBeNull();
    expect(parsujWynik(JSON.stringify({ waga: 12, uzasadnienie: "ok", zrodlo: "ai" }))?.waga).toBe(
      12,
    );
  });
  it("wagi do porównania na krańcach", () => {
    expect(wagiDoPorownania(8)).toEqual({ lzejsza: null, ciezsza: 12 });
    expect(wagiDoPorownania(24)).toEqual({ lzejsza: 20, ciezsza: null });
  });
});

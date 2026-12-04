import { describe, expect, it } from "vitest";
import { najnizszaCenaPrzedObnizka } from "./omnibus";

describe("najnizszaCenaPrzedObnizka", () => {
  it("bez historii (tylko obecna cena) — brak linii Omnibus", () => {
    expect(najnizszaCenaPrzedObnizka([{ cena: 51900, od: "2026-11-01", do: null }])).toBeNull();
  });

  it("podwyżka — brak linii Omnibus", () => {
    expect(
      najnizszaCenaPrzedObnizka([
        { cena: 49900, od: "2026-10-01", do: "2026-11-01" },
        { cena: 51900, od: "2026-11-01", do: null },
      ]),
    ).toBeNull();
  });

  it("obniżka — najniższa cena z 30 dni przed obniżką", () => {
    expect(
      najnizszaCenaPrzedObnizka([
        { cena: 47900, od: "2026-09-01", do: "2026-10-20" },
        { cena: 51900, od: "2026-10-20", do: "2026-11-15" },
        { cena: 44900, od: "2026-11-15", do: null },
      ]),
    ).toBe(47900);
  });

  it("starsze ceny sprzed 30 dni się nie liczą", () => {
    expect(
      najnizszaCenaPrzedObnizka([
        { cena: 39900, od: "2026-06-01", do: "2026-08-01" },
        { cena: 51900, od: "2026-08-01", do: "2026-11-15" },
        { cena: 44900, od: "2026-11-15", do: null },
      ]),
    ).toBe(51900);
  });
});

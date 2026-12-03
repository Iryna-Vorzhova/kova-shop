import { describe, expect, it } from "vitest";
import { formatujCene } from "./cena";

describe("formatujCene", () => {
  it("pokazuje pełne złote bez groszy", () => {
    expect(formatujCene(34900)).toBe("349 zł");
  });
  it("pokazuje grosze, gdy są", () => {
    expect(formatujCene(34950)).toBe("349,50 zł");
  });
  it("cztery cyfry bez spacji (polska norma)", () => {
    expect(formatujCene(129900)).toBe("1299 zł");
  });
});

import { describe, expect, it } from "vitest";
import { bezpiecznyAdres } from "./adresy";

describe("bezpiecznyAdres", () => {
  it("przepuszcza ścieżki sklepu", () => {
    expect(bezpiecznyAdres("/konto/zamowienia")).toBe("/konto/zamowienia");
    expect(bezpiecznyAdres("/checkout?krok=1")).toBe("/checkout?krok=1");
  });

  it("odrzuca obce domeny i dziwne adresy", () => {
    for (const zly of [
      "https://zly.pl",
      "//zly.pl",
      "/\\zly.pl",
      "javascript:alert(1)",
      "konto",
      "/konto\n/x",
      undefined,
      42,
    ]) {
      expect(bezpiecznyAdres(zly)).toBe("/konto");
    }
  });

  it("nie wraca na logowanie ani do /auth", () => {
    expect(bezpiecznyAdres("/logowanie")).toBe("/konto");
    expect(bezpiecznyAdres("/auth/potwierdz?x=1")).toBe("/konto");
  });
});

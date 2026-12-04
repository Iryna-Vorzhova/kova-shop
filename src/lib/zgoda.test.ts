import { describe, expect, it } from "vitest";
import { odczytajZgode } from "./zgoda";

describe("odczytajZgode", () => {
  it("brak ciasteczka → null (pokazujemy baner)", () => {
    expect(odczytajZgode("")).toBeNull();
    expect(odczytajZgode("inne=1; jeszcze=2")).toBeNull();
  });

  it("czyta zgodę i odmowę spośród innych ciasteczek", () => {
    expect(odczytajZgode("a=1; kova_zgoda=analityka; b=2")).toBe("analityka");
    expect(odczytajZgode("kova_zgoda=odrzucona")).toBe("odrzucona");
  });

  it("nieznana wartość → null", () => {
    expect(odczytajZgode("kova_zgoda=tak")).toBeNull();
  });
});

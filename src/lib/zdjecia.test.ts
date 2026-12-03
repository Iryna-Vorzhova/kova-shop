import { describe, expect, it } from "vitest";
import { adresZdjecia } from "./zdjecia";

const BAZA = "https://abc.supabase.co";

describe("adresZdjecia", () => {
  it("składa publiczny adres w buckecie produkty", () => {
    expect(adresZdjecia("kova-kettlebell-16/kafel-3f65803f", "avif", BAZA)).toBe(
      "https://abc.supabase.co/storage/v1/object/public/produkty/kova-kettlebell-16/kafel-3f65803f.avif",
    );
  });

  it("domyślnie daje WebP i ignoruje ukośniki na brzegach", () => {
    expect(adresZdjecia("/mata-kova/kafel-a393d0d0", undefined, `${BAZA}/`)).toBe(
      "https://abc.supabase.co/storage/v1/object/public/produkty/mata-kova/kafel-a393d0d0.webp",
    );
  });

  it("koduje znaki specjalne w nazwie", () => {
    expect(adresZdjecia("zestaw/zdjęcie 1", "webp", BAZA)).toContain(
      "/zestaw/zdj%C4%99cie%201.webp",
    );
  });
});

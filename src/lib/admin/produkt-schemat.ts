import { z } from "zod";

// Formularz „Admin — Edytuj produkt” / „Dodaj produkt”: sprawdzanie pól (serwer i testy).
// Ceny wpisywane jak w Figmie („519 zł”) — zamieniamy na grosze.

export const MAKS_ZDJECIE_BAJTY = 5 * 1024 * 1024;
export const TYPY_ZDJEC = ["image/jpeg", "image/png"] as const;
export const MAKS_OPIS = 4000;

/** „519 zł”, „519”, „1 049 zł”, „519,90”, „519.9” → grosze. null, gdy to nie jest cena. */
export function parsujCene(tekst: string): number | null {
  const t = tekst.replace(/zł/gi, "").replace(/[\s ]/g, "").replace(",", ".");
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(t)) return null;
  return Math.round(Number(t) * 100);
}

/** Grosze → wartość pola („519 zł”, „519,90 zł”). */
export function cenaDoPola(grosze: number | null): string {
  if (grosze === null) return "";
  const zl = grosze / 100;
  return `${Number.isInteger(zl) ? zl : zl.toFixed(2).replace(".", ",")} zł`;
}

/** „KOVA Kettlebell 16 kg” → „kova-kettlebell-16-kg”. */
export function slugZNazwy(nazwa: string): string {
  return nazwa
    .toLocaleLowerCase("pl")
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export const BLEDY = {
  nazwa: "Wpisz nazwę (2–120 znaków).",
  slug: "Slug: małe litery, cyfry i myślniki, np. kova-kettlebell-16.",
  slugZajety: "Ten slug ma już inny produkt.",
  opis: `Opis może mieć najwyżej ${MAKS_OPIS} znaków.`,
  cena: "Wpisz cenę, np. 519 zł.",
  cenaPrzed: "Cena przed promocją musi być wyższa niż cena.",
  stan: "Wpisz liczbę sztuk (0 albo więcej).",
  kategoria: "Wybierz kategorię.",
  waga: "Wybierz wagę.",
  wykonczenie: "Wybierz wykończenie.",
  wariantIstnieje: "Ten produkt ma już wariant w tym wykończeniu.",
} as const;

const zdjecie = z.object({
  id: z.uuid().optional(),
  sciezka: z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+$/),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});
export type ZdjecieFormularza = z.infer<typeof zdjecie> & { url: string };

const cenaPola = (komunikat: string) =>
  z.string().transform((t, ctx) => {
    const c = parsujCene(t);
    if (c === null) {
      ctx.addIssue({ code: "custom", message: komunikat });
      return z.NEVER;
    }
    return c;
  });

export const schematProduktu = z
  .object({
    nazwa: z.string().trim().min(2, BLEDY.nazwa).max(120, BLEDY.nazwa),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, BLEDY.slug)
      .max(80, BLEDY.slug),
    opis: z.string().trim().max(MAKS_OPIS, BLEDY.opis),
    cena: cenaPola(BLEDY.cena),
    cenaPrzed: z.string().transform((t, ctx) => {
      if (!t.trim()) return null;
      const c = parsujCene(t);
      if (c === null) {
        ctx.addIssue({ code: "custom", message: BLEDY.cena });
        return z.NEVER;
      }
      return c;
    }),
    stan: z
      .string()
      .trim()
      .regex(/^\d{1,6}$/, BLEDY.stan)
      .transform(Number),
    aktywny: z.boolean(),
    zdjecia: z.array(zdjecie).max(12),
  })
  .refine((d) => d.cenaPrzed === null || d.cenaPrzed > d.cena, {
    path: ["cenaPrzed"],
    message: BLEDY.cenaPrzed,
  });

export const schematNowego = z.object({
  kategoria: z.enum(["kettlebell", "zestaw", "akcesorium"], { error: BLEDY.kategoria }),
  waga: z.string().optional(),
  wykonczenie: z.string().optional(),
});

export type PoleProduktu =
  | "nazwa"
  | "slug"
  | "opis"
  | "cena"
  | "cenaPrzed"
  | "stan"
  | "zdjecia"
  | "kategoria"
  | "waga"
  | "wykonczenie";

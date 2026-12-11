import type { Dostepnosc } from "@/components/produkt/StanMagazynu";
import type { Produkt, Wariant } from "@/lib/produkt";

// Pomocnicze funkcje strony produktu (PDP i PDP zestawu): nazwy, stan magazynu, tolerancja wagi.

/**
 * Próg „niskiego stanu” — Figma pokazuje tylko przykład „Zostały 3 sztuki” (Stan magazynu 1068:520),
 * bez progu. Roboczo: 5 sztuk i mniej (zgłoszone w raporcie fazy 4).
 */
export const PROG_NISKIEGO_STANU = 5;

const formatOceny = new Intl.NumberFormat("pl-PL", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const formatKg = new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 2 });

export function formatujOcene(ocena: number) {
  return formatOceny.format(ocena);
}

/** „847 opinii”, „1 opinia”, „3 opinie”. */
export function liczbaOpiniiTekst(n: number) {
  const d = n % 10;
  const s = n % 100;
  if (n === 1) return "1 opinia";
  if (d >= 2 && d <= 4 && (s < 12 || s > 14)) return `${n} opinie`;
  return `${n} opinii`;
}

/** „Została 1 sztuka”, „Zostały 3 sztuki”, „Zostało 5 sztuk”. */
function zostaloSztuk(n: number) {
  const d = n % 10;
  const s = n % 100;
  if (n === 1) return "Została 1 sztuka";
  if (d >= 2 && d <= 4 && (s < 12 || s > 14)) return `Zostały ${n} sztuki`;
  return `Zostało ${n} sztuk`;
}

/** Stan magazynu wariantu — teksty z wariantów komponentu „Stan magazynu” (1068:520). Bez „· powiadomimy cię”
 * przy braku: powiadomień nie ma (decyzje P). */
export function stanMagazynu(stan: number): { stan: Dostepnosc; tekst: string } {
  if (stan <= 0) return { stan: "niedostepny", tekst: "Chwilowo brak" };
  if (stan <= PROG_NISKIEGO_STANU)
    return { stan: "niski", tekst: `${zostaloSztuk(stan)} · wysyłka jutro` };
  return { stan: "dostepny", tekst: "W magazynie · wysyłka jutro" };
}

/** Wagi kettlebelli zestawu (z wagą), np. [16, 20]. */
export function wagiZestawu(p: Produkt): number[] {
  return p.sklad.flatMap((s) => (s.rodzaj === "kettlebell" && s.waga !== null ? [s.waga] : []));
}

/** Skład zestawu do tytułu, np. „16 + 20 kg” albo „16 + 20 kg + mata”. */
export function skladTekst(p: Produkt): string {
  const wagi = wagiZestawu(p);
  const mata = p.sklad.some((s) => s.rodzaj === "akcesorium");
  return `${wagi.join(" + ")} kg${mata ? " + mata" : ""}`;
}

/** Waga kettlebella (z pierwszego wariantu). */
export function wagaProduktu(p: Produkt): number | null {
  return p.warianty.find((w) => w.waga !== null)?.waga ?? null;
}

/** Pełna nazwa do tytułu strony i JSON-LD, np. „KOVA Kettlebell 16 kg”. */
export function nazwaPelna(p: Produkt): string {
  const waga = wagaProduktu(p);
  if (p.rodzaj === "kettlebell" && waga !== null) return `${p.nazwa} ${waga} kg`;
  return p.nazwa;
}

/** Nazwa składnika zestawu, np. „KOVA Kettlebell 16 kg” (Figma: „1 × KOVA Kettlebell 16 kg”). */
export function nazwaSkladnika(nazwa: string, rodzaj: string) {
  return rodzaj === "kettlebell" ? `KOVA ${nazwa}` : nazwa;
}

/** Zakres wagi przy tolerancji, np. „od 15,84 do 16,16 kg”. */
export function zakresWagi(waga: number, tolerancjaPct: number) {
  const t = tolerancjaPct / 100;
  return `od ${formatKg.format(waga * (1 - t))} do ${formatKg.format(waga * (1 + t))} kg`;
}

/** Tolerancja z `products.specs` (np. 1 → ±1%). */
export function tolerancja(p: Produkt): number | null {
  const t = p.specyfikacja.tolerance_pct;
  return typeof t === "number" ? t : null;
}

/** Wiersze „Wymiary i materiał” z `products.specs` — brak pola = brak wiersza (decyzje F1). */
export function wierszeSpecyfikacji(p: Produkt): [string, string][] {
  const s = p.specyfikacja;
  const wiersze: [string, string][] = [];
  if (typeof s.material === "string") wiersze.push(["Materiał", s.material]);
  const srednica = s.handle_diameter_mm;
  if (typeof srednica === "number") wiersze.push(["Średnica uchwytu", `${srednica} mm`]);
  else if (srednica && typeof srednica === "object") {
    const pary = Object.entries(srednica as Record<string, unknown>)
      .filter(([, mm]) => typeof mm === "number")
      .map(([kg, mm]) => `${kg} kg: ${mm} mm`);
    if (pary.length) wiersze.push(["Średnica uchwytu", pary.join(" · ")]);
  }
  return wiersze;
}

/** Wariant z danym wykończeniem albo pierwszy (domyślny). */
export function wybierzWariant(warianty: Wariant[], wykonczenie?: string | null): Wariant {
  return warianty.find((w) => w.wykonczenie === wykonczenie) ?? warianty[0]!;
}

/** Suma cen składników kupionych osobno (u zestawu). */
export function sumaOsobno(p: Produkt): number {
  return p.sklad.reduce((s, x) => s + x.cena * x.ilosc, 0);
}

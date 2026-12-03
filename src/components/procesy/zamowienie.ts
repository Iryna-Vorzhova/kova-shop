// Wspólne dla komponentów zamówienia (Wiersz zamówienia, Etap zamówienia, Wybór statusu).
// Teksty statusów — z Figmy (📒UI KIT → „Wybór statusu” 1126:682).

export type StatusZamowienia = "oplacone" | "spakowane" | "wyslane" | "dostarczone";

export const STATUSY: readonly StatusZamowienia[] = [
  "oplacone",
  "spakowane",
  "wyslane",
  "dostarczone",
];

export const NAZWA_STATUSU: Record<StatusZamowienia, string> = {
  oplacone: "Opłacone",
  spakowane: "Spakowane",
  wyslane: "Wysłane",
  dostarczone: "Dostarczone",
};

/** Konkretna data, np. 12.11.2026 (strefa Polski — ten sam wynik na serwerze i w przeglądarce). */
export function formatujDate(data: Date): string {
  return new Intl.DateTimeFormat("pl-PL", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Europe/Warsaw",
  }).format(data);
}

/** Data z dniem tygodnia, np. „czwartek 3 grudnia”. */
export function formatujDzien(data: Date): string {
  const czesci = new Intl.DateTimeFormat("pl-PL", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Europe/Warsaw",
  }).formatToParts(data);
  const czesc = (typ: Intl.DateTimeFormatPartTypes) =>
    czesci.find((c) => c.type === typ)?.value ?? "";
  return `${czesc("weekday")} ${czesc("day")} ${czesc("month")}`;
}

/** Wartość atrybutu dateTime (RRRR-MM-DD w strefie Polski). */
export function dataIso(data: Date): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw" }).format(data);
}

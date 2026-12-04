// Dyrektywa Omnibus: przy obniżce ceny pokazujemy najniższą cenę z 30 dni przed obniżką.
// Ta sama reguła co funkcja `lowest_price_30d` w bazie, liczona w TS z wierszy `price_history`
// (jedno zapytanie dla wszystkich wariantów produktu zamiast osobnego RPC na wariant).
// Decyzja H: linia Omnibus tylko przy prawdziwej obniżce (poprzednia cena wyższa od obecnej).

export type OkresCeny = { cena: number; od: string; do: string | null };

const DOBA_MS = 24 * 60 * 60 * 1000;

/**
 * Najniższa cena z 30 dni przed wejściem obecnej ceny — albo `null`, gdy obecna cena
 * nie jest obniżką (brak historii albo poprzednia cena nie była wyższa).
 */
export function najnizszaCenaPrzedObnizka(historia: OkresCeny[]): number | null {
  const obecna = historia.find((o) => o.do === null);
  if (!obecna) return null;
  const start = Date.parse(obecna.od);

  const wczesniejsze = historia
    .filter((o) => o !== obecna && Date.parse(o.od) < start)
    .sort((a, b) => Date.parse(b.od) - Date.parse(a.od));
  const poprzednia = wczesniejsze[0];
  if (!poprzednia || poprzednia.cena <= obecna.cena) return null;

  const granica = start - 30 * DOBA_MS;
  const w30dniach = wczesniejsze.filter((o) => Date.parse(o.do ?? obecna.od) > granica);
  if (w30dniach.length === 0) return null;
  return Math.min(...w30dniach.map((o) => o.cena));
}

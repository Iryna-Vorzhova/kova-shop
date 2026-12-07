// Odmiana przez liczby: 1 pozycja, 2–4 pozycje (bez 12–14), 5+ pozycji.

export function odmiana(n: number, [jeden, kilka, wiele]: [string, string, string]): string {
  const r10 = n % 10;
  const r100 = n % 100;
  if (n === 1) return jeden;
  if (r10 >= 2 && r10 <= 4 && (r100 < 12 || r100 > 14)) return kilka;
  return wiele;
}

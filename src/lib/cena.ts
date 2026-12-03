function formatter(zGroszami: boolean) {
  return new Intl.NumberFormat("pl-PL", {
    style: "currency",
    currency: "PLN",
    minimumFractionDigits: zGroszami ? 2 : 0,
    maximumFractionDigits: zGroszami ? 2 : 0,
  });
}

/** Cena w groszach → tekst w zł, np. 34900 → „349 zł”, 34950 → „349,50 zł”. */
export function formatujCene(grosze: number): string {
  return formatter(grosze % 100 !== 0)
    .format(grosze / 100)
    .replace(/ /g, " ");
}

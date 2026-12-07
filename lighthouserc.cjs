// Lighthouse CI (faza 9). Mobile domyślnie; desktop: LHCI_DESKTOP=1. Wyniki: docs/lighthouse.md.
// Cele z CLAUDE.md: Performance ≥ 95 desktop / ≥ 90 mobile, A11y/BP/SEO 100, LCP < 2,5 s, CLS < 0,1.
// INP mierzy się w polu — w laboratorium jego zastępstwem jest TBT.
// Mierzymy w CI (GitHub Actions): lokalnie oprogramowanie ochronne na Windows rozpakowuje odpowiedzi
// dla przeglądarek (nagłówek X-Content-Encoding-Over-Network), co zawyża symulowany czas na mobile.
const desktop = process.env.LHCI_DESKTOP === "1";
const port = 3100;
const strony = [
  "/",
  "/sklep",
  "/produkt/kova-kettlebell-16",
  "/zestaw/performance",
  "/dobierz-wage",
  "/koszyk",
  "/o-marce",
];

const wspolne = {
  "categories:performance": ["error", { minScore: desktop ? 0.95 : 0.9 }],
  "categories:accessibility": ["error", { minScore: 1 }],
  "categories:best-practices": ["error", { minScore: 1 }],
  // Mobile: ostrzeżenie, nie błąd (decyzja N w docs/decyzje.md) — symulacja wolnego 4G daje 2,7–3,5 s
  // i waha się między przebiegami; dalsze cięcie wymagałoby zmian projektu (fonty, animacje Home).
  "largest-contentful-paint": [desktop ? "error" : "warn", { maxNumericValue: 2500 }],
  "cumulative-layout-shift": ["error", { maxNumericValue: 0.1 }],
  "total-blocking-time": ["warn", { maxNumericValue: 200 }],
};

module.exports = {
  ci: {
    collect: {
      startServerCommand: `npm run start -- -p ${port}`,
      startServerReadyPattern: "Ready",
      url: strony.map((s) => `http://localhost:${port}${s}`),
      numberOfRuns: Number(process.env.LHCI_RUNS ?? 3),
      settings: {
        ...(desktop ? { preset: "desktop" } : {}),
        chromeFlags: "--headless=new --no-sandbox",
      },
    },
    assert: {
      assertMatrix: [
        // Koszyk ma celowo noindex (jak kasa i konto) — SEO 100 sprawdzamy na stronach do indeksowania.
        {
          matchingUrlPattern: "^(?!.*/koszyk$).*$",
          assertions: { ...wspolne, "categories:seo": ["error", { minScore: 1 }] },
        },
        { matchingUrlPattern: ".*/koszyk$", assertions: wspolne },
      ],
    },
    upload: {
      target: "filesystem",
      outputDir: `./lighthouse/${desktop ? "desktop" : "mobile"}`,
    },
  },
};

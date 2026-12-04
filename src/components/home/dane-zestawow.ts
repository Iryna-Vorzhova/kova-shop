// Teksty sekcji „Zestawy” na Home (Figma: 966:2298 / 1041:3369). Ceny, nazwy, skład i zdjęcie
// zestawu — z bazy (kafleWedlug). Zdjęcia „w użyciu” — z Figmy (public/zdjecia/home/zestawy-*).

export type ZestawBlokTresc = {
  slug: string;
  /** Etykieta Iskry nad nazwą. */
  etykieta: string;
  opis: string;
  korzysci: string[];
  wUzyciu: { src: string; alt: string; width: number; height: number; podpis: string };
};

export const zestawyHome = {
  etykieta: "Zestawy",
  naglowek: ["Dwie wagi.", "Prawie każdy trening."] as [string, string],
  lead: "Kup je razem i zapłać mniej. Wybierz parę, która pasuje do tego, gdzie jesteś.",
  przycisk: "Zobacz zestaw",
  bloki: [
    {
      slug: "starter",
      etykieta: "Dla zaczynających",
      opis: "Nauczysz się swingu i przysiadu na lżejszym. Po kilku tygodniach sięgniesz po cięższy — bez dokupowania.",
      korzysci: ["Na pierwsze 3 miesiące", "Plan „Pierwsze 30 dni” w cenie"],
      wUzyciu: {
        src: "/zdjecia/home/zestawy-starter-salon.webp",
        alt: "Dłonie na uchwycie kettlebella podczas treningu",
        width: 1071,
        height: 1600,
        podpis: "8 kg · Salon · 21:30",
      },
    },
    {
      slug: "performance",
      etykieta: "Najczęściej wybierany",
      opis: "Para na co dzień. Cięższy do swingów, lżejszy do wyciskania nad głowę i get-upów.",
      korzysci: ["Dla 2–4 treningów w tygodniu", "Plan „Pierwsze 30 dni” w cenie"],
      wUzyciu: {
        src: "/zdjecia/home/zestawy-performance-balkon.webp",
        alt: "Dwa kettlebelle na podłodze, dłonie na uchwytach",
        width: 1600,
        height: 1068,
        podpis: "16 kg · Balkon, 9. piętro · 6:40",
      },
    },
    {
      slug: "pelny",
      etykieta: "Wszystko w jednym",
      opis: "Wszystko, czego potrzebujesz, żeby trenować wszędzie. Nic ponad to.",
      korzysci: ["Mata rozkłada się w 10 sekund", "Plan „Pierwsze 30 dni” w cenie"],
      wUzyciu: {
        src: "/zdjecia/home/zestawy-pelny-pole-mokotowskie.webp",
        alt: "Kettlebell trzymany w dłoni podczas treningu",
        width: 1067,
        height: 1600,
        podpis: "16 + 20 kg · Pole Mokotowskie · 18:20",
      },
    },
  ] satisfies ZestawBlokTresc[],
};

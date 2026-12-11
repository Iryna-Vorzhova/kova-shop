// Zdjęcia kettlebelli w każdym wykończeniu i każdej wadze — ta sama scena, inny kolor i rozmiar.
// Figma: 📒UI KIT → „Dyrekcja artystyczna contentu”: „Matte Black” (1258:60157),
// „Raw Steel” (1258:60156), „Chalk White” (1258:60155). Pliki: public/zdjecia/wykonczenia/.
// Uwagi z testów: przy zmianie wykończenia galeria ma pokazać ten kolor, a przy zmianie wagi
// zmienia się tylko kettlebell — bez skakania układu.

import type { ZdjecieGalerii } from "./Galeria";

const WAGI = [8, 12, 16, 20, 24] as const;
const NAZWY: Record<string, string> = {
  "czarny-mat": "Czarny mat",
  "surowa-stal": "Surowa stal",
  "kredowa-biel": "Kredowa biel",
};

/** Kolejność jak próbki wykończeń na PDP. */
export const WYKONCZENIA_ZE_ZDJECIAMI = ["czarny-mat", "surowa-stal", "kredowa-biel"] as const;

/** Skróty plików z Figmy, które zastępują zdjęcia wykończeń (żeby nie było duplikatów w galerii). */
export const ZDJECIA_ZASTAPIONE = [
  "e638a40f",
  "3f65803f",
  "0a358697",
  "32b1cc0a",
  "21756554",
  "715a3884",
];

/** Zdjęcia wykończeń dla wagi (8–24 kg) albo [] dla innych produktów. */
export function zdjeciaWykonczen(waga: number | null, wykonczenia: string[]): ZdjecieGalerii[] {
  if (waga === null || !(WAGI as readonly number[]).includes(waga)) return [];
  return WYKONCZENIA_ZE_ZDJECIAMI.filter((w) => wykonczenia.includes(w)).map((w) => ({
    src: `/zdjecia/wykonczenia/${w}-${waga}.webp`,
    alt: `KOVA Kettlebell ${waga} kg — ${NAZWY[w]}`,
    width: 1200,
    height: 896,
    wykonczenie: w,
  }));
}

import { adresZdjecia } from "@/lib/zdjecia";
import type { ZobaczZBliskaDane } from "./ZobaczZBliska";

// Dane sekcji „Zobacz z bliska” na Home (Figma: 920:2149 / 1041:3358).
// Zdjęcie = główne zdjęcie galerii 16 kg w bazie (product_images: kova-kettlebell-16, pozycja 1,
// to samo co w Figmie — hash e638a40f). Pozycje punktów w % ZDJĘCIA (nie kafla), przeliczone
// z ramki desktop 1440 (mobile: z ramki 390) — dzięki temu trzymają się odlewu przy każdej szerokości.

export const zobaczZBliskaHome: ZobaczZBliskaDane = {
  etykieta: "Anatomia odlewu",
  naglowek: ["Zobacz", "z bliska."],
  podpowiedz: "Najedź na punkty i zobacz, co robi różnicę w kettlu na lata",
  zdjecie: {
    src: adresZdjecia("kova-kettlebell-16/01-e638a40f"),
    alt: "KOVA Kettlebell 16 kg",
    width: 1200,
    height: 896,
  },
  punkty: [
    {
      tytul: "Uchwyt Ø 35 mm",
      opis: "Dobrze trzyma się na sucho i z magnezją. Bez ostrych krawędzi.",
      mobile: { x: 36.8, y: 44.2 },
      x: 34.4,
      y: 29,
    },
    {
      tytul: "Waga ±1%",
      opis: "Twoje 16 kg to naprawdę 16 kg. U innych zwykle ±3%.",
      mobile: { x: 26.7, y: 66 },
      x: 45.4,
      y: 66,
    },
    {
      tytul: "Jeden odlew",
      opis: "Bez spawów i łączeń. Nie ma co się zepsuć.",
      mobile: { x: 64.5, y: 18.8 },
      x: 66.6,
      y: 53.6,
      strona: "lewo",
    },
    {
      tytul: "Płaskie dno",
      opis: "Stoi stabilnie — odłożysz go w pół ruchu.",
      mobile: { x: 54.2, y: 82.8 },
      x: 53.2,
      y: 78.8,
      strona: "lewo",
    },
  ],
};

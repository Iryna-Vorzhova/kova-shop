// Tematy Pomocy — kolejność i etykiety z „Menu konta — podpozycja” w ramkach „Moje konto — Pomoc — …”;
// adresy z Mapy nawigacji (docs/inwentarz.md, sekcja 5).

export type TematPomocy = { etykieta: string; href: string };

export const TEMATY_POMOCY: TematPomocy[] = [
  { etykieta: "Dostawa i zwroty", href: "/pomoc/dostawa" },
  { etykieta: "Gwarancja", href: "/pomoc/gwarancja" },
  { etykieta: "FAQ", href: "/pomoc/faq" },
  { etykieta: "Kontakt", href: "/kontakt" },
  { etykieta: "Polityka prywatności", href: "/polityka-prywatnosci" },
  { etykieta: "Regulamin", href: "/regulamin" },
];

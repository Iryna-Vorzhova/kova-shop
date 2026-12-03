import type { DaneNawigacji } from "@/components/nawigacja/dane";
import type { DaneStopki } from "@/components/nawigacja/Stopka";

// Dane z Figmy (Nav bar B 931:2240, Nav mobile 1044:1588, Stopka 1071:5003);
// adresy z Mapy nawigacji (docs/inwentarz.md, sekcja 5).

export const daneNawigacji: DaneNawigacji = {
  logo: { etykieta: "KOVA", href: "/" },
  sklep: {
    etykieta: "Sklep",
    kategorie: [
      {
        etykieta: "Kettlebelle",
        href: "/sklep?kategoria=kettlebelle",
        ikona: "kettlebell-outline",
        pozycje: [
          { etykieta: "8 kg", href: "/produkt/kova-kettlebell-8", cena: 34900 },
          { etykieta: "12 kg", href: "/produkt/kova-kettlebell-12", cena: 42900 },
          {
            etykieta: "16 kg",
            href: "/produkt/kova-kettlebell-16",
            cena: 51900,
            plakietka: "Najlepszy wybór",
          },
          { etykieta: "20 kg", href: "/produkt/kova-kettlebell-20", cena: 60900 },
          { etykieta: "24 kg", href: "/produkt/kova-kettlebell-24", cena: 69900 },
        ],
      },
      {
        etykieta: "Zestawy",
        href: "/sklep?kategoria=zestawy",
        ikona: "package-outline",
        meta: "oszczędzasz do 178 zł",
        pozycje: [
          { etykieta: "Starter · 8 + 12 kg", href: "/zestaw/starter", cena: 72900 },
          {
            etykieta: "Performance · 16 + 20 kg",
            href: "/zestaw/performance",
            cena: 104900,
            plakietka: "Hit",
          },
          { etykieta: "Pełny · 16 + 20 kg + mata", href: "/zestaw/pelny", cena: 129900 },
        ],
      },
      {
        etykieta: "Akcesoria",
        href: "/sklep?kategoria=akcesoria",
        ikona: "yoga-mat-outline",
        pozycje: [
          { etykieta: "Mata KOVA · 6 mm, naturalna guma", href: "/produkt/mata-kova", cena: 34900 },
        ],
      },
    ],
    wszystkie: { etykieta: "Zobacz wszystkie (9)", href: "/sklep" },
  },
  linki: [
    { etykieta: "Dobierz wagę", href: "/dobierz-wage" },
    { etykieta: "O nas", href: "/o-marce" },
  ],
  zalogowany: false,
  konto: { etykieta: "Konto", hrefZalogowany: "/konto", hrefGosc: "/logowanie" },
  koszyk: { etykieta: "Koszyk", href: "/koszyk", liczba: 0 },
};

export const kartaQuizu = {
  href: "/dobierz-wage",
  zdjecie: { src: "/zdjecia/quiz-wejscie.png", alt: "" },
  plakietka: "Quiz · 3 pytania · 1 min",
  tytul: "Jaka waga jest dla ciebie?",
  tekst: "Odpowiedz na 3 pytania — polecimy wagę na start.",
  cta: "Zacznij quiz →",
};

export const wymiana = {
  tekst: "Waga nie pasuje? Wymienimy ją gratis w 30 dni.",
  etykieta: "Jak działa wymiana →",
  href: "/pomoc/dostawa#wymiana",
};

export const kartaQuizuMobile = {
  href: "/dobierz-wage",
  tekst: "Nie wiesz, jaką wagę wybrać?",
  cta: "3 pytania · 1 minuta →",
};

export const pomoc = { etykieta: "Pomoc", href: "/pomoc/dostawa" };

export const daneStopki: DaneStopki = {
  kolumny: [
    [
      {
        tytul: "Sklep",
        linki: [
          { etykieta: "Kettlebelle 8–24 kg", href: "/sklep?kategoria=kettlebelle" },
          { etykieta: "Zestawy", href: "/sklep?kategoria=zestawy" },
          { etykieta: "Mata KOVA", href: "/produkt/mata-kova" },
          { etykieta: "Plan „Pierwsze 30 dni”", href: "/konto/plan" },
        ],
      },
      {
        tytul: "O nas",
        linki: [
          { etykieta: "Nasza historia", href: "/o-marce" },
          { etykieta: "Opinie", href: "/#opinie" },
          { etykieta: "Dobierz wagę", href: "/dobierz-wage" },
        ],
      },
    ],
    [
      {
        tytul: "Pomoc",
        linki: [
          { etykieta: "Dostawa i zwroty", href: "/pomoc/dostawa" },
          { etykieta: "Wymiana wagi", href: "/pomoc/dostawa#wymiana" },
          { etykieta: "Gwarancja", href: "/pomoc/gwarancja" },
          { etykieta: "FAQ", href: "/pomoc/faq" },
          { etykieta: "Kontakt", href: "/kontakt" },
        ],
      },
      {
        tytul: "Konto",
        linki: [
          { etykieta: "Zaloguj się", href: "/logowanie" },
          { etykieta: "Śledź zamówienie", href: "/konto/zamowienia" },
        ],
      },
    ],
  ],
  // Adresy profili do uzupełnienia (brak w Figmie).
  social: [
    { ikona: "instagram-outline", etykieta: "Instagram", href: "#" },
    { ikona: "tiktok-outline", etykieta: "TikTok", href: "#" },
    { ikona: "youtube-outline", etykieta: "YouTube", href: "#" },
  ],
  email: "support@kovakettlebell.com",
  godziny: "pon.–pt. 9–18",
  prawaAutorskie: "© 2026 KOVA",
  prawne: [
    { etykieta: "Polityka prywatności", href: "/polityka-prywatnosci" },
    { etykieta: "Regulamin", href: "/regulamin" },
    { etykieta: "Pliki cookie", href: "/polityka-prywatnosci#cookie" },
  ],
  autor: "Zaprojektowała Iryna Vorzhova",
  marka: {
    haslo: "Twoja siłownia.",
    hasloCiche: "Wszędzie.",
    podpis: "Odlane z żeliwa. Na całe życie.",
  },
  newsletter: {
    etykieta: "Newsletter",
    tytul: "Jeden mail w miesiącu.",
    tytulCichy: "Warto go otworzyć.",
    opis: "Nowości, porady treningowe i rabaty tylko dla subskrybentów.",
    uwaga: "Zero spamu. Wypiszesz się jednym kliknięciem.",
  },
};

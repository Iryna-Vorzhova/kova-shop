import type { ZobaczZBliskaDane } from "@/components/home/ZobaczZBliska";
import { zobaczZBliskaHome } from "@/components/home/dane-hotspotow";
import type { NazwaIkony } from "@/components/ikony/sciezki";
import { adresZdjecia } from "@/lib/zdjecia";

// Teksty stron produktu z Figmy (🎨UI): „PDP — Desktop/Mobile — Ślady” (1061:3652 / 1062:3871)
// i „PDP zestawu — Desktop/Mobile — Ślady” (1112:14237 / 1112:14616).
// Gdy mobile ma krótszy tekst niż desktop — pole `mobile`.

export type TekstRwd = { desktop: string; mobile?: string };

/** Kolory próbek wykończeń. W bazie jest tylko „Czarny mat” (decyzje F1) — reszta z ramki PDP. */
export const KOLORY_PROBEK: Record<string, string> = {
  "czarny-mat": "#171717",
  "surowa-stal": "#9e9e99",
  "kredowa-biel": "#f0ede5",
};

// ─── Kafel zakupu ──────────────────────────────────────────────────────────────

export const KORZYSCI_KETTLEBELLA = [
  "Dożywotnia gwarancja na odlew",
  "Wymiana wagi gratis w 30 dni",
  "Darmowa dostawa i zwrot w UE",
];

export const KORZYSCI_ZESTAWU: { ikona: NazwaIkony; tekst: string }[] = [
  { ikona: "local_shipping", tekst: "Darmowa dostawa i zwrot — także dwóch ciężkich paczek" },
  { ikona: "all_inclusive", tekst: "Dożywotnia gwarancja na oba odlewy" },
  { ikona: "sync_alt", tekst: "Każdą wagę z zestawu wymienisz za darmo w 30 dni" },
  { ikona: "calendar_month", tekst: "Plan „Pierwsze 30 dni” w cenie" },
];

// ─── Zobacz z bliska ───────────────────────────────────────────────────────────
// Na PDP 16 kg i PDP zestawu Performance Figma pokazuje tę samą scenę co Home (zdjęcie 16 kg,
// punkty „Uchwyt Ø 35 mm”, „Twoje 16 kg…”). Dane dotyczą 16 kg, więc sekcja jest tylko przy
// produktach z kettlebellem 16 kg (decyzje F1: nie przenosimy danych 16 kg na inne wagi).

export function hotspotyProduktu(wagi: number[]): ZobaczZBliskaDane | null {
  return wagi.includes(16) ? zobaczZBliskaHome : null;
}

// ─── Która waga? ───────────────────────────────────────────────────────────────

export const KTORA_WAGA = {
  etykieta: "Dobór wagi",
  tytul: "Która waga?",
  dopisek: "Zależy, od czego zaczynasz.",
  przycisk: "Zrób quiz — 1 minuta",
  kafle: [
    {
      wagi: [8],
      etykieta: "Na start",
      waga: "8 kg",
      opis: {
        desktop: "Pierwszy kettle. Nauczysz się ruchów i wzmocnisz chwyt.",
        mobile: "Pierwszy kettle. Nauczysz się ruchów.",
      },
    },
    {
      wagi: [12],
      etykieta: "Poziom średni",
      waga: "12 kg",
      opis: {
        desktop: "Drugi krok. Więcej powtórzeń i pewniejsza technika.",
        mobile: "Więcej powtórzeń, pewniejsza technika.",
      },
    },
    {
      wagi: [16],
      etykieta: "Uniwersalna",
      waga: "16 kg",
      opis: {
        desktop: "Najczęściej wybierana. Swingi, wstawanie, wyciskanie.",
        mobile: "Najczęściej wybierana.",
      },
    },
    {
      wagi: [20, 24],
      etykieta: "Zaawansowani",
      waga: "20–24 kg",
      opis: {
        desktop: "Ciężkie swingi i trening dwoma kettlami.",
        mobile: "Ciężkie swingi i dwa kettle.",
      },
    },
  ] satisfies { wagi: number[]; etykieta: string; waga: string; opis: TekstRwd }[],
};

// ─── Porównanie ────────────────────────────────────────────────────────────────

export const POROWNANIE = {
  etykieta: "Porównanie",
  tytul: "Różnicę czuć w dłoni.",
  dopisek: "Tu jest na papierze.",
  kolumny: { kova: "KOVA", zwykly: { desktop: "Zwykły kettlebell", mobile: "Zwykły" } },
  wiersze: [
    {
      cecha: "Tolerancja wagi",
      kova: "±1%",
      zwykly: { desktop: "±3% albo brak danych", mobile: "±3%" },
    },
    {
      cecha: "Budowa",
      kova: "Jeden odlew",
      zwykly: { desktop: "Powłoka ukrywa łączenia", mobile: "Łączenia pod powłoką" },
    },
    { cecha: "Gwarancja", kova: "Dożywotnia", zwykly: { desktop: "2 lata" } },
    {
      cecha: "Zła waga",
      kova: { desktop: "Wymiana gratis w 30 dni", mobile: "Wymiana gratis" },
      zwykly: { desktop: "Zwrot na twój koszt" },
    },
    // Na mobile Figma nie ma wiersza „Trening”.
    {
      cecha: "Trening",
      kova: "Plan 30 dni w cenie",
      zwykly: { desktop: "Radź sobie sam" },
      tylkoDesktop: true,
    },
  ] satisfies {
    cecha: string;
    kova: string | TekstRwd;
    zwykly: TekstRwd;
    tylkoDesktop?: boolean;
  }[],
  gwarancja: {
    etykieta: "Gwarancja dobrej wagi",
    tytul: "Wybierz spokojnie.",
    dopisek: "Wymienimy.",
    opis: {
      desktop:
        "Jeśli po kilku treningach waga okaże się za lekka albo za ciężka, wymienimy ją za darmo w ciągu 30 dni.",
      mobile: "Za lekka albo za ciężka? Wymienimy ją za darmo w 30 dni.",
    },
    link: "Jak działa wymiana →",
  },
};

// ─── Specyfikacja, pytania, upsell ─────────────────────────────────────────────

export const SPECYFIKACJA = {
  etykieta: "Specyfikacja",
  tytul: { kettlebell: "Liczby,", zestaw: "Liczby," },
  dopisek: { kettlebell: "które stoją za wagą.", zestaw: "które stoją za wagami." },
  akordeon: "Wymiary i materiał",
};

export const PYTANIA = {
  etykieta: "Pytania",
  tytul: { kettlebell: "Zanim zapytasz.", zestaw: "Pytania o zestaw." },
  /** Tylko mobile (nagłówek sekcji). */
  dopiseMobile: "Krótko.",
  opis: "Nie ma tu twojego pytania? Odpowiadamy w ciągu jednego dnia roboczego.",
  link: "Napisz do nas →",
};

export const UPSELL = {
  kettlebell: {
    etykieta: "Skompletuj",
    tytul: "Do pary.",
    dopisek: "Zestawy wychodzą taniej.",
    slugi: ["starter", "performance", "mata-kova"],
  },
  zestaw: {
    etykieta: "Porównaj",
    tytul: "Inne zestawy.",
    dopisek: "Mniej albo więcej.",
    slugi: ["starter", "performance", "pelny"],
  },
};

/** Etykiety kafli zestawów na PDP zestawu (Figma: Performance → Starter „Na start”, Pełny „Wszystko w jednym”). */
export const ETYKIETY_ZESTAWOW: Record<string, string> = {
  starter: "Na start",
  pelny: "Wszystko w jednym",
};

// ─── PDP zestawu ───────────────────────────────────────────────────────────────

export const ZESTAW = {
  wZestawie: "W zestawie",
  wykonczenie: "Wykończenie obu wag",
  przycisk: "Dodaj zestaw do koszyka",
  przyciskPaska: "Dodaj zestaw",
  dobierz: { pytanie: "Nie wiesz, czy to twoje wagi?", link: "Dobierz wagę →" },
  osobno: "osobno",
  cena: { etykieta: "Cena i dla kogo", tytul: "Taniej niż osobno.", dopisek: "Ta sama jakość." },
  razem: "Razem",
  kafelOsobno: "Osobno",
  wKieszeni: (kwota: string) => `${kwota} zostaje w twojej kieszeni.`,
  oszczedzasz: (kwota: string) => `Oszczędzasz ${kwota}`,
  zobacz: (nazwa: string) => `Zobacz ${nazwa.toLowerCase()} →`,
};

/** Teksty, które Figma ma tylko dla Zestawu Performance (Starter i Pełny ich nie mają — decyzje F1). */
export type TekstyZestawu = {
  sekcja: { etykieta: string; tytul: string; dopisek: string };
  skladniki: Record<
    string,
    {
      tytul: string;
      opis: string;
      zdjecie: { src: string; alt: string; width: number; height: number };
    }
  >;
  podpisCeny: string;
  dlaKogo: {
    etykieta: string;
    tytul: string;
    punkty: string[];
    alternatywa: string;
  };
};

export const TEKSTY_ZESTAWOW: Record<string, TekstyZestawu> = {
  performance: {
    sekcja: { etykieta: "W zestawie", tytul: "Dwie wagi,", dopisek: "które się uzupełniają." },
    skladniki: {
      "kova-kettlebell-16": {
        tytul: "Twoja waga na co dzień.",
        opis: "Swingi, tureckie wstawanie i wyciskania. Na niej uczysz się techniki i robisz większość treningów.",
        // To samo zdjęcie co w Figmie (hash 3f65803f) — kafel 16 kg w Storage.
        zdjecie: {
          src: adresZdjecia("kova-kettlebell-16/kafel-3f65803f"),
          alt: "KOVA Kettlebell 16 kg",
          width: 1200,
          height: 896,
        },
      },
      "kova-kettlebell-20": {
        tytul: "Kiedy 16 kg robi się za lekkie.",
        opis: "Cięższe swingi, przysiady i martwy ciąg. Daje miejsce na postęp, zanim sięgniesz po 24 kg.",
        // Figma: hash c5d3302b — zdjęcie 5 z galerii 16 kg w Storage.
        zdjecie: {
          src: adresZdjecia("kova-kettlebell-16/05-c5d3302b"),
          alt: "Kobieta w przysiadzie z kettlebellem na siłowni",
          width: 1200,
          height: 896,
        },
      },
    },
    podpisCeny: "Te same dwie wagi, jedna dostawa.",
    dlaKogo: {
      etykieta: "Dla kogo",
      tytul: "Ten zestaw jest dla ciebie, jeśli…",
      punkty: [
        "Trenujesz już regularnie, 2–4 razy w tygodniu",
        "16 kg robi się za lekkie",
        "Trenujecie we dwoje — każde ma swoją wagę",
      ],
      alternatywa: "Dopiero zaczynasz? Lepszy będzie Zestaw Starter (8 + 12 kg).",
    },
  },
};

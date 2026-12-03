import { FormularzNewslettera } from "@/components/formularze/FormularzNewslettera";
import Link from "next/link";
import type { DaneNawigacji } from "@/components/nawigacja/dane";
import { IkonaNawigacji } from "@/components/nawigacja/IkonaNawigacji";
import { LinkNawigacji, PrzyciskMenuNawigacji } from "@/components/nawigacja/LinkNawigacji";
import { LinkTekstowy } from "@/components/nawigacja/LinkTekstowy";
import { Logo } from "@/components/nawigacja/Logo";
import { MenuKategoria } from "@/components/nawigacja/MenuKategoria";
import { MenuPozycja } from "@/components/nawigacja/MenuPozycja";
import { NavBarB } from "@/components/nawigacja/NavBarB";
import { NavMobile } from "@/components/nawigacja/NavMobile";
import { Okruszki } from "@/components/nawigacja/Okruszki";
import { PasekInformacyjny } from "@/components/nawigacja/PasekInformacyjny";
import { PrzyciskIkony } from "@/components/nawigacja/PrzyciskIkony";
import { Stopka, type DaneStopki } from "@/components/nawigacja/Stopka";
import { StrzalkaKafla } from "@/components/nawigacja/StrzalkaKafla";
import { Komponent, Sekcja, Wariant } from "./Pokaz";

// Dane z Figmy (Nav bar B 931:2240, Nav mobile 1044:1588, Stopka 1071:5003);
// adresy z Mapy nawigacji (docs/inwentarz.md, sekcja 5).

const daneNawigacji: DaneNawigacji = {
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
    { etykieta: "Dobierz wagę", href: "/dobierz-wage", aktywny: true },
    { etykieta: "O nas", href: "/o-marce" },
  ],
  zalogowany: false,
  konto: { etykieta: "Konto", hrefZalogowany: "/konto", hrefGosc: "/logowanie" },
  koszyk: { etykieta: "Koszyk", href: "/koszyk", liczba: 2 },
};

const kartaQuizu = {
  href: "/dobierz-wage",
  zdjecie: { src: "/styleguide/quiz-wejscie.png", alt: "" },
  plakietka: "Quiz · 3 pytania · 1 min",
  tytul: "Jaka waga jest dla ciebie?",
  tekst: "Odpowiedz na 3 pytania — polecimy wagę na start.",
  cta: "Zacznij quiz →",
};

const wymiana = {
  tekst: "Waga nie pasuje? Wymienimy ją gratis w 30 dni.",
  etykieta: "Jak działa wymiana →",
  href: "/pomoc/dostawa#wymiana",
};

const kartaQuizuMobile = {
  href: "/dobierz-wage",
  tekst: "Nie wiesz, jaką wagę wybrać?",
  cta: "3 pytania · 1 minuta →",
};

const pomoc = { etykieta: "Pomoc", href: "/pomoc/dostawa" };

const daneStopki: DaneStopki = {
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

const warianty = ["primary", "secondary", "ciemny", "szklo"] as const;

export function Nawigacja() {
  return (
    <Sekcja id="nawigacja" tytul="Nawigacja">
      <Komponent
        nazwa="Logo — minimal"
        figma="939:1807"
        opis="Uproszczone logo KOVA: geometryczna głowa (bez sierści i zębów) + kettlebell z „V”. Wersje: pełne (znak + KOVA) i sam znak, czarne i białe. Minimalny rozmiar znaku: 20 px."
      >
        <Wariant nazwa="Pełne · czarne">
          <Logo />
        </Wariant>
        <Wariant nazwa="Znak · czarny">
          <Logo typ="znak" />
        </Wariant>
        <Wariant nazwa="Znak · 20 px (minimum)">
          <Logo typ="znak" wysokosc={20} />
        </Wariant>
      </Komponent>
      <Komponent nazwa="Logo — minimal (białe)" figma="939:1807" ciemne>
        <Wariant nazwa="Pełne · białe">
          <Logo kolor="biale" />
        </Wariant>
        <Wariant nazwa="Znak · biały">
          <Logo typ="znak" kolor="biale" />
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Przycisk ikony"
        figma="1013:2073"
        opis="Przycisk z samą ikoną, 40×40, promień 4. Szkło tylko na zdjęciach. Ikonę zmieniasz właściwością „Ikona”. Zawsze dodaj aria-label."
      >
        {warianty
          .filter((w) => w !== "szklo")
          .map((w) => (
            <div key={w} className="flex gap-l">
              <Wariant nazwa={`${w} · default (najedź, kliknij)`}>
                <PrzyciskIkony wariant={w} etykieta="Dalej" />
              </Wariant>
              <Wariant nazwa={`${w} · disabled`}>
                <PrzyciskIkony wariant={w} etykieta="Dalej" disabled />
              </Wariant>
            </div>
          ))}
        <div className="flex gap-l rounded-control bg-(image:--gradient-zeliwo-iskra) p-m">
          <Wariant nazwa="szkło · default (najedź, kliknij)">
            <PrzyciskIkony wariant="szklo" etykieta="Dalej" />
          </Wariant>
          <Wariant nazwa="szkło · disabled">
            <PrzyciskIkony wariant="szklo" etykieta="Dalej" disabled />
          </Wariant>
        </div>
      </Komponent>

      <Komponent
        nazwa="Strzałka kafla"
        figma="963:3603"
        opis="Strzałka w rogu kafla bento, 40×40, promień 4, ikona arrow_forward 16. Nie jest osobnym przyciskiem — linkiem jest cały kafel; hover kafla przełącza strzałkę na Iskrę. Ciemny — na jasnych kaflach, Przezroczysty (szkło) — na zdjęciach."
      >
        <Wariant nazwa="Ciemny · najedź na kafel">
          <Link
            href="#strzalka-kafla"
            className="group flex h-32 w-48 items-end justify-end rounded-tile bg-surface-card p-m"
          >
            <span className="sr-only">Przykładowy kafel</span>
            <StrzalkaKafla />
          </Link>
        </Wariant>
        <Wariant nazwa="Przezroczysty · najedź na kafel">
          <Link
            href="#strzalka-kafla"
            className="group flex h-32 w-48 items-end justify-end rounded-tile bg-(image:--gradient-zeliwo-iskra) p-m"
          >
            <span className="sr-only">Przykładowy kafel</span>
            <StrzalkaKafla styl="przezroczysty" />
          </Link>
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Link tekstowy"
        figma="1068:498"
        opis="Link w treści: Geist Mono 12, wielkie litery, podkreślony, strzałka → gdy prowadzi dalej. Hover: bez podkreślenia, kolor text/accent. Na Żeliwie: text/inverse. Do akcji używaj przycisku, nie linku. Obszar kliknięcia: min. 32 px wysokości (padding 8 góra/dół, token space/s) — tekst 16 px, ale łatwo trafić palcem."
      >
        <Wariant nazwa="Default (najedź)">
          <LinkTekstowy href="/pomoc/dostawa#wymiana">Jak działa wymiana →</LinkTekstowy>
        </Wariant>
      </Komponent>
      <Komponent nazwa="Link tekstowy — na ciemnym" figma="1068:498" ciemne>
        <Wariant nazwa="Na ciemnym">
          <LinkTekstowy href="/pomoc/dostawa#wymiana" naCiemnym>
            Jak działa wymiana →
          </LinkTekstowy>
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Okruszki"
        figma="1105:627"
        opis="Okruszki (breadcrumbs): ścieżka jako linki (text/secondary), bieżąca strona bez linku (text/primary, aria-current=„page”). Obszar kliknięcia 32 px. Na mobile pokazuj tylko „← Pomoc”."
      >
        <Wariant nazwa="Desktop">
          <Okruszki
            className="w-[768px]"
            sciezka={[
              { etykieta: "Strona główna", href: "/" },
              { etykieta: "Pomoc", href: "/pomoc/dostawa" },
            ]}
            biezaca="Dostawa i zwroty"
          />
        </Wariant>
        <Wariant nazwa="Mobile (kontener < 768 px)">
          <Okruszki
            className="w-[358px]"
            sciezka={[
              { etykieta: "Strona główna", href: "/" },
              { etykieta: "Pomoc", href: "/pomoc/dostawa" },
            ]}
            biezaca="Dostawa i zwroty"
          />
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Pasek informacyjny"
        figma="1026:6325"
        opis="Globalny pasek nad stroną (z wireframe’ów UX). Żeliwo, Geist Mono 11. Nav bar B pływa 24 px pod nim. Na mobile: jeden tekst, przewijany."
      >
        <div className="flex w-full flex-col gap-l">
          <Wariant nazwa="Desktop">
            <PasekInformacyjny
              className="w-full min-w-[768px]"
              teksty={["Darmowa dostawa w całej UE", "Dożywotnia gwarancja na każdy odlew"]}
            />
          </Wariant>
          <Wariant nazwa="Mobile (przewijany; stoi przy reduced motion)">
            <PasekInformacyjny
              className="w-[390px]"
              teksty={["Darmowa dostawa w całej UE", "Dożywotnia gwarancja na każdy odlew"]}
            />
          </Wariant>
        </div>
      </Komponent>

      <Komponent
        nazwa="Link nawigacji"
        figma="1015:1762"
        opis="Link w pasku nawigacji. Geist Mono 12, wielkie litery, wysokość 32. Aktywny = bieżąca strona (kropka Iskry). Z menu: chevron, stan Otwarty gdy panel jest rozwinięty (aria-expanded)."
      >
        <Wariant nazwa="Tekst · default (najedź, kliknij, Tab)">
          <LinkNawigacji href="/dobierz-wage" etykieta="Dobierz wagę" />
        </Wariant>
        <Wariant nazwa="Tekst · aktywny">
          <LinkNawigacji href="/dobierz-wage" etykieta="Dobierz wagę" aktywny />
        </Wariant>
        <Wariant nazwa="Z menu · default">
          <PrzyciskMenuNawigacji etykieta="Dobierz wagę" />
        </Wariant>
        <Wariant nazwa="Z menu · aktywny">
          <PrzyciskMenuNawigacji etykieta="Dobierz wagę" aktywny />
        </Wariant>
        <Wariant nazwa="Z menu · otwarty">
          <PrzyciskMenuNawigacji etykieta="Dobierz wagę" otwarty />
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Ikona nawigacji"
        figma="1015:1775"
        opis="Ikona w pasku nawigacji (szukaj, konto, koszyk). 40×40, ikona 24. Zawsze z aria-label. Licznik: tylko gdy koszyk > 0, Żeliwo + biała cyfra, bez Iskry."
      >
        <Wariant nazwa="Konto (najedź, kliknij, Tab)">
          <IkonaNawigacji href="/logowanie" ikona="account-outline" etykieta="Konto" />
        </Wariant>
        <Wariant nazwa="Koszyk · pusty">
          <IkonaNawigacji href="/koszyk" ikona="cart-outline" etykieta="Koszyk" licznik={0} />
        </Wariant>
        <Wariant nazwa="Koszyk · licznik 2">
          <IkonaNawigacji href="/koszyk" ikona="cart-outline" etykieta="Koszyk" licznik={2} />
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Menu — kategoria"
        figma="1015:1818"
        opis="Nagłówek kategorii w panelu Sklep. H4 24 + ikona 24. Hover: tło Beton i strzałka. Meta (np. oszczędność) opcjonalna."
      >
        <Wariant nazwa="Default (najedź, kliknij, Tab)">
          <MenuKategoria
            className="w-[352px]"
            href="/sklep?kategoria=kettlebelle"
            etykieta="Kettlebelle"
            ikona="kettlebell-outline"
          />
        </Wariant>
        <Wariant nazwa="Aktywny">
          <MenuKategoria
            className="w-[352px]"
            href="/sklep?kategoria=kettlebelle"
            etykieta="Kettlebelle"
            ikona="kettlebell-outline"
            aktywny
          />
        </Wariant>
        <Wariant nazwa="Z meta">
          <MenuKategoria
            className="w-[352px]"
            href="/sklep?kategoria=zestawy"
            etykieta="Zestawy"
            ikona="package-outline"
            meta="oszczędzasz do 178 zł"
          />
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Menu — pozycja"
        figma="1015:1840"
        opis="Pozycja w panelu Sklep (waga + cena). Wcięcie 40 pod ikoną kategorii. Hover: tło Beton."
      >
        <Wariant nazwa="Default (najedź, kliknij, Tab)">
          <MenuPozycja
            className="w-[352px]"
            href="/produkt/kova-kettlebell-8"
            etykieta="8 kg"
            cena={34900}
          />
        </Wariant>
        <Wariant nazwa="Aktywny">
          <MenuPozycja
            className="w-[352px]"
            href="/produkt/kova-kettlebell-8"
            etykieta="8 kg"
            cena={34900}
            aktywny
          />
        </Wariant>
        <Wariant nazwa="Z plakietką">
          <MenuPozycja
            className="w-[352px]"
            href="/produkt/kova-kettlebell-8"
            etykieta="8 kg"
            cena={34900}
            plakietka="Bestseller"
          />
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Nav bar B — Pigułka"
        figma="931:2240"
        opis="Wersja B nawigacji (inspiracja: Kalstore). Pływająca karta na środku, top 16px. Klik w „Sklep ⌄” rozwija tę samą kartę w panel (Smart animate 300 ms), tło strony przyciemnia się do 40%. Klik ponownie lub poza kartą zamyka."
      >
        <div className="flex flex-col gap-l">
          <Wariant nazwa="Close (kliknij „Sklep”; Esc / klik poza zamyka)">
            <NavBarB dane={daneNawigacji} kartaQuizu={kartaQuizu} wymiana={wymiana} />
          </Wariant>
          <Wariant nazwa="Open (podgląd, bez przyciemnienia)">
            <NavBarB
              dane={{
                ...daneNawigacji,
                linki: daneNawigacji.linki.map((l) => ({ ...l, aktywny: false })),
              }}
              kartaQuizu={kartaQuizu}
              wymiana={wymiana}
              podgladOtwarty
            />
          </Wariant>
        </div>
      </Komponent>

      <Komponent
        nazwa="Nav mobile — Pigułka"
        figma="1044:1588"
        opis="Nawigacja mobile: pigułka 374 px (8 px od krawędzi), logo 24, torba z licznikiem, menu. Otwarte: panel na całą wysokość ekranu ze skrótami Sklepu, linkami i CTA quizu. Esc / tap w × zamyka, body bez scrolla."
      >
        <Wariant nazwa="Zamknięte (kliknij menu)">
          <NavMobile
            className="w-[374px]"
            dane={daneNawigacji}
            pomoc={pomoc}
            kartaQuizu={kartaQuizuMobile}
          />
        </Wariant>
        <Wariant nazwa="Otwarte (podgląd)">
          <NavMobile
            className="w-[374px]"
            dane={daneNawigacji}
            pomoc={pomoc}
            kartaQuizu={kartaQuizuMobile}
            podgladOtwarty
          />
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Stopka"
        figma="1071:5003"
        opis="Stopka całej strony: kafel linków (Sklep, Pomoc, O nas, Konto, social, kontakt, prawne), kafel marki (Iskra, gradient Iskra → Żar) i kafel newslettera (Żeliwo, Formularz newslettera). Desktop: 3 kafle w rzędzie. Mobile: od góry newsletter, marka (logo), linki w 2 kolumnach na dole. Zawsze ostatni element strony, szerokość FILL."
      >
        <div className="flex w-full flex-col gap-l">
          <Wariant nazwa="Desktop">
            <Stopka
              className="w-full min-w-[1024px]"
              dane={daneStopki}
              newsletter={<FormularzNewslettera label="Twój e-mail" przycisk="Zapisz się" />}
            />
          </Wariant>
          <Wariant nazwa="Mobile (kontener < 768 px)">
            <Stopka
              className="w-[390px]"
              dane={daneStopki}
              newsletter={<FormularzNewslettera label="Twój e-mail" przycisk="Zapisz się" />}
            />
          </Wariant>
        </div>
      </Komponent>
    </Sekcja>
  );
}

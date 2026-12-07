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
import { Stopka } from "@/components/nawigacja/Stopka";
import { StrzalkaKafla } from "@/components/nawigacja/StrzalkaKafla";
import {
  daneNawigacji as bazaNawigacji,
  daneStopki,
  kartaQuizu,
  kartaQuizuMobile,
  pomoc,
  wymiana,
} from "@/lib/nawigacja";
import { Komponent, Sekcja, Wariant } from "./Pokaz";

// Dane nawigacji i stopki: src/lib/nawigacja.ts (te same co w sklepie). Tu podgląd z koszykiem 2 i aktywnym „Dobierz wagę”.
const daneNawigacji: DaneNawigacji = {
  ...bazaNawigacji,
  koszyk: { ...bazaNawigacji.koszyk, liczba: 2 },
  linki: bazaNawigacji.linki.map((l) => ({ ...l, aktywny: l.href === "/dobierz-wage" })),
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
        opis="Strzałka w rogu kafla bento, 40×40, promień 4, ikona arrow_forward 16. Nie jest osobnym przyciskiem — linkiem jest cały kafel; hover kafla: tło Iskra, strzałka przejeżdża w prawo. Ciemny — na jasnych kaflach (na Iskrze jasna strzałka), Przezroczysty (szkło) — na zdjęciach (na Iskrze ciemna strzałka). Disabled (np. koniec karuzeli): szare tło, strzałka stoi."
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
        <Wariant nazwa="Disabled · bez hover i ruchu">
          <button
            type="button"
            disabled
            className="group flex h-32 w-48 items-end justify-end rounded-tile bg-surface-card p-m"
          >
            <span className="sr-only">Przykładowy przycisk wyłączony</span>
            <StrzalkaKafla wylaczona />
          </button>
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

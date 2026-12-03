import { FormularzNewslettera } from "@/components/formularze/FormularzNewslettera";
import { Komunikat } from "@/components/formularze/Komunikat";
import { LicznikIlosci } from "@/components/formularze/LicznikIlosci";
import { ListaRozwijana } from "@/components/formularze/ListaRozwijana";
import { GrupaOpcji, OpcjaWyboru } from "@/components/formularze/OpcjaWyboru";
import { PoleHasla } from "@/components/formularze/PoleHasla";
import { PoleTekstowe } from "@/components/formularze/PoleTekstowe";
import { PoleWieloliniowe } from "@/components/formularze/PoleWieloliniowe";
import { PoleWyboru } from "@/components/formularze/PoleWyboru";
import { SeparatorAlbo } from "@/components/formularze/SeparatorAlbo";
import { StrefaPrzesylania } from "@/components/formularze/StrefaPrzesylania";
import { Zakladki } from "@/components/formularze/Zakladki";
import { Komponent, Sekcja, Wariant } from "./Pokaz";

const szer = "w-[400px] max-w-full";

const zakladkiKonta = [
  { id: "logowanie", etykieta: "Zaloguj się" },
  { id: "rejestracja", etykieta: "Załóż konto" },
];

export function Formularze() {
  return (
    <Sekcja id="formularze" tytul="Formularze">
      <Komponent
        nazwa="Pole tekstowe"
        figma="1068:487"
        opis="Pole formularza: etykieta Label nad polem (zawsze widoczna, nie placeholder zamiast etykiety), pole 48 px, promień 4. Focus: obrys 2 px border/strong. Błąd: tło i obrys feedback/error + komunikat pod polem (aria-describedby). Disabled: tło action/disabled. Na Żeliwie używaj Formularza newslettera."
      >
        <Wariant nazwa="Default (kliknij → Focus)">
          <div className={szer}>
            <PoleTekstowe label="E-mail" type="email" placeholder="np. imie@domena.pl" />
          </div>
        </Wariant>
        <Wariant nazwa="Błąd">
          <div className={szer}>
            <PoleTekstowe
              label="E-mail"
              type="email"
              placeholder="np. imie@domena.pl"
              blad="Wpisz poprawny e-mail."
            />
          </div>
        </Wariant>
        <Wariant nazwa="Disabled">
          <div className={szer}>
            <PoleTekstowe label="E-mail" type="email" placeholder="np. imie@domena.pl" disabled />
          </div>
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Pole hasła"
        figma="1092:646"
        opis="Pole hasła z przyciskiem „pokaż hasło” (oko, aria-label „Pokaż hasło”). Link „Nie pamiętasz hasła?” obok etykiety — można ukryć. Komunikat pod polem: podpowiedź albo błąd. Nie blokuj wklejania (menedżery haseł)."
      >
        <Wariant nazwa="Default (kliknij oko)">
          <div className={szer}>
            <PoleHasla
              label="Hasło"
              podpowiedz="Minimum 8 znaków."
              linkPrzypomnienia={{ href: "#", tekst: "Nie pamiętasz hasła?" }}
              defaultValue="kettlebell"
              autoComplete="off"
            />
          </div>
        </Wariant>
        <Wariant nazwa="Błąd">
          <div className={szer}>
            <PoleHasla
              label="Hasło"
              blad="Minimum 8 znaków."
              linkPrzypomnienia={{ href: "#", tekst: "Nie pamiętasz hasła?" }}
              defaultValue="kettlebell"
              autoComplete="off"
            />
          </div>
        </Wariant>
        <Wariant nazwa="Bez linku i komunikatu">
          <div className={szer}>
            <PoleHasla label="Hasło" defaultValue="kettlebell" autoComplete="off" />
          </div>
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Pole wieloliniowe"
        figma="1105:645"
        opis="Textarea, min. 160 px wysokości, rośnie z treścią. Etykieta nad polem, podpowiedź/błąd pod polem. Stany jak w Polu tekstowym."
      >
        <Wariant nazwa="Default (kliknij → Focus)">
          <div className={szer}>
            <PoleWieloliniowe
              label="Wiadomość"
              placeholder="W czym możemy pomóc?"
              podpowiedz="Im więcej szczegółów, tym szybciej pomożemy."
            />
          </div>
        </Wariant>
        <Wariant nazwa="Błąd">
          <div className={szer}>
            <PoleWieloliniowe
              label="Wiadomość"
              placeholder="W czym możemy pomóc?"
              blad="Im więcej szczegółów, tym szybciej pomożemy."
            />
          </div>
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Lista rozwijana"
        figma="1126:645"
        opis="Select: etykieta nad polem, wartość, chevron. Natywny <select> na mobile. Wysokość 48 px. Default / Focus / Disabled."
      >
        <Wariant nazwa="Default (kliknij → Focus)">
          <div className="w-[320px] max-w-full">
            <ListaRozwijana label="Waga" defaultValue="16">
              <option value="16">16 kg</option>
            </ListaRozwijana>
          </div>
        </Wariant>
        <Wariant nazwa="Disabled">
          <div className="w-[320px] max-w-full">
            <ListaRozwijana label="Waga" defaultValue="16" disabled>
              <option value="16">16 kg</option>
            </ListaRozwijana>
          </div>
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Pole wyboru"
        figma="1078:696"
        opis="Checkbox 20×20, promień 4. Zaznaczone: Żeliwo + ✓. Błąd: tło i obrys feedback/error + komunikat pod spodem. Etykieta klikalna razem z polem."
      >
        <Wariant nazwa="Niezaznaczone">
          <PoleWyboru label="Akceptuję Regulamin i Politykę prywatności" />
        </Wariant>
        <Wariant nazwa="Zaznaczone">
          <PoleWyboru label="Akceptuję Regulamin i Politykę prywatności" defaultChecked />
        </Wariant>
        <Wariant nazwa="Błąd">
          <PoleWyboru label="Akceptuję Regulamin i Politykę prywatności" blad />
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Opcja wyboru"
        figma="1078:684"
        opis='Karta wyboru (dostawa, płatność). Cała karta klikalna, role="radio". Wybrana: obrys Żeliwo 2 px, radio wypełnione. Opis: konkretna data dostawy, nie „1–2 dni”. Wartość: cena albo „Gratis”.'
      >
        <Wariant nazwa="Default · Wybrana (grupa: fieldset + radiogroup, strzałki)">
          <div className="w-[560px] max-w-full">
            <GrupaOpcji legenda="Dostawa" ukryjLegende>
              <OpcjaWyboru
                name="dostawa-pokaz"
                value="a"
                tytul="Kurier InPost"
                opis="U ciebie w czwartek, 4 grudnia"
                wartosc="Gratis"
              />
              <OpcjaWyboru
                name="dostawa-pokaz"
                value="b"
                tytul="Kurier InPost"
                opis="U ciebie w czwartek, 4 grudnia"
                wartosc="Gratis"
                defaultChecked
              />
            </GrupaOpcji>
          </div>
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Zakładki"
        figma="1092:625"
        opis='Przełącznik dwóch widoków (Zaloguj się / Załóż konto). Aktywna zakładka: Kreda z obrysem na tle Beton. role="tablist", strzałki zmieniają zakładkę. Etykiety jako właściwości.'
      >
        <Wariant nazwa="Aktywna: Pierwsza (kliknij, strzałki)">
          <div className={szer}>
            <Zakladki zakladki={zakladkiKonta} />
          </div>
        </Wariant>
        <Wariant nazwa="Aktywna: Druga">
          <div className={szer}>
            <Zakladki zakladki={zakladkiKonta} domyslna="rejestracja" />
          </div>
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Separator „albo”"
        figma="1092:647"
        opis="Linia z tekstem pomiędzy dwiema alternatywnymi drogami (hasło / link na maila)."
      >
        <Wariant nazwa="Default">
          <div className={szer}>
            <SeparatorAlbo tekst="albo" />
          </div>
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Komunikat"
        figma="1078:715"
        opis='Komunikat w treści strony (nie toast): Błąd / Sukces / Info. Ikona 20 + tytuł + jedno zdanie, co zrobić dalej. role="alert" dla błędu. Pokazujemy przy elemencie, którego dotyczy.'
      >
        <div className="flex w-[560px] max-w-full flex-col gap-l">
          <Wariant nazwa="Błąd">
            <Komunikat typ="blad" tytul="Tytuł" opis="Opis" />
          </Wariant>
          <Wariant nazwa="Sukces">
            <Komunikat typ="sukces" tytul="Tytuł" opis="Opis" />
          </Wariant>
          <Wariant nazwa="Info">
            <Komunikat typ="info" tytul="Tytuł" opis="Opis" />
          </Wariant>
        </div>
      </Komponent>

      <Komponent
        nazwa="Licznik ilości"
        figma="1072:587"
        opis="Zmiana ilości: − liczba +. 120×40, przyciski 40×40. Minimum: przy 1 minus jest wyszarzony (usuwa się przez „Usuń”). Maks. = stan magazynu. aria-label na przyciskach."
      >
        <Wariant nazwa="Default (kliknij)">
          <LicznikIlosci domyslna={2} />
        </Wariant>
        <Wariant nazwa="Minimum">
          <LicznikIlosci domyslna={1} />
        </Wariant>
        <Wariant nazwa="Maks. (stan magazynu: 3)">
          <LicznikIlosci domyslna={3} max={3} />
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Formularz newslettera"
        figma="1098:624"
        opis="Pole e-mail na Żeliwie + Button — split „Zapisz się”. Desktop: w jednym rzędzie, wysokość 40. Mobile: pionowo — pole 48 px na całą szerokość, pod nim przycisk na całą szerokość (łatwo trafić kciukiem, pełny adres widoczny). Stany pola: jak w Obrysach."
        ciemne
      >
        <Wariant nazwa="Desktop (kliknij → Focus)">
          <div className="w-[389px] max-w-full">
            <FormularzNewslettera label="Twój e-mail" przycisk="Zapisz się" uklad="poziomy" />
          </div>
        </Wariant>
        <Wariant nazwa="Mobile">
          <div className="w-[342px] max-w-full">
            <FormularzNewslettera label="Twój e-mail" przycisk="Zapisz się" uklad="pionowy" />
          </div>
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Strefa przesyłania"
        figma="1126:661"
        opis="Dropzone na zdjęcia. Cała strefa klikalna (otwiera wybór pliku) i dostępna z klawiatury. Przeciąganie: obrys Iskry. Błąd: mówi, co poprawić."
      >
        <Wariant nazwa="Default (przeciągnij plik → Przeciąganie; plik > 5 MB → Błąd)">
          <div className="w-[560px] max-w-full">
            <StrefaPrzesylania
              tytul="Przeciągnij zdjęcia tutaj"
              tytulPrzeciaganie="Upuść, żeby dodać"
              podpowiedz="albo wybierz z dysku · JPG albo PNG, do 5 MB"
              accept="image/jpeg,image/png"
              multiple
              maksBajty={5 * 1024 * 1024}
              bladZaDuzy="Ten plik jest za duży. Maksymalnie 5 MB."
            />
          </div>
        </Wariant>
        <Wariant nazwa="Błąd">
          <div className="w-[560px] max-w-full">
            <StrefaPrzesylania
              tytul="Przeciągnij zdjęcia tutaj"
              tytulPrzeciaganie="Upuść, żeby dodać"
              podpowiedz="albo wybierz z dysku · JPG albo PNG, do 5 MB"
              accept="image/jpeg,image/png"
              blad="Ten plik jest za duży. Maksymalnie 5 MB."
            />
          </div>
        </Wariant>
      </Komponent>
    </Sekcja>
  );
}

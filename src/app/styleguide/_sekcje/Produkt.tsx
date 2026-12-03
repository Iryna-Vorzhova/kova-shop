import Image from "next/image";
import { LicznikIlosci } from "@/components/formularze/LicznikIlosci";
import { AkordeonWiersz, ListaSpecyfikacji } from "@/components/produkt/AkordeonWiersz";
import { ChipFiltra } from "@/components/produkt/ChipFiltra";
import { Hotspot } from "@/components/produkt/Hotspot";
import { KafelMiejsca } from "@/components/produkt/KafelMiejsca";
import { KafelProduktu } from "@/components/produkt/KafelProduktu";
import { KartaObietnicy } from "@/components/produkt/KartaObietnicy";
import { ListaKorzysci } from "@/components/produkt/Korzysc";
import { KursorPrzeciagnij } from "@/components/produkt/KursorPrzeciagnij";
import { MiniaturaGalerii } from "@/components/produkt/MiniaturaGalerii";
import { Opinia } from "@/components/produkt/Opinia";
import { PasekZakupu } from "@/components/produkt/PasekZakupu";
import { Plakietka } from "@/components/produkt/Plakietka";
import { PozycjaKoszyka } from "@/components/produkt/PozycjaKoszyka";
import { KOLORY_WYKONCZEN, ProbkaWykonczenia } from "@/components/produkt/ProbkaWykonczenia";
import { WyborWagi, type OpcjaWagi } from "@/components/produkt/SegmentWagi";
import { Sortowanie } from "@/components/produkt/Sortowanie";
import { StanMagazynu } from "@/components/produkt/StanMagazynu";
import { ZestawOpis } from "@/components/produkt/ZestawOpis";
import { Komponent, Sekcja, Wariant } from "./Pokaz";

const KETTLEBELL = "/styleguide/kettlebell-16kg.png";
const MIEJSCE = "/styleguide/pole-mokotowskie.png";

const wagiPaska: OpcjaWagi[] = ["8 kg", "12 kg", "16 kg", "20 kg", "24 kg"].map((w) => ({
  wartosc: w,
  etykieta: w,
}));

export function Produkt() {
  return (
    <Sekcja id="produkt" tytul="Produkt">
      <Komponent
        nazwa="Plakietka"
        figma="1068:510"
        opis="Krótka etykieta 1–3 słowa (Geist Mono 12). Świt: wyróżnienie (Bestseller, Najczęściej wybierana). Iskra: promocja (−79 zł). Żeliwo: nowość. Uwaga: niski stan. Maks. jedna plakietka na kaflu."
      >
        <Wariant nazwa="Świt">
          <Plakietka kolor="swit">Najczęściej wybierana</Plakietka>
        </Wariant>
        <Wariant nazwa="Iskra">
          <Plakietka kolor="iskra">Najczęściej wybierana</Plakietka>
        </Wariant>
        <Wariant nazwa="Żeliwo">
          <Plakietka kolor="zeliwo">Najczęściej wybierana</Plakietka>
        </Wariant>
        <Wariant nazwa="Uwaga">
          <Plakietka kolor="uwaga">Najczęściej wybierana</Plakietka>
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Chip filtra"
        figma="1052:1538"
        opis="Chip filtra (waga, rodzaj, wykończenie). Wysokość 32, pigułka, Geist Mono 12. Aktywny = Żeliwo + × do usunięcia. Wiele chipów może być aktywnych naraz (OR w obrębie grupy). Disabled = brak produktów dla tej wartości. Role: <button aria-pressed>."
      >
        <Wariant nazwa="Default (najedź = Hover, kliknij = Aktywny)">
          <ChipFiltra>16 kg</ChipFiltra>
        </Wariant>
        <Wariant nazwa="Aktywny">
          <ChipFiltra domyslnieAktywny>16 kg</ChipFiltra>
        </Wariant>
        <Wariant nazwa="Disabled">
          <ChipFiltra disabled>16 kg</ChipFiltra>
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Sortowanie"
        figma="1052:1562"
        opis="Lista rozwijana sortowania. 240×40, promień 4, Geist Mono 12. Otwarte: lista opcji, zaznaczona ma ✓ i tło Beton. Natywny <select> na mobile."
      >
        <Wariant nazwa="Zamknięte (kliknij = natywna lista opcji)">
          <Sortowanie
            etykieta="Sortuj:"
            opcje={[
              { wartosc: "popularne", etykieta: "Najpopularniejsze" },
              { wartosc: "cena-rosnaco", etykieta: "Cena: od najniższej" },
              { wartosc: "cena-malejaco", etykieta: "Cena: od najwyższej" },
              { wartosc: "waga-rosnaco", etykieta: "Waga: od najlżejszej" },
              { wartosc: "najnowsze", etykieta: "Najnowsze" },
            ]}
          />
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Segment wagi"
        figma="1060:420"
        opis={`Przycisk wyboru wagi na PDP i w pasku zakupu. 72×48 (min. cel dotyku), promień 4. Aktywny = Żeliwo. Niedostępny = przekreślony, ale klikalny (pokazuje „Powiadom o dostępności”). Grupa = role="radiogroup".`}
      >
        <Wariant nazwa="Default · Niedostępny · Aktywny · Default (najedź = Hover, strzałki zmieniają wybór)">
          <WyborWagi
            etykieta="Waga"
            domyslnaWartosc="16 kg"
            opcje={[
              { wartosc: "8 kg", etykieta: "8 kg" },
              { wartosc: "12 kg", etykieta: "12 kg", dostepna: false },
              { wartosc: "16 kg", etykieta: "16 kg" },
              { wartosc: "20 kg", etykieta: "20 kg" },
            ]}
          />
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Próbka wykończenia"
        figma="1060:426"
        opis="Kwadrat 40×40 z kolorem wykończenia (Czarny mat, Surowa stal, Kredowa biel). Aktywna: obrys Żeliwo 2 px na zewnątrz. Nazwa wykończenia zawsze obok jako tekst."
      >
        <Wariant nazwa="Default">
          <ProbkaWykonczenia kolor={KOLORY_WYKONCZEN["czarny-mat"]} />
        </Wariant>
        <Wariant nazwa="Aktywna">
          <ProbkaWykonczenia kolor={KOLORY_WYKONCZEN["czarny-mat"]} aktywna />
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Miniatura galerii"
        figma="1060:423"
        ciemne
        opis="Miniatura 64×64 w pionowym przełączniku galerii (na szkle, na zdjęciu). Aktywna: obrys Iskra 2 px. Nieaktywne: 72% krycia, hover 100%. Na mobile: kropki pod zdjęciem zamiast miniatur."
      >
        <Wariant nazwa="Default (najedź = 100%)">
          <MiniaturaGalerii src={KETTLEBELL} alt="Kettlebell 16 kg" />
        </Wariant>
        <Wariant nazwa="Aktywna">
          <MiniaturaGalerii src={KETTLEBELL} alt="Kettlebell 16 kg" aktywna />
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Stan magazynu"
        figma="1068:520"
        opis="Kropka 8 px w kolorze feedback + tekst Body S. Pod ceną w kaflu zakupu PDP. Niedostępny: przycisk zmienia się na „Powiadom o dostępności”."
      >
        <Wariant nazwa="Dostępny">
          <StanMagazynu stan="dostepny">W magazynie · wysyłka jutro</StanMagazynu>
        </Wariant>
        <Wariant nazwa="Niski stan">
          <StanMagazynu stan="niski">Zostały 3 sztuki · wysyłka jutro</StanMagazynu>
        </Wariant>
        <Wariant nazwa="Niedostępny">
          <StanMagazynu stan="niedostepny">Chwilowo brak · powiadomimy cię</StanMagazynu>
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Akordeon — wiersz"
        figma="1068:469"
        opis="Sekcja akordeonu (specyfikacja PDP, FAQ). Nagłówek H4 + chevron 24, cały nagłówek to <button aria-expanded>. Otwarty: treść w slocie (wiersze klucz–wartość albo tekst). Animacja wysokości 200 ms. Wiele sekcji może być otwartych. Tytuł zawija się do kolejnej linii (długie pytania na mobile)."
      >
        <div className="flex w-full max-w-[756px] flex-col">
          <AkordeonWiersz tytul="Wymiary i materiał">
            <ListaSpecyfikacji
              pary={[
                ["Materiał", "Żeliwo, jeden odlew"],
                ["Średnica uchwytu", "35 mm"],
              ]}
            />
          </AkordeonWiersz>
          <AkordeonWiersz tytul="Wymiary i materiał" domyslnieOtwarty>
            <ListaSpecyfikacji
              pary={[
                ["Materiał", "Żeliwo, jeden odlew"],
                ["Średnica uchwytu", "35 mm"],
              ]}
            />
          </AkordeonWiersz>
        </div>
      </Komponent>

      <Komponent
        nazwa="Korzyść"
        figma="1068:488"
        opis="Wiersz korzyści z ikoną ✓ (text/accent) i linią nad. Używany w kaflu zakupu PDP i opisie zestawu. Maks. 3–4 w jednej liście."
      >
        <ListaKorzysci korzysci={["Dożywotnia gwarancja na odlew"]} className="max-w-[804px]" />
      </Komponent>

      <Komponent
        nazwa="Pasek zakupu"
        figma="1060:465"
        opis="Przyklejony pasek zakupu na PDP. Pojawia się, gdy przycisk „Dodaj do koszyka” w hero znika z ekranu (IntersectionObserver), znika nad stopką. Desktop: pigułka 1280 przy dolnej krawędzi (24 px), z przełącznikiem wagi. Mobile: 374 px, tylko nazwa, wybrana waga, cena i przycisk. Kreda + obrys, bez cienia."
      >
        <Wariant nazwa="Desktop">
          <div className="w-[1040px] max-w-full overflow-x-auto">
            <PasekZakupu
              uklad="desktop"
              nazwa="KOVA Kettlebell"
              meta="★ 4,9 · 847 opinii"
              opisWyboru="16 kg · Czarny mat"
              cena={51900}
              najnizszaCena30={51900}
              etykietaNajnizszej="Najniższa z 30 dni:"
              wagi={wagiPaska}
              wybranaWaga="16 kg"
              etykietaWag="Waga"
              przycisk="Dodaj do koszyka"
              przyciskMobile="Dodaj"
            />
          </div>
        </Wariant>
        <Wariant nazwa="Mobile">
          <PasekZakupu
            uklad="mobile"
            nazwa="KOVA Kettlebell"
            meta="★ 4,9 · 847 opinii"
            opisWyboru="16 kg · Czarny mat"
            cena={51900}
            najnizszaCena30={51900}
            etykietaNajnizszej="Najniższa z 30 dni:"
            wagi={wagiPaska}
            wybranaWaga="16 kg"
            etykietaWag="Waga"
            przycisk="Dodaj do koszyka"
            przyciskMobile="Dodaj"
            className="w-[374px]"
          />
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Kafel produktu"
        figma="1038:2499"
        opis="Kafel produktu w bento „Zacznij tutaj”: zdjęcie jako tło, nazwa, waga/cena i Strzałka kafla. Cały kafel jest linkiem do PDP. Rozmiar dowolny (944 / 472)."
      >
        <KafelProduktu
          href="#kafel-produktu"
          src={KETTLEBELL}
          alt="Żeliwny kettlebell 16 kg na ciemnym tle"
          naglowek="Najczęściej wybierany na start"
          nazwa="Kettlebell 16 kg"
          material="Żeliwo"
          ocena={4.9}
          cena={51900}
          className="w-[472px] max-w-full"
        />
      </Komponent>

      <Komponent
        nazwa="Karta obietnicy"
        figma="1038:2462"
        opis="Karta w sekcji „Cztery obietnice”: ikona w kwadracie 56, tekst obietnicy. 376×376, Kreda, promień 8."
      >
        <KartaObietnicy
          numer="01"
          tytul="Dożywotnia gwarancja"
          ikona="all_inclusive"
          tekst="Pęknie odlew? Wymienimy. Bez limitu czasu i bez dyskusji."
          className="w-[376px]"
        />
      </Komponent>

      <Komponent
        nazwa="Zestaw — opis"
        figma="1038:2527"
        opis="Kafel opisu zestawu: nazwa, skład, lista korzyści, cena (stara/nowa) i Button — split."
      >
        <ZestawOpis
          etykieta="Dla zaczynających"
          nazwa="Zestaw Starter"
          sklad="8 + 12 kg"
          opis="Nauczysz się swingu i przysiadu na lżejszym. Po kilku tygodniach sięgniesz po cięższy — bez dokupowania."
          korzysci={["Na pierwsze 3 miesiące", "Plan „Pierwsze 30 dni” w cenie"]}
          cena={72900}
          cenaPrzed={77800}
          href="#zestaw-opis"
          przycisk="Zobacz zestaw"
          className="w-[472px] max-w-full"
        />
      </Komponent>

      <Komponent
        nazwa="Kafel miejsca"
        figma="1038:2633"
        opis="Kafel na torze „Miejsca”: zdjęcie jako tło, podpis (waga · godzina) na szkle, nazwa miejsca i jedno zdanie. Szerokość 440/560/680, wysokość 640. Bez linku — tor przewija się przeciąganiem."
      >
        <div className="relative">
          <KafelMiejsca
            src={MIEJSCE}
            alt="Dwie osoby robią swing kettlebellem na trawie w parku"
            podpis="16 kg · 18:20"
            miejsce="Pole Mokotowskie"
            zdanie="Sobota rano. Jeden kettle, cała trawa."
            className="w-[560px] max-w-full"
          />
          <KursorPrzeciagnij etykieta="Przeciągnij" />
        </div>
      </Komponent>

      <Komponent
        nazwa="Opinia"
        figma="1038:2600"
        opis="Karta opinii: gwiazdki, cytat, autor (avatar 48, imię, waga). Kreda, promień 8."
      >
        <Opinia
          ocena={5}
          cytat="„Jedno narzędzie i naprawdę nic więcej nie potrzebuję. Karnet wypowiedziany. Uchwyt dobrze leży w dłoni nawet z magnezją.”"
          produkt="Kettlebell 16 kg"
          autor="Michał K."
          miasto="Wrocław"
          avatarSrc={MIEJSCE}
          className="w-[804px] max-w-full"
        />
      </Komponent>

      <Komponent
        nazwa="Hotspot"
        figma="920:2146"
        opis="Hotspot na zdjęciu. Punkt 40×40: środek 12 px biały 72%, pierścień biały 16%, puls co 2 s (bez pulsu przy prefers-reduced-motion). Karta: szkło (czarny 24% + biały 16%, blur 16, obrys biały 32%), promień 8, maks. 280. Desktop: hover, mobile: tap, klawiatura: Enter/Esc. Maks. 3 na zdjęcie."
      >
        <div className="relative aspect-[4/3] w-[640px] max-w-full overflow-hidden rounded-tile">
          <Image
            src={KETTLEBELL}
            alt="Żeliwny kettlebell 16 kg na ciemnym tle"
            fill
            sizes="640px"
            className="object-cover"
          />
          <Hotspot
            x={22}
            y={30}
            tytul="Uchwyt Ø 35 mm"
            opis="Dobrze trzyma się na sucho i z magnezją."
          />
          <Hotspot
            x={50}
            y={62}
            tytul="Uchwyt Ø 35 mm"
            opis="Dobrze trzyma się na sucho i z magnezją."
            domyslnieOtwarty
          />
        </div>
      </Komponent>

      <Komponent
        nazwa="Kursor — przeciągnij"
        figma="967:3568"
        ciemne
        opis="Własny kursor nad poziomym torem (Miejsca): szklane koło 96 px „← Przeciągnij →”. Wejście scale 0→1 200 ms, podąża za myszą z opóźnieniem, przy przeciąganiu scale 0.85. Tylko desktop (pointer: fine), pointer-events: none."
      >
        <Wariant nazwa="Statycznie (na żywo: najedź na Kafel miejsca)">
          <KursorPrzeciagnij etykieta="Przeciągnij" statyczny />
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Pozycja koszyka"
        figma="1072:615"
        opis="Produkt w koszyku. Pełna (strona koszyka): zdjęcie 120, nazwa H4, wariant, licznik ilości, „Usuń”. Kompaktowa (mini-koszyk, checkout): zdjęcie 80, bez licznika. Zdjęcie i nazwa linkują do PDP. Zdjęcie zmieniasz wypełnieniem."
      >
        <div className="flex w-full flex-col gap-l">
          <Wariant nazwa="Pełna">
            <PozycjaKoszyka
              href="#pozycja-koszyka"
              src={KETTLEBELL}
              alt=""
              nazwa="KOVA Kettlebell 16 kg"
              opisWariantu="Czarny mat"
              cena={51900}
              licznik={<LicznikIlosci etykieta="KOVA Kettlebell 16 kg" />}
              etykietaUsun="Usuń"
              className="w-[760px] max-w-full"
            />
          </Wariant>
          <Wariant nazwa="Kompaktowa">
            <PozycjaKoszyka
              wariant="kompaktowa"
              href="#pozycja-koszyka"
              src={KETTLEBELL}
              alt=""
              nazwa="KOVA Kettlebell 16 kg"
              opisWariantu="Czarny mat"
              cena={51900}
              ilosc={1}
              etykietaIlosc="Ilość:"
              className="w-[416px] max-w-full"
            />
          </Wariant>
        </div>
      </Komponent>
    </Sekcja>
  );
}

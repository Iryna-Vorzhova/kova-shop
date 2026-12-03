import { Awatar } from "@/components/procesy/Awatar";
import { EtapZamowienia } from "@/components/procesy/EtapZamowienia";
import { KrokiKasy } from "@/components/procesy/KrokiKasy";
import { KrokUkonczony } from "@/components/procesy/KrokUkonczony";
import { MenuKontaPodpozycja, MenuKontaPozycja } from "@/components/procesy/MenuKonta";
import { MenuKontaGrupa } from "@/components/procesy/MenuKontaGrupa";
import { NaglowekKasy } from "@/components/procesy/NaglowekKasy";
import { OdpowiedziQuizu } from "@/components/procesy/OdpowiedzQuizu";
import { OsCzasuKrok } from "@/components/procesy/OsCzasuKrok";
import { PasekQuizu } from "@/components/procesy/PasekQuizu";
import { TreningKafel } from "@/components/procesy/TreningKafel";
import { WierszZamowienia } from "@/components/procesy/WierszZamowienia";
import { WskaznikLadowania } from "@/components/procesy/WskaznikLadowania";
import { WyborStatusu } from "@/components/procesy/WyborStatusu";
import { NAZWA_STATUSU, STATUSY } from "@/components/procesy/zamowienie";
import { Komponent, Sekcja, Wariant } from "./Pokaz";

// Przykładowe daty z Figmy (stałe — bez „teraz”, żeby strona była statyczna).
const DZIS = new Date("2026-12-03T12:00:00+01:00");
const ZAMOWIENIE = new Date("2026-11-12T12:00:00+01:00");

const RESPONSYWNY = "Desktop ≥ 768 px / Mobile < 768 px — zmień szerokość okna";

export function Procesy() {
  return (
    <Sekcja id="procesy" tytul="Procesy">
      <Komponent
        nazwa="Odpowiedź quizu"
        figma="1064:438"
        opis='Odpowiedź w quizie doboru wagi. Cała karta klikalna (role="radio"), min. 64 px wysokości. Wybrana: obrys Żeliwo 2 px + ✓. Klawiatura: strzałki zmieniają wybór. Po wyborze „Dalej” staje się aktywne.'
      >
        <Wariant nazwa="Default · Hover (najedź) · Wybrana — strzałki zmieniają wybór">
          <div className="flex w-[560px] max-w-full flex-col gap-m">
            <p id="styleguide-pytanie" className="type-h3">
              Jak często teraz trenujesz?
            </p>
            <OdpowiedziQuizu
              etykietaId="styleguide-pytanie"
              domyslnaWartosc="2-3"
              opcje={[
                { wartosc: "wcale", tekst: "Na razie wcale" },
                { wartosc: "kilka", tekst: "Kilka razy w miesiącu" },
                { wartosc: "2-3", tekst: "2–3 razy w tygodniu" },
                { wartosc: "codziennie", tekst: "Prawie codziennie" },
              ]}
            />
          </div>
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Pasek quizu"
        figma="1064:479"
        opis="Górny pasek quizu zamiast pełnej nawigacji (mniej rozpraszaczy). Logo → Home, krok „Pytanie X z 3”, × zamyka quiz (wraca do poprzedniej strony). Pod spodem pasek postępu 4 px w Iskrze. Szerokość wypełnienia = krok / 3. Właściwość Postęp: 0 (wstęp), 1, 2, 3 (koniec)."
      >
        <div className="flex w-full flex-col gap-l">
          {([0, 1, 2, 3] as const).map((p) => (
            <Wariant key={p} nazwa={`Postęp ${p} · ${RESPONSYWNY}`}>
              <PasekQuizu krok="Pytanie 1 z 3" postep={p} />
            </Wariant>
          ))}
        </div>
      </Komponent>

      <Komponent
        nazwa="Wskaźnik ładowania"
        figma="1068:499"
        opis='Spinner 48 px: tor progress/track + łuk Iskra (3/4 koła), obrót 1 s liniowo w pętli. Zawsze z tekstem obok (co się dzieje). prefers-reduced-motion: pulsowanie krycia zamiast obrotu. aria-live="polite".'
      >
        <Wariant nazwa="Z tekstem z ekranu „Dobór wagi — 5 Ładowanie”">
          <WskaznikLadowania
            tytul="Chwilę się zastanawiamy…"
            opis="Porównujemy twoje odpowiedzi z tym, jak zaczynali inni. To potrwa kilka sekund."
          />
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Nagłówek kasy"
        figma="1078:622"
        opis="Nagłówek w kasie zamiast pełnej nawigacji: ← Wróć do koszyka, logo (→ koszyk, z potwierdzeniem przy opuszczaniu), kłódka „Bezpieczne zakupy”. Mniej wyjść = mniej porzuconych zamówień. Mobile: tylko ikony + logo."
      >
        <div className="flex w-full flex-col">
          <Wariant nazwa={RESPONSYWNY}>
            <NaglowekKasy />
          </Wariant>
        </div>
      </Komponent>

      <Komponent
        nazwa="Kroki kasy"
        figma="1078:671"
        opis="Postęp kasy: 1 Dane · 2 Dostawa · 3 Płatność. Bieżący krok: numer na Iskrze. Ukończony: ✓ na Żeliwie (klikalny, wraca do kroku). Następny: szary obrys. Szerokość FILL."
      >
        <div className="flex w-full max-w-[640px] flex-col gap-l">
          {[1, 2, 3].map((k) => (
            <Wariant key={k} nazwa={`Krok ${k}`}>
              <KrokiKasy
                krok={k}
                kroki={[
                  { etykieta: "Dane", href: "#kroki-kasy" },
                  { etykieta: "Dostawa", href: "#kroki-kasy" },
                  { etykieta: "Płatność" },
                ]}
              />
            </Wariant>
          ))}
        </div>
      </Komponent>

      <Komponent
        nazwa="Krok ukończony"
        figma="1078:716"
        opis="Zwinięty, ukończony krok kasy: ✓, tytuł, jedna linijka podsumowania i „Zmień” (wraca do kroku z zachowanymi danymi)."
      >
        <div className="flex w-full max-w-[640px] flex-col">
          <Wariant nazwa="Default">
            <KrokUkonczony
              tytul="Dane i adres"
              podsumowanie="Iryna Kowalska · ul. Długa 5/2, 00-950 Warszawa"
              hrefZmien="#krok-ukonczony"
            />
          </Wariant>
        </div>
      </Komponent>

      <Komponent
        nazwa="Oś czasu — krok"
        figma="1087:8026"
        opis="Krok na osi czasu (potwierdzenie zamówienia, śledzenie, plan treningowy). Zrobione: ✓ na Żeliwie. Teraz: Iskra + kropka, data w kolorze akcentu. Później: pusty obrys. „Pokaż linię” wyłącz w ostatnim kroku. Daty zawsze konkretne."
      >
        <Wariant nazwa="Zrobione · Teraz · Później">
          <ol className="flex w-[400px] max-w-full flex-col">
            {(["zrobione", "teraz", "pozniej"] as const).map((stan) => (
              <OsCzasuKrok
                key={stan}
                stan={stan}
                data={DZIS}
                przedrostek="Dziś"
                tytul="Pakujemy"
                opis="Podwójny karton, żeby kettle dojechał w całości."
              />
            ))}
          </ol>
        </Wariant>
        <Wariant nazwa="Ostatni krok — bez linii">
          <ol className="flex w-[400px] max-w-full flex-col">
            <OsCzasuKrok
              stan="pozniej"
              data={DZIS}
              przedrostek="Dziś"
              tytul="Pakujemy"
              opis="Podwójny karton, żeby kettle dojechał w całości."
              pokazLinie={false}
            />
          </ol>
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Menu konta — pozycja"
        figma="1100:629"
        opis='Pozycja w menu konta. Desktop: pionowa lista w kaflu po lewej. Mobile: przewijany poziomo rząd pod powitaniem. Aktywna: tło Beton + pomarańczowa kropka (aria-current="page"). Min. 48 px wysokości.'
      >
        <Wariant nazwa="Default · Hover (najedź)">
          <ul className="w-[240px] rounded-tile bg-surface-card">
            <MenuKontaPozycja href="#menu-konta-pozycja" etykieta="Zamówienia" />
          </ul>
        </Wariant>
        <Wariant nazwa="Aktywna">
          <ul className="w-[240px] rounded-tile bg-surface-card">
            <MenuKontaPozycja href="#menu-konta-pozycja" etykieta="Zamówienia" aktywna />
          </ul>
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Menu konta — grupa"
        figma="1132:16762"
        opis="Rozwijana pozycja menu konta (np. Pomoc). Klik rozwija listę podpozycji pod spodem; aria-expanded. Gdy jesteś na jednej z podstron, grupa jest rozwinięta, a aktywna jest podpozycja."
      >
        <Wariant nazwa="Zwinięta (kliknij)">
          <ul className="w-[240px] rounded-tile bg-surface-card">
            <MenuKontaGrupa etykieta="Pomoc">
              <MenuKontaPodpozycja href="#menu-konta-grupa" etykieta="Dostawa i zwroty" />
            </MenuKontaGrupa>
          </ul>
        </Wariant>
        <Wariant nazwa="Rozwinięta">
          <ul className="w-[240px] rounded-tile bg-surface-card">
            <MenuKontaGrupa etykieta="Pomoc" rozwinieta>
              <MenuKontaPodpozycja href="#menu-konta-grupa" etykieta="Dostawa i zwroty" aktywna />
            </MenuKontaGrupa>
          </ul>
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Menu konta — podpozycja"
        figma="1132:16772"
        opis='Podpozycja w rozwiniętej grupie menu konta. Wcięta pod etykietą grupy. Aktywna: kropka Iskry i tło Beton (aria-current="page"). Min. 40 px.'
      >
        <Wariant nazwa="Default · Hover (najedź)">
          <ul className="w-[240px] rounded-tile bg-surface-card">
            <MenuKontaPodpozycja href="#menu-konta-podpozycja" etykieta="Dostawa i zwroty" />
          </ul>
        </Wariant>
        <Wariant nazwa="Aktywna">
          <ul className="w-[240px] rounded-tile bg-surface-card">
            <MenuKontaPodpozycja
              href="#menu-konta-podpozycja"
              etykieta="Dostawa i zwroty"
              aktywna
            />
          </ul>
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Awatar"
        figma="1100:683"
        opis="Zdjęcie profilowe 80 px. Bez zdjęcia: inicjały na Iskrze."
      >
        <Wariant nazwa="Inicjały">
          <Awatar inicjaly="AN" />
        </Wariant>
        <Wariant nazwa="Zdjęcie">
          <Awatar inicjaly="AN" src="/styleguide/awatar.png" />
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Wiersz zamówienia"
        figma="1100:660"
        opis="Wiersz listy zamówień. Desktop: kolumny Zamówienie · Data · Status · Razem + link. Mobile: karta w dwóch liniach. Status = Plakietka (Świt: Wysłane/Opłacone/Spakowane, Żeliwo: Dostarczone). Cały wiersz klikalny."
      >
        <div className="flex w-full max-w-[920px] flex-col">
          <Wariant nazwa={`Wysłane · ${RESPONSYWNY}`}>
            <WierszZamowienia
              href="#wiersz-zamowienia"
              numer="#KV-10482"
              data={ZAMOWIENIE}
              status="wyslane"
              razem={103800}
            />
          </Wariant>
          <Wariant nazwa="Dostarczone (Plakietka Żeliwo)">
            <WierszZamowienia
              href="#wiersz-zamowienia"
              numer="#KV-10482"
              data={ZAMOWIENIE}
              status="dostarczone"
              razem={103800}
            />
          </Wariant>
        </div>
      </Komponent>

      <Komponent
        nazwa="Etap zamówienia"
        figma="1100:639"
        opis="Jeden etap paska statusu zamówienia: Opłacone · Spakowane · Wysłane · Dostarczone. Cztery instancje w rzędzie, każda FILL. Teraz = Iskra, Zrobione = Żeliwo, Przed = tor."
      >
        <div className="flex w-full max-w-[680px] flex-col">
          <Wariant nazwa="Zrobione · Zrobione · Teraz · Przed">
            <ol className="flex w-full gap-s">
              <EtapZamowienia etykieta="Opłacone" stan="zrobione" />
              <EtapZamowienia etykieta="Spakowane" stan="zrobione" />
              <EtapZamowienia etykieta="Wysłane" stan="teraz" />
              <EtapZamowienia etykieta="Dostarczone" stan="przed" />
            </ol>
          </Wariant>
        </div>
      </Komponent>

      <Komponent
        nazwa="Trening — kafel"
        figma="1100:679"
        opis="Kafel treningu w planie „Pierwsze 30 dni”. Ukończony: zielony check. Dziś: Żeliwo + Iskra, klikalny. Zablokowany: sam obrys, kłódka, nieklikalny (otwiera się po poprzednim)."
      >
        <Wariant nazwa="Ukończony">
          <TreningKafel tytul="Trening 6" stan="ukonczony" className="w-[160px]" />
        </Wariant>
        <Wariant nazwa="Dziś (link)">
          <TreningKafel tytul="Trening 6" stan="dzis" href="#trening-kafel" className="w-[160px]" />
        </Wariant>
        <Wariant nazwa="Zablokowany">
          <TreningKafel tytul="Trening 6" stan="zablokowany" className="w-[160px]" />
        </Wariant>
      </Komponent>

      <Komponent
        nazwa="Wybór statusu"
        figma="1126:682"
        opis="Status zamówienia jako mała lista rozwijana w tabeli admina. Kropka koduje etap. Zmiana zapisuje się od razu i pokazuje komunikat „Status zmieniony”. Min. 32 px wysokości."
      >
        {STATUSY.map((s) => (
          <Wariant key={s} nazwa={NAZWA_STATUSU[s]}>
            <WyborStatusu etykieta="Status zamówienia #KV-10482" domyslnyStatus={s} />
          </Wariant>
        ))}
      </Komponent>
    </Sekcja>
  );
}

# Decyzje i brakujące ekrany

Stan: faza 0 (3.12.2026). Każdy punkt czeka na decyzję. Po decyzji wpisujemy ją tutaj i datujemy.

## A. Decyzje do podjęcia

### A1. Operator płatności (sandbox z BLIK-iem)

| Operator                | BLIK w sandboxie           | Plusy                                                                                                               | Minusy                                                                 |
| ----------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| **Stripe** (propozycja) | tak (Payment Element, PLN) | najlepsza dokumentacja i SDK, tryb testowy od ręki bez umowy, webhooki, jedna integracja: BLIK + karty + Przelewy24 | prowizje wyższe niż u polskich operatorów; BLIK tylko dla kont w PL/EU |
| Przelewy24              | tak                        | popularny w PL, wszystkie banki, niskie prowizje                                                                    | konto sandbox na wniosek, starsze API, więcej własnego kodu            |
| PayU                    | tak                        | rozpoznawalny, raty                                                                                                 | sandbox ogólnodostępny, ale API bardziej rozbudowane                   |
| Tpay                    | tak                        | proste API, BLIK Level 0 (kod w sklepie)                                                                            | mniejsza społeczność i mniej przykładów                                |

**Propozycja:** Stripe w trybie testowym — najszybciej dojdziemy do działającej kasy z BLIK-iem i błędem płatności (ekran „błąd płatności” w Figmie). Jeśli sklep ma kiedyś działać naprawdę na polskiej firmie, przejście na Przelewy24/Tpay to wymiana jednego modułu `src/lib/platnosci/*`.
Uwaga: w `.env.example` są teraz nazwy ogólne `PAYMENTS_*` — po decyzji podmienię je na nazwy operatora.

### A2. Przewoźnicy i limity wagi

Kasa filtruje sposoby dostawy po wadze koszyka. Kettlebelle są ciężkie: 24 kg + karton blisko 25 kg, a zestawy są cięższe.
Potrzebuję od Ciebie listy przewoźników, cen i limitów. Propozycja na start (limity do potwierdzenia w cennikach przewoźników):

| Sposób           | Limit (do potwierdzenia) | Uwagi                                    |
| ---------------- | ------------------------ | ---------------------------------------- |
| InPost Paczkomat | 25 kg na paczkę          | odpada dla zestawów i cięższych koszyków |
| InPost Kurier    | 30 kg na paczkę          |                                          |
| DPD Kurier       | 31,5 kg na paczkę        |                                          |
| Odbiór osobisty  | bez limitu               | jeśli jest magazyn/punkt                 |

Pytania: czy zestaw wysyłamy jako kilka paczek (wtedy limit liczymy na paczkę, nie na koszyk)? Jakie ceny dostawy — pasek informacyjny mówi „Darmowa dostawa w UE”: czy dostawa jest zawsze darmowa, a w kasie pokazujemy „Gratis”?

### A3. Dane firmy

Potrzebne do: stopki, Regulaminu, Polityki prywatności, maili, potwierdzenia zamówienia, faktur (NIP).
Do podania: nazwa firmy, adres, NIP, REGON/KRS, e-mail i telefon kontaktowy, numer konta do zwrotów (tylko w tekstach, nie w kodzie), adres do zwrotów.
Jeśli to projekt portfolio — proponuję wyraźnie fikcyjne dane z dopiskiem „projekt demonstracyjny” w stopce.

### A4. Rola Notion

Opcje:

1. **Brak** — wszystko w repo (`docs/`) i w Supabase. Najprościej. _(propozycja)_
2. Notion jako miejsce na treści (FAQ, plan 30 dni, teksty prawne) → synchronizacja do Supabase skryptem. Więcej pracy, sens tylko, jeśli ktoś niebędący programistą ma te treści edytować.
3. Notion jako tablica zadań faz (tylko do zarządzania pracą, bez połączenia z kodem).

### A5. Konto GitHub i Vercel

- `gh` ma dwa zalogowane konta: **Iryna-Vorzhova** (aktywne) i Ira-Vorzhova. Repo `kova-shop` jest na koncie Iryna-Vorzhova, **publiczne** (decyzja 3.12.2026).
- Vercel CLI jest zalogowane (konto iryna-vorzhova) — projekt łączę na tym koncie.

## B. Niejasności w Figmie

1. **Kasa nie ma „— Ślady” w nazwie.** Ramki `Kasa — 1 Dane / 2 Dostawa / 3 Płatność / błąd płatności` (Desktop i Mobile) wyglądają na aktualne (styl Ślady, obok są stare „Checkout — … (KOVA)”). Proponuję traktować je jak ekrany „Ślady”.
2. **Logowanie — Desktop** też nie ma „— Ślady” (jest `Logowanie — Desktop` 1089:15312). To samo pytanie.
3. **„Kartki dla Claude Code” i „Notatki UX”** (Home, PDP, Koszyk, Pomoc) — traktuję je jako specyfikację zachowań (animacje, galeria, paralaksa). OK?
4. **Adres „Nowe hasło”** — nie ma go w Mapie nawigacji. Proponuję `/reset-hasla/nowe`.
5. **Adresy kasy**: w sitemapie `/checkout…`, a tekst ekranu to „Kasa”. Zostawiam `/checkout`, `/checkout/dostawa`, `/checkout/platnosc` (jak w sitemapie)?
6. Komponenty **„Menu”** i **„Serce”** w UI KIT nie mają opisu i nie występują w Mapie nawigacji — pomijam je?
7. Dokumenty z projektu Claude („gotowość do budowy”, „spis zdjęć”) **nie są dostępne z Claude Code**. Wklej je proszę albo wrzuć jako pliki do `docs/zrodla/` — z nich wezmę dane, schemat i listę zdjęć.

## C. Brakujące ekrany — propozycja, jak je zrobić w tym samym stylu

Zasada dla wszystkich: tylko istniejące komponenty z UI KIT i tokeny „Ślady”; teksty piszę jako propozycję do Twojej akceptacji (nie wchodzą do kodu bez „OK”). Mogę je też najpierw dorysować w Figmie (nowe ramki „— Ślady — propozycja”), żebyś mogła je ocenić tam.

| Brakujący ekran                                                                                                  | Propozycja                                                                                                                                                                                                                                                                                             | Z czego składam                                               |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| **Baner cookie + ustawienia cookie**                                                                             | Pływająca karta na dole (jak Pasek zakupu: Kreda + obrys, bez cienia), 3 przyciski o równej wadze: „Akceptuję wszystkie”, „Tylko niezbędne”, „Ustawienia”. Ustawienia = modal z 3 kategoriami (niezbędne — zablokowane, analityczne, marketingowe) i Polami wyboru. Link „Ustawienia cookie” w stopce. | Button — split, Pole wyboru, Link tekstowy, Akordeon — wiersz |
| **Stan gościa w Pomocy**                                                                                         | Ten sam układ co „Moje konto — Pomoc”, ale menu po lewej ma tylko grupę Pomoc (rozwiniętą) + „Zaloguj się” (zgodnie z Mapą nawigacji). Mobile: zamiast ekranu startowego konta — Okruszki „← Pomoc”.                                                                                                   | Menu konta — grupa / podpozycja, Okruszki                     |
| **Pole NIP w kasie**                                                                                             | W kroku 1 Pole wyboru „Kupuję na firmę”; po zaznaczeniu pojawiają się Pole tekstowe „Nazwa firmy” i „NIP” (walidacja sumy kontrolnej, błąd pod polem).                                                                                                                                                 | Pole wyboru, Pole tekstowe, Komunikat                         |
| **Formularz zwrotu**                                                                                             | Analogicznie do „Wymiana wagi”: `/konto/zamowienia/[id]/zwrot` — wybór produktów (Pole wyboru), powód (Lista rozwijana), komentarz (Pole wieloliniowe), sposób zwrotu (Opcja wyboru), potwierdzenie przez Komunikat Sukces + Oś czasu. Dla gościa: formularz z numerem zamówienia i e-mailem.          | jak „Wymiana wagi”                                            |
| **Potwierdzenie usunięcia konta**                                                                                | Modal na „Dane konta”: tytuł H3, co zostanie usunięte (lista), Pole tekstowe „wpisz USUŃ” albo hasło, przyciski „Anuluj” (Secondary) i „Usuń konto” (Ciemny). Po usunięciu: Komunikat na Home.                                                                                                         | Komunikat Błąd, Pole tekstowe, Button — split                 |
| **Admin — szczegóły zamówienia**                                                                                 | Układ „Szczegóły zamówienia” klienta + kolumna admina: Wybór statusu, historia statusów (Oś czasu), dane klienta, adres, notatka wewnętrzna.                                                                                                                                                           | Etap zamówienia, Oś czasu — krok, Wybór statusu               |
| **Admin — dodawanie produktu**                                                                                   | Ten sam formularz co „Admin — Edytuj produkt”, pusty, z tytułem „Dodaj produkt” i Strefą przesyłania w stanie domyślnym; przycisk „Napisz szkic z AI” aktywny po wpisaniu nazwy i wagi.                                                                                                                | jak „Edytuj produkt”                                          |
| **Maile** (potwierdzenie zamówienia, wysyłka, reset hasła, magic link, potwierdzenie rejestracji, wymiana/zwrot) | Szablony React Email: biała karta 600 px, logo — minimal, H-y Space Grotesk z bezpiecznym fallbackiem (Arial), przycisk jako blok Żeliwo/Iskra, stopka Żeliwo. Podgląd w `/styleguide/maile` (tylko lokalnie).                                                                                         | tokeny kolorów + typografia                                   |

## D. Kroki dla Ciebie (tego nie zrobię za Ciebie)

1. Utworzenie projektu Supabase (faza 2) i wklejenie kluczy do `.env.local` oraz do Vercel.
2. Klucz Anthropic (faza 5): ustaw **limit wydatków** w konsoli Anthropic, zanim go wkleisz.

## E. Pytania z fazy 1 (design system)

### E1. Kontrast poniżej 4,5:1 (zgodny z Figmą, ale nie przejdzie Lighthouse/axe 100)

Figma sama mówi, że `text/muted` jest „tylko dla dużego tekstu lub informacji nieistotnych (kontrast 3,7)”, a używa go na małym tekście. Test axe ma te miejsca na liście „do decyzji”:

| Miejsce                                        | Para kolorów                | Kontrast | Propozycja                                           |
| ---------------------------------------------- | --------------------------- | -------- | ---------------------------------------------------- |
| Segment wagi — Niedostępny                     | muted na Betonie            | 3,66     | `text/secondary` (Asfalt) + przekreślenie            |
| Stara cena (`<del>`)                           | muted na Kredzie            | 3,93     | `text/secondary`                                     |
| Etap zamówienia — Przed, Trening — Zablokowany | muted na Betonie            | 3,66     | `text/secondary`                                     |
| Komunikat błędu na tle błędu                   | error/text na error/surface | 3,94     | `color/Red/700` (#99291a) jako `feedback/error/text` |

### E2. Sprzeczności opis ↔ wariant w UI KIT

1. **Button — split**: `space/hairline` (1 px) opisany jako „przerwa w przycisku split”, a komponent ma 2 px; `radius/none` opisany jako „przycisk split”, a komponent ma promień 4. Zrobione jak w komponencie (2 px, promień 4).
2. **Link tekstowy**: opis „podkreślony”, warianty bez podkreślenia. Zrobione z podkreśleniem (lepsze dla dostępności).
3. **Segment wagi — Niedostępny**: opis „przekreślony”, wariant tylko wyszarzony. Zrobione z przekreśleniem.
4. **Etap zamówienia**: opis „Zrobione = Żeliwo”, wariant ma Iskrę (wtedy Zrobione = Teraz). Zrobione jak w wariancie.
5. **Kursor — przeciągnij**: opis 96 px, wariant 112 px. Zrobione 112.
6. **Pasek zakupu (desktop)**: opis „pigułka”, wariant promień 8. Zrobione promień 8.
7. **Próbka wykończenia**: opis „obrys na zewnątrz”, wariant w środku. Zrobione na zewnątrz. **Brakuje kolorów „Surowa stal” i „Kredowa biel”** (jest tylko Czarny mat #171717) — prośba o wartości.
8. **Hotspot**: karta w wariancie (biały 24%, blur 8) ≠ opis i styl Szkło (czarny 24% + biały 16%, blur 16). Zrobione według stylu Szkło.
9. **Nav mobile**: opis „panel na całą wysokość”, ramka 1044:4049 pokazuje kartę kończącą się nad dołem. Zrobione na całą wysokość.
10. **Lista rozwijana — Disabled** ma tło surface/page, a Pole tekstowe — action/disabled. Zrobione jak w Figmie.
11. **Komunikat Info** używa ikony „error” (wykrzyknik). Czy ma być ikona „info”?
12. **Ikony z Figmy** `add, remove, lock, credit_card, error, play_arrow, visibility, mark_email_read` mają dodatkowy czarny obrys 1 px na wypełnieniu (artefakt?). W kodzie bez obrysu, jak Material Symbols weight 400.

### E3. Teksty, których brakuje w Figmie (dodane roboczo, do akceptacji)

- aria-label: „Menu”, „Zamknij menu”, nawigacja „Główna”, „Okruszki”, grupa wag „Waga”, × w quizie „Zamknij” (z nazwy warstwy).
- Pole hasła: brak tekstu stanu „Ukryj hasło” (przycisk zostaje „Pokaż hasło” z `aria-pressed`), brak ikony `visibility_off`.
- Pole wyboru: brak tekstu błędu. Newsletter: brak stanów focus/błąd i tekstu błędu.
- „U ciebie w czwartek, 4 grudnia” — „ciebie” małą literą, przepisane dokładnie.
- Kroki kasy nie mają wariantu mobile (przy ~340 px etykiety ledwo się mieszczą).

### E4. Adresy w stopce spoza Mapy nawigacji (roboczo)

Plan „Pierwsze 30 dni” → `/konto/plan` · Opinie → `/#opinie` · Śledź zamówienie → `/konto/zamowienia` · Pliki cookie → `/polityka-prywatnosci#cookie` · Instagram/TikTok/YouTube → brak adresów · Okruszki „Pomoc” → `/pomoc/dostawa`. E-mail w stopce „support@kovakettlebell.com” — do potwierdzenia z danymi firmy (A3).

### E5. Próg mobile

Tryb „Mobile” z kolekcji Value i style tekstu Mobile włączają się poniżej **768 px** (Figma ma tylko ramki 390 i 1440). OK?

## F. Pytania z fazy 2 (baza danych)

Projekt Supabase: **kova-shop** (`njcgpsgvhoyityxapgsw`, Frankfurt eu-central-1, plan Free). Dane z Figmy; brakujące oznaczone `TODO(Figma)` w `supabase/seed.sql`.

### F1. Dane, których nie ma w Figmie (w seedzie roboczo)

| Czego brakuje                                                         | Co jest w bazie teraz                                |
| --------------------------------------------------------------------- | ---------------------------------------------------- |
| Opisy produktów (jest tylko 16 kg — z „Admin — Edytuj produkt”)       | puste                                                |
| Liczba opinii (jest tylko 16 kg: 847 i Performance: 312)              | 0                                                    |
| Średnica uchwytu dla 8 / 12 / 24 kg (jest 16 kg: 35 mm, 20 kg: 38 mm) | brak                                                 |
| Podtytuły i oceny Startera i Pełnego zestawu                          | puste                                                |
| Stany magazynu (znane: 16 kg Czarny mat 42, 24 kg 3, Performance 18)  | 20 dla wag, 10 dla zestawów, 20 dla maty             |
| Które wagi są w których wykończeniach                                 | każda waga i zestaw we wszystkich 3                  |
| Kolory „Surowa stal”, „Kredowa biel” (E2.7)                           | brak                                                 |
| Treść treningów 1–5 i 7–12 (jest tylko trening 6)                     | puste                                                |
| Opisy alt zdjęć                                                       | roboczo: nazwa produktu, w galerii „— zdjęcie N z 5” |
| Zdjęcia galerii dla 8 / 12 / 20 / 24 kg, maty, Startera i Pełnego     | tylko zdjęcie z kafla Sklepu                         |

### F2. Sprzeczności w Figmie

1. **Adres produktu**: Mapa nawigacji `/produkt/kova-kettlebell-16`, a „Admin — Edytuj produkt” pokazuje slug `kova-kettlebell-16-kg`. Zrobione wg Mapy nawigacji.
2. **Mata**: w panelu admina „Brak · 0, Ukryty”, w Sklepie i PDP — w sprzedaży. W bazie: aktywna.
3. **Wykończenie „Grafit”** w panelu admina (24 kg) — nie ma go w filtrach Sklepu (Czarny mat, Surowa stal, Kredowa biel). Pominięte.
4. **Wymiana 16 → 12 kg**: ekran mówi „zwrócimy ci 70 zł różnicy”, a różnica cen to 90 zł (519 − 429).
5. **PDP 16 kg**: „Zostały 3 sztuki”, a w adminie 16 kg Czarny mat ma 42 szt. (3 sztuki ma 24 kg).
6. **FAQ**: przy produkcie część odpowiedzi jest dłuższa niż na stronie FAQ („Jaką wagę wybrać na start?”, „Czym różnią się wykończenia?”, „Kiedy dostanę paczkę?”), a strona FAQ mówi „Te same odpowiedzi widzisz przy produktach”. W bazie są obie wersje (tagi `strona-faq` i `kettlebell`). Ujednolicić?
7. **Upsell na PDP zestawu**: kafel „Pełny zestaw” używa zdjęcia kafla Performance ze Sklepu. W bazie Pełny ma swoje zdjęcie ze Sklepu.

### F3. Omnibus przy zestawach

Figma pokazuje przy zestawie „Najniższa cena z 30 dni przed obniżką: 1128 zł”, czyli sumę cen osobno. Zestaw nigdy nie kosztował 1128 zł, więc to nie jest cena z 30 dni w rozumieniu Omnibusa. Propozycja: przy zestawie pokazywać „1128 zł osobno” (jak w sekcji „Cena i dla kogo”), a linię Omnibus tylko przy prawdziwej obniżce ceny zestawu. Baza liczy Omnibus z historii cen (`lowest_price_30d`).

### F4. Statusy techniczne (poza Figmą)

- Zamówienie: `oczekuje_na_platnosc` (przed płatnością) i `anulowane` — oprócz 4 statusów z Figmy.
- Zwrot: `zgloszony`, `odebrany`, `zwrocony`, `odrzucony` — Figma nie ma ekranu zwrotu.
- Wymiana: `zgloszona`, `nowa_wyslana`, `zakonczona`, `anulowana`.

### F5. Bezpieczeństwo bazy

- Zamówienia, zwroty, wymiany i newsletter zapisuje tylko serwer (service role) — po sprawdzeniu cen, stanów, terminów i limitu zapytań. Przeglądarka nie ma do tego uprawnień (sprawdzone testem).
- Klient nie zmieni sobie roli (uprawnienia do kolumn + test). Rolę admina nadaje się w SQL: `update profiles set role = 'admin' where id = '…';` — po założeniu Twojego konta w fazie 7.
- Testy RLS (`npm run test:rls`) działają na prawdziwej bazie, więc nie ma ich w CI (nie chcę dawać CI klucza service role do bazy produkcyjnej). Propozycja na fazę 9: osobny projekt Supabase do testów.

## G. Decyzje fazy 3 (3.12.2026)

- **Baner cookie** — tekst roboczy (Figma ma tylko zasadę „Mały pasek na dole, „Odrzuć” na równi z „Akceptuj””): „Używamy plików cookie do analityki — tylko jeśli się zgodzisz. Szczegóły w polityce prywatności.” Przyciski „Odrzuć” i „Akceptuj”. Do podmiany, gdy tekst pojawi się w Figmie.
- **Pomoc dla niezalogowanych** — ten sam układ co w „Moje konto”, ale w bocznym menu tylko grupa „Pomoc”, bez powitania i pozycji konta; okruszki „Strona główna / Pomoc / …”. Wersja z kontem — faza 7.
- **Formularz kontaktowy** — wiadomości trafiają do tabeli `contact_messages` (zapis tylko serwer, odczyt admin). Mail z kopią — faza 6 (Resend).
- **Limit zapytań** — liczniki w Postgresie (tabela + funkcja w Supabase), bez Upstash. Zmienne `UPSTASH_*` usunięte z `.env.example`.
- **Opinie w bazie** — kartka „Opinie” zakłada tabelę `reviews`; dodana w fazie 3 (6 opinii z Figmy, awatary w buckecie `awatary`). Średnia i liczba opinii w nagłówku sekcji liczone ważoną średnią z produktów (`rating`, `review_count`): wychodzi 1159 opinii (847 przy 16 kg + 312 przy Performance), a Figma na Home pokazuje „847 osób” (liczba z PDP 16 kg). Do decyzji: pokazywać sumę czy liczbę z jednego produktu?
- **Adresy z kartek ≠ Mapa nawigacji** — kartki mają `/sklep/kettlebell?waga=16`, `/zestawy/…`, `/pomoc/gwarancje`, `/plan-30-dni`, `/opinie`. Używamy Mapy nawigacji: `/produkt/kova-kettlebell-16`, `/zestaw/…`, `/pomoc/gwarancja`, `/konto/plan`, `/#opinie`.
- **Korekta do fazy 2** — w bazie jest 25 wariantów (5 wag × 3 wykończenia, mata, 3 zestawy × 3 wykończenia), nie 39, jak napisałam w opisie PR #8.
- **Newsletter** — po zapisie pokazujemy „Sprawdź skrzynkę.” (kartka „Stopka”), ale mail z potwierdzeniem wyjdzie dopiero w fazie 6. Teksty błędów robocze: „Podaj poprawny adres e-mail.”, „Za dużo prób. Spróbuj za chwilę.”, „Nie udało się zapisać. Spróbuj za chwilę.”
- **CI** — adres Supabase i klucz anon są zmiennymi repozytorium GitHub (jawne, chronione przez RLS). Klucza service role w CI nie ma.

## H. Decyzje fazy 4 (4.12.2026)

- **„Dodaj do koszyka” działa już w fazie 4** — koszyk w ciasteczku po stronie serwera (akcja serwerowa sprawdza wariant, cenę i stan w bazie), licznik w nawigacji rośnie. Mini-koszyk, strona `/koszyk` i kasa — faza 6.
- **Omnibus przy zestawach (F3)** — przy zestawie przekreślona suma cen z dopiskiem „osobno” (np. „1128 zł osobno”). Linia „Najniższa cena z 30 dni przed obniżką” tylko przy prawdziwej obniżce, liczona z historii cen (`lowest_price_30d`).
- **Liczba opinii na Home** — suma ze wszystkich produktów (1159). Na stronie produktu — liczba tego produktu (16 kg: 847).
- **Wyróżniona opinia na Home** — Kasia W. (jak w Figmie). `is_featured` ma tylko ona; daty robocze ustawione tak, żeby Home pokazywał kolejność z Figmy (Kasia W., Michał K., Andrzej P.). Zmienione w `seed.sql` i w bazie.

## I. Ustalenia techniczne fazy 4

- **I1. Status 404 dla nieznanego produktu** — przy `cacheComponents` (Next.js 16) adres spoza `generateStaticParams`
  (np. `/produkt/nie-ma-takiego`) najpierw wysyła powłokę strony ze statusem 200, a `notFound()` dopisuje stronę 404
  i `<meta name="robots" content="noindex">` (dokumentacja Next: „Status codes”). Klient widzi stronę 404, wyszukiwarka
  jej nie indeksuje. Twardy status 404 wymaga sprawdzania slugu w Proxy — propozycja do fazy 9 (SEO), jeśli będzie
  potrzebny. Znane adresy produktów są prerenderowane, więc ich to nie dotyczy.
- **I2. Limit zapytań bez klucza service role** — `wLimicie` przepuszcza zapytanie i zapisuje błąd w logach, gdy nie ma
  `SUPABASE_SERVICE_ROLE_KEY` (np. w CI, gdzie celowo go nie ma — F5). Ta sama zasada co przy awarii bazy.

## J. Decyzje fazy 5 (5.12.2026)

- **Model** — Claude Haiku 5.5 (`claude-haiku-5-5`, $0,10 / $0,50 za 1 mln tokenów wejścia / wyjścia). Nazwę modelu
  można zmienić zmienną `ANTHROPIC_MODEL` bez zmiany kodu.
- **Gdzie działa AI** — akcja serwera Next.js (nie Supabase Edge Function z notatki w 💡UX). Klucz `ANTHROPIC_API_KEY`
  tylko na serwerze (`import "server-only"`).
- **Wynik quizu** — w krótkim ciasteczku httpOnly (1 dzień), sprawdzanym zod. Odpowiedzi i notatki nie zapisujemy
  w bazie. Bez ciasteczka `/dobierz-wage/wynik` wraca do Wstępu.
- **Zapasowe reguły** — gdy API nie odpowie, przekroczy czas, odmówi albo zwróci zły JSON, wagę liczą reguły
  (`src/lib/dobor/reguly.ts`). Uzasadnienia dla wag 8–24 kg — szkic do akceptacji (w Figmie jest tylko tekst dla 12 kg).
- **Limit** — 5 wyników AI na 10 minut z jednego adresu IP. Powyżej limitu odpowiadają zapasowe reguły (bez blokady).

## K. Decyzje fazy 6 (5.12.2026)

- **Płatność (A1)** — Stripe w trybie testowym, Payment Element: BLIK, karta, Apple Pay / Google Pay. Pola karty są
  w ramce Stripe (iframe), więc wyglądem zbliżone do Figmy, nie identyczne. Baner „To sklep demonstracyjny” z kartą
  4242 4242 4242 4242 jak w Figmie. Zamówienie przechodzi na „opłacone” tylko po webhooku Stripe (podpis sprawdzany).
- **Dostawa (A2)** — opcje z Figmy: Kurier InPost (gratis), Paczkomat InPost (gratis), Kurier ekspres (39 zł).
  Paczkomat do 25 kg: powyżej jest wyszarzony z dopiskiem. Kurierzy dzielą zamówienie na paczki do 30 kg bez dopłaty.
- **Paczkomat** — proste pole „Kod paczkomatu” (np. WAW01M) z walidacją formatu, bez mapy InPost.
- **Dane firmy (A3)** — fikcyjne, z dopiskiem „projekt demonstracyjny”, bez prawdziwego NIP i adresu.
- **Maile** — Resend w trybie testowym, szablony React Email (potwierdzenie zamówienia).

## L. Decyzje fazy 7 (5.12.2026)

- **Logowanie — desktop (B2)** — budujemy z ramki „Logowanie — błąd — Ślady” (1096:9854) bez komunikatu błędu.
  Stara ramka „Logowanie — Desktop” (1089:15312) nie jest źródłem.
- **Nowe hasło (B4)** — adres `/reset-hasla/nowe`.
- **Maile auth** (potwierdzenie konta, magic link, reset hasła) — Supabase wysyła przez SMTP Resend.
  Polskie szablony w stylu KOVA przygotowuje Claude; ustawienia SMTP i szablony wkleja właścicielka w panelu Supabase.
- **Zamówienia gościa → konto** — po potwierdzeniu e-maila zamówienia złożone wcześniej na ten sam adres
  dołączają do konta. Przed potwierdzeniem nic się nie łączy.
- **Zakres** — w fazie 7 także „Wymiana wagi” (formularz klienta) i „Mój plan 30 dni”.
  Obsługa wymian w panelu admina — faza 8.

## M. Decyzje fazy 8 (6.12.2026)

- **Lista produktów** — jeden wiersz na wariant (jak w Figmie: „16 kg · Czarny mat”). „Edytuj” otwiera wariant.
  Nazwa, slug i opis są wspólne dla wszystkich wykończeń produktu — formularz to mówi. Waga i Kategoria
  istniejącego produktu tylko do odczytu.
- **Brakujące ekrany** — „Szczegóły zamówienia (admin)” i „Dodaj produkt” według propozycji z sekcji C.
  Teksty robocze, do akceptacji w PR.
- **Link do śledzenia** — pole w Szczegółach zamówienia. Zmiana na „Wysłane” bez linku działa, z podpowiedzią.
- **Wymiany** — „Oznacz nową jako wysłaną” (Figma) oraz w Szczegółach „Zakończ wymianę” i „Anuluj wymianę”,
  każda zmiana z mailem do klienta. Dopłata / zwrot różnicy tylko jako informacja dla admina, bez płatności.
- **Konto admina** — rolę `admin` nadaje polecenie SQL na bazie produkcyjnej (za zgodą, dla konta właścicielki).
  Do testów E2E osobne konto `e2e-admin@kova.test` (hasło tylko w `.env.local`).
- **Usuwanie produktów** — nie ma; tylko „Ukryty” (produkty są w historii zamówień).
- **Wykończenie „Grafit”** — pominięte; lista wykończeń w formularzu z bazy.
- **Szkic z AI** — ten sam model co Dobór wagi (`ANTHROPIC_MODEL`), limit 10 szkiców na godzinę na admina.

## N. Decyzje fazy 9 (7.12.2026)

- **Kontrast (E1)** — w miejscach z małym tekstem `text/muted` zamienione na `text/secondary` (Asfalt): stara cena,
  Segment wagi — Niedostępny (z przekreśleniem), Trening — Zablokowany, Etap zamówienia — Przed, nagłówki kolumn
  w Moim koncie i panelu admina, druga część powitania. `feedback/error/text` = `color/Red/700` (#99291a).
  Lista wyjątków w testach axe usunięta.
- **Analityka** — w tej fazie żadnej. Zgoda z banera cookie jest zapisywana; gdy przyjdzie czas, Vercel Web Analytics
  ładowana dopiero po zgodzie.
- **404 nieznanego produktu (I1)** — zostaje jak jest (strona 404 z `noindex`, status 200), bez sprawdzania w Proxy.
- **Paralaksa zdjęć w CSS** (wydajność) — `ParallaxImage` używa animacji przewijania CSS (`animation-timeline: view()`)
  zamiast biblioteki motion: ten sam ruch (scale 1.12, −6% → +6%, mobile ±3%), zero JS na stronach sklepu.
  Przeglądarki bez tej funkcji (dziś Firefox) pokazują zdjęcie bez ruchu — jak przy ograniczonym ruchu.
- **Licznik koszyka bez zod** — stałe i odczyt licznika w `src/lib/koszyk-licznik.ts`, żeby nawigacja
  nie ładowała biblioteki zod na każdej stronie.
- **LCP na mobile** — cel < 2,5 s zostaje, ale w Lighthouse CI na mobile jest ostrzeżeniem, nie błędem
  (symulacja wolnego 4G: 2,7–3,5 s, wahania 0,3–0,7 s między przebiegami). Dalsze cięcie wymagałoby zmian
  projektu (mniej fontów, inne animacje Home). Na desktopie LCP nadal jest błędem (0,66–0,84 s).
  Wyniki: `docs/lighthouse.md`.

## O. Zmiany UI po fazie 10 (7.12.2026)

- **Button — split (953:3577)** — hover/pressed według nowych wariantów: strzałka przejeżdża w prawo (opis komponentu
  w Figmie o „skręcie w górę” jest nieaktualny). **Wyjątek od Figmy:** primary na `action/primary-hover` (#cc3700)
  ma biały tekst i strzałkę zamiast `text/on-accent` (#111) — ciemny tekst daje 3,7:1, biały 5,1:1 (WCAG AA).
- **Strzałka kafla (963:3603)** — ta sama animacja; na Iskrze jasna strzałka (ciemny) albo ciemna (szkło).
- **Przycisk ikony (1013:2073)** zostaje: to osobny przycisk z `aria-label` i ikoną 24 px (np. × w quizie),
  a Strzałka kafla jest tylko ozdobą w klikalnym kaflu.
- **Nowe zdjęcia (1169:29374)** — zastępują powtórki: hero klipy 2 i 3, Dobór wagi (pytania 2 i 3, ładowanie),
  Home (Pole Mokotowskie, kafel Plan). Zdjęcia z górami i morzem nieużyte (podpisy mówią o Warszawie).
  Nowe nazwy plików, żeby pamięć podręczna obrazów nie pokazywała starych.
- **Hero (poprawka)** — klip 2: garaż („16 kg · Garaż · 19:00”, jak w „Miejscach”), klip 3: plank na macie w górach
  („Mata KOVA · Góry · 7:00”). „Rysy są w cenie”: podpis „12 kg · Boisko w parku · 6:40” (zdjęcie to boisko, nie balkon).
- **Zobacz z bliska** — kafel na desktopie ma wysokość ekranu (100svh − 16 px, min. 600, maks. 1000), żeby wszystkie
  punkty były widoczne naraz; pozycje punktów wg nowych współrzędnych z Figmy.
- **Dobór wagi** — zdjęcie zajmuje 40% szerokości (było stałe 472 px), pytania 60%.
- **Koszyk, kasa, potwierdzenie zamówienia** — szerokość maks. 1440 px (jak ramki Figmy), wyśrodkowana. Na szerszych
  ekranach układ wygląda jak w Figmie (lista 944 px + podsumowanie 472 px), pola formularza się nie rozciągają.
- **Miejsca** — zdjęcie salonu (wygenerowane przez AI) usunięte z projektu; kafel „Góry”: kobieta z matą
  (1169:29392), podpis „Mata KOVA · 7:00”, zdanie „Mata pod pachą, cały szlak przed tobą.”
- **Strzałka kafla — Disabled (967:3582)** — tło `action/disabled`, strzałka `text/muted`, bez hover i bez ruchu.
  Używana w przyciskach „Poprzednie / Następne miejsce” karuzeli Miejsc (zamiast przezroczystości 40%).

## P. Poprawki po testach z użytkownikami (11.12.2026)

- **Galeria a wykończenie** — każdy kettlebell ma zdjęcie tej samej sceny w trzech wykończeniach
  (📒UI KIT → „Dyrekcja artystyczna contentu”: Matte Black 1258:60157, Raw Steel 1258:60156, Chalk White
  1258:60155), pliki w `public/zdjecia/wykonczenia/`. Próbka koloru przełącza zdjęcie w galerii, miniatura
  koloru w galerii przełącza próbkę. Przy zmianie wagi zostaje to samo wykończenie i układ — zmienia się tylko
  kettlebell. Wybór trzyma kontekst w `src/app/(sklep)/produkt/layout.tsx`.
- **Brak w magazynie** — przycisk „Brak w magazynie” (zamiast nieczynnego „Powiadom o dostępności”), komunikat
  „24 kg · Czarny mat — chwilowo brak. Tego wariantu nie dodasz teraz do koszyka.” z linkami do dostępnych
  wykończeń albo najbliższej wagi. Wagi i próbki bez towaru są przekreślone (czytnik: „chwilowo brak”).
  **Wyjątek od Figmy** — teksty robocze, do dopisania w Figmie. Stan magazynu przy braku to samo „Chwilowo brak”
  (bez „· powiadomimy cię” z komponentu 1068:520 — powiadomień nie ma).
- **Dodaj do koszyka** — zapytania akcji idą równolegle (było ~1,5 s), przycisk od razu pokazuje
  „Dodaję do koszyka…” z kręciołkiem (`ButtonSplit` → `laduje`).
- **Pasek zakupu** zostaje do samego dołu strony (nie chowa się nad stopką); strona z paskiem ma stały dolny
  odstęp od wejścia (wcześniej dopiero po pokazaniu paska — przy skoku klawiszem End pasek zasłaniał koniec stopki).
- **Formularze** — błąd pola znika, gdy zaczynasz je poprawiać (`useBladPola` w polach z UI KIT).
- **Zakup bez konta** — dopiski w koszyku, mini-koszyku i nad formularzem kasy, że to nie rejestracja.
- **Potwierdzenie zamówienia** — zielony komunikat „Płatność przyjęta — 609 zł. Zamówienie #… jest opłacone.”
- **Dobór wagi** — pytania 1–2 przechodzą dalej od razu po kliknięciu odpowiedzi (strzałki z klawiatury tylko
  zaznaczają, Spacja/Enter wybiera i przechodzi dalej). Pytania 1–2 nie mają przycisku „Dalej” (Figma 1065:4235) —
  przycisk „Pokaż moją wagę” jest tylko na pytaniu 3, bo tam jest jeszcze pole notatki. Na telefonie pytanie 3 mieści się bez przewijania: notatka zwinięta pod linkiem, bez powtórki
  „Pytanie X z 3”. Przy × napis „Wyjdź”.
- **Menu mobile** — ciaśniejsze odstępy, całe menu mieści się na ekranie 390 × 664 bez przewijania.

## R. Przyklejona nawigacja (11.12.2026)

- **Nawigacja przyklejona przy przewijaniu** na wszystkich stronach sklepu (desktop i mobile), także nad stopką.
  Wg Figmy („PDP — po przewinięciu”, 1061:4093 / 1062:4169): pasek informacyjny odjeżdża z treścią, pigułka
  zostaje 24 px (desktop) / 16 px (mobile) od góry okna, bez zmiany wyglądu. Kasa i quiz mają własne nagłówki.
- **Kotwice i fokus** zatrzymują się 8 px pod nawigacją (`scroll-padding-top`: 82 px mobile, 88 px desktop).
- **Kafle sticky na desktopie zaczynają się pod nawigacją** (decyzja właścicielki projektu): top 88 px
  (24 + 56 + 8), wysokość 100vh − 96 px — „Cztery obietnice” (tytuł i zdjęcie), „Rysy są w cenie”,
  galeria PDP. Figma ma top 8 / 100vh − 16, ale przy szer. 768–1217 px pigułka zasłaniała wtedy etykietę
  „Co dostajesz w cenie”.

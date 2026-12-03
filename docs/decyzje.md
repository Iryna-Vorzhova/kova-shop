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

- `gh` ma dwa zalogowane konta: **Iryna-Vorzhova** (aktywne) i Ira-Vorzhova. Repo `kova-shop` zakładam na aktywnym, jako **prywatne**. Popraw mnie, jeśli ma być inaczej.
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

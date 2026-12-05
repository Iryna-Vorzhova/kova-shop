# Faza 7 — specyfikacja z Figmy (Konto)

Plik Figmy `Ac4mTjXo8fMZWNeOep3q6A`, tylko ramki „— Ślady”. Pomijam wspólne: Pasek informacyjny, Nav bar B — Pigułka / Nav mobile — Pigułka, Stopka.
Teksty skopiowane 1:1. „/” w nagłówkach H = druga część w kolorze `text/muted` (na ciemnym tle `text/inverse-muted`).

## Wspólne wzorce

**Ekrany auth (Rejestracja, sprawdź skrzynkę, Reset, Nowe hasło)** — desktop:

- `Bento — konto`: pt `space/section` (160), pb `space/4xl` (64), wyśrodkowane.
- `Kafel — formularz`: 640 px, bg `surface/card`, padding `space/xl` (32), radius `radius/tile` (8); wewnątrz `Kolumna` 400 px, gap `space/xl` (32).
- Nagłówek: H2 (Space Grotesk 48/56, -2%), druga część `text/muted`. Lead: Body L `text/secondary`. Notki: Body S `text/secondary`.
- Button — split na pełną szerokość kolumny (400).

**Ekrany konta (desktop)** — `Bento — konto` (pt 160 w `Treść`, gap `space/s` 8):

- `Kafel — menu konta` 320 px, px `space/l` (24), py `space/xl` (32), gap `space/xl`, bg `surface/card`, radius tile.
  - Nagłówek: `Awatar` 56 px (inicjały „AN”, bg `surface/accent`, Space Grotesk Medium 16,8) + „Cześć, Anna.” (H4: Space Grotesk Medium 24/32) + „anna@email.com” (Body S `text/secondary`), gap `space/m`, pl `space/s`.
  - `Menu` (gap `space/xs` 4): `Menu konta — pozycja` „Zamówienia”, „Mój plan 30 dni”, „Dane konta”; `Menu konta — grupa` „Pomoc” (stan Zwinięta, chevron-down).
  - Pod linią (border-t `border/default`, pt `space/s`): `Menu konta — pozycja` „Wyloguj”.
  - Aktywna pozycja: tło `surface/page` + kropka 6 px Iskry, tekst `text/primary`; nieaktywne `text/secondary`, Body.
- `Główna kolumna` = reszta (1096 px), kafle gap `space/s` (8), padding kafli `space/2xl` (40), radius tile.
- Nagłówki kafli w kolumnie: H3 (Space Grotesk 32/40) lub H2 (48/56) — podane przy ekranie.

**Ekrany konta (mobile, 390)**: `Treść` pt `space/section` (96 mobile), pb `space/4xl` (48), px `space/s` (8), kafle gap 8, kafle px `space/l` (24) / py `space/xl` (32). **Brak menu bocznego**: na górze `Kafel — powrót` (py `space/m`) z `Link tekstowy` „← Moje konto”, na dole `Kafel — wyloguj` (padding `space/l`) z `Link tekstowy` „Wyloguj”. H2/H3 mobile = Space Grotesk 24/32 (Mobile/H3); układy dwukolumnowe się układają w stos; przyciski na pełną szerokość.

---

## Logowanie — mobile 1093:8501 (desktop już zrobiony)

- Ta sama struktura co desktop: Zakładki → nagłówek („Welcome message”) → E-mail + Pole hasła → Button — split → Divider → magic link (Button — split + „Link działa przez godzinę. Bez hasła.”) → blok gościa (tekst + Link tekstowy).
- `Kafel — formularz` na całą szerokość (374, margines 8), padding `space/m` (16), kolumna 342; kafel zaczyna się 96 px pod górą `Treść` (pod pigułką nav).
- Nagłówek 80 px wysokości = 2 linie Mobile H2/H3 (24–32 px zamiast 48).
- Pole hasła 72 px (bez komunikatu pod polem). Brak różnic w tekstach (nazwy warstw tekstowych te same).

---

## Rejestracja — 1093:8668 / 1093:8848

Layout: wspólny wzorzec auth. Kolumna gap 32; blok pól gap `space/l` (24); blok „Co daje konto” pt `space/s`.

Teksty (kolejność):

- `Zakładki` (aktywna = Druga): „Zaloguj się” | **„Załóż konto”** (aktywna: bg `surface/card` + obrys `border/default`, tło grupy `surface/page`, Label).
- H2: „Załóż konto. ” / „Zajmie minutę.”
- `Pole tekstowe`: etykieta „E-mail”, wartość przykładowa „anna@email.com”.
- `Pole hasła` (pokazLink = false): etykieta „Hasło”, komunikat „Minimum 8 znaków. Najlepiej całe zdanie.”; przycisk oka „Pokaż hasło”.
- `Pole wyboru` (Niezaznaczone): „Wysyłajcie mi porady treningowe i nowości (opcjonalnie)”.
- `Button — split` (Primary, pełna szerokość): „Załóż konto”.
- Body S `text/secondary`: „Zakładając konto, akceptujesz Regulamin i Politykę prywatności.”
- Label `text/secondary`: „Co daje konto”, potem 3× `Korzyść` (ikona check `text/accent`, Body, border-t, py 16):
  - „Plan „Pierwsze 30 dni” i twój postęp”
  - „Historia zamówień i szybka wymiana wagi”
  - „Zapisany adres przy kolejnych zakupach”

Komponenty: Zakładki, Pole tekstowe, Pole hasła, Pole wyboru, Button — split (Primary), Korzyść.
Zdjęcia: brak.
Mobile: kafel full width, padding 16; nagłówek 2 linie (80 px); etykieta checkboksa zawija się (40 px); 2. Korzyść w 2 liniach. Teksty bez zmian.

---

## Rejestracja — sprawdź skrzynkę — 1093:9013 / 1093:9160

Layout: wzorzec auth.

- Ikona `mark_email_read` 56 px (Material Symbols Outlined).
- H2: „Prawie gotowe. ” / „Sprawdź skrzynkę.”
- Body L `text/secondary`: „Wysłaliśmy maila na anna@email.com. Kliknij link w środku, żeby potwierdzić adres. Link działa przez 24 godziny.” (adres = dynamiczny)
- `Button — split` (**Secondary**: bg `surface/card`, obrys `border/on-accent`, pełna szerokość): „Wyślij link jeszcze raz”
- Body S `text/secondary`: „Nie widzisz maila? Zajrzyj do spamu albo poczekaj minutę.”
- `Link tekstowy`: „Zmień adres e-mail →”

Zdjęcia: brak.
Mobile: full width, padding 16; nagłówek 80 px (2 linie); teksty bez zmian.

---

## Reset hasła — 1093:9292 / 1093:9447

Layout: wzorzec auth.

- `Link tekstowy`: „← Wróć do logowania”
- H2: „Nie pamiętasz hasła? ” / „Zdarza się.”
- Body L `text/secondary`: „Wpisz e-mail, a wyślemy ci link do ustawienia nowego hasła.”
- `Pole tekstowe`: „E-mail”, wartość „anna@email.com”
- `Button — split` (Primary, pełna szer.): „Wyślij link”
- `Komunikat` (typ Sukces: bg `feedback/success/surface`, ikona check-circle-outline 20, padding 16, radius 4): tytuł „Sprawdź skrzynkę.”, opis „Jeśli mamy konto z tym adresem, link jest już w drodze. Działa przez godzinę.” — stan po wysłaniu (w makiecie pokazany razem z formularzem).

Zdjęcia: brak.
Mobile: jak wyżej (full width, padding 16, nagłówek 2 linie); teksty bez zmian.

---

## Nowe hasło — 1093:9586 / 1093:9750

Layout: wzorzec auth; pola gap `space/l`.

- H2: „Ustaw nowe hasło. ” / „I wracaj do treningu.”
- `Pole hasła` (pokazLink = false): etykieta „Nowe hasło”, komunikat „Minimum 8 znaków.”
- `Pole hasła` (pokazLink = false): etykieta „Powtórz hasło”, komunikat „Wpisz to samo hasło jeszcze raz.”
- `Button — split` (Primary, pełna szer.): „Zapisz hasło”
- Body S `text/secondary`: „Po zapisaniu zalogujemy cię od razu.”

Zdjęcia: brak.
Mobile: full width, padding 16, nagłówek 2 linie; teksty bez zmian.

---

## Moje konto — start (tylko mobile) — 1135:16668; widok admina 1137:16678

Ekran startowy `/konto` na mobile (na desktopie odpowiednikiem jest Zamówienia z menu po lewej).

- `Kafel — powitanie` (px 24, py 32): `Awatar` 56 („AN”) + Mobile H3 „Cześć, Anna. ” / „Co dziś robimy?” + Body S `text/secondary` „anna@email.com”.
- `Kafel — ostatnie zamówienie` (padding 24, gap 8):
  - Label `text/secondary`: „Ostatnie zamówienie”
  - Body: „#KV-10482 · w drodze” + `Plakietka` (Świt, `surface/highlight`): „Wysłane”
  - `Link tekstowy`: „Śledź paczkę →”
- `Kafel — menu konta (lista)` (padding `space/s`): wiersze = pozycja + ikona arrow-right 20 px, pr 12; border-b `border/default` między pierwszymi trzema:
  - `Menu konta — pozycja`: „Zamówienia” →, „Mój plan 30 dni” →, „Dane konta” →
  - `Menu konta — grupa` „Pomoc” — **rozwinięta** (chevron-up, tekst `text/primary`)
  - `Menu konta — podpozycja` (40 px, pl 52, Body S `text/secondary`, każda z →): „Dostawa i zwroty”, „Gwarancja”, „FAQ”, „Kontakt”, „Polityka prywatności”, „Regulamin”
  - (tylko admin) `Panel admina (tylko rola admin)`: wiersz bg `surface/inverse`, radius 4, tekst „Panel admina” `text/inverse` + `Plakietka` (Iskra, `action/primary`) „Admin” + arrow-right (jasna)
  - border-t, `Menu konta — pozycja` „Wyloguj” (bez strzałki)
- Żadna pozycja nie jest aktywna na tym ekranie.

Komponenty: Awatar, Plakietka (Świt / Iskra), Link tekstowy, Menu konta — pozycja, Menu konta — grupa (rozwinięta), Menu konta — podpozycja, arrow-right, chevron-up.
Zdjęcia: brak.

---

## Zamówienia — 1103:10567 / 1103:10771

Menu: aktywna „Zamówienia”.

- `Kafel — progres` (gradient `Ślady/Gradient/Żeliwo → Iskra`: #111 14% → #992900 54% → #FF4500 86%, ~169°; padding 40, gap `space/l`):
  - H3 `text/inverse`: „Czas na cięższą wagę? ” / „15% taniej.” (`text/inverse-muted`)
  - Body `text/inverse-muted`: „Masz już KOVA, więc kolejną wagę kupisz taniej. Kod PROGRES15 działa przez 30 dni.”
  - `Button — split` (Primary): „Wybierz kolejną wagę”
- `Kafel — zamówienia` (card, padding 40, gap 24):
  - H3: „Twoje zamówienia. ” / „3 zamówienia.”
  - `Lista`: nagłówki (Label `text/muted`, gap `space/m`, pb 8): „Zamówienie” (200) · „Data” (160) · „Status” (180) · „Razem” (120)
  - 3× `Wiersz zamówienia` (Desktop; border-t, py 16, gap 16; numer Label, data Body `text/secondary`, status = Plakietka, kwota Body; odstęp 10; `Link tekstowy` „Zobacz zamówienie →”):
    1. „#KV-10482” · „12.11.2026” · Plakietka Świt „Wysłane” · „1038 zł”
    2. „#KV-10311” · „03.10.2026” · Plakietka Żeliwo (`surface/inverse`, tekst `text/inverse`) „Dostarczone” · „1049 zł”
    3. „#KV-09876” · „18.08.2026” · „Dostarczone” (Żeliwo) · „349 zł”
  - Body S `text/secondary`: „Statusy: Opłacone · Spakowane · Wysłane · Dostarczone. O każdej zmianie piszemy na maila.”

Komponenty: Menu konta (pozycja/grupa), Awatar, Button — split (Primary), Wiersz zamówienia (Desktop/Mobile), Plakietka (Świt/Żeliwo), Link tekstowy.
Zdjęcia: brak (gradient z CSS).
Mobile:

- Brak menu; `Kafel — powrót` „← Moje konto” u góry, `Kafel — wyloguj` „Wyloguj” na dole.
- Progres: H3 24/32, gradient ~146°, przycisk na pełną szerokość.
- Brak rzędu nagłówków kolumn. `Wiersz zamówienia` Mobile = karta: linia 1 numer + plakietka (space-between), linia 2 data (secondary) + kwota (space-between), linia 3 link „Zobacz zamówienie →”; gap 8, py 16, border-t.

---

## Zamówienia — brak zamówień — 1103:12706 / 1103:12872

Menu: aktywna „Zamówienia”. Kolumna zawiera tylko jeden kafel (bez kafla progres).

- `Kafel — zamówienia` (card, padding 40, gap 24):
  - H3: „Twoje zamówienia. ” / „Jeszcze pusto.”
  - Body L `text/secondary`: „Twój pierwszy kettlebell jest o jedno kliknięcie stąd. Nie wiesz, jaką wagę wybrać? Quiz zajmie minutę.”
  - Rząd przycisków (gap 8): `Button — split` Primary „Zobacz kettlebelle”, `Button — split` Secondary „Dobierz wagę”.

Zdjęcia: brak.
Mobile: powrót/wyloguj jak wyżej; przyciski jeden pod drugim na pełną szerokość (gap 8).

---

## Szczegóły zamówienia — 1103:10951 / 1103:11178

Menu: aktywna „Zamówienia”.

- `Kafel — status` (card, padding 40, gap `space/xl`):
  - `Link tekstowy`: „← Wszystkie zamówienia”
  - H2: „Zamówienie #KV-10482. ” / „W drodze.”; Body `text/secondary`: „Wysłane 12 listopada. Kurier dostarczy je w czwartek, 14 listopada.”
  - po prawej `Button — split` Secondary: „Śledź paczkę”
  - `Etapy` (4× `Etap zamówienia` FILL, gap `space/xs`; pasek 4 px radius 2 + Label): „Opłacone” (Zrobione, `progress/done`), „Spakowane” (Zrobione), „Wysłane” (Teraz, `action/primary`), „Dostarczone” (Przed, `progress/track`, tekst `text/muted`)
- `Bento — produkty i wymiana` (gap 8):
  - `Kafel — produkty` (FILL, card, padding 40, gap `space/m`):
    - Label `text/secondary`: „W paczce”
    - 2× `Pozycja koszyka` (Kompaktowa, zdjęcie 80 z bazy): „KOVA Kettlebell 16 kg” / „Czarny mat · 1 szt.” / „519 zł” / „Ilość: 1”; „KOVA Kettlebell 16 kg” / „Kredowa biel · 1 szt.” / „519 zł” / „Ilość: 1”
    - `Podsumowanie` (border-t, pt 16, gap 8; etykiety Body `text/secondary`, wartości Body `text/primary`, justify-between): „Adres” — „ul. Długa 5/2, 00-950 Warszawa”; „Dostawa” — „Kurier · Gratis”; „Razem” — „1038 zł” (H4 24/32)
    - `Button — split` Secondary, pełna szer.: „Kup ponownie”
  - `Kafel — wymiana` 360 px, bg `surface/highlight` (Świt), padding 40, gap 24:
    - H3: „Waga nie pasuje? ” / „Wymień ją.”
    - Body `text/primary`: „Masz 30 dni od dostawy na darmową wymianę. Zostało 26 dni.”
    - `Button — split` Primary, pełna szer.: „Wymień wagę”
- `Kafel — pomoc` (card, padding 40): Body „Coś nie tak z zamówieniem? Odpowiadamy w ciągu jednego dnia roboczego.” + `Link tekstowy` „Napisz do nas →” (po prawej).

Komponenty: Link tekstowy, Button — split (Primary/Secondary), Etap zamówienia (Zrobione/Teraz/Przed), Pozycja koszyka (Kompaktowa), Menu konta.
Zdjęcia: tylko zdjęcia produktów w Pozycji koszyka (z bazy) — nie pobierano.
Mobile: powrót/wyloguj; nagłówek 2–3 linie, przycisk „Śledź paczkę” pod tekstem na pełną szer.; etapy 4 × 78,5 px w rzędzie; kafel wymiany pod produktami (full width, padding 24); „Razem” 1038 zł mniejsze (28 px wys.); w `Kafel — pomoc` link pod tekstem.

---

## Wymiana wagi — 1103:11386 / 1103:11620

Menu: aktywna „Zamówienia” (zakładam — patrz pytania).
`Bento — wymiana` (gap 8): formularz FILL (688) + `Kafel — jak to działa` 400 px.

- `Kafel — formularz wymiany` (card, padding 40, gap `space/xl`):
  - `Link tekstowy`: „← Zamówienie #KV-10482”
  - H2: „Na jaką wagę ” / „wymieniamy?”; Body L `text/secondary`: „Wybierz nową wagę i dzień odbioru obecnej. Nową wysyłamy od razu — nie czekasz na zwrot.”
  - `Pozycja koszyka` (Kompaktowa): nazwa „Wymieniasz: KOVA 16 kg”, wariant „Czarny mat · dostarczona 14.11”, cena „519 zł”, „Ilość: 1”
  - Label „Nowa waga”; rząd 4× `Segment wagi` (FILL, gap `space/xs`): „8 kg”, **„12 kg”** (Aktywny: `surface/inverse`, obrys `feedback/error/border`, tekst `text/inverse`), „20 kg”, „24 kg”; Body S `text/secondary`: „Za 12 kg zwrócimy ci 70 zł różnicy na kartę, z której płacisz.”
  - Label „Kiedy kurier ma odebrać 16 kg?”; 4× `Segment wagi` (flex-wrap): „Pon 7.12”, **„Wt 8.12”** (Aktywny), „Śr 9.12”, „Czw 10.12”
  - `Button — split` Primary, pełna szer.: „Zgłoś wymianę”
- `Kafel — jak to działa` (card, padding 40, gap 24):
  - Label `text/secondary`: „Co dalej”
  - 3× `Oś czasu — krok` (stan Zrobione: punkt 24 `surface/inverse` z check, linia 1 px; kiedy = Label `text/secondary`, tytuł H4, opis Body `text/secondary`, pb 24):
    1. „Dziś” / „Zgłaszasz wymianę” / „Dostajesz maila z potwierdzeniem.”
    2. „Jutro” / „Nowa waga wyjeżdża” / „12 kg jedzie do ciebie kurierem. Gratis.”
    3. „Wt 8.12” / „Kurier odbiera 16 kg” / „Zapakuj ją w karton, w którym przyszła. Etykietę przyniesie kurier.” (pokazLinie = false)
  - `Komunikat` (typ Info: bg `feedback/warning/surface`, ikona error): tytuł „Masz jeszcze 26 dni.”, opis „Po 30 dniach od dostawy wymiany już nie zrobimy. Gwarancja na odlew działa dalej.”

Komponenty: Link tekstowy, Pozycja koszyka, Segment wagi (Default/Aktywny), Button — split, Oś czasu — krok, Komunikat (Info).
Zdjęcia: tylko zdjęcie produktu w Pozycji koszyka (z bazy).
Mobile: powrót/wyloguj; „Co dalej” pod formularzem; segmenty wagi 4 w rzędzie (78,5 px); segmenty dni w siatce 2×2 (161 px); notka o różnicy w 2 liniach.

---

## Mój plan 30 dni — 1103:11835 / 1103:12087

Menu: aktywna „Mój plan 30 dni” (zakładam).

- `Kafel — plan` (card, padding 40, gap 24):
  - H2: „Pierwsze 30 dni. ” / „Trening 6 z 12.”
  - Label: „Postęp” (`text/secondary`) … „5 z 12” (`text/primary`); `Pasek postępu` 8 px, radius 4, tor `progress/track`, wypełnienie `progress/done` (423/1016 ≈ 5/12).
- `Kafel — dziś` (bg `surface/inverse`, padding 40; rząd gap 32):
  - `Wideo` 400×240, radius tile, zdjęcie cover; w lewym dolnym rogu pigułka „Czas” (styl `Ślady/Szkło`: biały 16% + czarny 24%, radius 999, px 16 py 4): Label `text/on-image` „▶ 20 min”
  - Label `action/primary`: „Dziś · dzień 6”
  - H3 `text/inverse`: „Swing i przysiad. ” / „20 minut, 3 rundy.” (`text/inverse-muted`)
  - Body `text/inverse-muted`: „Rozgrzewka jest w środku. Jeśli coś boli — zwolnij albo zrób dzień przerwy.”
  - `Button — split` Primary: „Zacznij trening”
- `Kafel — treningi` (card, padding 40, gap 24):
  - Label `text/secondary`: „Wszystkie treningi”
  - `Siatka` (wrap, gap 8) 12× `Trening — kafel` 160 px (padding 16, radius 8, ikona 24 + tytuł Body + stan Label):
    - „Trening 1”…„Trening 5” — Ukończony (bg `surface/card`, ikona check-circle-outline zielona, stan „Ukończony” `text/secondary`)
    - „Trening 6” — Dziś (bg `surface/inverse`, tytuł `text/inverse`, stan „Dziś” `action/primary`, ikona play_arrow)
    - „Trening 7”…„Trening 12” — Zablokowany (obrys `border/default`, ikona lock, tekst `text/muted`, stan „Zablokowany”)
  - Body S `text/secondary`: „Kolejny trening otwiera się po ukończeniu poprzedniego. Na koniec: 30 dni za tobą — dobry moment na cięższą wagę.”

Komponenty: Pasek postępu, Button — split, Trening — kafel (Ukończony/Dziś/Zablokowany).
Zdjęcia:

- `Wideo` 1103:11874 (desktop 400×240) / 1103:12115 (mobile 326×200): dwie osoby w siłowni podnoszą kettlebelle nad głowę (jednorącz). → `public/zdjecia/konto/plan-trening-dzis-wideo.jpg` (3840×2160; plik z Figmy to JPEG, więc rozszerzenie .jpg).
  Mobile: powrót/wyloguj; wideo nad tekstem (326×200); przycisk pełna szer.; siatka treningów 2 kolumny (159 px), 6 rzędów.

---

## Dane konta — 1103:12317 / 1103:12521

Menu: aktywna „Dane konta” (zakładam).
`Bento — dane` (gap 8): `Kafel — dane konta` FILL (728) + `Kafel — stany` 360 px.

- `Kafel — dane konta` (card, padding 40, gap `space/xl`):
  - H2: „Dane konta. ” / „Wszystko w jednym miejscu.”
  - `Zdjęcie profilowe` (gap 24): `Awatar` 80 px (Inicjały „AN”, H4) + [`Button — split` Secondary „Dodaj zdjęcie” + `Link tekstowy` „Usuń” (gap 16)] + Body S `text/secondary` „JPG albo PNG, do 2 MB.”
  - 3× `Pole tekstowe` (gap 24): „Imię i nazwisko” = „Anna Nowak”; „E-mail” = „anna@email.com”; „Domyślny adres dostawy” = „ul. Długa 5/2, 00-950 Warszawa”
  - Rząd (gap 24): `Button — split` Primary „Zapisz zmiany” + `Link tekstowy` „Zmień hasło →”
  - Sekcja `Usuń konto` (pt 24, gap 4): `Link tekstowy` „Usuń konto” + Body S `text/secondary` „Poprosimy o potwierdzenie. Historię zamówień trzymamy 5 lat — tak wymagają przepisy.”
- `Kafel — stany` (pokaz stanów; card, padding 40, gap 24):
  - Label „Po zapisie” → `Komunikat` Sukces: „Zapisano.” / „Nowy adres podstawimy przy następnym zamówieniu.”
  - Label „Błąd zdjęcia” → `Komunikat` Błąd (bg `feedback/error/surface`, obrys `feedback/error/border`, ikona error): „Ten plik jest za duży.” / „Wybierz zdjęcie mniejsze niż 2 MB.”

Komponenty: Awatar (Inicjały), Button — split (Primary/Secondary), Link tekstowy, Pole tekstowe, Komunikat (Sukces/Błąd).
Zdjęcia: brak (awatar = inicjały; zdjęcie użytkownika z Storage).
Mobile: powrót/wyloguj; nagłówek 3 linie; „Dodaj zdjęcie” 222 px — link „Usuń” wypada poza ramkę (x 238 > 222, przycięty); „Zapisz zmiany” pełna szer., „Zmień hasło →” pod spodem; kafel stanów pod formularzem.

---

## Zamówienia — widok admina (desktop) — 1137:16629

Identyczny jak Zamówienia, różnice tylko w `Kafel — menu konta` (445 → 501 px):

- W dolnej sekcji (border-t, pt 8, gap 8) **nad** „Wyloguj” wiersz `Panel admina (tylko rola admin)`: bg `surface/inverse`, radius 4, pr 12; `Menu konta — pozycja` „Panel admina” (`text/inverse`) + `Plakietka` Iskra „Admin”.
- Mobile odpowiednik: patrz Moje konto — widok admina (1137:16678), wiersz z dodatkową strzałką →.

---

## Zdjęcia — podsumowanie

| Plik                                               | Node                    | Slot                                                                | Co                                   |
| -------------------------------------------------- | ----------------------- | ------------------------------------------------------------------- | ------------------------------------ |
| `public/zdjecia/konto/plan-trening-dzis-wideo.jpg` | 1103:11874 / 1103:12115 | Mój plan — Kafel dziś, Wideo 400×240 (mobile 326×200), object-cover | Para w siłowni, kettlebell nad głową |

Pozostałe rastry = zdjęcia produktów w `Pozycja koszyka` (z bazy), nie pobierane. Ikony = Material Symbols (już w projekcie / do dodania: mark_email_read, visibility, check-circle-outline, error, lock, play_arrow, chevron-down/up, arrow-right, check).

## Pytania / niejasności

1. **Mój plan**: nagłówek „Trening 6 z 12.” vs pasek „5 z 12” — celowe (5 ukończonych, 6. dziś)? Do jakiej liczby odnosić tekst?
2. **Pozycja koszyka** w Szczegółach: wariant „Czarny mat · 1 szt.” i jednocześnie linia „Ilość: 1” (domyślna z komponentu) — pokazujemy oba, czy usunąć „Ilość: 1”? Obie pozycje mają nazwę „KOVA Kettlebell 16 kg” i 519 zł — to dane przykładowe.
3. **Wymiana — Pozycja koszyka** pokazuje „519 zł” i „Ilość: 1” — czy cena ma być widoczna w kontekście wymiany?
4. **Wymiana**: aktywny Segment wagi ma obrys `feedback/error/border` (czerwony) — tak w komponencie, ale wygląda na pomyłkę (opis mówi „Aktywny = Żeliwo”).
5. **Wymiana — kwota różnicy** („zwrócimy ci 70 zł”) i dni odbioru (Pon 7.12–Czw 10.12): skąd liczyć — różnica cen z bazy, najbliższe 4 dni robocze? Co, gdy nowa waga jest droższa (dopłata)? Brak ramki.
6. **Dane konta — sekcja „Usuń konto”** ma pełny obrys `border/on-accent` (cała ramka), a nie samą linię górną — prawdopodobnie zamierzona tylko linia na górze. Brak ramki potwierdzenia usunięcia konta („Poprosimy o potwierdzenie”).
7. **Dane konta mobile**: link „Usuń” przy zdjęciu wychodzi poza ramkę (przycięty) — przenieść pod przycisk?
8. **Kafel — stany** (Dane konta) to pokaz stanów, nie stały element strony? Zakładam: Komunikaty pojawiają się przy formularzu tylko po akcji.
9. **Reset hasła**: Komunikat Sukces jest w makiecie razem z formularzem — po wysłaniu formularz zostaje, czy znika?
10. Brak ramek: błędy logowania/rejestracji w polach (np. zajęty e-mail, hasła różne w „Nowe hasło”), wygasły link resetu/potwierdzenia, Moje konto mobile bez zamówień (co w „Ostatnie zamówienie”?), rozwinięta grupa „Pomoc” na desktopie, Plan 30 dni dla osoby bez zakupu, Wymiana po 30 dniach (zablokowana).
11. **Desktop**: brak osobnej strony „Moje konto — start” — `/konto` na desktopie = Zamówienia? Na mobile `/konto` = start z listą, podstrony bez menu (tylko „← Moje konto”).
12. **Aktywna pozycja menu** sprawdzona na Zamówieniach i Szczegółach („Zamówienia”); dla Wymiany, Planu i Danych przyjmuję odpowiednio „Zamówienia”, „Mój plan 30 dni”, „Dane konta” — potwierdzić.
13. **Kod PROGRES15** (Kafel — progres): stały kod czy generowany? Pokazywać tylko klientom z co najmniej jednym zamówieniem dostarczonym?
14. „Śledź paczkę” — dokąd prowadzi (link przewoźnika z numerem przesyłki — brak pola w bazie)?
15. Podpozycje „Pomoc” (Dostawa i zwroty, Gwarancja, FAQ, Kontakt, Polityka prywatności, Regulamin) — linki do istniejących stron z fazy 3; na desktopie grupa zwinięta, rozwijana kliknięciem.

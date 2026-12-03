# Inwentarz Figmy — KOVA

Źródło: plik Figma `Ac4mTjXo8fMZWNeOep3q6A` (odczyt przez Figma MCP, 3.12.2026).
Strony pliku: 🔒Cover · 💡UX · 🎨UI · 📒UI KIT · ✏️Misja 2.

Zasada: budujemy tylko z ramek „— Ślady”. Ramki „(KOVA)” i „Weight Guide — …” bez „Ślady” to stare makiety — **nie używamy**.

---

## 1. Ekrany „— Ślady” (strona 🎨UI)

82 ramki. Desktop = 1440 px, Mobile = 390 px. W kolumnie „Node” są ID ramek (desktop / mobile).

| Ekran                                     | Desktop                         | Mobile     | Adres (z Mapy nawigacji / Sitemapy)    |
| ----------------------------------------- | ------------------------------- | ---------- | -------------------------------------- |
| Home v2                                   | 917:2136                        | 1041:3243  | `/`                                    |
| Sklep                                     | 1052:4097                       | 1054:3535  | `/sklep` (+ `?kategoria=`)             |
| Sklep — brak wyników                      | 1057:3352                       | 1057:3752  | `/sklep?…`                             |
| PDP                                       | 1061:3652                       | 1062:3871  | `/produkt/[slug]`                      |
| PDP zestawu                               | 1112:14237                      | 1112:14616 | `/zestaw/[slug]`                       |
| Dobór wagi — 1 Wstęp                      | 1065:4137                       | 1065:4457  | `/dobierz-wage`                        |
| Dobór wagi — 2 Pytanie 1 z 3              | 1065:4187                       | 1065:4507  | `/dobierz-wage`                        |
| Dobór wagi — 3 Pytanie 2 z 3              | 1065:4241                       | 1065:4557  | `/dobierz-wage`                        |
| Dobór wagi — 4 Pytanie 3 z 3              | 1065:4294                       | 1065:4607  | `/dobierz-wage`                        |
| Dobór wagi — 5 Ładowanie                  | 1065:4351                       | 1065:4661  | `/dobierz-wage`                        |
| Dobór wagi — 6 Wynik                      | 1065:4381                       | 1065:4687  | `/dobierz-wage/wynik`                  |
| Koszyk                                    | 1073:5575                       | 1073:6736  | `/koszyk`                              |
| Koszyk — pusty                            | 1073:5797                       | 1073:6938  | `/koszyk`                              |
| Mini-koszyk                               | 1073:5976                       | 1073:7106  | (drawer)                               |
| Potwierdzenie zamówienia                  | 1088:7680                       | 1088:7954  | `/zamowienie/[id]`                     |
| Logowanie                                 | **brak „Ślady”** (zob. pytania) | 1093:8501  | `/logowanie`                           |
| Logowanie — błąd                          | 1096:9854                       | 1096:9908  | `/logowanie`                           |
| Rejestracja                               | 1093:8668                       | 1093:8848  | `/rejestracja`                         |
| Rejestracja — sprawdź skrzynkę            | 1093:9013                       | 1093:9160  | `/rejestracja`                         |
| Reset hasła                               | 1093:9292                       | 1093:9447  | `/reset-hasla`                         |
| Nowe hasło                                | 1093:9586                       | 1093:9750  | `/reset-hasla/nowe` (do potwierdzenia) |
| Moje konto — start                        | —                               | 1135:16668 | `/konto` (mobile)                      |
| Moje konto — start — widok admina         | —                               | 1137:16678 | `/konto`                               |
| Zamówienia                                | 1103:10567                      | 1103:10771 | `/konto/zamowienia`                    |
| Zamówienia — brak zamówień                | 1103:12706                      | 1103:12872 | `/konto/zamowienia`                    |
| Zamówienia — widok admina                 | 1137:16629                      | —          | `/konto/zamowienia`                    |
| Szczegóły zamówienia                      | 1103:10951                      | 1103:11178 | `/konto/zamowienia/[id]`               |
| Wymiana wagi                              | 1103:11386                      | 1103:11620 | `/konto/zamowienia/[id]/wymiana`       |
| Mój plan 30 dni                           | 1103:11835                      | 1103:12087 | `/konto/plan`                          |
| Dane konta                                | 1103:12317                      | 1103:12521 | `/konto/dane`                          |
| Moje konto — Pomoc — Dostawa i zwroty     | 1106:12639                      | 1106:12831 | `/pomoc/dostawa`                       |
| Moje konto — Pomoc — Gwarancja            | 1106:13006                      | 1106:13221 | `/pomoc/gwarancja`                     |
| Moje konto — Pomoc — FAQ                  | 1131:16176                      | 1131:16506 | `/pomoc/faq`                           |
| Moje konto — Pomoc — Kontakt              | 1106:13419                      | 1106:13633 | `/kontakt`                             |
| Moje konto — Pomoc — Polityka prywatności | 1106:13830                      | 1106:14019 | `/polityka-prywatnosci`                |
| Moje konto — Pomoc — Regulamin            | 1131:15723                      | 1131:15958 | `/regulamin`                           |
| 404                                       | 1108:13837                      | 1108:14012 | (każdy nieznany adres)                 |
| O marce                                   | 1123:14988                      | 1123:15185 | `/o-marce`                             |
| Admin — Logowanie                         | 1127:15234                      | 1127:15272 | `/admin` (niezalogowany)               |
| Admin — Brak dostępu                      | 1127:15310                      | 1127:15338 | `/admin` (bez roli)                    |
| Admin — Produkty                          | 1127:15366                      | 1127:15494 | `/admin/produkty`                      |
| Admin — Edytuj produkt                    | 1127:15611                      | 1127:15757 | `/admin/produkty/[id]`                 |
| Admin — Zamówienia                        | 1127:15894                      | 1127:16025 | `/admin/zamowienia`                    |

Poza tym: `910:2136` „Kierunek wizualny KOVA — Ślady” (moodboard kierunku, nie ekran).

### Ramki pomocnicze (bez „Ślady”, ale aktualne)

To nie są stare makiety „(KOVA)” — to notatki i stany do ekranów „Ślady”. Proponuję je traktować jako źródło (zob. pytania).

- **Kasa (brak „— Ślady” w nazwie!)**: `Kasa — 1 Dane — Desktop` 1079:6957 · `Kasa — 2 Dostawa — Desktop` 1079:7103 · `Kasa — 3 Płatność — Desktop` 1079:7227 · `Kasa — 3 Płatność — błąd płatności — Desktop` 1079:7387 · te same 4 na Mobile: 1079:7550, 1079:7659, 1079:7744, 1079:7863. Adresy: `/checkout`, `/checkout/dostawa`, `/checkout/platnosc`.
- **Logowanie — Desktop** 1089:15312 (bez „Ślady”, obok makiety (KOVA)).
- Home: `Home v2 — Mobile — menu otwarte` 1044:4049, `Storyboard — Rysy są w cenie` 956:2295 oraz „Kartki dla Claude Code”: Scroll story, Button — split, Cztery obietnice, Bento produktów, Zasada: paralaksa zdjęć, Hotspoty, Zestawy, Miejsca (drag), Opinie, Stopka.
- PDP: `po przewinięciu (pasek zakupu)` desktop 1061:4093 / mobile 1062:4169; `Notatki UX — Galeria` 1116:14819; stany galerii 1119:14819, 1119:14880, 1119:14941, 1119:14950.
- PDP zestawu: pasek zakupu desktop 1115:14870 / mobile 1115:14954; `Notatki UX — Galeria` 1116:14881.
- Koszyk: `Notatki UX — Koszyk` 1076:6709, `— Pusty koszyk` 1076:6763, `— Mini-koszyk` 1076:6783.
- Pomoc: `Notatki UX — Pomoc w Moim koncie` 1132:17223.

---

## 2. Zmienne (📒UI KIT)

### Primitive (1 tryb) — 54 kolory

`color/{Black, Orange, Gray, Red, Green, Yellow}/{100…900}`.
W UI KIT nazwy skal: Żeliwo (Black), Iskra (Orange), Beton (Gray), Błąd (Red), Sukces (Green), Uwaga (Yellow) + Przezroczystości.

### Value (tryby: Desktop, Mobile) — 36 liczb

- Skala liczbowa: `0, 6, 12, 25, 50, 100, 150, 200, 250, 300, 350, 400, 600, 1000`
- `Ślady/space/`: hairline, xs, s, m, l, xl, 2xl, 3xl, 4xl, section
- `Ślady/radius/`: none, control, tile, pill
- `Ślady/size/`: control, icon, icon-s, icon-l, icon-tile, avatar
- `Ślady/border/`: default, focus

### Semantic (1 tryb) — 33 kolory (`Role/*`)

- surface: page, card, inverse, inverse-field, highlight, accent
- text: primary, secondary, muted, inverse, inverse-muted, accent, on-accent, on-image, on-image-muted
- border: default, strong, inverse, on-accent
- action: primary, primary-hover, primary-pressed, selected, disabled
- progress: done, track
- feedback: error/{text,surface,border}, success/{text,surface}, warning/{text,surface}

Wartości liczbowe i kolory odczytam w fazie 1 (generator tokenów).

## 3. Style

**Tekst** (Desktop / Mobile):

| Styl   | Desktop                               | Mobile     |
| ------ | ------------------------------------- | ---------- |
| H1     | Space Grotesk Regular 80/88, −3%      | 44/48, −3% |
| H2     | Space Grotesk Regular 48/56, −2%      | 32/40, −2% |
| H3     | Space Grotesk Regular 32/40, −1%      | 24/32, −1% |
| H4     | Space Grotesk Medium 24/32            | 20/28      |
| Body L | Geist Regular 18/28                   | 16/24      |
| Body   | Geist Regular 16/24                   | 16/24      |
| Body S | Geist Regular 14/20                   | 14/20      |
| Label  | Geist Mono Medium 12/16, +8%, WIELKIE | to samo    |

Potrzebne grubości: Space Grotesk 400/500, Geist 400 (+ ew. 500), Geist Mono 500.

**Kolor**: Ślady/Szkło, Ślady/Szkło — obrys, Gradient/Żeliwo → Iskra, Gradient/Iskra → Żar, Gradient/Przyciemnienie zdjęcia.
**Efekty**: Ślady/Rozmycie szkła (background blur 16).

## 4. Komponenty (📒UI KIT)

Zestawy wariantów (nazwa — liczba wariantów — skrót opisu):

| Komponent               | Warianty | Skrót opisu z Figmy                                                |
| ----------------------- | -------- | ------------------------------------------------------------------ |
| Logo — minimal          | 4        | pełne / znak, czarne / białe, min. 20 px                           |
| Button — split          | 12       | Primary/Secondary/Ciemny × Default/Hover/Pressed/Disabled, wys. 40 |
| Przycisk ikony          | 16       | Primary/Secondary/Ciemny/Szkło × 4 stany, 40×40, aria-label        |
| Strzałka kafla          | 4        | Ciemny/Przezroczysty × Default/Hover                               |
| Nav bar B — Pigułka     | 2        | pływająca karta, panel Sklep (300 ms), tło 40%                     |
| Nav mobile — Pigułka    | 2        | pigułka 374 px, panel na całą wysokość                             |
| Link nawigacji          | 11       | Tekst / Z menu × stany, Geist Mono 12                              |
| Ikona nawigacji         | 4        | 40×40, licznik koszyka                                             |
| Menu — kategoria        | 5        | nagłówek w panelu Sklep                                            |
| Menu — pozycja          | 5        | waga + cena w panelu Sklep                                         |
| Hotspot                 | 2        | punkt + szklana karta, maks. 3 na zdjęcie                          |
| Formularz newslettera   | 2        | Desktop / Mobile                                                   |
| Chip filtra             | 4        | Default/Hover/Aktywny/Disabled, aria-pressed                       |
| Sortowanie              | 2        | Zamknięte/Otwarte, natywny select na mobile                        |
| Segment wagi            | 4        | Default/Hover/Aktywny/Niedostępny, radiogroup                      |
| Próbka wykończenia      | 2        | Czarny mat, Surowa stal, Kredowa biel                              |
| Miniatura galerii       | 2        | 64×64, aktywna obrys Iskra                                         |
| Stan magazynu           | 3        | Dostępny / Niski stan / Niedostępny                                |
| Akordeon — wiersz       | 2        | Zwinięty / Otwarty, aria-expanded                                  |
| Pasek zakupu            | 2        | Desktop / Mobile, sticky                                           |
| Odpowiedź quizu         | 3        | Default/Hover/Wybrana, role=radio                                  |
| Pasek quizu             | 8        | Desktop/Mobile × Postęp 0–3                                        |
| Pole tekstowe           | 4        | Default/Focus/Błąd/Disabled                                        |
| Link tekstowy           | 3        | Default/Hover/Na ciemnym                                           |
| Plakietka               | 4        | Świt/Iskra/Żeliwo/Uwaga                                            |
| Pozycja koszyka         | 2        | Pełna / Kompaktowa                                                 |
| Licznik ilości          | 2        | Default / Minimum                                                  |
| Stopka                  | 2        | Desktop / Mobile                                                   |
| Nagłówek kasy           | 2        | Desktop / Mobile                                                   |
| Kroki kasy              | 3        | Krok 1/2/3                                                         |
| Opcja wyboru            | 2        | Default / Wybrana                                                  |
| Pole wyboru             | 3        | Niezaznaczone / Zaznaczone / Błąd                                  |
| Komunikat               | 3        | Błąd / Sukces / Info                                               |
| Oś czasu — krok         | 3        | Zrobione / Teraz / Później                                         |
| Zakładki                | 2        | Pierwsza / Druga aktywna                                           |
| Pole hasła              | 2        | Default / Błąd                                                     |
| Menu konta — pozycja    | 3        | Default/Hover/Aktywna                                              |
| Menu konta — grupa      | 2        | Zwinięta / Rozwinięta                                              |
| Menu konta — podpozycja | 3        | Default/Hover/Aktywna                                              |
| Awatar                  | 2        | Inicjały / Zdjęcie                                                 |
| Wiersz zamówienia       | 2        | Desktop / Mobile                                                   |
| Etap zamówienia         | 3        | Zrobione / Teraz / Przed                                           |
| Trening — kafel         | 3        | Ukończony / Dziś / Zablokowany                                     |
| Pole wieloliniowe       | 3        | jak Pole tekstowe                                                  |
| Lista rozwijana         | 3        | Default/Focus/Disabled                                             |
| Wybór statusu           | 4        | status zamówienia w adminie                                        |
| Strefa przesyłania      | 3        | dropzone zdjęć                                                     |
| Menu, Serce             | 2 / 2    | stare elementy bez opisu (do weryfikacji)                          |

Pojedyncze komponenty: Pasek informacyjny, Kursor — przeciągnij, Kafel produktu, Karta obietnicy, Zestaw — opis, Kafel miejsca, Opinia, Korzyść, Wskaźnik ładowania, Krok ukończony, Separator „albo”, Okruszki.

### Ikony

Material Symbols Outlined, weight 400: magnify (search), account-outline, cart-outline, close, chevron-down, chevron-up, arrow-right, arrow-left, arrow-top-right, package-outline, yoga-mat-outline, store-outline, star, check, check-circle-outline, pencil, all_inclusive, sync_alt, calendar_month, local_shipping, email-outline, add, remove, lock, credit_card, error, play_arrow (wypełniona), visibility, mark_email_read, arrow_forward (w Strzałce kafla).
Własne: kettlebell-outline, instagram-outline, tiktok-outline, youtube-outline.

## 5. UX — Mapa nawigacji (skrót)

- Pasek informacyjny: tekst bez linku.
- Nav: Logo → `/`, „Sklep ▾” otwiera panel (button), Dobierz wagę → `/dobierz-wage`, O nas → `/o-marce`, Konto → `/logowanie` lub `/konto`, Koszyk → `/koszyk`.
- Panel Sklep: Kettlebelle → `/sklep?kategoria=kettlebelle`; 8·12·16·20·24 kg → `/produkt/kova-kettlebell-[waga]` (349 / 429 / 519 / 609 / 699 zł); Zestawy → `/sklep?kategoria=zestawy`; Starter · Performance · Pełny → `/zestaw/[slug]` (729 / 1049 / 1299 zł); Akcesoria → `/sklep?kategoria=akcesoria`; Mata KOVA → `/produkt/mata-kova` (349 zł); Zobacz wszystkie (9) → `/sklep`; karta quizu → `/dobierz-wage`; „Jak działa wymiana →” → `/pomoc/dostawa#wymiana`.
- Pomoc (publiczna, także w Moim koncie): `/pomoc/dostawa`, `/pomoc/gwarancja`, `/pomoc/faq`, `/kontakt`, `/polityka-prywatnosci`, `/regulamin`.
- Admin: `/admin` — tylko rola `admin` (serwer + RLS); w Moim koncie pozycja „Panel admina” tylko dla admina.
- Bez wyszukiwarki.

Sitemap dodaje: `/checkout`, `/checkout/dostawa`, `/checkout/platnosc`, `/zamowienie/[id]`, `/logowanie`, `/rejestracja`, `/reset-hasla`, `/konto/*`, `/admin/produkty`, `/admin/produkty/[id]`, `/admin/zamowienia`.

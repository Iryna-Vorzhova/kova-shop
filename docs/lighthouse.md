# Lighthouse — wyniki i metoda (faza 9)

## Cele

| Miara                  | Cel                                     |
| ---------------------- | --------------------------------------- |
| Performance            | ≥ 95 desktop, ≥ 90 mobile               |
| Accessibility, BP, SEO | 100                                     |
| LCP                    | < 2,5 s                                 |
| CLS                    | < 0,1                                   |
| INP                    | < 200 ms (w laboratorium: TBT < 200 ms) |

## Jak mierzymy

- **Lighthouse CI w GitHub Actions** (job `lighthouse` w `.github/workflows/ci.yml`, konfiguracja w `lighthouserc.cjs`):
  build produkcyjny (`next start` na porcie 3100), 7 stron, 3 przebiegi na stronę, osobno mobile (domyślne
  ustawienia Lighthouse: Moto G Power, wolne 4G, symulacja Lantern) i desktop (`LHCI_DESKTOP=1`).
- Wynik strony to przebieg reprezentatywny (mediana z 3). Tabela z wynikami i nieudanymi audytami trafia do
  podsumowania joba, raporty HTML/JSON do artefaktów `lighthouse-mobile` i `lighthouse-desktop`.
- Tabelę z artefaktu robi `node scripts/lighthouse-podsumowanie.mjs [--audyty] <katalog>`.
- **Dlaczego nie lokalnie:** program ochronny na komputerze z Windows rozpakowuje odpowiedzi dla przeglądarek
  (nagłówek `X-Content-Encoding-Over-Network`), więc Lighthouse widzi kilka razy większe pliki i lokalne LCP
  na mobile wychodzi 6–10 s. CLS i dostępność lokalnie mierzą się poprawnie.
- **Dlaczego nie na podglądzie Vercel:** podglądy są za logowaniem Vercel (Deployment Protection, 302 do
  `vercel.com/sso-api`, `X-Robots-Tag: noindex`). Pomiar produkcji — w fazie 10, po podpięciu domeny.
- INP wymaga prawdziwych użytkowników (dane z terenu). W laboratorium zastępuje go TBT (Total Blocking Time).

## Wyjątki

- **LCP na mobile** w CI jest ostrzeżeniem, nie błędem (decyzja N w `docs/decyzje.md`). Cel 2,5 s zostaje
  i jest pokazywany w podsumowaniu joba.

- `/koszyk` ma SEO 66 celowo: `noindex` (koszyk jest prywatny, jest też w `Disallow` w `robots.txt`).
  Asercja SEO = 100 obejmuje wszystkie strony oprócz koszyka.
- Pomiar koszyka jest dla **pustego** koszyka (Lighthouse wchodzi bez ciasteczek).

## Wyniki przed zmianami (CI, przebieg 47773848772)

### Mobile

| Strona                        | Perf | A11y | BP  | SEO | LCP    | CLS   | TBT   |
| ----------------------------- | ---- | ---- | --- | --- | ------ | ----- | ----- |
| `/`                           | 87   | 100  | 100 | 100 | 4,05 s | 0,000 | 53 ms |
| `/sklep`                      | 88   | 100  | 100 | 100 | 3,90 s | 0,000 | 43 ms |
| `/produkt/kova-kettlebell-16` | 91   | 100  | 100 | 100 | 3,48 s | 0,000 | 41 ms |
| `/zestaw/performance`         | 90   | 100  | 100 | 100 | 3,54 s | 0,000 | 39 ms |
| `/dobierz-wage`               | 91   | 100  | 100 | 100 | 3,45 s | 0,000 | 41 ms |
| `/koszyk`                     | 90   | 100  | 100 | 66  | 3,59 s | 0,000 | 41 ms |
| `/o-marce`                    | 89   | 100  | 100 | 100 | 3,74 s | 0,000 | 34 ms |

### Desktop

| Strona                        | Perf | A11y | BP  | SEO | LCP    | CLS   | TBT  |
| ----------------------------- | ---- | ---- | --- | --- | ------ | ----- | ---- |
| `/`                           | 99   | 100  | 100 | 100 | 0,88 s | 0,000 | 0 ms |
| `/sklep`                      | 99   | 100  | 100 | 100 | 0,91 s | 0,000 | 0 ms |
| `/produkt/kova-kettlebell-16` | 99   | 100  | 100 | 100 | 0,85 s | 0,000 | 0 ms |
| `/zestaw/performance`         | 99   | 100  | 100 | 100 | 0,91 s | 0,000 | 0 ms |
| `/dobierz-wage`               | 100  | 100  | 100 | 100 | 0,72 s | 0,000 | 0 ms |
| `/koszyk`                     | 100  | 100  | 100 | 66  | 0,76 s | 0,000 | 0 ms |
| `/o-marce`                    | 99   | 100  | 100 | 100 | 0,85 s | 0,000 | 0 ms |

Kontrast (A11y) był już poprawiony przed tym pomiarem (decyzja N w `docs/decyzje.md`).

## Co zmieniłyśmy

Symulowane LCP na mobile liczy się z **wszystkich plików, które zaczęły się pobierać przed LCP**. Dlatego
najwięcej dało zmniejszenie JavaScriptu i odsunięcie zdjęć, których na starcie nie widać:

1. **Paralaksa zdjęć w CSS** (`animation-timeline: view()`) zamiast biblioteki motion — `ParallaxImage` jest
   komponentem serwerowym. Firefox nie obsługuje tej właściwości: zdjęcie stoi w miejscu.
2. **Wejścia kafli i „odjazd” hero w CSS** (`Wejscie.tsx` z IntersectionObserver + przejścia CSS) zamiast motion.
   Motion został tylko na Home (`HeroKlipy`, `RysySaWCenieScena`, `MiejscaKaruzela`).
3. **Bez zod w paczkach przeglądarki:** licznik koszyka i widok koszyka w kasie korzystają z `koszyk-licznik.ts`.
4. **Zdjęcia, których nie widać na starcie, po zdarzeniu `load`:** kolejne ujęcia hero (1 s po `load`,
   widać je od 2,4 s) i kolejne zdjęcia galerii na mobile (`usePoZaladowaniu`).
5. **Pierwszy kafel Sklepu i pustego koszyka** ładuje się od razu, z `fetchPriority="high"` (wcześniej leniwie —
   LCP przypadało później i wliczało więcej plików).
6. **Szkielet koszyka na całą wysokość ekranu:** stopka nie mignie na ekranie przed podmianą treści
   (CLS 0,154 → 0).
7. Przy okazji: pasek zakupu na mobile pojawia się też po skoku za przycisk (pozycja przy przewijaniu zamiast
   IntersectionObserver).

## Wyniki po zmianach

CI, przebieg 47779883691 (commit 0fbc855).

### Mobile

| Strona                        | Perf         | A11y | BP  | SEO | LCP             | CLS   | TBT   |
| ----------------------------- | ------------ | ---- | --- | --- | --------------- | ----- | ----- |
| `/`                           | 93 (było 87) | 100  | 100 | 100 | 3,18 s (4,05 s) | 0,000 | 47 ms |
| `/sklep`                      | 96 (88)      | 100  | 100 | 100 | 2,72 s (3,90 s) | 0,000 | 49 ms |
| `/produkt/kova-kettlebell-16` | 96 (91)      | 100  | 100 | 100 | 2,81 s (3,48 s) | 0,000 | 48 ms |
| `/zestaw/performance`         | 91 (90)      | 100  | 100 | 100 | 3,46 s (3,54 s) | 0,000 | 45 ms |
| `/dobierz-wage`               | 93 (91)      | 100  | 100 | 100 | 3,16 s (3,45 s) | 0,000 | 48 ms |
| `/koszyk`                     | 93 (90)      | 100  | 100 | 66  | 3,16 s (3,59 s) | 0,000 | 46 ms |
| `/o-marce`                    | 93 (89)      | 100  | 100 | 100 | 3,29 s (3,74 s) | 0,000 | 37 ms |

### Desktop

| Strona                        | Perf | A11y | BP  | SEO | LCP    | CLS   | TBT  |
| ----------------------------- | ---- | ---- | --- | --- | ------ | ----- | ---- |
| `/`                           | 100  | 100  | 100 | 100 | 0,81 s | 0,000 | 0 ms |
| `/sklep`                      | 100  | 100  | 100 | 100 | 0,76 s | 0,000 | 0 ms |
| `/produkt/kova-kettlebell-16` | 100  | 100  | 100 | 100 | 0,81 s | 0,000 | 0 ms |
| `/zestaw/performance`         | 99   | 100  | 100 | 100 | 0,84 s | 0,000 | 0 ms |
| `/dobierz-wage`               | 100  | 100  | 100 | 100 | 0,66 s | 0,000 | 0 ms |
| `/koszyk`                     | 100  | 100  | 100 | 66  | 0,71 s | 0,000 | 0 ms |
| `/o-marce`                    | 100  | 100  | 100 | 100 | 0,77 s | 0,000 | 0 ms |

**Stan celów:** Performance (desktop ≥ 95, mobile ≥ 90), A11y/BP 100, SEO 100 (poza `/koszyk` z noindex),
CLS < 0,1 i TBT < 200 ms — spełnione na wszystkich stronach. **LCP < 2,5 s na mobile — jeszcze nie**
(2,7–3,5 s w symulacji wolnego 4G; na desktopie 0,66–0,84 s). Wyniki mobile wahają się między przebiegami
o 0,3–0,7 s (np. `/sklep` w poprzednich przebiegach 3,2–4,0 s).

## Co dalej

- Fonty to stałe ~79 kB przed LCP (Space Grotesk 400/500, Geist 400, Geist Mono 500; latin + latin-ext,
  polskie znaki są w latin-ext). Mniej fontów = zmiana projektu, nie robimy tego bez decyzji.
- Po wdrożeniu produkcji (faza 10): pomiar na domenie i dane z terenu (Vercel Speed Insights — dopiero po
  zgodzie na cookie, jeśli będzie zbierać dane).

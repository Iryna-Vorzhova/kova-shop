# Brief dla agentów — faza 3 (strony z Figmy)

Repo: C:\Users\irynavorzhova\Kova (Next.js 16.5 App Router, TS, Tailwind v4, `cacheComponents: true`).
Najpierw przeczytaj: CLAUDE.md, docs/brief-komponenty.md (zasady Figmy, tokenów i kodu z fazy 1 — obowiązują nadal),
src/styles/tokens.css, src/app/globals.css, src/app/(sklep)/layout.tsx (układ: pasek, pływająca nawigacja, stopka),
src/lib/katalog.ts (dane produktów i opinii z Supabase), src/components/ui/ParallaxImage.tsx, src/lib/cena.ts,
i komponenty z fazy 1 w src/components/** (używaj ich — NIE twórz drugi raz: ButtonSplit, KafelProduktu, KartaObietnicy,
ZestawOpis, KafelMiejsca, Opinia, Hotspot, KursorPrzeciagnij, Plakietka, StrzalkaKafla, LinkTekstowy, Okruszki, MenuKonta,
AkordeonWiersz, PoleTekstowe, PoleWieloliniowe, Komunikat, SegmentWagi…). Wzór użycia: src/app/styleguide/_sekcje/*.tsx.
Next.js 16 — przy wątpliwościach API czytaj node_modules/next/dist/docs/ (szczególnie: cacheComponents, „use cache”,
not-found, server functions / useActionState).

## Figma

- fileKey `Ac4mTjXo8fMZWNeOep3q6A`, sessionId `3d7caf81-e553-4fb7-99fa-fb6bcb9db0b2`.
- Przed `get_design_context` załaduj skill `figma:figma-design-to-code`; przed `use_figma` — `figma:figma-use`.
- Każda sekcja: `get_design_context` (ze screenshotem) dla ramki desktop 1440 ORAZ mobile 390 — oba układy muszą się zgadzać
  (próg mobile: < 768 px, Tailwind `md:`). Ramki „(KOVA)” to stare makiety — nie używaj.
- „Kartka dla Claude Code / …” = specyfikacja zachowania (animacje, mobile, dostępność, dane). Odczytaj jej teksty przez
  `use_figma` (findAllWithCriteria TEXT). Adresy linków bierz z Mapy nawigacji (docs/inwentarz.md, sekcja 5), NIE z kartek
  (kartki mają stare adresy, np. /zestawy/…, /pomoc/gwarancje, /opinie — zgłoś różnice w raporcie).

## Zasady

- Teksty DOKŁADNIE z Figmy. Nie wymyślaj tekstów (alt zdjęć: z kartki, a gdy brak — krótki opis tego, co widać, i zgłoś w raporcie).
- Ceny, nazwy, oceny, zdjęcia produktów — z bazy przez src/lib/katalog.ts (Server Component pobiera, klient dostaje propsy).
  Nie wpisuj cen na sztywno. Brakuje funkcji w katalog.ts — dopisz ją w SWOIM pliku albo opisz w raporcie (katalog.ts nie ruszaj).
- Zdjęcia nieproduktowe (lifestyle, miejsca, o marce): `download_assets` (rawImages) → pobierz curl do scratchpada
  `C:\Users\IRYNAV~1\AppData\Local\Temp\claude\s\875518956135\scratchpad\faza3\<twoja-nazwa>\`, potem przekonwertuj
  sharp-em na WebP (najdłuższy bok max 2400 px, quality 78) do `public/zdjecia/<sekcja>/<nazwa>.webp`
  (np. `node -e` z `require('sharp')`). Nie zapisuj w repo plików > 600 KB. Bez tymczasowych linków Figmy w kodzie.
- Zdjęcia przez `ParallaxImage` (zasada globalna), z wyjątkami z kartki. `next/image`: `sizes` zawsze ustawione;
  `priority` tylko dla zdjęcia LCP na Home (hero).
- Animacje: biblioteka `motion` (import z "motion/react") i `embla-carousel-react` są zainstalowane. Tylko transform/opacity/
  clip-path. prefers-reduced-motion → stan końcowy, bez ruchu. Brak skoku układu (CLS 0).
- Server Components domyślnie; `"use client"` tylko dla części interaktywnych (małe wyspy).
- Dostępność: jeden `h1` na stronę, kolejność nagłówków, landmarki, `aria-*` z kartek, cele dotyku ≥ 24 px, kontrast z tokenów.
- Pliki: tworzysz TYLKO pliki ze swojego zakresu (podane w zadaniu). NIE ruszaj: layoutów poza swoim zakresem, src/lib/katalog.ts,
  src/lib/nawigacja.ts, tokens/globals, komponentów z fazy 1, package.json. Potrzebujesz zmiany we wspólnym pliku — opisz w raporcie.
- Nie commituj, nie instaluj paczek, nie uruchamiaj `npm run dev` (serwer działa na http://localhost:3000 — możesz go oglądać
  w przeglądarce `mcp__Claude_Browser__*`, tabId z `tabs_context`; ustawiaj `resize_window` 1440×900 i 390×844).
- Na koniec: `npx prettier --write <twoje pliki>`, `npx tsc --noEmit`, `npx eslint <twoje pliki>` — mają przejść.

## Raport (krótko, po polsku)

1. Pliki i co w nich jest (sekcja Figmy → plik).
2. Różnice względem Figmy (desktop i mobile) i decyzje.
3. Sprzeczności w Figmie / kartkach, brakujące teksty, pytania do właścicielki.
4. Potrzebne zmiany we wspólnych plikach.

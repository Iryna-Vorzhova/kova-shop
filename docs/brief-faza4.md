# Brief dla agentów — faza 4 (katalog)

Obowiązuje cały `docs/brief-faza3.md` (zasady Figmy, tekstów, zdjęć, animacji, dostępności, plików, raportu) — przeczytaj go
najpierw, potem ten plik. Wzór gotowych stron: `src/app/(sklep)/page.tsx` + `src/components/home/*` (Home z fazy 3),
`src/app/(sklep)/o-marce/page.tsx`, `src/components/strona-404/Strona404.tsx`.

## Decyzje właścicielki (docs/decyzje.md, sekcja H)

- „Dodaj do koszyka” działa już teraz: akcja `dodajDoKoszyka` (`src/lib/akcje/koszyk.ts`, `useActionState`, pola formularza
  `wariant` = id wariantu, `ilosc`). Po sukcesie wywołaj `ogloszZmianeKoszyka()` z `src/components/uklad/useLiczbaKoszyka.ts`
  — licznik w nawigacji się odświeży. Mini-koszyk i `/koszyk` to faza 6 (nie rób ich). Jeśli Figma ma stan „dodano”
  (np. na przycisku), użyj go; jeśli nie — krótki komunikat z akcji w `aria-live="polite"` i zgłoś w raporcie.
- Omnibus: przy zestawie przekreślona suma z dopiskiem „osobno” (np. „1128 zł osobno”), NIE tekst „Najniższa cena z 30 dni…”.
  Linia Omnibus („Najniższa cena z 30 dni przed obniżką: X zł”) tylko gdy `wariant.omnibus !== null` (prawdziwa obniżka).
- Liczba opinii na stronie produktu — z produktu (`liczbaOpinii`).

## Dane (gotowe — NIE zmieniaj tych plików, potrzebna zmiana → opisz w raporcie)

- `src/lib/katalog.ts`: `pobierzKafle()` (kafle: cena, cenaPrzed, ocena, liczbaOpinii, wagi, sklad, `idWykonczen`, `kolejnosc`,
  `rodzaj`, `kafel`), `kafleWedlug(slugi)`, `pobierzWykonczenia()` (z `wSprzedazy`), `pobierzOpinie({ produkt, limit })`,
  `podsumowanieOpinii()`, `adresProduktu()`.
- `src/lib/produkt.ts`: `pobierzProdukt(slug)` → `Produkt | null` (warianty z `waga`, `wykonczenie`, `cena`, `cenaPrzed`,
  `omnibus`, `stan`; `wykonczenia`; `zdjecia` galerii z `wykonczenie`; `sklad` zestawu; `faq`; `specyfikacja` = surowe
  `products.specs`), `slugiProduktow("zestaw" | "pozostale")` do `generateStaticParams`.
- `src/lib/cena.ts` `formatujCene`. Baza: 5 kettlebelli × 3 wykończenia, mata, 3 zestawy × 3 wykończenia. Pełne galerie
  (6 zdjęć) mają tylko 16 kg i Performance; reszta ma 1 zdjęcie (kafel) — galeria musi działać i z 1 zdjęciem.
  Braki danych (opisy, średnice uchwytu, kolory wykończeń) są w `docs/decyzje.md` F1 — gdy pola brak, nie pokazuj wiersza
  (nie wpisuj danych 16 kg do innych wag).

## Next.js 16 (`cacheComponents: true`)

- `searchParams` / `params` są Promise i są dynamiczne — część strony, która ich używa, musi być w `<Suspense>` (statyczna
  powłoka + strumieniowana treść), albo dla `[slug]` użyj `generateStaticParams` (wtedy cała strona jest prerenderowana).
  Przeczytaj `node_modules/next/dist/docs/` (cacheComponents, generateStaticParams, notFound, generateMetadata).
- Nieznany / nieaktywny slug → `notFound()` (strona 404 z fazy 3). Zestaw pod `/produkt/...` i kettlebell pod `/zestaw/...`
  → `notFound()`.
- `generateMetadata`: title = nazwa produktu, description, `alternates.canonical`. Na PDP dodaj JSON-LD `Product`
  (name, image, offers: price PLN z groszy, availability z `stan`, aggregateRating gdy są opinie) — w `<script type="application/ld+json">`.

## Raport — jak w fazie 3, plus: lista tekstów roboczych (których nie ma w Figmie) i stan testów E2E.

Napisz test E2E w `e2e/<twoj-plik>.spec.ts` (wzór: `e2e/strony.spec.ts`, pomocnicy `e2e/pomocnicy.ts`: `naruszeniaDostepnosci`,
`zrzut`) dla obu projektów (desktop 1440, mobile 390). Uruchom: `npx playwright test e2e/<twoj-plik>.spec.ts`
(serwer dev działa na :3000 i jest używany ponownie). Zrzuty idą do `zrzuty/` — porównaj je z ramkami Figmy.

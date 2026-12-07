# KOVA — sklep z kettlebellami z żeliwa

Sklep internetowy zbudowany na podstawie projektu w Figmie: katalog, dobór wagi (quiz), koszyk i kasa
z płatnością testową, konto klienta i panel admina.

- **Produkcja:** https://kova-shop-one.vercel.app (płatności w trybie testowym — karta `4242 4242 4242 4242`)
- **Zasady pracy:** [CLAUDE.md](CLAUDE.md) · **decyzje:** [docs/decyzje.md](docs/decyzje.md) ·
  **inwentarz Figmy:** [docs/inwentarz.md](docs/inwentarz.md) · **Lighthouse:** [docs/lighthouse.md](docs/lighthouse.md) · **produkcja:** [docs/produkcja.md](docs/produkcja.md) ·
  **portfolio:** [docs/portfolio.md](docs/portfolio.md)

## Stack

| Warstwa      | Technologia                                                                                        |
| ------------ | -------------------------------------------------------------------------------------------------- |
| Aplikacja    | Next.js 16 (App Router, Server Components, cacheComponents), TypeScript, React 19                  |
| Wygląd       | Tailwind CSS v4 zasilany tokenami z Figmy (`src/styles/tokens.json` → `tokens.css`), `next/font`   |
| Dane         | Supabase: Postgres (migracje, RLS na każdej tabeli), Auth (hasło + magic link), Storage na zdjęcia |
| Płatności    | Stripe w trybie testowym (Payment Element: BLIK, karta, Apple Pay / Google Pay), webhook           |
| Maile        | Resend (tryb testowy), szablony React Email                                                        |
| AI           | Claude API (Anthropic) tylko na serwerze: wynik quizu i szkic opisu w adminie — opcjonalnie        |
| Testy        | Vitest, Playwright + axe (E2E i dostępność), Lighthouse CI                                         |
| Hosting i CI | Vercel (podgląd każdego PR, produkcja z `main`), GitHub Actions                                    |

## Uruchomienie lokalne

Wymagania: Node.js 24 lub nowszy, konto Supabase (projekt z migracjami z `supabase/migrations`).

```bash
npm install
cp .env.example .env.local   # uzupełnij wartości (opis w .env.example)
npm run dev                  # http://localhost:3000
```

### Zmienne środowiskowe

Pełna lista z opisami: [.env.example](.env.example). Wartości tylko w `.env.local` (w `.gitignore`)
i w zmiennych Vercel — nigdy w repozytorium.

| Zmienna                                                     | Wymagana | Bez niej                                                                |
| ----------------------------------------------------------- | -------- | ----------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                                      | tak      | adresy kanoniczne, sitemap i linki w mailach na `localhost`             |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | tak      | sklep nie działa                                                        |
| `SUPABASE_SERVICE_ROLE_KEY` (tylko serwer)                  | tak      | zamówienia, limity zapytań i admin nie działają                         |
| `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`   | do kasy  | krok płatności w kasie nie działa                                       |
| `STRIPE_WEBHOOK_SECRET` (tylko serwer)                      | do kasy  | zamówienie nie przechodzi na „opłacone”                                 |
| `RESEND_API_KEY`, `EMAIL_FROM`                              | nie      | maile nie wychodzą (tylko wpis w logu), zamówienie się zapisuje         |
| `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` (tylko serwer)       | nie      | quiz daje wynik z zapasowych reguł, szkic z AI w adminie jest wyłączony |

Klucze tylko serwerowe nigdy nie mają prefiksu `NEXT_PUBLIC_`; moduły, które ich używają, mają `import "server-only"`.
Przy kluczu Anthropic ustaw limit wydatków w konsoli Anthropic. Stripe działa tylko z kluczami testowymi
(`sk_test_`), chyba że `KOVA_PLATNOSCI_PRODUKCYJNE=tak`.

## Polecenia

```bash
npm run dev          # serwer deweloperski
npm run build        # build produkcyjny
npm run start        # serwer produkcyjny (po buildzie)
npm run lint         # ESLint
npm run typecheck    # TypeScript (z typami tras Next.js)
npm test             # Vitest — testy jednostkowe
npm run test:rls     # testy polityk RLS na bazie
npm run test:e2e     # Playwright + axe (desktop 1440 px i mobile 390 px)
npm run format       # Prettier
npm run tokeny       # tokeny z Figmy → src/styles/tokens.css
npm run typy         # typy TS z bazy Supabase
npm run zdjecia      # zdjęcia z Figmy → AVIF/WebP → Supabase Storage
```

Lighthouse lokalnie: `npx lhci collect && npx lhci assert` (mobile) albo z `LHCI_DESKTOP=1`.
Miarodajne wyniki są z CI — dlaczego, opisuje [docs/lighthouse.md](docs/lighthouse.md).

## Baza danych

- Migracje: `supabase/migrations`, dane startowe (9 produktów): `supabase/seed.sql`.
- Każda tabela ma RLS. Zapisy wrażliwe (zamówienia, płatności, limity zapytań) idą przez serwer z kluczem service role.
- Zdjęcia produktów są w Storage (bucket `produkty`) w AVIF i WebP.

### Rola admina

Panel `/admin` sprawdza rolę `admin` w tabeli `profiles` na serwerze i przez RLS. W sklepie nie ma do niego
publicznego linku — pozycja „Panel admina” pojawia się w Moim koncie tylko adminowi. Rolę nadaje się w SQL Editor
w Supabase:

```sql
update public.profiles set role = 'admin'
where id = (select id from auth.users where email = 'twoj@adres.pl');
```

### Konta testowe (E2E)

`scripts/konto-testowe.mjs` i `scripts/admin-testowe.mjs` tworzą konta z danych w `.env.local`
(`KOVA_E2E_*`); z flagą `--usun` je usuwają. Bez tych zmiennych testy konta i admina są pomijane.

## Struktura

```
src/app/(sklep)      strony sklepu: Home, Sklep, produkt, zestaw, koszyk, konto, pomoc, O marce
src/app/(kasa)       kasa w 3 krokach i potwierdzenie zamówienia
src/app/(quiz)       Dobór wagi (6 ekranów)
src/app/admin        panel admina: produkty, zamówienia, wymiany
src/app/api/stripe   webhook Stripe
src/components       komponenty według obszarów (ui = komponenty z UI KIT)
src/lib              logika: katalog, koszyk, kasa, płatności, maile, dobór wagi, Supabase, SEO
supabase/            migracje, seed, testy RLS
e2e/                 testy Playwright
scripts/             tokeny, zdjęcia, konta testowe, podsumowanie Lighthouse
docs/                decyzje, inwentarz Figmy, Lighthouse, portfolio
```

## Wdrożenie

- **Vercel:** każdy PR dostaje podgląd (za logowaniem Vercel), `main` wdraża się na produkcję.
- **CI (GitHub Actions):** lint, typecheck, testy, build → E2E z axe → Lighthouse CI (mobile i desktop).
- **GitHub:** gałąź `main` chroniona, secret scanning, push protection, Dependabot.
- Po zmianie adresu produkcji: `NEXT_PUBLIC_SITE_URL` w Vercel, Site URL i Redirect URLs w Supabase Auth,
  adres webhooka w Stripe (`/api/stripe/webhook`, zdarzenia `payment_intent.succeeded` i `payment_intent.canceled`).

## Bezpieczeństwo i prywatność

- Brak kluczy w repozytorium (`.env.example` ma tylko nazwy).
- Trasy i akcje z AI, logowanie i formularze mają limit zapytań.
- Podpis webhooka Stripe jest sprawdzany; zamówienie jest „opłacone” tylko po webhooku.
- Analityka dopiero po zgodzie na cookie (dziś sklep nie ma analityki).

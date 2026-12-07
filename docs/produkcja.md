# Produkcja — stan i lista kroków (faza 10)

Adres produkcji: **https://kova-shop-one.vercel.app** (decyzja fazy 10). Wdrożenie: każde scalenie do `main`.
Kroki oznaczone „Ty” wymagają Twojego konta lub logowania — hasła, kody i klucze wpisujesz sama.

## Stan (7.12.2026)

| Obszar                            | Stan                                                                                     |
| --------------------------------- | ---------------------------------------------------------------------------------------- |
| Adres strony, sitemap, kanoniczne | ✅ `NEXT_PUBLIC_SITE_URL` w Vercel (Production)                                          |
| Supabase (baza, Storage)          | ✅ zmienne w Vercel (Production i Preview)                                               |
| Nagłówki bezpieczeństwa           | ✅ `next.config.ts`                                                                      |
| Płatności — Stripe, tryb testowy  | ✅ prywatne konto, karty i BLIK; webhook na produkcję; zakup testowy KV-10496 „opłacone” |
| Maile — Resend, tryb testowy      | ✅ prywatne konto; mail z potwierdzeniem zamówienia KV-10497 dotarł                      |
| Supabase Auth — adresy            | ✅ Site URL i Redirect URLs na produkcję; magic link otwiera sklep na produkcji          |
| AI — Claude API                   | ⏸️ wyłączone (bez `ANTHROPIC_API_KEY`): quiz liczy wynik z reguł, szkic z AI niedostępny |

Zmienne w Vercel:

| Zmienna                                  | Środowisko          | Typ    |
| ---------------------------------------- | ------------------- | ------ |
| `NEXT_PUBLIC_SITE_URL`                   | Production          | jawna  |
| `NEXT_PUBLIC_SUPABASE_URL`, `…_ANON_KEY` | Production, Preview | jawna  |
| `SUPABASE_SERVICE_ROLE_KEY`              | Production, Preview | Secret |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`     | Production, Preview | jawna  |
| `STRIPE_SECRET_KEY`                      | Production, Preview | Secret |
| `STRIPE_WEBHOOK_SECRET`                  | Production          | Secret |
| `RESEND_API_KEY`                         | Production, Preview | Secret |

`EMAIL_FROM` nie jest ustawiony — sklep używa domyślnego nadawcy `KOVA <onboarding@resend.dev>`.

## Ograniczenia trybu testowego

- **Maile** dochodzą tylko na adres właściciela konta Resend (bez zweryfikowanej domeny). Zamówienia innych
  osób zapisują się normalnie, ale mail do nich nie wyjdzie.
- **Płatności** są testowe: karta `4242 4242 4242 4242`, żadne pieniądze nie są pobierane.
- **Zamówienia testowe** (KV-10495–KV-10497) są w bazie produkcyjnej i widać je w panelu admina.

## Do zrobienia (Ty)

- Rola admina dla własnego konta — SQL w [README](../README.md#rola-admina).
- Sekrety E2E panelu admina w CI (`KOVA_E2E_ADMIN_EMAIL`, `KOVA_E2E_ADMIN_HASLO`) — bez nich testy admina są pomijane.

## Jak to ustawić od nowa (np. nowe konto albo nowa domena)

### Stripe — tryb testowy

1. Konto na stripe.com, **tryb testowy** (przełącznik „Test mode” albo piaskownica „Sandbox”).
2. **Developers → API keys:** `pk_test_…` i `sk_test_…` → `.env.local` jako
   `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` i `STRIPE_SECRET_KEY`.
3. **Settings → Payment methods:** włączony BLIK (karty są domyślnie). Sklep i tak dopuszcza tylko kartę i BLIK.
4. **Developers → Webhooks → Add endpoint:**
   - URL: `https://kova-shop-one.vercel.app/api/stripe/webhook`
   - zdarzenia: `payment_intent.succeeded`, `payment_intent.canceled`
   - sekret podpisu `whsec_…` → `.env.local` jako `STRIPE_WEBHOOK_SECRET` (sekret produkcji; lokalnie
     `stripe listen` daje własny).

### Resend — tryb testowy

1. Konto na resend.com, **API keys → Create API key** z uprawnieniem **Sending access** → `.env.local`
   jako `RESEND_API_KEY` (klucz widać tylko raz).
2. Maile konta przez SMTP Resend (opcjonalnie, gdy wbudowany nadawca Supabase nie wystarcza):
   [maile-auth.md](maile-auth.md), punkt 2.

### Supabase Auth

**Authentication → URL Configuration** ([maile-auth.md](maile-auth.md), punkt 3):

- Site URL: `https://kova-shop-one.vercel.app`
- Redirect URLs: `https://kova-shop-one.vercel.app/**`, `http://localhost:3000/**`,
  `https://*-iryna-vorzhova.vercel.app/**` (podglądy)

### Przeniesienie kluczy do Vercel

Z `.env.local` poleceniem `vercel env add <NAZWA> <production|preview> --sensitive` (wartość na standardowe
wejście, bez wypisywania) albo ręcznie w Vercel → Settings → Environment Variables. Potem ponowne wdrożenie
produkcji: `vercel redeploy kova-shop-one.vercel.app --target production` albo scalenie do `main`.

### Sprawdzenie

- Zakup testowy: produkt → koszyk → kasa (e-mail = adres konta Resend) → karta `4242 4242 4242 4242`
  (dowolna przyszła data, dowolny CVC) → strona potwierdzenia, zamówienie „opłacone”, mail z potwierdzeniem.
- Błąd płatności: karta `4000 0000 0000 0002` → ekran błędu płatności.
- Magic link i reset hasła prowadzą na adres produkcji (nie na `localhost`).

## Później (opcjonalnie)

- Klucz Anthropic (własne konto Console z limitem wydatków albo osobny workspace od administratora firmy).
- Własna domena: Vercel → Domains, weryfikacja domeny w Resend (maile do wszystkich), potem zmiana adresu
  we wszystkich miejscach powyżej.

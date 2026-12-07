# Produkcja — lista kroków (faza 10)

Adres produkcji: **https://kova-shop-one.vercel.app** (decyzja fazy 10). Wdrożenie: każde scalenie do `main`.
Kroki oznaczone „Ty” wymagają Twojego konta lub logowania — hasła, kody i klucze wpisujesz sama.

## Zrobione

- [x] `NEXT_PUBLIC_SITE_URL=https://kova-shop-one.vercel.app` w Vercel (Production) — adresy kanoniczne,
      sitemap i linki w mailach konta.
- [x] Zmienne Supabase w Vercel (Production i Preview).
- [x] Nagłówki bezpieczeństwa (`next.config.ts`).
- [x] AI na razie wyłączone (bez `ANTHROPIC_API_KEY`): quiz liczy wynik z reguł, szkic z AI w adminie jest niedostępny.

## Stripe — tryb testowy (Ty)

1. Załóż prywatne konto na stripe.com i zostań w **trybie testowym** (przełącznik „Test mode”). Dane firmy
   nie są potrzebne, dopóki nie włączasz prawdziwych płatności.
2. **Developers → API keys:** skopiuj `pk_test_…` i `sk_test_…` do `.env.local`:
   `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` i `STRIPE_SECRET_KEY`.
3. **Settings → Payment methods:** włącz BLIK (i karty — domyślnie włączone).
4. **Developers → Webhooks → Add endpoint:**
   - URL: `https://kova-shop-one.vercel.app/api/stripe/webhook`
   - zdarzenia: `payment_intent.succeeded`, `payment_intent.canceled`
   - sekret podpisu `whsec_…` → `.env.local` jako `STRIPE_WEBHOOK_SECRET` (to sekret produkcji; lokalnie
     `stripe listen` daje własny).

## Resend — tryb testowy (Ty)

1. Załóż prywatne konto na resend.com, utwórz klucz API (Sending access) → `.env.local` jako `RESEND_API_KEY`.
2. `EMAIL_FROM=KOVA <onboarding@resend.dev>` (do czasu własnej domeny).
3. Bez zweryfikowanej domeny maile dochodzą **tylko na adres właściciela konta Resend** — zamówienia testowe
   składaj na ten adres.
4. Maile konta (rejestracja, magic link, reset) przez SMTP Resend: [maile-auth.md](maile-auth.md), punkt 2.

## Supabase Auth (Ty)

**Authentication → URL Configuration** ([maile-auth.md](maile-auth.md), punkt 3):

- Site URL: `https://kova-shop-one.vercel.app`
- Redirect URLs: `https://kova-shop-one.vercel.app/**` (obok `http://localhost:3000/**` i adresów podglądów)

## Przeniesienie kluczy do Vercel

Gdy klucze są w `.env.local`, mogę je przenieść do Vercel (Production) poleceniem `vercel env add` — bez
wypisywania wartości — albo wpisujesz je sama w Vercel → Settings → Environment Variables:

| Zmienna                              | Środowisko          | Typ    |
| ------------------------------------ | ------------------- | ------ |
| `STRIPE_SECRET_KEY`                  | Production, Preview | Secret |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Production, Preview | jawna  |
| `STRIPE_WEBHOOK_SECRET`              | Production          | Secret |
| `RESEND_API_KEY`                     | Production, Preview | Secret |
| `EMAIL_FROM`                         | Production, Preview | jawna  |

Po dodaniu zmiennych: ponowne wdrożenie produkcji (Vercel → Deployments → Redeploy albo scalenie do `main`).

## Sprawdzenie po kluczach

- Zakup testowy: Home → produkt → koszyk → kasa → karta `4242 4242 4242 4242` (dowolna przyszła data, dowolny CVC)
  albo BLIK (testowy kod z dokumentacji Stripe: docs.stripe.com/testing) → strona potwierdzenia, zamówienie „opłacone” w panelu admina, mail z potwierdzeniem.
- Błąd płatności: karta `4000 0000 0000 0002` → ekran błędu płatności.
- Magic link i reset hasła prowadzą na adres produkcji (nie na `localhost`).

## Później (opcjonalnie)

- Klucz Anthropic (własne konto Console z limitem wydatków albo osobny workspace od administratora firmy).
- Własna domena: Vercel → Domains, potem zmiana adresu we wszystkich miejscach powyżej.

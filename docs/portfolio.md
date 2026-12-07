# KOVA — case study

[Polski](#polski) · [English](#english)

---

## Polski

### W skrócie

KOVA to sklep internetowy z kettlebellami z żeliwa, zbudowany od projektu w Figmie do działającej aplikacji:
katalog z filtrami, strona produktu i zestawu, quiz „Dobór wagi”, koszyk, kasa w 3 krokach z płatnością
testową (BLIK, karta), konto klienta i panel admina.

- **Na żywo:** https://kova-shop-one.vercel.app (płatności testowe — karta `4242 4242 4242 4242`)
- **Kod:** repozytorium `kova-shop` na GitHubie
- Na produkcji AI jest na razie wyłączone (bez klucza Anthropic): quiz liczy wynik z reguł.

### Zadanie

Przenieść gotowy projekt z Figmy (ekrany desktop 1440 px i mobile 390 px, UI KIT ze zmiennymi i komponentami,
mapa nawigacji) do sklepu, który:

- wygląda jak projekt — teksty przepisane 1:1, tokeny z Figmy jako jedyne źródło kolorów, odstępów i typografii;
- jest szybki i dostępny (cele Lighthouse: Performance ≥ 95 desktop / ≥ 90 mobile, Accessibility 100);
- jest bezpieczny (RLS na każdej tabeli, klucze tylko na serwerze, limity zapytań).

### Proces

Praca w 11 fazach (0–10). Każda faza na osobnej gałęzi, z Pull Requestem, testami w CI, podglądem Vercel
i porównaniem zrzutów (1440 i 390 px) z ramkami w Figmie. Następna faza zaczynała się dopiero po akceptacji
poprzedniej.

| Faza | Zakres                                                                          |
| ---- | ------------------------------------------------------------------------------- |
| 0    | inwentarz Figmy, repozytorium, CI, Vercel, lista decyzji                        |
| 1    | design system: tokeny → CSS + Tailwind, fonty, ikony, komponenty, `/styleguide` |
| 2    | baza Supabase: migracje, RLS, 9 produktów, zdjęcia AVIF/WebP                    |
| 3    | szkielet, Home, O marce, 404, Pomoc, baner cookie                               |
| 4    | katalog: filtry, sortowanie, strona produktu i zestawu, ceny Omnibus            |
| 5    | Dobór wagi: 6 ekranów, wynik z Claude API sprawdzany przez zod, zapasowe reguły |
| 6    | koszyk i kasa: dostawa według limitu wagi paczki, NIP, Stripe, maile            |
| 7    | konto: hasło i magic link, reset, zamówienia, wymiana wagi                      |
| 8    | panel admina: produkty, zamówienia, wymiany, szkic opisu z AI                   |
| 9    | jakość: Lighthouse CI, SEO, dostępność, testy E2E                               |
| 10   | produkcja, dokumentacja                                                         |

Każda niejasność w projekcie (brakujący ekran, sprzeczne teksty, kontrast poniżej WCAG) trafiała do
`docs/decyzje.md` jako pytanie z propozycją, zamiast być zgadywana w kodzie.

### Ciekawsze decyzje

- **Tokeny z Figmy jako kod.** Zmienne Primitive / Value (tryby Desktop i Mobile) / Semantic są eksportowane
  do `tokens.json` i generowane do CSS variables, z których korzysta Tailwind v4.
- **Dostawa według wagi.** Kettlebelle są ciężkie, więc kasa pokazuje tylko sposoby dostawy, które mieszczą
  wagę koszyka w limicie paczki.
- **AI z siatką bezpieczeństwa.** Wynik quizu z Claude API jest sprawdzany schematem zod; gdy API nie odpowie
  albo zwróci coś niepoprawnego, wynik liczą reguły. Szkic opisu w adminie nigdy nie zapisuje się sam.
- **Płatność potwierdza tylko serwer.** Zamówienie jest „opłacone” dopiero po webhooku Stripe z poprawnym podpisem.
- **Animacje bez JavaScriptu tam, gdzie się da.** Paralaksa i wejścia kafli korzystają z animacji przewijania CSS
  (`animation-timeline: view()`), co zmniejszyło ilość JS na stronach sklepu.
- **Kontrast ponad projekt.** Tam, gdzie mały tekst w projekcie nie spełniał WCAG AA, użyty jest ciemniejszy
  token z tej samej palety (decyzja zapisana i zaakceptowana).

### Jakość

- **Lighthouse (CI, mediana z 3 przebiegów):** desktop Performance 99–100; mobile Performance 91–96 (wcześniej 87–91);
  Accessibility i Best Practices 100; SEO 100 na stronach publicznych; CLS 0. LCP na mobile w symulacji wolnego 4G
  to 2,7–3,5 s — szczegóły i metoda w [lighthouse.md](lighthouse.md).
- **Testy:** 94 testy jednostkowe (Vitest), testy polityk RLS na bazie, 54 scenariusze E2E (Playwright)
  uruchamiane na desktopie i mobile, każdy ekran sprawdzany przez axe (WCAG 2.2 AA).
- **SEO:** sitemap z produktami z bazy, adresy kanoniczne, Open Graph, JSON-LD (Organization, Product, BreadcrumbList).

### Stack

Next.js 16 (App Router, Server Components), TypeScript, Tailwind CSS v4, Supabase (Postgres, Auth, Storage, RLS),
Stripe (tryb testowy), Resend, Claude API, Vitest, Playwright + axe, Lighthouse CI, Vercel, GitHub Actions.

### Co dalej

- LCP na mobile poniżej 2,5 s — wymaga zmian w projekcie (mniej krojów fontu, prostsze animacje na Home).
- Dane z prawdziwych wizyt (Core Web Vitals) po zgodzie na cookie.

---

## English

### Summary

KOVA is an online shop for cast-iron kettlebells, built from a Figma design into a working application:
a filterable catalogue, product and bundle pages, a "Pick your weight" quiz, a cart, a 3-step checkout with
test payments (BLIK, card), a customer account and an admin panel. The interface is in Polish.

- **Live:** https://kova-shop-one.vercel.app (test payments — card `4242 4242 4242 4242`)
- **Code:** the `kova-shop` repository on GitHub
- AI is currently off in production (no Anthropic key): the quiz uses the fallback rules.

### The brief

Turn a finished Figma design (desktop 1440 px and mobile 390 px screens, a UI kit with variables and components,
a navigation map) into a shop that:

- matches the design — copy taken 1:1, Figma tokens as the single source of colours, spacing and type;
- is fast and accessible (Lighthouse targets: Performance ≥ 95 desktop / ≥ 90 mobile, Accessibility 100);
- is secure (row-level security on every table, keys on the server only, rate limits).

### Process

The work ran in 11 phases (0–10). Each phase had its own branch and pull request, CI checks, a Vercel preview
and a comparison of screenshots (1440 and 390 px) against the Figma frames. The next phase started only after
the previous one was approved.

| Phase | Scope                                                                           |
| ----- | ------------------------------------------------------------------------------- |
| 0     | Figma inventory, repository, CI, Vercel, list of open decisions                 |
| 1     | design system: tokens → CSS + Tailwind, fonts, icons, components, `/styleguide` |
| 2     | Supabase database: migrations, RLS, 9 products, AVIF/WebP images                |
| 3     | layout, Home, About, 404, Help pages, cookie banner                             |
| 4     | catalogue: filters, sorting, product and bundle pages, Omnibus price history    |
| 5     | weight quiz: 6 screens, Claude API result validated with zod, fallback rules    |
| 6     | cart and checkout: shipping by parcel weight limit, VAT ID, Stripe, emails      |
| 7     | account: password and magic link, reset, orders, weight exchange                |
| 8     | admin panel: products, orders, exchanges, AI description draft                  |
| 9     | quality: Lighthouse CI, SEO, accessibility, end-to-end tests                    |
| 10    | production, documentation                                                       |

Every gap in the design (a missing screen, conflicting copy, contrast below WCAG) went into `docs/decyzje.md`
as a question with a proposal instead of being guessed in code.

### Notable decisions

- **Figma tokens as code.** Primitive / Value (Desktop and Mobile modes) / Semantic variables are exported to
  `tokens.json` and generated into CSS variables used by Tailwind v4.
- **Shipping by weight.** Kettlebells are heavy, so checkout only offers carriers whose parcel limit fits the cart.
- **AI with a safety net.** The quiz result from the Claude API is validated with a zod schema; if the API fails
  or returns something invalid, rules compute the result. The admin description draft is never saved automatically.
- **Only the server confirms payment.** An order becomes "paid" only after a Stripe webhook with a valid signature.
- **Animation without JavaScript where possible.** Parallax and tile entrances use CSS scroll-driven animations
  (`animation-timeline: view()`), which cut the JavaScript shipped to shop pages.
- **Contrast over pixel-perfect.** Where small text in the design missed WCAG AA, a darker token from the same
  palette is used (a recorded, approved decision).

### Quality

- **Lighthouse (CI, median of 3 runs):** desktop Performance 99–100; mobile Performance 91–96 (up from 87–91);
  Accessibility and Best Practices 100; SEO 100 on public pages; CLS 0. Mobile LCP on simulated slow 4G is
  2.7–3.5 s — details and method in [lighthouse.md](lighthouse.md) (in Polish).
- **Tests:** 94 unit tests (Vitest), RLS policy tests against the database, 54 end-to-end scenarios (Playwright)
  run on desktop and mobile, every screen checked with axe (WCAG 2.2 AA).
- **SEO:** sitemap with products from the database, canonical URLs, Open Graph, JSON-LD (Organization, Product,
  BreadcrumbList).

### Stack

Next.js 16 (App Router, Server Components), TypeScript, Tailwind CSS v4, Supabase (Postgres, Auth, Storage, RLS),
Stripe (test mode), Resend, Claude API, Vitest, Playwright + axe, Lighthouse CI, Vercel, GitHub Actions.

### Next steps

- Mobile LCP under 2.5 s — needs design changes (fewer font files, simpler Home animations).
- Field data (Core Web Vitals) from real visits, after cookie consent.

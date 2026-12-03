# KOVA — sklep z kettlebellami z żeliwa

Sklep internetowy budowany na podstawie gotowego projektu w Figmie. Praca w fazach (0–10). Po każdej fazie: zatrzymaj się, pokaż wynik, czekaj na „OK” właścicielki projektu. Bez „OK” nie zaczynasz kolejnej fazy.

## Źródła prawdy

- **Figma** (Figma MCP), plik `Ac4mTjXo8fMZWNeOep3q6A`:
  - 🎨UI — tylko ramki z „— Ślady” w nazwie (desktop 1440 i mobile 390). Ramki z „(KOVA)” to stare makiety: nie używaj.
  - 📒UI KIT — zmienne (Primitive / Value z trybami Desktop i Mobile / Semantic `Role/*`), style tekstu, koloru i efektów, komponenty z opisami.
  - 💡UX — sitemap i „🧭 Mapa nawigacji” (każdy link → adres → ekran).
- Spis ekranów, komponentów i zmiennych: `docs/inwentarz.md`.
- Decyzje i otwarte pytania: `docs/decyzje.md`.
- Dokumenty z projektu Claude „KOVA Kettlebell”: „KOVA — gotowość do budowy w Claude Code” i „KOVA — spis zdjęć” (kopie w `docs/zrodla/`, jeśli zostały dodane).
- Jeśli czegoś nie ma w Figmie albo coś jest sprzeczne — **zapytaj**, nie zgaduj.

## Zasady pisania (teksty w interfejsie)

- Teksty przepisuj **dokładnie z Figmy**. Nie wymyślaj nowych tekstów bez pytania.
- Po polsku. Ceny w zł (`formatujCene` z `src/lib/cena.ts`, ceny w bazie w groszach).
- Zwracamy się „na ty”, neutralnie płciowo (bez form typu „zrobiłeś/zrobiłaś”; np. „Twoje zamówienie”, „Dodaj do koszyka”).
- Prosto i po ludzku.
- Commity i opisy PR po polsku.

## Stack

- Next.js (App Router, TypeScript, Server Components), Tailwind CSS v4 zasilany tokenami z Figmy, `next/font`, `next/image`.
  - To Next.js 16 — przed pisaniem kodu sprawdź aktualne API w `node_modules/next/dist/docs/`.
- Supabase: Postgres z migracjami w `supabase/migrations`, Auth (hasło + magic link), Storage na zdjęcia, **RLS na każdej tabeli**, typy TS generowane z bazy.
- GitHub: repo `kova-shop`, `main` chroniona, każda faza na gałęzi `faza-N-nazwa` z Pull Requestem.
- Vercel: podgląd każdego PR, produkcja z `main`.
- AI: Claude API (Anthropic) **tylko po stronie serwera**:
  1. wynik quizu „Dobór wagi” — rekomendacja wagi z uzasadnieniem (JSON sprawdzany zod), zapasowe reguły, gdy API nie odpowie;
  2. „Napisz szkic z AI” w adminie — szkic opisu do przeczytania i poprawienia; nic nie zapisuje się samo.
- Maile: Resend (tryb testowy). Płatności: sandbox operatora z BLIK-iem (decyzja w `docs/decyzje.md`).
- Testy: Vitest (jednostkowe), Playwright + axe (E2E, dostępność), Lighthouse CI.

## Bezpieczeństwo (zawsze)

- Żadnych kluczy w repo. Wartości tylko w `.env.local` (w `.gitignore`) i w sekretach Vercel. W repo tylko `.env.example` z nazwami zmiennych, bez wartości.
- `SUPABASE_SERVICE_ROLE_KEY` i `ANTHROPIC_API_KEY` tylko na serwerze — nigdy z prefiksem `NEXT_PUBLIC_`, nigdy w komponentach klienckich (`import "server-only"` w modułach, które ich używają).
- Trasy i akcje z AI mają limit zapytań (rate limit). Przy kluczu Anthropic przypomnij o limicie wydatków w konsoli Anthropic.
- `/admin` sprawdza rolę `admin` w `profiles` na serwerze **i** przez RLS. Nigdzie w sklepie nie ma publicznego linku do panelu (tylko pozycja „Panel admina” w Moim koncie dla roli admin).
- W GitHubie włączone: secret scanning, push protection, Dependabot.
- Analityka dopiero po zgodzie na cookie.

## Jak pracujesz w każdej fazie

1. Na początku: krótki plan fazy (lista zadań) i pytania, jeśli są.
2. Gałąź `faza-N-nazwa`, małe commity z opisem po polsku.
3. Na końcu fazy:
   - `npm run lint`, `npm run typecheck`, `npm test` przechodzą (oraz `npm run build`);
   - wypchnij gałąź i otwórz PR z opisem: co zrobione, jak sprawdzić, czego brakuje;
   - podaj link do podglądu Vercel;
   - porównaj zrzuty (Playwright, 1440 px i 390 px) z ramkami w Figmie i wypisz różnice;
   - zatrzymaj się i czekaj na „OK”. Po „OK” scal PR i zacznij następną fazę.

## Fazy

0. Start i plan — inwentarz Figmy, repo, Next.js, CI, Vercel, decyzje.
1. Design system — tokeny → CSS variables + Tailwind, fonty, ikony SVG, komponenty z UI KIT, `/styleguide`.
2. Baza Supabase — migracje, RLS, seed 9 produktów, Storage ze zdjęciami (WebP/AVIF), typy TS.
3. Szkielet i strony treściowe — layout, Home, O marce, 404, Pomoc, baner cookie.
4. Katalog — Sklep (filtry, sortowanie, brak wyników), PDP, PDP zestawu, Omnibus.
5. Dobór wagi — 6 ekranów, wynik z Claude API, zod, zapasowe reguły, rate limit.
6. Koszyk i kasa — mini-koszyk, koszyk, kasa w 3 krokach, NIP, dostawa wg limitu wagi, płatność testowa, maile.
7. Konto — logowanie, rejestracja, reset, magic link, Moje konto.
8. Admin — produkty, zamówienia, wymiany, szkic opisu z AI.
9. Jakość i Lighthouse — cele: Performance ≥ 95 desktop / ≥ 90 mobile, A11y/BP/SEO 100, LCP < 2,5 s, CLS < 0,1, INP < 200 ms; SEO, testy E2E, `docs/lighthouse.md`.
10. Produkcja — Vercel z `main`, domena, zmienne produkcji, `README.md`, opis do portfolio.

## Polecenia

```bash
npm run dev          # serwer deweloperski
npm run lint         # ESLint
npm run typecheck    # TypeScript
npm test             # Vitest
npm run build        # build produkcyjny
npm run format       # Prettier
```

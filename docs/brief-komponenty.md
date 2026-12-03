# Brief dla agentów — komponenty z UI KIT (faza 1)

Repo: C:\Users\irynavorzhova\Kova (Next.js 16 App Router, TS, Tailwind v4). Najpierw przeczytaj: CLAUDE.md,
src/styles/tokens.css, src/app/globals.css, src/components/ui/ButtonSplit.tsx (WZÓR stylu kodu),
src/components/ikony/Ikona.tsx + sciezki.ts, src/app/styleguide/_sekcje/Pokaz.tsx i Podstawy.tsx (WZÓR sekcji).
To Next.js 16 — przy wątpliwościach co do API zajrzyj do node_modules/next/dist/docs/.

## Figma

- fileKey `Ac4mTjXo8fMZWNeOep3q6A`, sessionId `3d7caf81-e553-4fb7-99fa-fb6bcb9db0b2` (podawaj w każdym wywołaniu).
- Przed pierwszym `get_design_context` załaduj skill `figma:figma-design-to-code` i podawaj `skillNames: "figma-design-to-code"`.
- Dla każdego komponentu: `get_design_context` na ID zestawu wariantów (ze screenshotem) — to jest wzór wizualny i źródło wymiarów, kolorów, tekstów. Opis komponentu z Figmy = specyfikacja zachowania i dostępności.
- Kod z Figmy to prototyp: przepisz na nasze tokeny i flex/grid. Zmienne Figmy `--role/surface/card` = nasza klasa `bg-surface-card`, `--role/text/primary` = `text-text-primary`, `--role/border/default` = `border-border-default` itd. Odstępy: `p-m`, `gap-s`, `px-l` (space/*), promienie `rounded-control|tile|pill`, rozmiary `size-(--size-control)`, typografia WYŁĄCZNIE klasami `type-h1…type-label` (Label już ma uppercase i tracking). Szkło: klasa `glass`.
- Hex tylko gdy nie ma tokenu — wtedy zanotuj to w raporcie.

## Zasady

- Teksty przepisuj dokładnie z Figmy. Komponenty przyjmują teksty przez propsy; przykładowe teksty w styleguide = domyślne teksty z wariantów w Figmie. Nie wymyślaj tekstów.
- Język: kod/propsy po polsku jak w ButtonSplit (nazwy plików komponentów PascalCase po polsku, np. PoleTekstowe.tsx).
- Dostępność od początku: prawdziwe elementy (button, a, input, label, select, fieldset/legend), aria z opisów Figmy (aria-expanded, aria-pressed, role=radiogroup, aria-current, aria-describedby dla błędów, aria-label na przyciskach z ikoną), widoczny fokus (globalny :focus-visible już jest), cele dotyku zgodne z opisami. Kontrast z tokenów.
- `"use client"` tylko w komponentach, które mają stan/zdarzenia. Reszta to Server Components.
- Animacje tylko CSS (transition), szanuj prefers-reduced-motion (globalnie skrócone).
- Ikony: tylko przez `<Ikona nazwa=… />`. Jeśli brakuje ikony — NIE dopisuj jej do sciezki.ts, zgłoś w raporcie.
- Zdjęcia: komponenty przyjmują `src`/`alt` i używają `next/image`. Do styleguide możesz pobrać 1–2 zdjęcia z Figmy (rawImages z `download_assets`) do `public/styleguide/` (curl -L). Bez linków tymczasowych Figmy w kodzie.
- Pliki: edytujesz TYLKO swoje — swój katalog komponentów i swój plik sekcji `src/app/styleguide/_sekcje/<Sekcja>.tsx` (zastąp stub; użyj `Sekcja`, `Komponent` z prop `figma` = ID w Figmie i `opis` = opis z Figmy, `Wariant` dla każdego stanu; komponenty na ciemnym tle: `ciemne`). NIE ruszaj plików wspólnych (tokens, globals.css, Ikona, sciezki.ts, Pokaz.tsx, ButtonSplit, page.tsx, package.json). Potrzebujesz zmiany wspólnej — opisz w raporcie.
- Pokaż w styleguide wszystkie warianty/stany z Figmy (hover/focus pokaż jako „najedź/kliknij” na żywym komponencie albo wymuś klasą przez prop `stan` tylko jeśli komponent i tak go potrzebuje — np. błąd, disabled, aktywny).
- Nie commituj, nie uruchamiaj `npm run dev` (serwer już działa na :3000), nie instaluj paczek.
- Na koniec: `npx prettier --write <twoje pliki>`, `npx tsc --noEmit`, `npx eslint <twoje pliki>` — mają przejść.

## Raport (krótko, po polsku)

1. Lista komponentów: nazwa w Figmie → plik.
2. Różnice względem Figmy i decyzje, które podjąłeś/podjęłaś.
3. Sprzeczności w Figmie (np. opis vs. wariant) i pytania do właścicielki.
4. Brakujące ikony / potrzebne zmiany we wspólnych plikach.

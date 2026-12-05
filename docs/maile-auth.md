# Maile logowania (Supabase Auth przez SMTP Resend)

Decyzja L: Supabase wysyła maile konta (potwierdzenie rejestracji, link do logowania, reset hasła,
zmiana e-maila) przez SMTP Resend. Wbudowany nadawca Supabase ma bardzo mały limit (kilka maili na
godzinę) i angielskie teksty — nadaje się tylko do pierwszych prób.

Teksty maili są **robocze** (Figma nie ma maili) — do akceptacji razem z PR fazy 7.

## 1. Resend (raz)

1. W Resend utwórz klucz API z uprawnieniem **Sending access** (osobny niż `RESEND_API_KEY` sklepu
   albo ten sam — oba działają).
2. Tryb testowy: bez zweryfikowanej domeny Resend dostarcza maile **tylko na adres właściciela konta
   Resend**. Do testów rejestruj konta na ten adres (np. z plusem: `ty+test1@…` — działa, jeśli Twoja
   poczta obsługuje aliasy z plusem; Resend sprawdza dokładny adres, więc najpewniej użyć go wprost).

## 2. Supabase → Authentication → Emails → SMTP Settings

| Pole               | Wartość                                                           |
| ------------------ | ----------------------------------------------------------------- |
| Enable custom SMTP | włączone                                                          |
| Sender email       | `onboarding@resend.dev` (do czasu własnej domeny)                 |
| Sender name        | `KOVA`                                                            |
| Host               | `smtp.resend.com`                                                 |
| Port               | `465`                                                             |
| Username           | `resend`                                                          |
| Password           | klucz API Resend (wklejasz tylko w panelu Supabase — nie do repo) |

Potem w **Authentication → Rate Limits** podnieś „Rate limit for sending emails” (np. 30/h).

## 3. Supabase → Authentication → URL Configuration

- **Site URL**: adres produkcyjny sklepu (do fazy 10: adres Vercel z `main`).
- **Redirect URLs**: dodaj
  - `http://localhost:3000/**`
  - `https://*-iryna-vorzhova.vercel.app/**` (podglądy PR)
  - adres produkcyjny + `/**`

## 4. Supabase → Authentication → Sign In / Providers → Email

- Confirm email: **włączone** (bez tego zamówienia gościa nie dołączą do konta — decyzja L).
- Minimum password length: **8** (tak samo jak w formularzu, `MIN_HASLO`).
- Secure email change: włączone.

## 5. Szablony (Authentication → Emails → Templates)

Linki prowadzą do `/auth/potwierdz` z `token_hash` — sesja ustawia się na serwerze i działa także,
gdy mail otworzysz w innej przeglądarce niż ta, w której było logowanie.

W każdym szablonie wklej poniższy HTML (zmienia się tylko temat, tytuł, tekst i link).

### Confirm signup — temat: `Potwierdź e-mail — KOVA`

Link: `{{ .SiteURL }}/auth/potwierdz?token_hash={{ .TokenHash }}&type=email&dalej=/konto`

Tytuł: `Jeszcze jedno kliknięcie.` Tekst: `Potwierdź adres, a konto będzie gotowe. Zamówienia złożone wcześniej na ten e-mail od razu się w nim pojawią.` Przycisk: `Potwierdź e-mail`

### Magic Link — temat: `Twój link do logowania — KOVA`

Link: `{{ .SiteURL }}/auth/potwierdz?token_hash={{ .TokenHash }}&type=email&dalej=/konto`

Tytuł: `Zaloguj się jednym kliknięciem.` Tekst: `Link działa przez godzinę. Jeśli to nie ty prosisz o logowanie — zignoruj ten mail.` Przycisk: `Zaloguj się`

### Reset Password — temat: `Ustaw nowe hasło — KOVA`

Link: `{{ .SiteURL }}/auth/potwierdz?token_hash={{ .TokenHash }}&type=recovery`

Tytuł: `Ustaw nowe hasło.` Tekst: `Link działa przez godzinę. Jeśli to nie ty prosisz o zmianę hasła — zignoruj ten mail, hasło zostanie bez zmian.` Przycisk: `Ustaw nowe hasło`

### Change Email Address — temat: `Potwierdź nowy e-mail — KOVA`

Link: `{{ .SiteURL }}/auth/potwierdz?token_hash={{ .TokenHash }}&type=email_change&dalej=/konto/dane`

Tytuł: `Potwierdź nowy adres.` Tekst: `Kliknij, żeby zmienić e-mail konta na {{ .NewEmail }}.` Przycisk: `Potwierdź nowy e-mail`

### Wspólny HTML (podmień TYTUŁ, TEKST, PRZYCISK i LINK)

```html
<div style="background:#f5f5f0;padding:24px 8px;font-family:Helvetica,Arial,sans-serif">
  <div style="max-width:560px;margin:0 auto;background:#fdfdfc;border-radius:8px;padding:40px">
    <p
      style="margin:0 0 24px;font-family:Menlo,monospace;font-size:12px;letter-spacing:0.96px;text-transform:uppercase;color:#626260"
    >
      KOVA
    </p>
    <h1 style="margin:0 0 16px;font-size:32px;line-height:40px;font-weight:400;color:#111111">
      TYTUŁ
    </h1>
    <p style="margin:0 0 32px;font-size:16px;line-height:24px;color:#626260">TEKST</p>
    <a
      href="LINK"
      style="display:inline-block;background:#ff4400;color:#111111;padding:12px 20px;border-radius:4px;font-family:Menlo,monospace;font-size:12px;letter-spacing:0.96px;text-transform:uppercase;text-decoration:none"
      >PRZYCISK</a
    >
    <p style="margin:32px 0 0;font-size:14px;line-height:20px;color:#626260">
      Przycisk nie działa? Skopiuj ten adres do przeglądarki:<br />LINK
    </p>
  </div>
  <p style="margin:16px 0 0;text-align:center;font-size:12px;line-height:16px;color:#626260">
    KOVA — projekt demonstracyjny. Pomoc: support@kovakettlebell.com
  </p>
</div>
```

## 6. Sprawdzenie

1. `/rejestracja` → mail „Potwierdź e-mail” → klik → `/konto`.
2. `/logowanie` → „Wyślij mi link do logowania” → klik → `/konto`.
3. `/reset-hasla` → mail → klik → `/reset-hasla/nowe` → nowe hasło → `/konto`.

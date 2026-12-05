// Komunikaty formularzy konta. Z Figmy: „Zły e-mail albo hasło.” + opis (Logowanie — błąd 1096:9854).
// Pozostałe — robocze (brak w Figmie), do akceptacji w PR fazy 7.

export const MIN_HASLO = 8;

export const KOMUNIKATY_KONTA = {
  email: "Podaj poprawny adres e-mail.",
  hasloPuste: "Wpisz hasło.",
  hasloKrotkie: `Hasło musi mieć co najmniej ${MIN_HASLO} znaków.`,
  hasloDlugie: "Hasło może mieć do 72 znaków.",
  hasloSlabe: "To hasło jest zbyt łatwe. Dodaj cyfry albo znaki specjalne.",
  hasloRozne: "Hasła się różnią.",
  hasloTakieSamo: "Nowe hasło musi być inne niż poprzednie.",
  zleDane: {
    tytul: "Zły e-mail albo hasło.",
    opis: "Sprawdź, czy nie masz włączonego Caps Locka. Możesz też zalogować się linkiem na maila.",
  },
  niepotwierdzony: {
    tytul: "Potwierdź najpierw e-mail.",
    opis: "Kliknij link z maila, który wysłaliśmy po rejestracji. Możesz też zalogować się linkiem na maila.",
  },
  linkWygasl: {
    tytul: "Link wygasł albo już był użyty.",
    opis: "Poproś o nowy link do zmiany hasła.",
  },
  limit: { tytul: "Za dużo prób.", opis: "Spróbuj za kilka minut." },
  wyslanoPonownie: { tytul: "Wysłane.", opis: "Nowy link jest już w drodze." },
  ogolny: { tytul: "Coś poszło nie tak.", opis: "Spróbuj za chwilę." },
} as const;

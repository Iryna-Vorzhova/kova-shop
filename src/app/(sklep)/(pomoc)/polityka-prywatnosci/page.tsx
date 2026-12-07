import type { Metadata } from "next";
import { Dokument } from "@/components/pomoc/Dokument";
import { NaglowekPomocy } from "@/components/pomoc/NaglowekPomocy";

// Figma: „Moje konto — Pomoc — Polityka prywatności” (desktop 1106:13830, mobile 1106:14019).
// Sekcja „6. Pliki cookie” ma kotwicę #cookie (link z banera cookie).

export const metadata: Metadata = {
  title: "Polityka prywatności",
  description: "Jakie dane zbieramy, po co i jak długo je trzymamy.",
  alternates: { canonical: "C:/Program Files/Git/polityka-prywatnosci" },
};

export default function StronaPolityki() {
  return (
    <>
      <NaglowekPomocy
        biezaca="Polityka prywatności"
        tytul="Polityka prywatności."
        tytulMuted="Po ludzku."
        lead="Jakie dane zbieramy, po co i jak długo je trzymamy."
        meta="Ostatnia aktualizacja: 1 grudnia 2026"
      />
      <Dokument
        zobaczTez={{ href: "/regulamin", etykieta: "Zobacz też: Regulamin →" }}
        sekcje={[
          {
            id: "administrator",
            wSpisie: "1. Kto jest administratorem",
            tytul: "1. Kto jest administratorem",
            // TODO(Figma): „[pełna nazwa firmy, adres, NIP]” — dane firmy do uzupełnienia przez właścicielkę.
            tresc:
              "Administratorem danych jest KOVA [pełna nazwa firmy, adres, NIP]. W sprawach danych osobowych pisz na support@kovakettlebell.com.",
          },
          {
            id: "dane",
            wSpisie: "2. Jakie dane zbieramy",
            tytul: "2. Jakie dane zbieramy",
            tresc:
              "Imię i nazwisko, e-mail, adres dostawy, numer telefonu dla kuriera i historię zamówień. Danych karty nie przechowujemy — płatność obsługuje operator płatności.",
          },
          {
            id: "cel",
            wSpisie: "3. Po co",
            tytul: "3. Po co",
            tresc:
              "Żeby zrealizować zamówienie, wysłać paczkę, obsłużyć zwrot, wymianę i gwarancję. Newsletter wysyłamy tylko, jeśli się na niego zapiszesz.",
          },
          {
            id: "jak-dlugo",
            wSpisie: "4. Jak długo",
            tytul: "4. Jak długo",
            tresc:
              "Dane zamówień trzymamy 5 lat od końca roku, w którym złożono zamówienie — tyle wymagają przepisy podatkowe. Dane konta — dopóki go nie usuniesz. Adres do newslettera — dopóki się nie wypiszesz.",
          },
          {
            id: "prawa",
            wSpisie: "5. Twoje prawa",
            tytul: "5. Twoje prawa",
            tresc:
              "Możesz poprosić o dostęp do swoich danych, ich poprawienie, usunięcie, ograniczenie przetwarzania i przeniesienie, a także wnieść sprzeciw. Napisz na support@kovakettlebell.com. Masz też prawo złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych.",
          },
          {
            id: "cookie",
            wSpisie: "6. Pliki cookie",
            tytul: "6. Pliki cookie",
            tresc:
              "Niezbędne cookie pamiętają koszyk i logowanie — bez nich sklep nie działa. Analityczne i marketingowe włączamy tylko za twoją zgodą. Zmienisz ją w każdej chwili w ustawieniach cookie w stopce.",
          },
        ]}
      />
    </>
  );
}

import type { Metadata } from "next";
import { Dokument } from "@/components/pomoc/Dokument";
import { NaglowekPomocy } from "@/components/pomoc/NaglowekPomocy";

// Figma: „Moje konto — Pomoc — Regulamin” (desktop 1131:15723, mobile 1131:15958).
// Spis treści ma skrócone etykiety (np. „5. Zwrot”), nagłówki sekcji — pełne (jak w Figmie).

export const metadata: Metadata = {
  title: "Regulamin",
  description:
    "Zasady zakupów w KOVA: zamówienia, płatności, dostawa, zwrot, wymiana i reklamacje.",
  alternates: { canonical: "C:/Program Files/Git/regulamin" },
};

export default function StronaRegulaminu() {
  return (
    <>
      <NaglowekPomocy
        biezaca="Regulamin"
        tytul="Regulamin."
        tytulMuted="Krótko i uczciwie."
        lead="Zasady zakupów w KOVA: zamówienia, płatności, dostawa, zwrot, wymiana i reklamacje."
        meta="Obowiązuje od: 1 grudnia 2026"
      />
      <Dokument
        zobaczTez={{
          href: "/polityka-prywatnosci",
          etykieta: "Zobacz też: Polityka prywatności →",
        }}
        sekcje={[
          {
            id: "sprzedawca",
            wSpisie: "1. Kto sprzedaje",
            tytul: "1. Kto sprzedaje",
            // TODO(Figma): „[pełna nazwa firmy, adres, NIP, REGON]” — dane firmy do uzupełnienia.
            tresc:
              "Sklep kovakettlebell.com prowadzi KOVA [pełna nazwa firmy, adres, NIP, REGON]. Kontakt: support@kovakettlebell.com, pon.–pt. 9:00–18:00.",
          },
          {
            id: "zamowienia",
            wSpisie: "2. Zamówienia",
            tytul: "2. Zamówienia",
            tresc:
              "Zamawiasz przez stronę — z kontem albo jako gość. Umowa zostaje zawarta, gdy potwierdzimy zamówienie mailem. Ceny są w złotych i zawierają VAT.",
          },
          {
            id: "platnosci",
            wSpisie: "3. Płatności",
            tytul: "3. Płatności",
            tresc:
              "Płacisz BLIK-iem, kartą albo szybkim przelewem. Płatność obsługuje operator płatności — nie widzimy danych twojej karty. Przy obniżce pokazujemy najniższą cenę z 30 dni przed nią.",
          },
          {
            id: "dostawa",
            wSpisie: "4. Dostawa",
            tytul: "4. Dostawa",
            tresc:
              "Wysyłamy w Polsce i do innych krajów UE, za darmo. Zamówienia opłacone do 13:00 w dzień roboczy wysyłamy tego samego dnia. W Polsce kurier dowozi w 1–2 dni robocze.",
          },
          {
            id: "zwrot",
            wSpisie: "5. Zwrot",
            tytul: "5. Zwrot (odstąpienie od umowy)",
            tresc:
              "Masz 14 dni od dostawy, żeby odstąpić od umowy bez podawania przyczyny — wystarczy mail albo formularz w Moim koncie. Towar odeślij w kolejnych 14 dniach, etykietę zwrotną dajemy za darmo. Pieniądze oddamy tą samą metodą płatności, zwykle w 5 dni od odbioru paczki.",
          },
          {
            id: "wymiana",
            wSpisie: "6. Wymiana wagi",
            tytul: "6. Wymiana wagi",
            tresc:
              "Niezależnie od zwrotu możesz w 30 dni od dostawy wymienić kettlebell na inną wagę. Nową wysyłamy od razu, kurier odbiera starą. Różnicę w cenie zwracamy albo dopłacasz. To dodatkowa usługa — nie ogranicza twoich praw z punktu 5.",
          },
          {
            id: "reklamacje",
            wSpisie: "7. Reklamacje",
            tytul: "7. Reklamacje",
            tresc:
              "Odpowiadamy za zgodność towaru z umową przez 2 lata od dostawy. Reklamację zgłosisz mailem albo w Moim koncie. Odpowiemy w ciągu 14 dni.",
          },
          {
            id: "gwarancja",
            wSpisie: "8. Gwarancja",
            tytul: "8. Gwarancja dożywotnia",
            tresc:
              "Na odlew dajemy dożywotnią gwarancję: jeśli pęknie albo uchwyt się uszkodzi, wymienimy kettlebell. Nie obejmuje rys po normalnym używaniu. Gwarancja nie ogranicza praw z punktu 7.",
          },
          {
            id: "konto",
            wSpisie: "9. Konto i spory",
            tytul: "9. Konto i spory",
            tresc:
              "Konto usuniesz w każdej chwili w Moim koncie. W razie sporu możesz skorzystać z pomocy rzecznika konsumentów albo wojewódzkiego inspektoratu Inspekcji Handlowej.",
          },
        ]}
      />
    </>
  );
}

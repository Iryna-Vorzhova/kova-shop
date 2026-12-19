import { type RefObject, useEffect } from "react";

// Zamyka modalny <dialog>, gdy komponent znika z ekranu (odmontowanie albo ukrycie trasy).
// Next.js 16 (cacheComponents) po przejściu na inną stronę nie usuwa poprzedniej z DOM, tylko ją ukrywa
// (React <Activity mode="hidden">). Otwarty `showModal()` zostałby wtedy w warstwie górnej i robił całą
// nową stronę nieaktywną (inert): np. po „Przejdź do kasy” z mini-koszyka nie dało się pisać w polach kasy.
// Ukrycie uruchamia sprzątanie efektów, więc tu zamykamy okno. Zdarzenie „close” zeruje stan komponentu,
// żeby po powrocie („Wstecz”) okno nie otworzyło się samo.
export function useZamknijOknoPrzyUkryciu(okno: RefObject<HTMLDialogElement | null>) {
  useEffect(() => {
    const d = okno.current;
    return () => {
      if (d?.open) d.close();
    };
  }, [okno]);
}

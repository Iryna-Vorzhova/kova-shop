"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { ogloszZmianeKoszyka } from "@/components/uklad/useLiczbaKoszyka";
import { przywrocPozycje } from "@/lib/akcje/koszyk";

// „Usunięto · Cofnij” przez 5 s (notatka UX — Koszyk). Stan nad listą koszyka, żeby komunikat
// przetrwał także usunięcie ostatniego produktu (strona przechodzi wtedy w pusty koszyk).

type Usunieta = { id: string; nazwa: string; ilosc: number; indeks: number };

const CZAS = 5000;
const Kontekst = createContext<(u: Usunieta) => void>(() => {});

export function useCofnij() {
  return useContext(Kontekst);
}

export function CofnijUsuniecie({ children }: { children: ReactNode }) {
  const [usunieta, ustawUsunieta] = useState<Usunieta | null>(null);
  const [blad, ustawBlad] = useState<string | null>(null);
  const [trwa, startTransition] = useTransition();
  const zegar = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(zegar.current), []);

  const pokaz = useCallback((u: Usunieta) => {
    clearTimeout(zegar.current);
    ustawBlad(null);
    ustawUsunieta(u);
    zegar.current = setTimeout(() => ustawUsunieta(null), CZAS);
  }, []);

  function cofnij() {
    if (!usunieta) return;
    const u = usunieta;
    clearTimeout(zegar.current);
    startTransition(async () => {
      const wynik = await przywrocPozycje(u.id, u.ilosc, u.indeks);
      if (wynik.ok) {
        ustawUsunieta(null);
        ogloszZmianeKoszyka();
      } else ustawBlad(wynik.komunikat);
    });
  }

  return (
    <Kontekst value={pokaz}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-30 flex justify-center px-m md:bottom-l"
      >
        {usunieta && (
          <p className="pointer-events-auto flex items-center gap-l rounded-control bg-surface-inverse py-s pr-s pl-m type-body-s text-text-inverse shadow-lg">
            <span>
              {blad ?? (
                <>
                  Usunięto<span className="sr-only">: {usunieta.nazwa}</span>
                </>
              )}
            </span>
            <button
              type="button"
              onClick={cofnij}
              disabled={trwa}
              className="cursor-pointer px-s py-s type-label text-text-inverse underline hover:text-surface-accent hover:no-underline disabled:cursor-wait"
            >
              Cofnij
            </button>
          </p>
        )}
      </div>
    </Kontekst>
  );
}

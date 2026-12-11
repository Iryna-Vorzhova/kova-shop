"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

// Wybrane wykończenie wspólne dla kafla zakupu i galerii (galeria przełącza się razem z próbką).
// Dostawca siedzi w układzie /produkt — zostaje przy przejściu na inną wagę, więc nowa strona
// od razu pokazuje to samo wykończenie, bez mignięcia domyślnego koloru.

type Wartosc = { wykonczenie: string | null; ustaw: (id: string) => void };

const Kontekst = createContext<Wartosc | null>(null);

export function DostawcaWykonczenia({ children }: { children: ReactNode }) {
  const [wykonczenie, ustaw] = useState<string | null>(null);
  return <Kontekst.Provider value={{ wykonczenie, ustaw }}>{children}</Kontekst.Provider>;
}

/** `null`, gdy strona jest poza dostawcą (np. zestaw) — wtedy komponenty działają samodzielnie. */
export function useWybraneWykonczenie() {
  return useContext(Kontekst);
}

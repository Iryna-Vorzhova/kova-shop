import "server-only";

import { redirect } from "next/navigation";
import { pobierzWidokKoszyka, stanKasy } from "./serwer";

// Wspólne dla stron kasy: pusty albo niegotowy koszyk → /koszyk, brak kroku → wcześniejszy krok.

export async function daneKroku(krok: 1 | 2 | 3) {
  const [widok, stan] = await Promise.all([pobierzWidokKoszyka(), stanKasy()]);
  if (!widok.gotowy) redirect("/koszyk");
  if (krok >= 2 && !stan.dane) redirect("/checkout");
  if (krok >= 3 && !stan.dostawa) redirect("/checkout/dostawa");
  return { widok, stan };
}

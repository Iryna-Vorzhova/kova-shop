"use server";

import { redirect } from "next/navigation";
import { daneSchemat, daneZFormularza, dostawaSchemat } from "@/lib/kasa/dane";
import { pobierzWidokKoszyka, stanKasy, zapiszStanKasy } from "@/lib/kasa/serwer";
import { kosztDostawy } from "@/lib/kasa/widok";

// Kroki kasy 1 i 2 (decyzja K). Dane w ciasteczku httpOnly „kova_kasa”, zawsze sprawdzane zod.

export type BledyFormularza = {
  bledy: Record<string, string>;
  wartosci: Record<string, string | boolean>;
  komunikat?: string;
} | null;

function bledyZod(issues: { path: PropertyKey[]; message: string }[]) {
  const bledy: Record<string, string> = {};
  for (const i of issues) {
    const pole = String(i.path[0] ?? "");
    if (pole && !bledy[pole]) bledy[pole] = i.message;
  }
  return bledy;
}

export async function zapiszDane(_p: BledyFormularza, form: FormData): Promise<BledyFormularza> {
  const wejscie = daneZFormularza(form);
  const wynik = daneSchemat.safeParse(wejscie);
  if (!wynik.success) return { bledy: bledyZod(wynik.error.issues), wartosci: wejscie };

  const widok = await pobierzWidokKoszyka();
  if (widok.linie.length === 0) redirect("/koszyk");

  await zapiszStanKasy({ ...(await stanKasy()), dane: wynik.data });
  redirect("/checkout/dostawa");
}

export async function zapiszDostawe(
  _p: BledyFormularza,
  form: FormData,
): Promise<BledyFormularza> {
  const wejscie = {
    metoda: String(form.get("metoda") ?? ""),
    paczkomat: String(form.get("paczkomat") ?? ""),
  };
  const wynik = dostawaSchemat.safeParse(wejscie);
  if (!wynik.success) return { bledy: bledyZod(wynik.error.issues), wartosci: wejscie };

  const [stan, widok] = await Promise.all([stanKasy(), pobierzWidokKoszyka()]);
  if (widok.linie.length === 0) redirect("/koszyk");
  if (!stan.dane) redirect("/checkout");
  if (!kosztDostawy(widok, wynik.data.metoda).dostepna) {
    return {
      bledy: { metoda: "Ta dostawa nie pasuje do wagi zamówienia. Wybierz kuriera." },
      wartosci: wejscie,
    };
  }

  await zapiszStanKasy({ ...stan, dostawa: wynik.data });
  redirect("/checkout/platnosc");
}

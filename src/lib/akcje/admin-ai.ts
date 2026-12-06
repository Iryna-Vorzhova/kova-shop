"use server";

import { adminAkcji } from "@/lib/admin/dostep";
import { szkicOpisu } from "@/lib/admin/szkic-ai";
import { wLimicieKonta } from "@/lib/limit";

// „Napisz szkic z AI” — tylko admin, limit 10 szkiców na godzinę na konto (decyzja M).
// Zwraca tekst do pola „Opis”; zapis dopiero po „Zapisz”.

export type WynikSzkicu = { ok: true; opis: string } | { ok: false; tytul: string; opis: string };

const KATEGORIE: Record<string, string> = {
  kettlebell: "kettlebell",
  zestaw: "zestaw kettlebelli",
  akcesorium: "akcesorium do treningu",
};

export async function napiszSzkic(dane: {
  nazwa: string;
  kategoria: string;
  waga: number | null;
  wykonczenie: string | null;
}): Promise<WynikSzkicu> {
  const u = await adminAkcji();
  if (!u) return { ok: false, tytul: "To konto nie ma roli admin.", opis: "" };
  const nazwa = String(dane.nazwa ?? "").trim();
  if (nazwa.length < 2) {
    return {
      ok: false,
      tytul: "Najpierw wpisz nazwę.",
      opis: "AI pisze szkic na podstawie nazwy.",
    };
  }
  if (!(await wLimicieKonta("szkic-ai", u.id, 10, 3600))) {
    return {
      ok: false,
      tytul: "Limit szkiców na tę godzinę się skończył.",
      opis: "Spróbuj za chwilę albo napisz opis samodzielnie.",
    };
  }
  const opis = await szkicOpisu({
    nazwa,
    kategoria: KATEGORIE[dane.kategoria] ?? "produkt",
    waga: typeof dane.waga === "number" && dane.waga > 0 ? dane.waga : null,
    wykonczenie: dane.wykonczenie ? String(dane.wykonczenie).slice(0, 40) : null,
  });
  if (!opis) {
    return {
      ok: false,
      tytul: "AI teraz nie odpowiada.",
      opis: "Spróbuj jeszcze raz za chwilę albo napisz opis samodzielnie.",
    };
  }
  return { ok: true, opis };
}

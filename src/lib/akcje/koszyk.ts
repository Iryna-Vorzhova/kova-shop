"use server";

import { z } from "zod";
import { pobierzKatalogKoszyka } from "@/lib/kasa/katalog-koszyka";
import { pozycjeKoszyka, zapiszKoszyk } from "@/lib/kasa/serwer";
import { widokKoszyka } from "@/lib/kasa/widok";
import { MAKS_POZYCJI, MAKS_SZTUK, dodajPozycje, liczbaSztuk } from "@/lib/koszyk";
import { wLimicie } from "@/lib/limit";
import { klientPubliczny } from "@/lib/supabase/publiczny";

// Akcje koszyka (decyzje H i K). Koszyk w ciasteczku httpOnly; stan i aktywność wariantu z bazy.
// Komunikaty błędów robocze — Figma ich nie ma (notatka UX „Stany błędów”, zgłoszone w PR).

/** Dane do mini-koszyka po dodaniu (Figma: „Mini-koszyk — Ślady”). */
export type PodgladDodania = {
  /** Inny przy każdym dodaniu — mini-koszyk otwiera się od nowa. */
  znacznik: string;
  nazwa: string;
  opis: string;
  cena: number;
  ilosc: number;
  href: string;
  zdjecie: { src: string; alt: string } | null;
  razem: number;
  produkty: number;
  /** „Pasuje do tego” — mata, gdy nie ma jej jeszcze w koszyku. */
  mata: {
    id: string;
    nazwa: string;
    cena: number;
    zdjecie: { src: string; alt: string } | null;
  } | null;
};

export type StanDodania =
  | { status: "ok"; komunikat: string; liczba: number; podglad: PodgladDodania | null }
  | { status: "blad"; komunikat: string }
  | null;

const dane = z.object({
  wariant: z.uuid(),
  ilosc: z.coerce.number().int().min(1).max(MAKS_SZTUK).default(1),
});

export async function dodajDoKoszyka(
  _poprzedni: StanDodania,
  form: FormData,
): Promise<StanDodania> {
  const wejscie = dane.safeParse({
    wariant: form.get("wariant"),
    ilosc: form.get("ilosc") ?? undefined,
  });
  if (!wejscie.success) return { status: "blad", komunikat: "Wybierz wariant." };

  // Limit, stan na żywo, koszyk z ciasteczka i katalog (cache) — równolegle, nie po kolei.
  // Wcześniej cztery zapytania szły jedno po drugim i „Dodaj do koszyka” czekało ~1,5 s.
  const [wLimit, { data: wariant, error }, pozycje, katalog] = await Promise.all([
    wLimicie("koszyk", 60, 60),
    klientPubliczny()
      .from("variants")
      .select("id, stock, product:products!inner (is_active)")
      .eq("id", wejscie.data.wariant)
      .eq("is_active", true)
      .maybeSingle(),
    pozycjeKoszyka(),
    pobierzKatalogKoszyka(),
  ]);
  if (!wLimit) {
    return { status: "blad", komunikat: "Za dużo prób. Spróbuj za chwilę." };
  }
  if (error || !wariant || !wariant.product.is_active) {
    return { status: "blad", komunikat: "Tego wariantu nie ma już w sprzedaży." };
  }

  const wynik = dodajPozycje(pozycje, wariant.id, wejscie.data.ilosc, wariant.stock);
  if (!wynik.ok) {
    return {
      status: "blad",
      komunikat:
        wynik.powod === "stan"
          ? "Nie mamy więcej sztuk tego wariantu."
          : "Koszyk jest pełny. Usuń coś, żeby dodać nowy produkt.",
    };
  }
  await zapiszKoszyk(wynik.koszyk);

  const widok = widokKoszyka(wynik.koszyk, katalog);
  const w = katalog.warianty[wariant.id];
  const mataWKoszyku = widok.linie.some((l) => l.id === katalog.mata?.id);
  const podglad: PodgladDodania | null = w
    ? {
        znacznik: crypto.randomUUID(),
        nazwa: w.nazwa,
        opis: w.opis,
        cena: w.cena * wejscie.data.ilosc,
        ilosc: wejscie.data.ilosc,
        href: w.href,
        zdjecie: w.zdjecie,
        razem: widok.suma,
        produkty: widok.produkty,
        mata:
          katalog.mata && !mataWKoszyku && katalog.mata.stan > 0
            ? {
                id: katalog.mata.id,
                nazwa: katalog.mata.nazwa,
                cena: katalog.mata.cena,
                zdjecie: katalog.mata.zdjecie,
              }
            : null,
      }
    : null;

  return {
    status: "ok",
    komunikat: "Dodano do koszyka.",
    liczba: liczbaSztuk(wynik.koszyk),
    podglad,
  };
}

// ─── Zmiany na stronie koszyka (bez przeładowania; akcja odświeża stronę) ─────

export type WynikZmiany = { ok: true } | { ok: false; komunikat: string };

const idWariantu = z.uuid();

export async function zmienIlosc(wariant: string, ilosc: number): Promise<WynikZmiany> {
  const id = idWariantu.safeParse(wariant);
  const n = z.int().min(1).max(MAKS_SZTUK).safeParse(ilosc);
  if (!id.success || !n.success) return { ok: false, komunikat: "Nie udało się zmienić ilości." };

  const [koszyk, katalog] = await Promise.all([pozycjeKoszyka(), pobierzKatalogKoszyka()]);
  const w = katalog.warianty[id.data];
  if (!w) return { ok: false, komunikat: "Tego wariantu nie ma już w sprzedaży." };
  if (n.data > w.stan) {
    return { ok: false, komunikat: `Mamy tylko ${w.stan} szt. ${w.nazwa}.` };
  }
  await zapiszKoszyk(koszyk.map((p) => (p.wariant === id.data ? { ...p, ilosc: n.data } : p)));
  return { ok: true };
}

export async function usunZKoszyka(wariant: string): Promise<WynikZmiany> {
  const id = idWariantu.safeParse(wariant);
  if (!id.success) return { ok: false, komunikat: "Nie udało się usunąć produktu." };
  await zapiszKoszyk((await pozycjeKoszyka()).filter((p) => p.wariant !== id.data));
  return { ok: true };
}

/** „Usunięto · Cofnij” — wraca pozycja na to samo miejsce. */
export async function przywrocPozycje(
  wariant: string,
  ilosc: number,
  indeks: number,
): Promise<WynikZmiany> {
  const id = idWariantu.safeParse(wariant);
  const n = z.int().min(1).max(MAKS_SZTUK).safeParse(ilosc);
  const i = z.int().min(0).max(MAKS_POZYCJI).safeParse(indeks);
  if (!id.success || !n.success || !i.success)
    return { ok: false, komunikat: "Nie udało się cofnąć." };

  const koszyk = await pozycjeKoszyka();
  if (koszyk.some((p) => p.wariant === id.data)) return { ok: true };
  if (koszyk.length >= MAKS_POZYCJI) return { ok: false, komunikat: "Koszyk jest pełny." };
  const nowy = [...koszyk];
  nowy.splice(Math.min(i.data, nowy.length), 0, { wariant: id.data, ilosc: n.data });
  await zapiszKoszyk(nowy);
  return { ok: true };
}

/** „Zamień →” w podpowiedzi zestawu: kettlebell z koszyka → zestaw w tym samym wykończeniu. */
export async function zamienNaZestaw(zamien: string, na: string): Promise<WynikZmiany> {
  const a = idWariantu.safeParse(zamien);
  const b = idWariantu.safeParse(na);
  if (!a.success || !b.success) return { ok: false, komunikat: "Nie udało się zamienić." };

  const [koszyk, katalog] = await Promise.all([pozycjeKoszyka(), pobierzKatalogKoszyka()]);
  const podpowiedz = widokKoszyka(koszyk, katalog).podpowiedz;
  if (podpowiedz?.zamien !== a.data || podpowiedz.na !== b.data) {
    return { ok: false, komunikat: "Ta propozycja jest już nieaktualna." };
  }
  const indeks = koszyk.findIndex((p) => p.wariant === a.data);
  const nowy = koszyk.filter((p) => p.wariant !== a.data);
  nowy.splice(indeks, 0, { wariant: b.data, ilosc: 1 });
  await zapiszKoszyk(nowy);
  return { ok: true };
}

export type StanKodu = { status: "blad"; komunikat: string } | null;

/** „+ Mam kod rabatowy”. W projekcie nie ma jeszcze kodów (TODO: zgłoszone w PR) — każdy odrzucamy. */
export async function sprawdzKodRabatowy(_p: StanKodu, form: FormData): Promise<StanKodu> {
  const kod = String(form.get("kod") ?? "").trim();
  if (!kod) return { status: "blad", komunikat: "Wpisz kod rabatowy." };
  return { status: "blad", komunikat: "Ten kod nie działa. Sprawdź, czy jest dobrze wpisany." };
}

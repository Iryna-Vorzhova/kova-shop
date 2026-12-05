import "server-only";

import { cookies } from "next/headers";
import {
  CIASTECZKO_KOSZYKA,
  CIASTECZKO_LICZBY,
  liczbaSztuk,
  parsujKoszyk,
  type PozycjaKoszyka,
} from "@/lib/koszyk";
import { CIASTECZKO_KASY, parsujKase, type StanKasy } from "./dane";
import { pobierzKatalogKoszyka } from "./katalog-koszyka";
import { widokKoszyka, type WidokKoszyka } from "./widok";

// Odczyt i zapis koszyka i kasy w ciasteczkach (tylko serwer). Ceny i stany — z katalogu.

const MIESIAC = 60 * 60 * 24 * 30;
const DOBA = 60 * 60 * 24;

export async function pozycjeKoszyka(): Promise<PozycjaKoszyka[]> {
  return parsujKoszyk((await cookies()).get(CIASTECZKO_KOSZYKA)?.value);
}

export async function pobierzWidokKoszyka(): Promise<WidokKoszyka> {
  const [pozycje, katalog] = await Promise.all([pozycjeKoszyka(), pobierzKatalogKoszyka()]);
  return widokKoszyka(pozycje, katalog);
}

export async function zapiszKoszyk(koszyk: PozycjaKoszyka[]) {
  const sloik = await cookies();
  const wspolne = { path: "/", sameSite: "lax" as const, secure: true, maxAge: MIESIAC };
  if (koszyk.length === 0) {
    sloik.delete(CIASTECZKO_KOSZYKA);
    sloik.delete(CIASTECZKO_LICZBY);
    return;
  }
  sloik.set(CIASTECZKO_KOSZYKA, JSON.stringify(koszyk), { ...wspolne, httpOnly: true });
  sloik.set(CIASTECZKO_LICZBY, String(liczbaSztuk(koszyk)), { ...wspolne, httpOnly: false });
}

export async function stanKasy(): Promise<StanKasy> {
  return parsujKase((await cookies()).get(CIASTECZKO_KASY)?.value);
}

/** Dane kasy (imię, adres, dostawa) — httpOnly, 1 dzień, tylko HTTPS w produkcji. */
export async function zapiszStanKasy(stan: StanKasy) {
  (await cookies()).set(CIASTECZKO_KASY, JSON.stringify(stan), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DOBA,
  });
}

export async function wyczyscKoszykIKase() {
  const sloik = await cookies();
  sloik.delete(CIASTECZKO_KOSZYKA);
  sloik.delete(CIASTECZKO_LICZBY);
  sloik.delete(CIASTECZKO_KASY);
}

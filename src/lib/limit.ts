import "server-only";

import { headers } from "next/headers";
import { klientAdmina } from "@/lib/supabase/admin";

/** Adres IP z nagłówków (Vercel ustawia x-forwarded-for). */
export async function adresKlienta(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "nieznany";
}

/**
 * Limit zapytań (stałe okno, liczniki w Postgresie — rate_limit_hit).
 * Zwraca true, gdy zapytanie się mieści. Przy błędzie bazy przepuszcza (nie blokujemy klientów
 * przez awarię licznika), ale zapisuje błąd w logach.
 */
export async function wLimicie(nazwa: string, limit: number, oknoSekund: number): Promise<boolean> {
  return wLimicieKlucza(`${nazwa}:${await adresKlienta()}`, limit, oknoSekund);
}

/** Limit dla konkretnej osoby (np. szkice AI w panelu: na konto admina, nie na adres IP). */
export async function wLimicieKonta(
  nazwa: string,
  idKonta: string,
  limit: number,
  oknoSekund: number,
): Promise<boolean> {
  return wLimicieKlucza(`${nazwa}:konto:${idKonta}`, limit, oknoSekund);
}

async function wLimicieKlucza(klucz: string, limit: number, oknoSekund: number): Promise<boolean> {
  try {
    const { data, error } = await klientAdmina().rpc("rate_limit_hit", {
      p_key: klucz,
      p_limit: limit,
      p_window_seconds: oknoSekund,
    });
    if (error) throw new Error(error.message);
    return data;
  } catch (e) {
    // Także brak klucza service role (np. CI, gdzie celowo go nie ma — decyzja F5).
    console.error("rate_limit_hit", e instanceof Error ? e.message : e);
    return true;
  }
}

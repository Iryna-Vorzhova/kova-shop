import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { supabasePubliczny } from "./env";

/**
 * Klient anon bez sesji — do danych publicznych (katalog, FAQ, opinie) w funkcjach z „use cache”.
 * Nie czyta ciasteczek, więc wynik można cache'ować dla wszystkich.
 */
export function klientPubliczny() {
  const { url, klucz } = supabasePubliczny();
  return createClient<Database>(url, klucz, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

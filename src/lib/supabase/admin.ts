import "server-only";

import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { supabasePubliczny } from "./env";

/**
 * Klient z kluczem service role — OMIJA RLS. Tylko na serwerze, tylko po własnym sprawdzeniu
 * uprawnień i danych (np. zamówienie: ceny i stany liczymy tutaj, nie ufamy przeglądarce).
 * SUPABASE_SERVICE_ROLE_KEY nigdy z prefiksem NEXT_PUBLIC_.
 */
export function klientAdmina() {
  const { url } = supabasePubliczny();
  const klucz = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!klucz)
    throw new Error("Brak SUPABASE_SERVICE_ROLE_KEY (tylko .env.local i sekrety Vercel).");
  return createClient<Database>(url, klucz, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

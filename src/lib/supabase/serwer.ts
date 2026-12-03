import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./database.types";
import { supabasePubliczny } from "./env";

/**
 * Klient Supabase w Server Components, Server Functions i Route Handlers — działa w imieniu
 * zalogowanej osoby (sesja z ciasteczek), więc obowiązuje RLS.
 */
export async function klientSerwera() {
  const { url, klucz } = supabasePubliczny();
  const magazyn = await cookies();
  return createServerClient<Database>(url, klucz, {
    cookies: {
      getAll: () => magazyn.getAll(),
      setAll: (doUstawienia) => {
        try {
          for (const { name, value, options } of doUstawienia) magazyn.set(name, value, options);
        } catch {
          // Server Component nie może ustawiać ciasteczek — sesję odświeża proxy (faza 7).
        }
      },
    },
  });
}

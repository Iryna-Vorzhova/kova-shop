import "server-only";

import { redirect } from "next/navigation";
import { pobierzUzytkownika, type Uzytkownik } from "@/lib/konto/sesja";

// Dostęp do /admin. Rola z tabeli profiles (czytana na serwerze przez RLS), nie z tokenu.
// Druga warstwa: RLS w bazie (is_admin()) — zapisy admina idą klientem z sesją, nie service role.

/** Strona panelu: bez roli admin wracamy na /admin (tam logowanie albo „Brak dostępu”). */
export async function wymagajAdmina(): Promise<Uzytkownik> {
  const u = await pobierzUzytkownika();
  if (!u?.admin) redirect("/admin");
  return u;
}

/** Akcja panelu: null, gdy brak roli admin (akcja kończy się błędem, nic nie zapisuje). */
export async function adminAkcji(): Promise<Uzytkownik | null> {
  const u = await pobierzUzytkownika();
  return u?.admin ? u : null;
}

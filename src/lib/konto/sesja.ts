import "server-only";

import { redirect } from "next/navigation";
import { klientSerwera } from "@/lib/supabase/serwer";
import { bezpiecznyAdres } from "./adresy";

// Sesja klienta po stronie serwera. getUser() pyta Supabase Auth o aktualny stan konta
// (np. usunięte konto) — nie ufamy samym danym z ciasteczka.

export type Uzytkownik = {
  id: string;
  email: string;
  potwierdzony: boolean;
  imie: string | null;
  nazwisko: string | null;
  telefon: string | null;
  admin: boolean;
};

export async function pobierzUzytkownika(): Promise<Uzytkownik | null> {
  const supabase = await klientSerwera();
  const { data } = await supabase.auth.getUser();
  const u = data.user;
  if (!u?.email) return null;
  // Profil czytany przez RLS (tylko własny) — rola admin stąd, nie z metadanych tokenu.
  const { data: p } = await supabase
    .from("profiles")
    .select("role, first_name, last_name, phone")
    .eq("id", u.id)
    .maybeSingle();
  return {
    id: u.id,
    email: u.email,
    potwierdzony: Boolean(u.email_confirmed_at),
    imie: p?.first_name ?? null,
    nazwisko: p?.last_name ?? null,
    telefon: p?.phone ?? null,
    admin: p?.role === "admin",
  };
}

/** Strona tylko dla zalogowanych: gość idzie na /logowanie i wraca tu po zalogowaniu. */
export async function wymagajUzytkownika(sciezka: string): Promise<Uzytkownik> {
  const u = await pobierzUzytkownika();
  if (!u) redirect(`/logowanie?dalej=${encodeURIComponent(bezpiecznyAdres(sciezka))}`);
  return u;
}

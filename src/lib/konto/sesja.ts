import "server-only";

import { io } from "next/cache";
import { redirect } from "next/navigation";
import { cache } from "react";
import { klientSerwera } from "@/lib/supabase/serwer";
import { bezpiecznyAdres } from "./adresy";

// Sesja klienta po stronie serwera. getUser() pyta Supabase Auth o aktualny stan konta
// (np. usunięte konto) — nie ufamy samym danym z ciasteczka. cache(): raz na żądanie
// (układ konta i strona pytają o to samo).

export type AdresDomyslny = { street: string; postal_code: string; city: string };

export type Uzytkownik = {
  id: string;
  email: string;
  potwierdzony: boolean;
  imie: string | null;
  nazwisko: string | null;
  telefon: string | null;
  admin: boolean;
  adres: AdresDomyslny | null;
  /** Ścieżka zdjęcia profilowego w buckecie „zdjecia-profilowe”. */
  zdjecie: string | null;
};

export const pobierzUzytkownika = cache(async (): Promise<Uzytkownik | null> => {
  // Klient Auth czyta Date.now() (ważność tokenu) — najpierw io(), żeby to było w czasie żądania.
  await io();
  const supabase = await klientSerwera();
  const { data } = await supabase.auth.getUser();
  const u = data.user;
  if (!u?.email) return null;
  // Profil czytany przez RLS (tylko własny) — rola admin stąd, nie z metadanych tokenu.
  const { data: p } = await supabase
    .from("profiles")
    .select("role, first_name, last_name, phone, default_address, avatar_path")
    .eq("id", u.id)
    .maybeSingle();
  const a = p?.default_address as Partial<AdresDomyslny> | null | undefined;
  return {
    id: u.id,
    email: u.email,
    potwierdzony: Boolean(u.email_confirmed_at),
    imie: p?.first_name ?? null,
    nazwisko: p?.last_name ?? null,
    telefon: p?.phone ?? null,
    admin: p?.role === "admin",
    adres:
      a?.street && a.postal_code && a.city
        ? { street: a.street, postal_code: a.postal_code, city: a.city }
        : null,
    zdjecie: p?.avatar_path ?? null,
  };
});

/** Strona tylko dla zalogowanych: gość idzie na /logowanie i wraca tu po zalogowaniu. */
export async function wymagajUzytkownika(sciezka: string): Promise<Uzytkownik> {
  const u = await pobierzUzytkownika();
  if (!u) redirect(`/logowanie?dalej=${encodeURIComponent(bezpiecznyAdres(sciezka))}`);
  return u;
}

/** „AN” z imienia i nazwiska; bez nich — pierwsza litera e-maila. */
export function inicjaly(u: Pick<Uzytkownik, "imie" | "nazwisko" | "email">): string {
  const z = [u.imie, u.nazwisko].map((s) => s?.trim().charAt(0) ?? "").join("");
  return (z || u.email.charAt(0)).toUpperCase();
}

export function adresTekstem(a: AdresDomyslny | null): string {
  return a ? `${a.street}, ${a.postal_code} ${a.city}` : "";
}

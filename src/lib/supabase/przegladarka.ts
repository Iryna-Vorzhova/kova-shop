"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "./database.types";
import { supabasePubliczny } from "./env";

/** Klient Supabase w komponentach klienckich. Tylko klucz anon — resztę pilnuje RLS. */
export function klientPrzegladarki() {
  const { url, klucz } = supabasePubliczny();
  return createBrowserClient<Database>(url, klucz);
}

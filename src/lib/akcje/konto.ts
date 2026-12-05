"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { bezpiecznyAdres } from "@/lib/konto/adresy";
import { KOMUNIKATY_KONTA as K, MIN_HASLO } from "@/lib/konto/teksty";
import { wLimicie } from "@/lib/limit";
import { klientSerwera } from "@/lib/supabase/serwer";

// Logowanie, link na maila, rejestracja, reset hasła, wylogowanie (Supabase Auth, decyzja L).
// Zasady: limit zapytań na każdej akcji; komunikaty nie zdradzają, czy e-mail jest w bazie
// (link i reset zawsze kończą się „Sprawdź skrzynkę”); adres powrotu tylko w obrębie sklepu.

export type StanFormularza<P extends string = string> = {
  status: "start" | "blad" | "wyslano";
  komunikat?: { tytul: string; opis?: string };
  bledy?: Partial<Record<P, string>>;
  wartosci?: Partial<Record<P, string>>;
  /** Na jaki adres poszedł mail (ekran „Sprawdź skrzynkę”). */
  email?: string;
};

function adresStrony() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

/** Link powrotny dla maili Supabase (domyślne szablony z ?code=, nasze z token_hash). */
function powrot(dalej?: string) {
  const d = dalej ? `?dalej=${encodeURIComponent(bezpiecznyAdres(dalej))}` : "";
  return `${adresStrony()}/auth/potwierdz${d}`;
}

const email = z.email(K.email).max(254, K.email);
const tekst = (f: FormData, k: string) => String(f.get(k) ?? "");

// ─── Logowanie hasłem ─────────────────────────────────────────────────────────

export async function zaloguj(
  _: StanFormularza<"email" | "haslo">,
  dane: FormData,
): Promise<StanFormularza<"email" | "haslo">> {
  const wartosci = { email: tekst(dane, "email").trim() };
  const e = email.safeParse(wartosci.email);
  const haslo = tekst(dane, "haslo");
  if (!e.success || !haslo) {
    return {
      status: "blad",
      wartosci,
      bledy: {
        email: e.success ? undefined : K.email,
        haslo: haslo ? undefined : K.hasloPuste,
      },
    };
  }
  if (!(await wLimicie("logowanie", 10, 600))) {
    return { status: "blad", wartosci, komunikat: K.limit };
  }
  const supabase = await klientSerwera();
  const { error } = await supabase.auth.signInWithPassword({ email: e.data, password: haslo });
  if (error) {
    const niepotwierdzony = error.code === "email_not_confirmed";
    return { status: "blad", wartosci, komunikat: niepotwierdzony ? K.niepotwierdzony : K.zleDane };
  }
  redirect(bezpiecznyAdres(tekst(dane, "dalej")));
}

// ─── Link do logowania (magic link) ───────────────────────────────────────────

export async function wyslijLinkLogowania(
  _: StanFormularza<"email">,
  dane: FormData,
): Promise<StanFormularza<"email">> {
  const wartosci = { email: tekst(dane, "email").trim() };
  const e = email.safeParse(wartosci.email);
  if (!e.success) return { status: "blad", wartosci, bledy: { email: K.email } };
  if (!(await wLimicie("link-logowania", 5, 600))) {
    return { status: "blad", wartosci, komunikat: K.limit };
  }
  const supabase = await klientSerwera();
  // shouldCreateUser: false — link nie zakłada konta. Odpowiedź ta sama, czy konto jest, czy nie.
  const { error } = await supabase.auth.signInWithOtp({
    email: e.data,
    options: { shouldCreateUser: false, emailRedirectTo: powrot(tekst(dane, "dalej")) },
  });
  if (error && error.status === 429) return { status: "blad", wartosci, komunikat: K.limit };
  return { status: "wyslano", email: e.data };
}

// ─── Rejestracja ──────────────────────────────────────────────────────────────

const rejestracja = z.object({
  email,
  haslo: z.string().min(MIN_HASLO, K.hasloKrotkie).max(72, K.hasloDlugie),
});

// Figma 1093:8668: e-mail, hasło i opcjonalna zgoda na porady. Regulamin akceptuje się
// samym założeniem konta (notka pod przyciskiem), imię uzupełnia się w Danych konta.
export type PoleRejestracji = "email" | "haslo";

export async function zarejestruj(
  _: StanFormularza<PoleRejestracji>,
  dane: FormData,
): Promise<StanFormularza<PoleRejestracji>> {
  const wartosci = { email: tekst(dane, "email").trim() };
  const w = rejestracja.safeParse({ email: wartosci.email, haslo: tekst(dane, "haslo") });
  if (!w.success) {
    const bledy: Partial<Record<PoleRejestracji, string>> = {};
    for (const b of w.error.issues) bledy[b.path[0] as PoleRejestracji] ??= b.message;
    return { status: "blad", wartosci, bledy };
  }
  if (!(await wLimicie("rejestracja", 5, 3600))) {
    return { status: "blad", wartosci, komunikat: K.limit };
  }
  const supabase = await klientSerwera();
  const { error } = await supabase.auth.signUp({
    email: w.data.email,
    password: w.data.haslo,
    options: {
      data: { marketing_consent: dane.get("porady") === "on" },
      emailRedirectTo: powrot("/konto"),
    },
  });
  if (error) {
    if (error.code === "weak_password") {
      return { status: "blad", wartosci, bledy: { haslo: K.hasloSlabe } };
    }
    if (error.status === 429) return { status: "blad", wartosci, komunikat: K.limit };
    // Istniejące konto przy włączonym potwierdzaniu e-maila Supabase zgłasza jak sukces —
    // inne błędy pokazujemy ogólnie, bez szczegółów.
    console.error("rejestracja", error.code, error.message);
    return { status: "blad", wartosci, komunikat: K.ogolny };
  }
  return { status: "wyslano", email: w.data.email };
}

/** „Wyślij link jeszcze raz” na ekranie „Sprawdź skrzynkę” (Figma 1093:9013). */
export async function wyslijPotwierdzenieRaz(
  _: StanFormularza<"email">,
  dane: FormData,
): Promise<StanFormularza<"email">> {
  const e = email.safeParse(tekst(dane, "email").trim());
  if (!e.success) return { status: "blad", komunikat: K.ogolny };
  if (!(await wLimicie("potwierdzenie-ponownie", 3, 3600))) {
    return { status: "blad", komunikat: K.limit };
  }
  const supabase = await klientSerwera();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: e.data,
    options: { emailRedirectTo: powrot("/konto") },
  });
  if (error && error.status === 429) return { status: "blad", komunikat: K.limit };
  return { status: "wyslano", email: e.data };
}

// ─── Reset hasła ──────────────────────────────────────────────────────────────

export async function przypomnijHaslo(
  _: StanFormularza<"email">,
  dane: FormData,
): Promise<StanFormularza<"email">> {
  const wartosci = { email: tekst(dane, "email").trim() };
  const e = email.safeParse(wartosci.email);
  if (!e.success) return { status: "blad", wartosci, bledy: { email: K.email } };
  if (!(await wLimicie("reset-hasla", 5, 3600))) {
    return { status: "blad", wartosci, komunikat: K.limit };
  }
  const supabase = await klientSerwera();
  const { error } = await supabase.auth.resetPasswordForEmail(e.data, {
    redirectTo: powrot("/reset-hasla/nowe"),
  });
  if (error && error.status === 429) return { status: "blad", wartosci, komunikat: K.limit };
  return { status: "wyslano", email: e.data };
}

const noweHaslo = z
  .object({
    haslo: z.string().min(MIN_HASLO, K.hasloKrotkie).max(72, K.hasloDlugie),
    powtorz: z.string(),
  })
  .refine((d) => d.haslo === d.powtorz, { path: ["powtorz"], error: K.hasloRozne });

export async function ustawNoweHaslo(
  _: StanFormularza<"haslo" | "powtorz">,
  dane: FormData,
): Promise<StanFormularza<"haslo" | "powtorz">> {
  const w = noweHaslo.safeParse({ haslo: tekst(dane, "haslo"), powtorz: tekst(dane, "powtorz") });
  if (!w.success) {
    const bledy: Partial<Record<"haslo" | "powtorz", string>> = {};
    for (const b of w.error.issues) bledy[b.path[0] as "haslo" | "powtorz"] ??= b.message;
    return { status: "blad", bledy };
  }
  if (!(await wLimicie("nowe-haslo", 10, 600))) return { status: "blad", komunikat: K.limit };
  const supabase = await klientSerwera();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { status: "blad", komunikat: K.linkWygasl };
  const { error } = await supabase.auth.updateUser({ password: w.data.haslo });
  if (error) {
    if (error.code === "weak_password") return { status: "blad", bledy: { haslo: K.hasloSlabe } };
    if (error.code === "same_password")
      return { status: "blad", bledy: { haslo: K.hasloTakieSamo } };
    return { status: "blad", komunikat: K.ogolny };
  }
  redirect("/konto?haslo=zmienione");
}

// ─── Wylogowanie ──────────────────────────────────────────────────────────────

export async function wyloguj() {
  const supabase = await klientSerwera();
  await supabase.auth.signOut();
  redirect("/");
}

"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { pobierzKatalogKoszyka } from "@/lib/kasa/katalog-koszyka";
import { pozycjeKoszyka, zapiszKoszyk } from "@/lib/kasa/serwer";
import { dodajPozycje } from "@/lib/koszyk";
import { postepPlanu } from "@/lib/konto/plan";
import { pobierzUzytkownika } from "@/lib/konto/sesja";
import { ukonczoneTreningi, zamowienieKonta } from "@/lib/konto/zamowienia";
import { dataDnia, dniOdbioru, zostaloDni } from "@/lib/konto/wymiana";
import { wLimicie } from "@/lib/limit";
import { wyslijPotwierdzenieWymiany } from "@/lib/maile/wymiana";
import { klientAdmina } from "@/lib/supabase/admin";
import { klientSerwera } from "@/lib/supabase/serwer";

// Akcje Mojego konta. Każda sprawdza sesję na serwerze; odczyt zamówień idzie przez RLS
// z filtrem user_id. Zapis wymiany — service role, ale dopiero po sprawdzeniu wszystkich warunków.

export type StanAkcji<P extends string = string> = {
  status: "start" | "blad" | "ok";
  komunikat?: { tytul: string; opis?: string };
  bledy?: Partial<Record<P, string>>;
};

const LIMIT = { tytul: "Za dużo prób.", opis: "Spróbuj za kilka minut." };
const OGOLNY = { tytul: "Coś poszło nie tak.", opis: "Spróbuj za chwilę." };

async function zalogowany() {
  const u = await pobierzUzytkownika();
  if (!u) redirect("/logowanie");
  return u;
}

// ─── Kup ponownie ─────────────────────────────────────────────────────────────

/** „Kup ponownie”: wkłada pozycje zamówienia do koszyka (w miarę stanów) i otwiera koszyk. */
export async function kupPonownie(numer: string) {
  const u = await zalogowany();
  if (!(await wLimicie("kup-ponownie", 20, 600))) redirect("/koszyk");
  const z = await zamowienieKonta(u.id, numer);
  if (!z) redirect("/konto/zamowienia");
  const katalog = await pobierzKatalogKoszyka();
  let koszyk = await pozycjeKoszyka();
  for (const p of z.pozycje) {
    const w = p.wariant ? katalog.warianty[p.wariant] : undefined;
    if (!w || w.stan <= 0) continue;
    const wynik = dodajPozycje(koszyk, w.id, Math.min(p.ilosc, w.stan), w.stan);
    if (wynik.ok) koszyk = wynik.koszyk;
  }
  await zapiszKoszyk(koszyk);
  redirect("/koszyk");
}

// ─── Wymiana wagi ─────────────────────────────────────────────────────────────

const daneWymiany = z.object({
  pozycja: z.uuid(),
  wariant: z.uuid({ error: "Wybierz nową wagę." }),
  dzien: z.iso.date({ error: "Wybierz dzień odbioru." }),
});

export async function zglosWymiane(
  numer: string,
  _: StanAkcji<"wariant" | "dzien">,
  form: FormData,
): Promise<StanAkcji<"wariant" | "dzien">> {
  const u = await zalogowany();
  const w = daneWymiany.safeParse({
    pozycja: form.get("pozycja"),
    wariant: form.get("wariant") ?? undefined,
    dzien: form.get("dzien") ?? undefined,
  });
  if (!w.success) {
    const bledy: StanAkcji<"wariant" | "dzien">["bledy"] = {};
    for (const b of w.error.issues) {
      const pole = b.path[0];
      if (pole === "wariant" || pole === "dzien") bledy[pole] ??= b.message;
    }
    return { status: "blad", bledy, komunikat: bledy.wariant || bledy.dzien ? undefined : OGOLNY };
  }
  if (!(await wLimicie("wymiana", 5, 3600))) return { status: "blad", komunikat: LIMIT };

  const teraz = new Date();
  const z = await zamowienieKonta(u.id, numer);
  const pozycja = z?.pozycje.find((p) => p.id === w.data.pozycja);
  if (!z || !pozycja?.wariant || z.wymienione.includes(pozycja.id)) {
    return { status: "blad", komunikat: OGOLNY };
  }
  if (z.status !== "dostarczone" || !z.dostarczono || zostaloDni(z.dostarczono, teraz) === 0) {
    return {
      status: "blad",
      komunikat: {
        tytul: "Tej wagi nie da się już wymienić.",
        opis: "Wymiana działa przez 30 dni od dostawy. Gwarancja na odlew działa dalej.",
      },
    };
  }
  if (!dniOdbioru(teraz).some((d) => dataDnia(d) === w.data.dzien)) {
    return { status: "blad", bledy: { dzien: "Wybierz dzień odbioru." } };
  }

  // Nowa waga: kettlebell w tym samym wykończeniu, inna waga, dostępny (stan na żywo).
  const katalog = await pobierzKatalogKoszyka();
  const stary = katalog.warianty[pozycja.wariant];
  const nowy = katalog.warianty[w.data.wariant];
  if (
    !stary ||
    !nowy ||
    stary.rodzaj !== "kettlebell" ||
    nowy.rodzaj !== "kettlebell" ||
    nowy.wykonczenie !== stary.wykonczenie ||
    nowy.waga === stary.waga
  ) {
    return { status: "blad", bledy: { wariant: "Wybierz nową wagę." } };
  }
  const admin = klientAdmina();
  const { data: stan } = await admin
    .from("variants")
    .select("stock, is_active")
    .eq("id", nowy.id)
    .maybeSingle();
  if (!stan?.is_active || stan.stock <= 0) {
    return {
      status: "blad",
      bledy: { wariant: `${nowy.waga} kg chwilowo nie ma. Wybierz inną wagę.` },
    };
  }

  const roznica = pozycja.cenaSztuki - nowy.cena;
  const { error } = await admin.from("exchanges").insert({
    order_id: z.id,
    order_item_id: pozycja.id,
    user_id: u.id,
    new_variant_id: nowy.id,
    pickup_date: w.data.dzien,
    price_difference_grosze: roznica,
  });
  if (error) {
    console.error("wymiana", error.code, error.message);
    return { status: "blad", komunikat: OGOLNY };
  }
  try {
    await wyslijPotwierdzenieWymiany({
      email: u.email,
      numer: z.numer,
      stara: stary.waga ?? 0,
      nowa: nowy.waga ?? 0,
      dzien: w.data.dzien,
      roznica,
    });
  } catch (e) {
    // Wymiana jest zapisana — brak maila nie może jej cofnąć.
    console.error("mail wymiany", e);
  }
  redirect(`/konto/zamowienia/${z.numer}?wymiana=zgloszona`);
}

// ─── Plan 30 dni ──────────────────────────────────────────────────────────────

/** „Zacznij trening” — zapisuje dzisiejszy trening jako ukończony i otwiera kolejny. */
export async function ukonczTrening(numer: number) {
  const u = await zalogowany();
  if (!(await wLimicie("plan", 30, 600))) return;
  const { biezacy } = postepPlanu(await ukonczoneTreningi(u.id));
  if (biezacy !== numer) return;
  const supabase = await klientSerwera();
  const { error } = await supabase
    .from("training_progress")
    .insert({ user_id: u.id, workout_number: numer });
  if (error && error.code !== "23505") console.error("plan", error.code, error.message);
  refresh();
}

// ─── Dane konta ───────────────────────────────────────────────────────────────

type PoleDanych = "nazwa" | "email" | "adres";

const WZOR_ADRESU = /^(.+?),\s*(\d{2}-\d{3})\s+(.+)$/;

/** „ul. Długa 5/2, 00-950 Warszawa” → części adresu (null = zły format). */
function parsujAdres(tekst: string) {
  const m = WZOR_ADRESU.exec(tekst.trim());
  if (!m) return null;
  return { street: m[1].trim(), postal_code: m[2], city: m[3].trim() };
}

export async function zapiszDaneKonta(
  _: StanAkcji<PoleDanych>,
  form: FormData,
): Promise<StanAkcji<PoleDanych>> {
  const u = await zalogowany();
  const nazwa = String(form.get("nazwa") ?? "")
    .trim()
    .replace(/\s+/g, " ");
  const email = String(form.get("email") ?? "").trim();
  const adresTekst = String(form.get("adres") ?? "").trim();

  const bledy: Partial<Record<PoleDanych, string>> = {};
  if (nazwa.length > 200) bledy.nazwa = "Za długie imię i nazwisko.";
  if (!z.email().safeParse(email).success) bledy.email = "Podaj poprawny adres e-mail.";
  const adres = adresTekst ? parsujAdres(adresTekst) : null;
  if (adresTekst && !adres) bledy.adres = "Wpisz adres tak: ulica i numer, kod pocztowy, miasto.";
  if (Object.keys(bledy).length > 0) return { status: "blad", bledy };
  if (!(await wLimicie("dane-konta", 20, 600))) return { status: "blad", komunikat: LIMIT };

  const [imie, ...reszta] = nazwa ? nazwa.split(" ") : [];
  const supabase = await klientSerwera();
  const { error } = await supabase
    .from("profiles")
    .update({
      first_name: imie ?? null,
      last_name: reszta.length ? reszta.join(" ") : null,
      default_address: adres,
    })
    .eq("id", u.id);
  if (error) {
    console.error("dane konta", error.code, error.message);
    return { status: "blad", komunikat: OGOLNY };
  }

  let komunikat = {
    tytul: "Zapisano.",
    opis: "Nowy adres podstawimy przy następnym zamówieniu.",
  };
  if (email.toLowerCase() !== u.email.toLowerCase()) {
    const adresStrony = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
      /\/+$/,
      "",
    );
    const { error: e } = await supabase.auth.updateUser(
      { email },
      { emailRedirectTo: `${adresStrony}/auth/potwierdz?dalej=/konto/dane` },
    );
    if (e) {
      if (e.code === "email_exists")
        return { status: "blad", bledy: { email: "Ten e-mail ma już konto w KOVA." } };
      return { status: "blad", komunikat: OGOLNY };
    }
    komunikat = {
      tytul: "Zapisano.",
      opis: `Potwierdź nowy e-mail — link wysłaliśmy na ${email}.`,
    };
  }
  refresh();
  return { status: "ok", komunikat };
}

// ─── Zdjęcie profilowe ────────────────────────────────────────────────────────
// Plik idzie z przeglądarki prosto do Storage (polityki: tylko własny folder, JPG/PNG, do 2 MB).
// Tu zapisujemy tylko ścieżkę — po sprawdzeniu, że to folder tej osoby.

const WZOR_SCIEZKI = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png)$/;

export async function ustawZdjecie(sciezka: string): Promise<StanAkcji> {
  const u = await zalogowany();
  if (!sciezka.startsWith(`${u.id}/`) || !WZOR_SCIEZKI.test(sciezka)) {
    return { status: "blad", komunikat: OGOLNY };
  }
  if (!(await wLimicie("zdjecie", 10, 600))) return { status: "blad", komunikat: LIMIT };
  const supabase = await klientSerwera();
  const { error } = await supabase.from("profiles").update({ avatar_path: sciezka }).eq("id", u.id);
  if (error) return { status: "blad", komunikat: OGOLNY };
  if (u.zdjecie && u.zdjecie !== sciezka) {
    await supabase.storage.from("zdjecia-profilowe").remove([u.zdjecie]);
  }
  refresh();
  return { status: "ok" };
}

export async function usunZdjecie(): Promise<StanAkcji> {
  const u = await zalogowany();
  if (!u.zdjecie) return { status: "ok" };
  const supabase = await klientSerwera();
  await supabase.storage.from("zdjecia-profilowe").remove([u.zdjecie]);
  await supabase.from("profiles").update({ avatar_path: null }).eq("id", u.id);
  refresh();
  return { status: "ok" };
}

// ─── Usunięcie konta ──────────────────────────────────────────────────────────

/**
 * Usuwa konto (Auth + profil przez kaskadę). Zamówienia zostają bez powiązania z kontem
 * (on delete set null) — „Historię zamówień trzymamy 5 lat — tak wymagają przepisy.”
 */
export async function usunKonto(_: StanAkcji, form: FormData): Promise<StanAkcji> {
  const u = await zalogowany();
  if (form.get("potwierdzam") !== "tak") return { status: "blad", komunikat: OGOLNY };
  if (!(await wLimicie("usun-konto", 3, 3600))) return { status: "blad", komunikat: LIMIT };
  const supabase = await klientSerwera();
  if (u.zdjecie) await supabase.storage.from("zdjecia-profilowe").remove([u.zdjecie]);
  const { error } = await klientAdmina().auth.admin.deleteUser(u.id);
  if (error) {
    console.error("usuń konto", error.code, error.message);
    return { status: "blad", komunikat: OGOLNY };
  }
  await supabase.auth.signOut();
  redirect("/");
}

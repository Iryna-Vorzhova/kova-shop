// Testy RLS na prawdziwym projekcie Supabase (z .env.local). Uruchom: npm run test:rls
// Tworzą 2 konta testowe, zamówienie i ukryty produkt — po wszystkim sprzątają.

import { randomBytes } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "../../src/lib/supabase/database.types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anonKlucz = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const serwisKlucz = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const opcje = { auth: { persistSession: false, autoRefreshToken: false } };
const serwis = createClient<Database>(url, serwisKlucz, opcje);
const anon = createClient<Database>(url, anonKlucz, opcje);

const znacznik = randomBytes(4).toString("hex");
const haslo = randomBytes(18).toString("base64url");

type Osoba = { id: string; klient: SupabaseClient<Database> };

async function zaloz(nazwa: string): Promise<Osoba> {
  const email = `rls-${nazwa}-${znacznik}@test.kova.invalid`;
  const { data, error } = await serwis.auth.admin.createUser({
    email,
    password: haslo,
    email_confirm: true,
  });
  if (error) throw error;
  const klient = createClient<Database>(url, anonKlucz, opcje);
  const zalogowanie = await klient.auth.signInWithPassword({ email, password: haslo });
  if (zalogowanie.error) throw zalogowanie.error;
  return { id: data.user.id, klient };
}

let anna: Osoba;
let pawel: Osoba;
let admin: Osoba;
let zamowienieAnny: string;
let ukrytyProdukt: string;

beforeAll(async () => {
  [anna, pawel, admin] = await Promise.all([zaloz("anna"), zaloz("pawel"), zaloz("admin")]);
  const rola = await serwis.from("profiles").update({ role: "admin" }).eq("id", admin.id);
  if (rola.error) throw rola.error;

  const z = await serwis
    .from("orders")
    .insert({
      user_id: anna.id,
      email: "anna@test.kova.invalid",
      first_name: "Anna",
      last_name: "Test",
      shipping_address: {
        street: "Testowa 1",
        postal_code: "00-001",
        city: "Warszawa",
        country: "PL",
      },
      shipping_method: "kurier-test",
      subtotal_grosze: 51900,
      total_grosze: 51900,
    })
    .select("id")
    .single();
  if (z.error) throw z.error;
  zamowienieAnny = z.data.id;

  const p = await serwis
    .from("products")
    .insert({
      slug: `test-ukryty-${znacznik}`,
      kind: "akcesorium",
      name: "Test",
      short_name: "Test",
      is_active: false,
    })
    .select("id")
    .single();
  if (p.error) throw p.error;
  ukrytyProdukt = p.data.id;
}, 60_000);

afterAll(async () => {
  if (zamowienieAnny) await serwis.from("orders").delete().eq("id", zamowienieAnny);
  if (ukrytyProdukt) await serwis.from("products").delete().eq("id", ukrytyProdukt);
  for (const o of [anna, pawel, admin]) if (o) await serwis.auth.admin.deleteUser(o.id);
}, 60_000);

describe("gość (anon)", () => {
  it("widzi katalog: 9 produktów, warianty, wykończenia, FAQ, zdjęcia", async () => {
    const produkty = await anon.from("products").select("slug");
    expect(produkty.error).toBeNull();
    expect(produkty.data).toHaveLength(9);
    for (const t of [
      "variants",
      "finishes",
      "faq",
      "product_images",
      "set_items",
      "price_history",
    ] as const) {
      const { data, error } = await anon.from(t).select("*").limit(1);
      expect(error, t).toBeNull();
      expect(data!.length, t).toBeGreaterThan(0);
    }
  });

  it("nie widzi ukrytego produktu", async () => {
    const { data } = await anon.from("products").select("id").eq("id", ukrytyProdukt);
    expect(data).toEqual([]);
  });

  it("nie widzi danych osobowych ani zamówień", async () => {
    for (const t of [
      "profiles",
      "orders",
      "order_items",
      "order_status_history",
      "returns",
      "exchanges",
      "newsletter",
      "training_plan",
      "training_progress",
      "contact_messages",
      "rate_limits",
    ] as const) {
      const { data } = await anon.from(t).select("*").limit(1);
      expect(data ?? [], t).toEqual([]);
    }
  });

  it("nie wyśle wiadomości kontaktowej ani nie nabije limitu z przeglądarki", async () => {
    const wiadomosc = await anon
      .from("contact_messages")
      .insert({ name: "x", email: `x-${znacznik}@test.kova.invalid`, message: "x" });
    expect(wiadomosc.error).not.toBeNull();
    const limit = await anon.rpc("rate_limit_hit", {
      p_key: `test:${znacznik}`,
      p_limit: 1,
      p_window_seconds: 60,
    });
    expect(limit.error).not.toBeNull();
  });

  it("nie może nic zapisać", async () => {
    const produkt = await anon
      .from("products")
      .insert({ slug: `x-${znacznik}`, kind: "akcesorium", name: "x", short_name: "x" });
    expect(produkt.error).not.toBeNull();
    const newsletter = await anon
      .from("newsletter")
      .insert({ email: `x-${znacznik}@test.kova.invalid` });
    expect(newsletter.error).not.toBeNull();
    const cena = await anon
      .from("variants")
      .update({ price_grosze: 1 })
      .eq("sku", "KB-16-CM")
      .select();
    expect(cena.data ?? []).toEqual([]);
    const plik = await anon.storage
      .from("produkty")
      .upload(`test-${znacznik}.webp`, new Blob(["x"], { type: "image/webp" }), {
        contentType: "image/webp",
      });
    expect(plik.error).not.toBeNull();
  });

  it("liczy Omnibus (najniższa cena z 30 dni)", async () => {
    const { data: w } = await anon
      .from("variants")
      .select("id, price_grosze")
      .eq("sku", "KB-16-CM")
      .single();
    const { data, error } = await anon.rpc("lowest_price_30d", { p_variant_id: w!.id });
    expect(error).toBeNull();
    expect(data).toBe(w!.price_grosze);
  });
});

describe("klient", () => {
  it("widzi tylko swój profil i nie zmieni sobie roli", async () => {
    const { data } = await anna.klient.from("profiles").select("id, role");
    expect(data).toEqual([{ id: anna.id, role: "klient" }]);
    const rola = await anna.klient.from("profiles").update({ role: "admin" }).eq("id", anna.id);
    expect(rola.error).not.toBeNull();
    const imie = await anna.klient
      .from("profiles")
      .update({ first_name: "Anna" })
      .eq("id", anna.id)
      .select("first_name");
    expect(imie.data).toEqual([{ first_name: "Anna" }]);
  });

  it("widzi swoje zamówienie z historią statusów, a cudzego nie", async () => {
    const swoje = await anna.klient
      .from("orders")
      .select("id, number, order_status_history(status)");
    expect(swoje.data).toHaveLength(1);
    expect(swoje.data![0].number).toMatch(/^KV-\d+$/);
    expect(swoje.data![0].order_status_history).toEqual([{ status: "oczekuje_na_platnosc" }]);
    const cudze = await pawel.klient.from("orders").select("id");
    expect(cudze.data).toEqual([]);
  });

  it("nie złoży zamówienia ani nie zmieni statusu z przeglądarki", async () => {
    const nowe = await anna.klient.from("orders").insert({
      email: "a@test.kova.invalid",
      first_name: "A",
      last_name: "B",
      shipping_address: {},
      shipping_method: "x",
      subtotal_grosze: 1,
      total_grosze: 1,
    });
    expect(nowe.error).not.toBeNull();
    const status = await anna.klient
      .from("orders")
      .update({ status: "dostarczone" })
      .eq("id", zamowienieAnny)
      .select();
    expect(status.data ?? []).toEqual([]);
  });

  it("widzi plan treningowy i zapisuje tylko swój postęp", async () => {
    const plan = await anna.klient.from("training_plan").select("workout_number");
    expect(plan.data).toHaveLength(12);
    const swoj = await anna.klient
      .from("training_progress")
      .insert({ user_id: anna.id, workout_number: 1 });
    expect(swoj.error).toBeNull();
    const cudzy = await anna.klient
      .from("training_progress")
      .insert({ user_id: pawel.id, workout_number: 1 });
    expect(cudzy.error).not.toBeNull();
  });

  it("nie zapisze nic w katalogu", async () => {
    const cena = await anna.klient
      .from("variants")
      .update({ price_grosze: 1 })
      .eq("sku", "KB-16-CM")
      .select();
    expect(cena.data ?? []).toEqual([]);
  });
});

describe("admin", () => {
  it("widzi wszystkie zamówienia, profile i ukryte produkty", async () => {
    const z = await admin.klient.from("orders").select("id").eq("id", zamowienieAnny);
    expect(z.data).toHaveLength(1);
    const profile = await admin.klient.from("profiles").select("id").in("id", [anna.id, pawel.id]);
    expect(profile.data).toHaveLength(2);
    const ukryty = await admin.klient.from("products").select("id").eq("id", ukrytyProdukt);
    expect(ukryty.data).toHaveLength(1);
  });

  it("zmienia status zamówienia — trafia do historii", async () => {
    const zmiana = await admin.klient
      .from("orders")
      .update({ status: "oplacone" })
      .eq("id", zamowienieAnny)
      .select("status");
    expect(zmiana.data).toEqual([{ status: "oplacone" }]);
    const historia = await anna.klient
      .from("order_status_history")
      .select("status, changed_by")
      .eq("order_id", zamowienieAnny)
      .order("id");
    expect(historia.data?.map((h) => h.status)).toEqual(["oczekuje_na_platnosc", "oplacone"]);
    expect(historia.data?.[1].changed_by).toBe(admin.id);
  });

  it("zmienia produkt i wysyła zdjęcie do Storage", async () => {
    const zmiana = await admin.klient
      .from("products")
      .update({ name: "Test 2" })
      .eq("id", ukrytyProdukt)
      .select("name");
    expect(zmiana.data).toEqual([{ name: "Test 2" }]);
    const sciezka = `test-${znacznik}.webp`;
    const plik = await admin.klient.storage
      .from("produkty")
      .upload(sciezka, new Blob(["x"], { type: "image/webp" }), { contentType: "image/webp" });
    expect(plik.error).toBeNull();
    await admin.klient.storage.from("produkty").remove([sciezka]);
  });
});

describe("serwer (service role)", () => {
  it("limit zapytań przepuszcza do progu, potem blokuje", async () => {
    const klucz = `test:${znacznik}`;
    const wyniki: boolean[] = [];
    for (let i = 0; i < 3; i++) {
      const { data, error } = await serwis.rpc("rate_limit_hit", {
        p_key: klucz,
        p_limit: 2,
        p_window_seconds: 3600,
      });
      expect(error).toBeNull();
      wyniki.push(data as boolean);
    }
    expect(wyniki).toEqual([true, true, false]);
    await serwis.from("rate_limits").delete().eq("key", klucz);
  });

  it("zapisuje wiadomość kontaktową, którą widzi tylko admin", async () => {
    const { data, error } = await serwis
      .from("contact_messages")
      .insert({
        name: "Test",
        email: `k-${znacznik}@test.kova.invalid`,
        message: "Test",
        order_number: "KV-10482",
      })
      .select("id")
      .single();
    expect(error).toBeNull();
    const klient = await anna.klient.from("contact_messages").select("id").eq("id", data!.id);
    expect(klient.data).toEqual([]);
    const adm = await admin.klient.from("contact_messages").select("id").eq("id", data!.id);
    expect(adm.data).toHaveLength(1);
    await serwis.from("contact_messages").delete().eq("id", data!.id);
  });
});

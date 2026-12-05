// Konto testowe do sprawdzania Mojego konta i testów E2E (faza 7).
// Uruchom: node --env-file=.env.local scripts/konto-testowe.mjs
// Tworzy (albo odświeża) potwierdzone konto KOVA_E2E_EMAIL / KOVA_E2E_HASLO z .env.local,
// profil z danymi z Figmy i dwa zamówienia: „Wysłane” oraz „Dostarczone” 4 dni temu.
// Usunięcie: node --env-file=.env.local scripts/konto-testowe.mjs --usun

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const klucz = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.env.KOVA_E2E_EMAIL;
const haslo = process.env.KOVA_E2E_HASLO;
if (!url || !klucz || !email || !haslo) {
  console.error(
    "Brak NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, KOVA_E2E_EMAIL albo KOVA_E2E_HASLO.",
  );
  process.exit(1);
}
const db = createClient(url, klucz, { auth: { persistSession: false, autoRefreshToken: false } });

async function znajdzKonto() {
  for (let strona = 1; strona < 20; strona += 1) {
    const { data, error } = await db.auth.admin.listUsers({ page: strona, perPage: 200 });
    if (error) throw error;
    const u = data.users.find((x) => x.email?.toLowerCase() === email.toLowerCase());
    if (u || data.users.length < 200) return u ?? null;
  }
  return null;
}

let konto = await znajdzKonto();

if (process.argv.includes("--usun")) {
  if (konto) {
    await db.from("orders").delete().eq("user_id", konto.id);
    await db.auth.admin.deleteUser(konto.id);
  }
  console.log("Usunięto konto testowe i jego zamówienia.");
  process.exit(0);
}

if (!konto) {
  const { data, error } = await db.auth.admin.createUser({
    email,
    password: haslo,
    email_confirm: true,
  });
  if (error) throw error;
  konto = data.user;
} else {
  await db.auth.admin.updateUserById(konto.id, { password: haslo });
}

await db
  .from("profiles")
  .update({
    first_name: "Anna",
    last_name: "Nowak",
    default_address: { street: "ul. Długa 5/2", postal_code: "00-950", city: "Warszawa" },
    avatar_path: null,
  })
  .eq("id", konto.id);

// Postęp planu jak w Figmie: 5 ukończonych.
await db.from("training_progress").delete().eq("user_id", konto.id);
await db
  .from("training_progress")
  .insert([1, 2, 3, 4, 5].map((n) => ({ user_id: konto.id, workout_number: n })));

// Zamówienia od nowa (wymiany kasują się kaskadowo).
await db.from("orders").delete().eq("user_id", konto.id);

const { data: warianty, error: bladW } = await db
  .from("variants")
  .select("id, finish_id, price_grosze, product:products!inner (slug)")
  .eq("product.slug", "kova-kettlebell-16");
if (bladW) throw bladW;
const czarny = warianty.find((w) => w.finish_id === "czarny-mat") ?? warianty[0];
const bialy = warianty.find((w) => w.finish_id === "kredowa-biel") ?? czarny;

const adres = { street: "ul. Długa 5/2", postal_code: "00-950", city: "Warszawa", country: "PL" };
const DZIEN = 24 * 60 * 60 * 1000;

async function zamowienie({ status, pozycje, dni }) {
  const suma = pozycje.reduce((s, p) => s + p.price_grosze, 0);
  const { data: z, error } = await db
    .from("orders")
    .insert({
      user_id: konto.id,
      email,
      status,
      first_name: "Anna",
      last_name: "Nowak",
      phone: "+48600000000",
      shipping_address: adres,
      shipping_method: "kurier",
      shipping_grosze: 0,
      subtotal_grosze: suma,
      total_grosze: suma,
      payment_label: "BLIK (test)",
      paid_at: new Date(Date.now() - dni * DZIEN).toISOString(),
      created_at: new Date(Date.now() - dni * DZIEN).toISOString(),
    })
    .select("id, number")
    .single();
  if (error) throw error;
  const { error: bladP } = await db.from("order_items").insert(
    pozycje.map((p) => ({
      order_id: z.id,
      variant_id: p.id,
      product_name: "KOVA Kettlebell 16 kg",
      variant_label: p.finish_id === "czarny-mat" ? "Czarny mat" : "Kredowa biel",
      unit_price_grosze: p.price_grosze,
      quantity: 1,
    })),
  );
  if (bladP) throw bladP;
  return z;
}

const dostarczone = await zamowienie({ status: "dostarczone", pozycje: [czarny], dni: 8 });
const wyslane = await zamowienie({ status: "wyslane", pozycje: [czarny, bialy], dni: 2 });

// Daty w historii statusów: dostarczone 4 dni temu, wysłane wczoraj.
const teraz = Date.now();
await db
  .from("order_status_history")
  .update({ created_at: new Date(teraz - 4 * DZIEN).toISOString() })
  .eq("order_id", dostarczone.id);
await db
  .from("order_status_history")
  .update({ created_at: new Date(teraz - 1 * DZIEN).toISOString() })
  .eq("order_id", wyslane.id);

console.log(
  `Konto testowe gotowe: ${email}. Zamówienia: #${dostarczone.number}, #${wyslane.number}.`,
);

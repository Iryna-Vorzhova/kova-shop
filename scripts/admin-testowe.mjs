// Konto testowe admina do sprawdzania panelu i testów E2E (faza 8).
// Uruchom: node --env-file=.env.local scripts/admin-testowe.mjs
// Tworzy (albo odświeża) potwierdzone konto KOVA_E2E_ADMIN_EMAIL / KOVA_E2E_ADMIN_HASLO
// z .env.local i nadaje mu rolę admin (service role omija uprawnienia do kolumny role).
// Usunięcie: node --env-file=.env.local scripts/admin-testowe.mjs --usun

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const klucz = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.env.KOVA_E2E_ADMIN_EMAIL;
const haslo = process.env.KOVA_E2E_ADMIN_HASLO;
if (!url || !klucz || !email || !haslo) {
  console.error(
    "Brak NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, KOVA_E2E_ADMIN_EMAIL albo KOVA_E2E_ADMIN_HASLO.",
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
  if (konto) await db.auth.admin.deleteUser(konto.id);
  console.log("Usunięto konto testowe admina.");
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

const { error } = await db
  .from("profiles")
  .update({ role: "admin", first_name: "Admin", last_name: "Testowy" })
  .eq("id", konto.id);
if (error) throw error;

console.log(`Konto testowe admina gotowe: ${email}.`);

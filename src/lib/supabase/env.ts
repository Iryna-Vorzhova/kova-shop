// Publiczne zmienne Supabase (adres + klucz anon). Bezpieczne w przeglądarce — dostęp ogranicza RLS.

export function supabasePubliczny() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const klucz = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !klucz) {
    throw new Error(
      "Brak NEXT_PUBLIC_SUPABASE_URL albo NEXT_PUBLIC_SUPABASE_ANON_KEY (zob. .env.example).",
    );
  }
  return { url, klucz };
}

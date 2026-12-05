// Adres powrotu po logowaniu („dalej”). Tylko ścieżki w tym sklepie — nigdy inna domena
// („//zly.pl”, „https://…”, „/\zly.pl”), żeby link z maila nie przekierował na obcą stronę.

export const PO_ZALOGOWANIU = "/konto";

export function bezpiecznyAdres(dalej: unknown, domyslny = PO_ZALOGOWANIU): string {
  if (typeof dalej !== "string") return domyslny;
  const a = dalej.trim();
  if (!a.startsWith("/") || a.startsWith("//") || a.startsWith("/\\")) return domyslny;
  if (/[\u0000-\u001f]/.test(a)) return domyslny;
  if (a.startsWith("/auth/") || a === "/logowanie" || a === "/rejestracja") return domyslny;
  return a.slice(0, 500);
}

/** Publiczny adres zdjęcia profilowego (bucket „zdjecia-profilowe”). */
export function adresZdjeciaProfilowego(sciezka: string | null): string | undefined {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!sciezka || !url) return undefined;
  return `${url.replace(/\/+$/, "")}/storage/v1/object/public/zdjecia-profilowe/${sciezka}`;
}

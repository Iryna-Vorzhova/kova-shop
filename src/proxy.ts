import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Proxy (Next 16, dawniej middleware): odświeża sesję Supabase w ciasteczkach i chroni /konto.
// Działa tylko na adresach, które czytają sesję — reszta sklepu zostaje statyczna i szybka.
// Uprawnienia sprawdzamy też w samych stronach i przez RLS — proxy to tylko pierwsza linia.

export async function proxy(request: NextRequest) {
  let odpowiedz = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const klucz = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !klucz) return odpowiedz;

  const supabase = createServerClient(url, klucz, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (doUstawienia) => {
        for (const { name, value } of doUstawienia) request.cookies.set(name, value);
        odpowiedz = NextResponse.next({ request });
        for (const { name, value, options } of doUstawienia) {
          odpowiedz.cookies.set(name, value, options);
        }
      },
    },
  });

  // getClaims() weryfikuje token (i w razie potrzeby go odświeża) — nie ufamy samemu ciasteczku.
  const { data } = await supabase.auth.getClaims();
  const zalogowany = Boolean(data?.claims?.sub);

  const { pathname, search } = request.nextUrl;
  if (!zalogowany && pathname.startsWith("/konto")) {
    const cel = request.nextUrl.clone();
    cel.pathname = "/logowanie";
    cel.search = `?dalej=${encodeURIComponent(pathname + search)}`;
    const przekierowanie = NextResponse.redirect(cel);
    for (const c of odpowiedz.cookies.getAll()) przekierowanie.cookies.set(c);
    return przekierowanie;
  }
  return odpowiedz;
}

export const config = {
  matcher: [
    "/konto/:path*",
    "/konto",
    "/admin/:path*",
    "/admin",
    "/checkout/:path*",
    "/checkout",
    "/logowanie",
    "/rejestracja",
    "/reset-hasla/:path*",
    "/reset-hasla",
    "/zamowienie/:path*",
    "/pomoc/:path*",
    "/kontakt",
    "/regulamin",
    "/polityka-prywatnosci",
  ],
};

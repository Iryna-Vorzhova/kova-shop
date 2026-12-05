import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { bezpiecznyAdres } from "@/lib/konto/adresy";
import { klientSerwera } from "@/lib/supabase/serwer";

// Linki z maili Supabase (szablony w docs/maile-auth.md):
//   /auth/potwierdz?token_hash=…&type=signup|magiclink|recovery|email_change&dalej=/konto
// Weryfikacja na serwerze (verifyOtp) ustawia sesję w ciasteczkach. Obsługujemy też ?code= (PKCE).
// Reset hasła zawsze kończy się na /reset-hasla/nowe. Zły albo zużyty link → /logowanie?blad=link.

const TYPY: EmailOtpType[] = ["signup", "magiclink", "recovery", "email_change", "email", "invite"];

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const typ = searchParams.get("type") as EmailOtpType | null;
  const kod = searchParams.get("code");
  const supabase = await klientSerwera();

  let blad = true;
  if (tokenHash && typ && TYPY.includes(typ)) {
    const { error } = await supabase.auth.verifyOtp({ type: typ, token_hash: tokenHash });
    blad = Boolean(error);
  } else if (kod) {
    const { error } = await supabase.auth.exchangeCodeForSession(kod);
    blad = Boolean(error);
  }

  if (blad) return NextResponse.redirect(new URL("/logowanie?blad=link", origin));
  const cel = typ === "recovery" ? "/reset-hasla/nowe" : bezpiecznyAdres(searchParams.get("dalej"));
  return NextResponse.redirect(new URL(cel, origin));
}

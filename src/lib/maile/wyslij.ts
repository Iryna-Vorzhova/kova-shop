import "server-only";

import { Resend } from "resend";
import { pobierzZamowienie } from "@/lib/zamowienia/odczyt";
import { MailPotwierdzenia } from "./Potwierdzenie";

// Maile przez Resend w trybie testowym (decyzja K). RESEND_API_KEY tylko na serwerze.
// Bez klucza mail się nie wysyła (log) — zamówienie i tak przechodzi.
// Tryb testowy Resend: bez zweryfikowanej domeny mail dojdzie tylko na adres właściciela konta Resend.

const NADAWCA_TESTOWY = "KOVA <onboarding@resend.dev>";

export async function wyslijPotwierdzenie(idZamowienia: string) {
  const klucz = process.env.RESEND_API_KEY;
  if (!klucz) {
    console.warn("Brak RESEND_API_KEY — potwierdzenie zamówienia nie zostało wysłane.");
    return;
  }
  const z = await pobierzZamowienie(idZamowienia);
  if (!z) return;

  const adresStrony = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/+$/,
    "",
  );
  const { error } = await new Resend(klucz).emails.send(
    {
      from: process.env.EMAIL_FROM || NADAWCA_TESTOWY,
      to: z.email,
      subject: `Zamówienie #${z.numer} — dziękujemy`,
      react: MailPotwierdzenia({ z, adresStrony }),
    },
    { idempotencyKey: `potwierdzenie-${z.id}` },
  );
  if (error) throw new Error(`Resend: ${error.message}`);
}

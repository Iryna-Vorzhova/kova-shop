import "server-only";

import { Resend } from "resend";
import { formatujCene } from "@/lib/cena";
import { etykietaDnia } from "@/lib/konto/wymiana";

// Mail „Zgłaszasz wymianę — dostajesz maila z potwierdzeniem” (Figma „Wymiana wagi”, oś „Co dalej”).
// Figma nie ma treści maila — teksty robocze, z tych samych zdań co ekran (do akceptacji w PR).
// Bez RESEND_API_KEY mail się nie wysyła (log) — wymiana i tak jest zapisana.

const NADAWCA_TESTOWY = "KOVA <onboarding@resend.dev>";

export async function wyslijPotwierdzenieWymiany(d: {
  email: string;
  numer: string;
  stara: number;
  nowa: number;
  /** RRRR-MM-DD */
  dzien: string;
  roznica: number;
}) {
  const klucz = process.env.RESEND_API_KEY;
  if (!klucz) {
    console.warn("Brak RESEND_API_KEY — potwierdzenie wymiany nie zostało wysłane.");
    return;
  }
  const odbior = etykietaDnia(new Date(`${d.dzien}T00:00:00Z`));
  const roznica =
    d.roznica > 0
      ? `Zwrócimy ci ${formatujCene(d.roznica)} różnicy na kartę, z której płacisz.`
      : d.roznica < 0
        ? `Dopłata: ${formatujCene(-d.roznica)}. Link do płatności wyślemy osobnym mailem.`
        : "Bez dopłaty.";
  const tekst = [
    `Zgłoszenie wymiany do zamówienia #${d.numer} jest przyjęte.`,
    "",
    `Jutro: ${d.nowa} kg jedzie do ciebie kurierem. Gratis.`,
    `${odbior}: kurier odbiera ${d.stara} kg. Zapakuj ją w karton, w którym przyszła. Etykietę przyniesie kurier.`,
    "",
    roznica,
    "",
    "KOVA — projekt demonstracyjny.",
  ].join("\n");

  const { error } = await new Resend(klucz).emails.send({
    from: process.env.EMAIL_FROM || NADAWCA_TESTOWY,
    to: d.email,
    subject: `Wymiana wagi — zamówienie #${d.numer}`,
    text: tekst,
  });
  if (error) throw new Error(`Resend: ${error.message}`);
}

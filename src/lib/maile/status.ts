import "server-only";

import { Resend } from "resend";

// Maile po zmianie w panelu admina: status zamówienia i status wymiany.
// Figma mówi tylko „Klient widzi zmianę od razu w »Moje konto« i dostaje maila” — treści robocze
// (do akceptacji w PR). Bez RESEND_API_KEY mail się nie wysyła (log) — zmiana i tak jest zapisana.

const NADAWCA_TESTOWY = "KOVA <onboarding@resend.dev>";
const STOPKA = ["", "KOVA — projekt demonstracyjny."];

function adresStrony() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

async function wyslij(do_: string, temat: string, linie: string[], klucz: string) {
  const resend = process.env.RESEND_API_KEY;
  if (!resend) {
    console.warn(`Brak RESEND_API_KEY — mail „${temat}” nie został wysłany.`);
    return;
  }
  const { error } = await new Resend(resend).emails.send(
    {
      from: process.env.EMAIL_FROM || NADAWCA_TESTOWY,
      to: do_,
      subject: temat,
      text: [...linie, ...STOPKA].join("\n"),
    },
    { idempotencyKey: klucz },
  );
  if (error) throw new Error(`Resend: ${error.message}`);
}

export type StatusMaila = "spakowane" | "wyslane" | "dostarczone";

/** Teksty maili o statusie — czyste, testowane. */
export function trescStatusu(
  status: StatusMaila,
  d: { numer: string; sledzenie: string | null; konto: boolean },
): { temat: string; linie: string[] } {
  const gdzie = d.konto
    ? `Szczegóły widzisz w Moim koncie: ${adresStrony()}/konto/zamowienia/${d.numer}`
    : null;
  switch (status) {
    case "spakowane":
      return {
        temat: `Zamówienie #${d.numer} jest spakowane`,
        linie: [`Zamówienie #${d.numer} jest spakowane i czeka na kuriera.`, gdzie].filter(
          (l): l is string => l !== null,
        ),
      };
    case "wyslane":
      return {
        temat: `Zamówienie #${d.numer} jest w drodze`,
        linie: [
          `Zamówienie #${d.numer} jest w drodze.`,
          d.sledzenie ? `Śledź paczkę: ${d.sledzenie}` : null,
          gdzie,
        ].filter((l): l is string => l !== null),
      };
    case "dostarczone":
      return {
        temat: `Zamówienie #${d.numer} dotarło`,
        linie: [
          `Zamówienie #${d.numer} jest dostarczone. Dobrego treningu.`,
          "Masz 30 dni na darmową wymianę wagi.",
          gdzie,
        ].filter((l): l is string => l !== null),
      };
  }
}

export async function wyslijZmianeStatusu(
  status: StatusMaila,
  d: { id: string; email: string; numer: string; sledzenie: string | null; konto: boolean },
) {
  const { temat, linie } = trescStatusu(status, d);
  await wyslij(d.email, temat, linie, `status-${d.id}-${status}`);
}

export type ZmianaWymiany = "nowa_wyslana" | "zakonczona" | "anulowana";

export function trescWymiany(
  zmiana: ZmianaWymiany,
  d: { numer: string; nowa: number | null; stara: number | null },
): { temat: string; linie: string[] } {
  const nowa = d.nowa ? `${d.nowa} kg` : "Nowa waga";
  const stara = d.stara ? `${d.stara} kg` : "obecną wagę";
  switch (zmiana) {
    case "nowa_wyslana":
      return {
        temat: `Wymiana wagi — ${nowa} jest w drodze`,
        linie: [
          `${nowa} z wymiany do zamówienia #${d.numer} jest w drodze.`,
          `Kurier odbierze ${stara} w dniu, który wybrano przy zgłoszeniu.`,
        ],
      };
    case "zakonczona":
      return {
        temat: `Wymiana wagi — zamówienie #${d.numer} zakończona`,
        linie: [`Dostaliśmy ${stara}. Wymiana do zamówienia #${d.numer} jest zakończona.`],
      };
    case "anulowana":
      return {
        temat: `Wymiana wagi — zamówienie #${d.numer} anulowana`,
        linie: [
          `Wymiana wagi do zamówienia #${d.numer} jest anulowana.`,
          "Jeśli to pomyłka, odpisz na tego maila.",
        ],
      };
  }
}

export async function wyslijZmianeWymiany(
  zmiana: ZmianaWymiany,
  d: { id: string; email: string; numer: string; nowa: number | null; stara: number | null },
) {
  const { temat, linie } = trescWymiany(zmiana, d);
  await wyslij(d.email, temat, linie, `wymiana-${d.id}-${zmiana}`);
}

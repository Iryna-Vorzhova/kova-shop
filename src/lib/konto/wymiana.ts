import { dodajDniRobocze, dzienWPolsce } from "@/lib/kasa/dostawa";

// Wymiana wagi (Figma „Wymiana wagi — Ślady” 1103:11386): 30 dni od dostawy, nową wagę wysyłamy
// od razu („Jutro”), kurier odbiera obecną w jeden z 4 dni roboczych po wysyłce nowej.

export const DNI_NA_WYMIANE = 30;
const DZIEN_MS = 24 * 60 * 60 * 1000;
const SKROTY_DNI = ["Nd", "Pon", "Wt", "Śr", "Czw", "Pt", "Sob"];

/** Ile dni zostało na wymianę (0 = już po terminie). Liczymy dni kalendarzowe w Polsce. */
export function zostaloDni(dostarczono: Date, teraz: Date): number {
  const minelo = Math.round(
    (dzienWPolsce(teraz).getTime() - dzienWPolsce(dostarczono).getTime()) / DZIEN_MS,
  );
  return Math.max(0, DNI_NA_WYMIANE - minelo);
}

/** „Wt 8.12” — etykieta dnia odbioru (UTC-północ dnia w Polsce). */
export function etykietaDnia(dzien: Date): string {
  return `${SKROTY_DNI[dzien.getUTCDay()]} ${dzien.getUTCDate()}.${dzien.getUTCMonth() + 1}`;
}

/** RRRR-MM-DD (wartość pola i kolumny pickup_date). */
export function dataDnia(dzien: Date): string {
  return dzien.toISOString().slice(0, 10);
}

/** 4 dni robocze odbioru: od pierwszego dnia roboczego po jutrze (jutro wyjeżdża nowa waga). */
export function dniOdbioru(teraz: Date, ile = 4): Date[] {
  const jutro = new Date(dzienWPolsce(teraz).getTime() + DZIEN_MS);
  const dni: Date[] = [];
  let dzien = jutro;
  for (let i = 0; i < ile; i += 1) {
    dzien = dodajDniRobocze(dzien, 1);
    dni.push(dzien);
  }
  return dni;
}

/**
 * Notka pod wyborem wagi. > 0 — zwrot (tekst z Figmy), < 0 — dopłata, 0 — bez różnicy
 * (dwa ostatnie robocze: Figma ich nie ma).
 */
export function notkaRoznicy(waga: number, roznica: number, cena: (gr: number) => string): string {
  if (roznica > 0)
    return `Za ${waga} kg zwrócimy ci ${cena(roznica)} różnicy na kartę, z której płacisz.`;
  if (roznica < 0)
    return `Za ${waga} kg dopłacisz ${cena(-roznica)}. Link do płatności wyślemy mailem.`;
  return `${waga} kg kosztuje tyle samo — bez dopłaty.`;
}

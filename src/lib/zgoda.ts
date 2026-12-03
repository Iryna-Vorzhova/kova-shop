// Zgoda na pliki cookie analityki. Bez zgody nie ładujemy żadnej analityki.
// Zapis w ciasteczku pierwszej strony (rok), zmiana ogłaszana zdarzeniem „kova:zgoda”.

export const CIASTECZKO_ZGODY = "kova_zgoda";
export type Zgoda = "analityka" | "odrzucona";

export function odczytajZgode(ciasteczka: string): Zgoda | null {
  const wartosc = ciasteczka
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${CIASTECZKO_ZGODY}=`))
    ?.slice(CIASTECZKO_ZGODY.length + 1);
  return wartosc === "analityka" || wartosc === "odrzucona" ? wartosc : null;
}

export function zapiszZgode(zgoda: Zgoda) {
  const rok = 60 * 60 * 24 * 365;
  const bezpieczne = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CIASTECZKO_ZGODY}=${zgoda}; Max-Age=${rok}; Path=/; SameSite=Lax${bezpieczne}`;
  window.dispatchEvent(new CustomEvent<Zgoda>("kova:zgoda", { detail: zgoda }));
}

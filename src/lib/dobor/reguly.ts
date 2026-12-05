import { WAGI, type Odpowiedzi, type Waga, type WynikDoboru } from "./pytania";

// Zapasowe reguły doboru wagi (decyzja J): gdy Claude API nie odpowie, odmówi, zwróci zły JSON
// albo minie limit zapytań. Uzasadnienia — szkic do akceptacji (w Figmie jest tylko tekst dla 12 kg).

const BAZA: Record<Odpowiedzi["doswiadczenie"], number> = {
  zadne: 0, // 8 kg
  proby: 1, // 12 kg
  podstawy: 2, // 16 kg
  regularnie: 3, // 20 kg
};

export function wagaZRegul(o: Pick<Odpowiedzi, "czestotliwosc" | "doswiadczenie" | "cel">): Waga {
  let stopien = BAZA[o.doswiadczenie];
  if (o.czestotliwosc === "wcale") stopien -= 1;
  if (o.czestotliwosc === "codziennie" && o.doswiadczenie === "regularnie") stopien += 1;
  if (o.cel === "powrot") stopien -= 1;
  if (o.cel === "sport" && BAZA[o.doswiadczenie] >= BAZA.podstawy) stopien += 1;
  return WAGI[Math.min(Math.max(stopien, 0), WAGI.length - 1)];
}

export const UZASADNIENIA_REGUL: Record<Waga, string> = {
  8: "Zaczynasz spokojnie i to dobry plan. 8 kg pozwoli nauczyć się ruchów i wzmocnić chwyt, zanim dodasz ciężaru.",
  12: "Ruch nie jest ci obcy, ale kettlebell to jeszcze nowość. 12 kg jest na tyle lekkie, żeby dobrze nauczyć się swingu, i na tyle ciężkie, że nie wyrośniesz z niego po miesiącu.",
  16: "Znasz już podstawy, więc możesz zacząć od wagi, która zostanie z tobą na długo. Swingi, tureckie wstawanie, wyciskania — 16 kg sprawdzi się we wszystkim.",
  20: "Kettlebell to dla ciebie codzienność. 20 kg da miejsce na postęp w cięższych swingach, przysiadach i martwym ciągu.",
  24: "Trenujesz prawie codziennie i dobrze znasz technikę. 24 kg to waga na ciężkie swingi i mocne treningi siłowe.",
};

export function wynikZRegul(o: Odpowiedzi): WynikDoboru {
  const waga = wagaZRegul(o);
  return { waga, uzasadnienie: UZASADNIENIA_REGUL[waga], zrodlo: "reguly" };
}

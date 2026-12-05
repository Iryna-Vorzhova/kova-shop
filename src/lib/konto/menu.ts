import "server-only";

import type { DaneMenuKonta } from "@/components/konto/MenuKonta";
import { adresZdjeciaProfilowego } from "./adresy";
import { inicjaly, type Uzytkownik } from "./sesja";

/** Dane powitania i menu konta (bez nazwiska, telefonu i adresu — te nie idą do przeglądarki). */
export function daneMenuKonta(u: Uzytkownik): DaneMenuKonta {
  return {
    imie: u.imie,
    email: u.email,
    inicjaly: inicjaly(u),
    zdjecie: adresZdjeciaProfilowego(u.zdjecie),
    admin: u.admin,
  };
}

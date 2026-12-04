import { Opinie } from "@/components/home/Opinie";
import { pobierzOpinie, podsumowanieOpinii, type Opinia } from "@/lib/katalog";

// Figma: „Bento — Opinie” na PDP (1061:3842 / 1062:4023) i PDP zestawu (1112:14367 / 1112:14730).
// Nagłówek: średnia i liczba opinii TEGO produktu (decyzja H). Opinie: własne produktu.
// Gdy produkt ma mniej niż 3 własne opinie — Figma PDP 16 kg pokazuje te same 3 opinie co Home
// (Kasia W. przy Starterze, Michał K. przy 16 kg, Andrzej P. przy 12 kg), więc wtedy bierzemy
// ogólne opinie sklepu (wyróżniona pierwsza), a gdy produkt nie ma też oceny — średnią sklepu.
// Wyróżniona: z flagą featured, a bez niej — najdłuższa do ok. 180 znaków (kartka „Opinie” 969:2302).

const ILE = 3;

function zWyrozniona(opinie: Opinia[]): Opinia[] {
  if (opinie.some((o) => o.wyrozniona)) return opinie;
  const kandydaci = opinie.filter((o) => o.tresc.length <= 180);
  const najdluzsza = kandydaci.reduce<Opinia | undefined>(
    (max, o) => (!max || o.tresc.length > max.tresc.length ? o : max),
    undefined,
  );
  if (!najdluzsza) return opinie;
  return [najdluzsza, ...opinie.filter((o) => o !== najdluzsza)];
}

export async function OpinieProduktu({
  slug,
  ocena,
  liczbaOpinii,
  etykieta = "Opinie",
}: {
  slug: string;
  ocena: number | null;
  liczbaOpinii: number;
  etykieta?: string;
}) {
  const wlasne = await pobierzOpinie({ produkt: slug, limit: ILE });
  const opinie = wlasne.length >= ILE ? zWyrozniona(wlasne) : await pobierzOpinie({ limit: ILE });
  if (opinie.length === 0) return null;

  const podsumowanie =
    ocena !== null && liczbaOpinii > 0
      ? { srednia: ocena, liczba: liczbaOpinii }
      : await podsumowanieOpinii();

  return (
    <Opinie
      etykieta={etykieta}
      opinie={opinie}
      podsumowanie={podsumowanie}
      link={{ tekst: "Wszystkie opinie", href: "/#opinie" }}
    />
  );
}

import type { NazwaIkony } from "@/components/ikony/Ikona";
import { KartaObietnicy } from "@/components/produkt/KartaObietnicy";

// Figma: „Gwarancje” pod siatką Sklepu (desktop 1052:4306, mobile 1054:3692).
// 3 karty obietnic w rzędzie (280), na mobile w kolumnie (232). Teksty z ramki Sklepu.

const OBIETNICE: { tytul: string; tekst: string; ikona: NazwaIkony }[] = [
  {
    tytul: "Dożywotnia gwarancja",
    tekst: "Pęknie odlew? Wymienimy. Bez limitu czasu.",
    ikona: "all_inclusive",
  },
  {
    tytul: "Wymiana wagi w 30 dni",
    tekst: "Za lekki albo za ciężki? Wymienimy za darmo.",
    ikona: "sync_alt",
  },
  {
    tytul: "Darmowa dostawa i zwrot",
    tekst: "Płacimy za ciężką paczkę w obie strony.",
    ikona: "local_shipping",
  },
];

export function Gwarancje() {
  return (
    <section aria-label="Gwarancje">
      <ul className="grid gap-s md:grid-cols-3">
        {OBIETNICE.map((o, i) => (
          <li key={o.tytul}>
            <KartaObietnicy
              numer={String(i + 1).padStart(2, "0")}
              tytul={o.tytul}
              tekst={o.tekst}
              ikona={o.ikona}
              className="aspect-auto h-58 max-w-none md:h-70"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

import { KafelZdjecia } from "@/components/o-marce/KafelZdjecia";
import { PodpisZdjecia } from "@/components/o-marce/PodpisZdjecia";
import { LinkTekstowy } from "@/components/nawigacja/LinkTekstowy";
import { KafelProduktu } from "@/components/produkt/KafelProduktu";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { kafleWedlug, type KafelProduktuDane } from "@/lib/katalog";

// Figma: 🎨UI → „404 — Desktop — Ślady” (1108:13837, treść 1108:13842)
// i „404 — Mobile — Ślady” (1108:14012). Teksty 1:1 z Figmy; produkty z bazy.

const BESTSELLERY = ["kova-kettlebell-16", "kova-kettlebell-12", "performance"];

/** Etykiety kafli z ramki 404 (różnią się od plakietek w bazie). */
const NAGLOWKI: Record<string, string> = {
  "kova-kettlebell-16": "Najlepszy wybór",
  "kova-kettlebell-12": "Pierwszy kettle",
  performance: "Najpopularniejszy zestaw",
};

/** „1 wykończenie”, „3 wykończenia”, „5 wykończeń”. */
export function liczbaWykonczen(n: number) {
  const reszta10 = n % 10;
  const reszta100 = n % 100;
  if (n === 1) return "1 wykończenie";
  if (reszta10 >= 2 && reszta10 <= 4 && (reszta100 < 12 || reszta100 > 14))
    return `${n} wykończenia`;
  return `${n} wykończeń`;
}

/** Opis pod nazwą: kettlebell — liczba wykończeń, zestaw — skład (np. „16 + 20 kg”). */
function opisKafla(k: KafelProduktuDane) {
  return k.rodzaj === "zestaw" && k.sklad ? k.sklad : liczbaWykonczen(k.wykonczenia);
}

async function pobierzBestsellery() {
  try {
    return await kafleWedlug(BESTSELLERY);
  } catch {
    // Strona 404 ma działać także bez bazy — wtedy bez sekcji produktów.
    return [];
  }
}

export async function Strona404() {
  const produkty = (await pobierzBestsellery()).filter((k) => k.kafel);

  return (
    <div className="mt-s flex flex-col gap-s px-s pt-section pb-4xl">
      {/* Bento — 404 */}
      <div className="flex flex-col gap-s md:flex-row">
        <div className="flex flex-1 flex-col justify-end gap-xl rounded-tile bg-surface-card px-l pt-4xl pb-xl md:px-3xl md:pt-24 md:pb-3xl">
          <p className="type-label text-action-primary">Błąd 404</p>
          <h1 className="type-h1 text-text-primary">
            Nic tu nie ma. <span className="text-text-muted">Nawet kettlebella.</span>
          </h1>
          <p className="type-body-l text-text-secondary">
            Link może być stary albo z literówką. Wracajmy na trasę.
          </p>
          <div className="flex flex-col items-start gap-l md:flex-row md:items-center">
            <ButtonSplit href="/sklep" pelnaSzerokosc className="md:w-auto">
              Wróć do sklepu
            </ButtonSplit>
            <LinkTekstowy href="/dobierz-wage">Dobierz wagę →</LinkTekstowy>
          </div>
        </div>
        <KafelZdjecia
          src="/zdjecia/404/kettlebell-8-kg.webp"
          alt="Kettlebell 8 kg na czarnym tle"
          sizes="(min-width: 768px) 560px, 100vw"
          className="h-80 p-l md:h-160 md:w-140 md:shrink-0"
        >
          <PodpisZdjecia>8 kg · zgubiona strona · 404</PodpisZdjecia>
        </KafelZdjecia>
      </div>

      {produkty.length > 0 && (
        <section aria-labelledby="bestsellery" className="flex flex-col gap-s">
          <div className="rounded-tile bg-surface-card px-l pt-2xl pb-l md:pb-xl">
            <h2 id="bestsellery" className="type-h2 text-text-primary">
              A tymczasem — <span className="text-text-muted">to ludzie kupują najczęściej.</span>
            </h2>
          </div>
          <ul className="grid gap-s md:grid-cols-3">
            {produkty.map((k) => (
              <li key={k.slug}>
                <KafelProduktu
                  href={k.href}
                  src={k.kafel!.src}
                  alt={k.kafel!.alt}
                  naglowek={NAGLOWKI[k.slug] ?? k.plakietka ?? ""}
                  nazwa={k.nazwa}
                  material={opisKafla(k)}
                  ocena={k.ocena ?? 0}
                  cena={k.cena}
                  sizes="(min-width: 768px) 472px, 100vw"
                  className="h-110! md:h-140!"
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

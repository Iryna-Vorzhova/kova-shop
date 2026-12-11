import type { NazwaIkony } from "@/components/ikony/Ikona";
import { KartaObietnicy } from "@/components/produkt/KartaObietnicy";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { ParallaxImage } from "@/components/ui/ParallaxImage";
import { cn } from "@/lib/cn";
import { CzteryObietniceWejscie } from "./CzteryObietniceWejscie";

// Figma: 🎨UI → „Bento — Cztery obietnice (sticky + karty)” (desktop 959:2268, mobile 1041:3314),
// kartka 959:2327. Desktop: lewy kafel sticky (top 88 = pod przyklejoną nawigacją, decyzja
// w docs/decyzje.md; Figma: top 8), w prawym kaflu zdjęcie przypięte (sticky)
// i 4 karty przewijające się nad nim na przemian przy lewej i prawej krawędzi.
// Mobile: bez sticky — tytuł na górze, karty w kolumnie na zdjęciu (jak w ramce mobile).
// Treść obietnic na sztywno (rzadko się zmienia — kartka).

const OBIETNICE: { tytul: string; tekst: string; ikona: NazwaIkony }[] = [
  {
    tytul: "Dożywotnia gwarancja",
    tekst: "Pęknie odlew? Wymienimy. Bez limitu czasu i bez dyskusji.",
    ikona: "all_inclusive",
  },
  {
    tytul: "Gwarancja dobrej wagi",
    tekst: "Waga nie pasuje? Wymienisz ją na inną za darmo w ciągu 30 dni od dostawy.",
    ikona: "sync_alt",
  },
  {
    tytul: "Plan „Pierwsze 30 dni”",
    tekst: "12 gotowych treningów po 20 minut. W cenie kettlebella, w twoim koncie.",
    ikona: "calendar_month",
  },
  {
    tytul: "Darmowa dostawa i zwrot",
    tekst: "Płacimy za ciężką paczkę w obie strony.",
    ikona: "local_shipping",
  },
];

export function CzteryObietnice() {
  return (
    <section
      aria-labelledby="obietnice-tytul"
      className="flex flex-col gap-s px-s pb-s md:grid md:grid-cols-2 md:items-start xl:grid-cols-[640px_1fr]"
    >
      {/* Kafel — tytuł (sticky) */}
      <div className="flex flex-col items-start gap-xl rounded-tile bg-surface-card p-3xl md:sticky md:top-22 md:h-[calc(100svh-96px)]">
        <p className="type-label text-text-secondary">Co dostajesz w cenie</p>
        <h2 id="obietnice-tytul" className="flex flex-col type-h1">
          <span className="text-text-primary">Kupujesz raz.</span>
          <span className="text-text-muted">Reszta jest na nas.</span>
        </h2>
        <p className="type-body-l text-text-secondary">
          Kettlebell ma ci służyć latami. Jeśli coś pęknie, waga okaże się za lekka albo nie wiesz,
          od czego zacząć — załatwiamy to szybko i bez papierologii.
        </p>
        <ButtonSplit href="/pomoc/gwarancja" wariant="ciemny">
          Jak działają gwarancje
        </ButtonSplit>
      </div>

      {/* Kafel — zdjęcie + karty (overflow-clip, żeby sticky w środku działało) */}
      <div className="relative isolate overflow-clip rounded-tile bg-surface-inverse">
        <div className="absolute inset-0 -z-10 md:sticky md:inset-auto md:top-22 md:h-[calc(100svh-96px)]">
          <ParallaxImage
            src="/zdjecia/home/obietnice-zeliwo.webp"
            alt="Żeliwny kettlebell 16 kg z bliska, napis 16 kg na odlewie"
            sizes="(min-width: 768px) 55vw, 100vw"
            className="size-full"
          />
        </div>
        <ul className="flex flex-col gap-s px-l pt-l pb-4xl md:-mt-[calc(100svh-16px)] md:gap-6 md:pt-30 md:pb-32">
          {OBIETNICE.map((o, i) => (
            <CzteryObietniceWejscie
              key={o.tytul}
              className={cn("w-full md:max-w-94", i % 2 === 0 ? "md:self-start" : "md:self-end")}
            >
              <KartaObietnicy
                numer={String(i + 1).padStart(2, "0")}
                tytul={o.tytul}
                tekst={o.tekst}
                ikona={o.ikona}
                className="max-md:aspect-auto max-md:min-h-64 max-md:max-w-none"
              />
            </CzteryObietniceWejscie>
          ))}
        </ul>
        <p className="absolute bottom-m left-m flex items-center gap-s rounded-pill px-m py-s type-label whitespace-nowrap text-text-on-image glass md:bottom-l md:left-l">
          <span aria-hidden className="size-2 shrink-0 rounded-pill bg-action-primary" />
          16 kg · Żeliwo z bliska
        </p>
      </div>
    </section>
  );
}

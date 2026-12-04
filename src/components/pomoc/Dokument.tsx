import { LinkTekstowy } from "@/components/nawigacja/LinkTekstowy";
import { KafelTresci, type SekcjaTresci } from "./KafelTresci";

// Figma: „Bento — dokument” (Polityka prywatności, Regulamin): „Kafel — spis treści” 280 px
// (Label + Linki tekstowe do kotwic) i „Kafel — treść” z sekcjami. Mobile: spis nad treścią.

type Sekcja = SekcjaTresci & { id: string; wSpisie: string };

export function Dokument({
  sekcje,
  zobaczTez,
}: {
  sekcje: Sekcja[];
  zobaczTez: { href: string; etykieta: string };
}) {
  return (
    <div className="flex flex-col gap-s md:flex-row md:items-start">
      <nav
        aria-labelledby="spis-tresci"
        className="flex flex-col items-start gap-s rounded-tile bg-surface-card px-l py-xl md:w-[280px] md:shrink-0 md:p-xl"
      >
        <h2 id="spis-tresci" className="type-label text-text-secondary">
          Spis treści
        </h2>
        <ol className="flex flex-col items-start">
          {sekcje.map((s) => (
            <li key={s.id}>
              <LinkTekstowy href={`#${s.id}`}>{s.wSpisie}</LinkTekstowy>
            </li>
          ))}
        </ol>
      </nav>
      <KafelTresci
        sekcje={sekcje}
        stopka={<LinkTekstowy href={zobaczTez.href}>{zobaczTez.etykieta}</LinkTekstowy>}
        className="flex-1"
      />
    </div>
  );
}

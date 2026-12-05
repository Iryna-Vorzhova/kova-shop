import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { LinkTekstowy } from "@/components/nawigacja/LinkTekstowy";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { formatujCene } from "@/lib/cena";
import { CIASTECZKO_WYNIKU, parsujWynik, wagiDoPorownania, type Waga } from "@/lib/dobor/pytania";
import { pobierzProdukt, type Produkt } from "@/lib/produkt";
import { DodajWage } from "./DodajWage";

// Figma: 🎨UI → „Dobór wagi — 6 Wynik — Ślady” (desktop 1065:4381, mobile 1065:4687).
// Wynik z ciasteczka (decyzja J); ceny, zdjęcie i wariant do koszyka z bazy.

const slug = (waga: Waga) => `kova-kettlebell-${waga}`;

/** Wariant do „Dodaj do koszyka”: pierwszy dostępny (kolejność z bazy), inaczej pierwszy. */
function wariantDomyslny(p: Produkt) {
  return p.warianty.find((w) => w.stan > 0) ?? p.warianty[0] ?? null;
}

function najnizszaCena(p: Produkt) {
  return Math.min(...p.warianty.map((w) => w.cena));
}

export async function WynikDoboru() {
  const wynik = parsujWynik((await cookies()).get(CIASTECZKO_WYNIKU)?.value);
  if (!wynik) redirect("/dobierz-wage");

  const { lzejsza, ciezsza } = wagiDoPorownania(wynik.waga);
  const [produkt, produktLzejszy, produktCiezszy] = await Promise.all([
    pobierzProdukt(slug(wynik.waga)),
    lzejsza ? pobierzProdukt(slug(lzejsza)) : null,
    ciezsza ? pobierzProdukt(slug(ciezsza)) : null,
  ]);
  if (!produkt) redirect("/dobierz-wage");

  const wariant = wariantDomyslny(produkt);
  const zdjecie =
    produkt.zdjecia.find(
      (z) => !wariant || !z.wykonczenie || z.wykonczenie === wariant.wykonczenie,
    ) ?? produkt.zdjecia[0];
  const kg = `${wynik.waga} kg`;

  const porownanie = [
    produktLzejszy && lzejsza
      ? { waga: lzejsza, opis: "łatwiejszy start", produkt: produktLzejszy }
      : null,
    produktCiezszy && ciezsza
      ? { waga: ciezsza, opis: "gdy swing będzie pewny", produkt: produktCiezszy }
      : null,
  ].filter((x) => x !== null);

  return (
    <div className="flex flex-col gap-s px-s md:flex-row">
      <div className="relative h-[340px] overflow-clip rounded-tile bg-surface-inverse md:h-auto md:min-h-[720px] md:flex-1">
        {zdjecie && (
          <Image
            src={zdjecie.src}
            alt={zdjecie.alt ?? ""}
            fill
            priority
            sizes="(min-width: 768px) calc(100vw - 648px), 100vw"
            className="object-cover"
          />
        )}
      </div>

      <section
        aria-labelledby="wynik-naglowek"
        className="flex flex-col gap-xl rounded-tile bg-surface-card px-l pt-xl pb-xl md:w-[624px] md:shrink-0 md:px-2xl md:pt-[128px] md:pb-2xl"
      >
        <div className="flex flex-col gap-m">
          <p className="type-label text-text-accent">Twoja waga</p>
          <h1 id="wynik-naglowek" className="type-h1 text-text-primary">
            Wybierz {kg}. <span className="text-text-muted">Będzie w sam raz.</span>
          </h1>
        </div>

        <div className="flex flex-col gap-s rounded-control bg-surface-page p-l">
          <h2 className="type-label text-text-secondary">Dlaczego {kg}</h2>
          <p className="type-body text-text-primary">{wynik.uzasadnienie}</p>
        </div>

        <div className="flex flex-col gap-s md:flex-row md:items-start">
          {wariant && (
            <DodajWage
              wariant={wariant.id}
              etykieta={`Dodaj ${kg} do koszyka · ${formatujCene(wariant.cena)}`}
              niedostepny={wariant.stan <= 0}
            />
          )}
          <ButtonSplit href={produkt.href} wariant="secondary" pelnaSzerokosc className="md:w-auto">
            Zobacz {kg}
          </ButtonSplit>
        </div>

        <p className="type-body-s text-text-primary">
          Nie trafiliśmy? Wymienisz wagę za darmo w 30 dni.
        </p>

        {porownanie.length > 0 && (
          <div className="flex flex-col gap-s border-t border-border-default pt-l">
            <h2 className="type-label text-text-secondary">Dla porównania</h2>
            <ul className="flex flex-col">
              {porownanie.map((p) => (
                <li key={p.waga} className="flex items-center justify-between gap-m py-s">
                  <div className="flex flex-col md:flex-row md:items-baseline md:gap-m">
                    <span className="type-h4 text-text-primary">{p.waga} kg</span>
                    <span className="type-body-s text-text-secondary">
                      {p.opis} · {formatujCene(najnizszaCena(p.produkt))}
                    </span>
                  </div>
                  <LinkTekstowy href={p.produkt.href} aria-label={`Zobacz ${p.waga} kg`}>
                    Zobacz →
                  </LinkTekstowy>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-col gap-s border-t border-border-default pt-l">
          <p className="type-body-s text-text-secondary">
            To podpowiedź, nie porada medyczna. Jeśli wracasz po kontuzji, zapytaj najpierw
            fizjoterapeutę.
          </p>
          <Link
            href="/dobierz-wage"
            className="self-start py-s type-label text-text-primary underline underline-offset-4 transition-colors duration-200 hover:text-text-accent hover:no-underline"
          >
            ↺ Zacznij od nowa
          </Link>
        </div>
      </section>
    </div>
  );
}

export function WynikDoboruSzkielet() {
  return (
    <div aria-hidden className="flex flex-col gap-s px-s md:flex-row">
      <div className="h-[340px] rounded-tile bg-surface-card md:h-[720px] md:flex-1" />
      <div className="h-[720px] rounded-tile bg-surface-card md:w-[624px]" />
    </div>
  );
}

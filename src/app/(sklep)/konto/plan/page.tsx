import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { TytulKafla } from "@/components/konto/ZamowieniaKonta";
import { TreningKafel } from "@/components/procesy/TreningKafel";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { ukonczTrening } from "@/lib/akcje/moje-konto";
import { LICZBA_TRENINGOW, postepPlanu } from "@/lib/konto/plan";
import { wymagajUzytkownika } from "@/lib/konto/sesja";
import { planTreningow, ukonczoneTreningi, type Trening } from "@/lib/konto/zamowienia";

// Figma: „Mój plan 30 dni — Ślady” (1103:11835 / mobile 1103:12087).
// Treść treningów z tabeli training_plan (seed: na razie tylko trening 6 ma opis z Figmy).
// „Zacznij trening” zapisuje dzisiejszy trening jako ukończony i otwiera kolejny (praca robocza —
// Figma nie ma ekranu samego treningu, pytanie w PR).

export const metadata: Metadata = { title: "Mój plan 30 dni", robots: { index: false } };

function rundy(n: number) {
  const r10 = n % 10;
  const r100 = n % 100;
  if (n === 1) return "1 runda";
  if (r10 >= 2 && r10 <= 4 && (r100 < 12 || r100 > 14)) return `${n} rundy`;
  return `${n} rund`;
}

function KafelDzis({ t, numer }: { t: Trening | undefined; numer: number }) {
  const minuty = t?.minuty;
  const drugie = [minuty ? `${minuty} minut` : null, t?.rundy ? rundy(t.rundy) : null]
    .filter(Boolean)
    .join(", ");
  return (
    <section
      id="trening-dzis"
      className="flex scroll-mt-section flex-col gap-l rounded-tile bg-surface-inverse px-l py-xl md:flex-row md:items-center md:gap-xl md:p-2xl"
    >
      <div className="relative aspect-[326/200] w-full shrink-0 overflow-hidden rounded-tile md:aspect-auto md:h-60 md:w-100">
        <Image
          src="/zdjecia/konto/plan-trening-dzis-wideo.webp"
          alt="Dwie osoby w siłowni podnoszą kettlebelle nad głowę"
          fill
          sizes="(min-width: 768px) 400px, 100vw"
          className="object-cover"
        />
        {minuty && (
          <span className="absolute bottom-m left-m rounded-pill px-m py-xs type-label text-text-on-image glass">
            ▶ {minuty} min
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-m">
        <p className="type-label text-action-primary">Dziś · dzień {numer}</p>
        <TytulKafla
          pierwsze={t?.tytul ?? `Trening ${numer}.`}
          drugie={drugie ? `${drugie}.` : undefined}
          naCiemnym
        />
        {t?.opis && <p className="type-body text-text-inverse-muted">{t.opis}</p>}
        <form action={ukonczTrening.bind(null, numer)} className="w-full md:w-auto">
          <ButtonSplit type="submit" pelnaSzerokosc className="w-full md:w-auto">
            Zacznij trening
          </ButtonSplit>
        </form>
      </div>
    </section>
  );
}

async function Tresc() {
  const u = await wymagajUzytkownika("/konto/plan");
  const [ukonczone, plan] = await Promise.all([ukonczoneTreningi(u.id), planTreningow()]);
  const postep = postepPlanu(ukonczone);
  const procent = (postep.ukonczone / LICZBA_TRENINGOW) * 100;

  return (
    <>
      <section className="flex flex-col gap-l rounded-tile bg-surface-card px-l py-xl md:p-2xl">
        <TytulKafla
          tag="h1"
          rozmiar="h2"
          pierwsze="Pierwsze 30 dni."
          drugie={
            postep.biezacy
              ? `Trening ${postep.biezacy} z ${LICZBA_TRENINGOW}.`
              : "Wszystkie treningi za tobą."
          }
        />
        <div className="flex flex-col gap-s">
          <div className="flex justify-between type-label">
            <span id="postep" className="text-text-secondary">
              Postęp
            </span>
            <span className="text-text-primary">
              {postep.ukonczone} z {LICZBA_TRENINGOW}
            </span>
          </div>
          <div
            role="progressbar"
            aria-labelledby="postep"
            aria-valuemin={0}
            aria-valuemax={LICZBA_TRENINGOW}
            aria-valuenow={postep.ukonczone}
            aria-valuetext={`${postep.ukonczone} z ${LICZBA_TRENINGOW}`}
            className="h-2 w-full overflow-hidden rounded-control bg-progress-track"
          >
            <div className="h-full bg-progress-done" style={{ width: `${procent}%` }} />
          </div>
        </div>
      </section>

      {postep.biezacy && (
        <KafelDzis t={plan.find((t) => t.numer === postep.biezacy)} numer={postep.biezacy} />
      )}

      <section className="flex flex-col gap-l rounded-tile bg-surface-card px-l py-xl md:p-2xl">
        <h2 className="type-label text-text-secondary">Wszystkie treningi</h2>
        <ul className="grid grid-cols-2 gap-s md:flex md:flex-wrap">
          {postep.stany.map((s) => (
            <li key={s.numer} className="md:w-40">
              <TreningKafel
                tytul={`Trening ${s.numer}`}
                stan={s.stan}
                href={s.stan === "dzis" ? "#trening-dzis" : undefined}
                className="h-full"
              />
            </li>
          ))}
        </ul>
        <p className="type-body-s text-text-secondary">
          Kolejny trening otwiera się po ukończeniu poprzedniego. Na koniec: 30 dni za tobą — dobry
          moment na cięższą wagę.
        </p>
      </section>
    </>
  );
}

export default function MojPlan() {
  return (
    <Suspense fallback={<div className="h-160 rounded-tile bg-surface-card" aria-busy />}>
      <Tresc />
    </Suspense>
  );
}

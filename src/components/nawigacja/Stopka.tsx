import Link from "next/link";
import type { ReactNode } from "react";
import { Ikona, type NazwaIkony } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";
import type { LinkProsty } from "./dane";
import { Logo } from "./Logo";

// Figma: 📒UI KIT → „Stopka” (1071:5003).
// Kafel linków (Sklep, O nas, Pomoc, Konto, social, kontakt, prawne), kafel marki (gradient
// Iskra → Żar, promienie, znak KOVA) i kafel newslettera (Żeliwo, Formularz newslettera).
// Desktop: 3 kafle w rzędzie (1fr 1fr 1fr, gap 8, radius 8). Mobile: newsletter, marka, linki
// w 2 kolumnach. Zawsze ostatni element strony, szerokość FILL.
// Promienie obracają się powoli przy scrollu (±4°) — CSS scroll-driven, wyłączone przy reduced motion.

export type GrupaLinkowStopki = { tytul: string; linki: LinkProsty[] };
export type SocialStopki = { ikona: NazwaIkony; etykieta: string; href: string };

export type DaneStopki = {
  /** Dwie kolumny grup linków, np. [[Sklep, O nas], [Pomoc, Konto]]. */
  kolumny: [GrupaLinkowStopki[], GrupaLinkowStopki[]];
  social: SocialStopki[];
  /** „support@kovakettlebell.com” — link mailto. */
  email: string;
  /** „pon.–pt. 9–18” */
  godziny: string;
  /** „© 2026 KOVA” */
  prawaAutorskie: string;
  /** Polityka prywatności · Regulamin · Pliki cookie */
  prawne: LinkProsty[];
  /** „Zaprojektowała Iryna Vorzhova” */
  autor: string;
  marka: { haslo: string; hasloCiche: string; podpis: string };
  newsletter: {
    etykieta: string;
    tytul: string;
    tytulCichy: string;
    opis: string;
    uwaga: string;
  };
};

const animacjaPromieni = `
@keyframes kova-stopka-promienie {
  from { transform: rotate(-4deg); }
  to { transform: rotate(4deg); }
}
@supports (animation-timeline: view()) {
  .kova-stopka-promienie {
    animation: kova-stopka-promienie linear both;
    animation-timeline: view();
  }
}
@media (prefers-reduced-motion: reduce) {
  .kova-stopka-promienie { animation: none; }
}
`;

/** 18 promieni od środka dolnej krawędzi, co ~9,32° (10,8° … 169,2°), długość 900. */
const katy = Array.from({ length: 18 }, (_, i) => 10.8 + (i * (169.2 - 10.8)) / 17);

function Promienie() {
  return (
    <svg
      aria-hidden
      width="1"
      height="1"
      className="pointer-events-none absolute bottom-0 left-1/2 overflow-visible"
    >
      <g className="kova-stopka-promienie stroke-border-on-accent">
        {katy.map((k) => {
          const rad = (k * Math.PI) / 180;
          return (
            <line
              key={k}
              x1={0}
              y1={0}
              x2={(900 * Math.cos(rad)).toFixed(2)}
              y2={(-900 * Math.sin(rad)).toFixed(2)}
              strokeWidth={1}
            />
          );
        })}
      </g>
    </svg>
  );
}

function KafelMarki({ marka }: { marka: DaneStopki["marka"] }) {
  return (
    <div className="relative flex h-[360px] flex-col items-center justify-center gap-l overflow-hidden rounded-tile bg-(image:--gradient-iskra-zar) pb-l text-center @3xl:h-auto">
      <style href="kova-stopka-promienie" precedence="default">
        {animacjaPromieni}
      </style>
      <Promienie />
      <Logo typ="znak" wysokosc={96} alt="KOVA" className="relative" />
      <p className="relative type-h3 text-text-on-accent">
        {marka.haslo}
        <br />
        <span className="text-text-on-accent/56">{marka.hasloCiche}</span>
      </p>
      <p className="absolute inset-x-m bottom-l type-label text-text-on-accent @3xl:bottom-3xl">
        {marka.podpis}
      </p>
    </div>
  );
}

function KafelNewslettera({
  newsletter,
  formularz,
}: {
  newsletter: DaneStopki["newsletter"];
  formularz: ReactNode;
}) {
  return (
    <section
      aria-label={newsletter.etykieta}
      className="flex flex-col justify-center rounded-tile bg-surface-inverse p-xl text-text-inverse @3xl:p-2xl"
    >
      <div className="flex flex-col gap-l">
        <p className="type-label text-text-inverse-muted">{newsletter.etykieta}</p>
        <p className="type-h3">
          {newsletter.tytul}{" "}
          <span className="text-text-inverse-muted">{newsletter.tytulCichy}</span>
        </p>
        <p className="type-body text-text-inverse-muted">{newsletter.opis}</p>
        {formularz}
        <p className="type-body-s text-text-inverse-muted">{newsletter.uwaga}</p>
      </div>
    </section>
  );
}

function KafelLinkow({ dane }: { dane: DaneStopki }) {
  return (
    <div className="flex flex-col justify-between gap-l rounded-tile bg-surface-card p-xl @3xl:p-2xl">
      <div className="flex gap-m @3xl:gap-xl">
        {dane.kolumny.map((kolumna, i) => (
          <div key={i} className="flex min-w-0 flex-1 flex-col gap-xl">
            {kolumna.map((grupa) => (
              <nav key={grupa.tytul} aria-label={grupa.tytul} className="flex flex-col gap-s">
                <p aria-hidden className="type-label text-text-secondary">
                  {grupa.tytul}
                </p>
                <ul className="flex flex-col gap-s">
                  {grupa.linki.map((l) => (
                    <li key={l.href + l.etykieta}>
                      <Link
                        href={l.href}
                        className="type-body text-text-primary transition-colors duration-200 hover:text-text-accent"
                      >
                        {l.etykieta}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-m">
        <ul className="flex gap-s">
          {dane.social.map((s) => (
            <li key={s.href + s.etykieta}>
              <a
                href={s.href}
                aria-label={s.etykieta}
                className="flex size-(--size-control) items-center justify-center rounded-control border border-border-default text-text-primary transition-colors duration-200 hover:bg-surface-page"
              >
                <Ikona nazwa={s.ikona} rozmiar={20} />
              </a>
            </li>
          ))}
        </ul>
        <p className="type-body-s text-text-secondary">
          <a
            href={`mailto:${dane.email}`}
            className="transition-colors duration-200 hover:text-text-primary"
          >
            {dane.email}
          </a>{" "}
          · {dane.godziny}
        </p>
        <div className="flex flex-col gap-xs border-t border-border-default pt-m type-body-s text-text-secondary">
          <p>
            {dane.prawaAutorskie}
            {dane.prawne.map((l) => (
              <span key={l.href}>
                {" · "}
                <Link
                  href={l.href}
                  className="transition-colors duration-200 hover:text-text-primary"
                >
                  {l.etykieta}
                </Link>
              </span>
            ))}
          </p>
          <p>{dane.autor}</p>
        </div>
      </div>
    </div>
  );
}

export function Stopka({
  dane,
  newsletter,
  className,
}: {
  dane: DaneStopki;
  /** Formularz newslettera (src/components/formularze/FormularzNewslettera.tsx). */
  newsletter: ReactNode;
  className?: string;
}) {
  return (
    <footer className={cn("@container bg-surface-page px-s pb-s", className)}>
      {/* Desktop (kontener ≥ 768 px): 3 kafle w rzędzie; mobile: newsletter, marka, linki. */}
      <div className="flex flex-col gap-s @3xl:grid @3xl:min-h-[568px] @3xl:grid-cols-3">
        <div className="order-3 flex @3xl:order-1 [&>*]:flex-1">
          <KafelLinkow dane={dane} />
        </div>
        <div className="order-2 flex [&>*]:flex-1">
          <KafelMarki marka={dane.marka} />
        </div>
        <div className="order-1 flex @3xl:order-3 [&>*]:flex-1">
          <KafelNewslettera newsletter={dane.newsletter} formularz={newsletter} />
        </div>
      </div>
    </footer>
  );
}

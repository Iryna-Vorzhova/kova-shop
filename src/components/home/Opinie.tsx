import Image from "next/image";
import Link from "next/link";
import { StrzalkaKafla } from "@/components/nawigacja/StrzalkaKafla";
import { Opinia } from "@/components/produkt/Opinia";
import { cn } from "@/lib/cn";
import {
  adresAwatara,
  pobierzOpinie,
  podsumowanieOpinii,
  type Opinia as OpiniaDane,
} from "@/lib/katalog";
import { OpinieWejscie } from "./OpinieWejscie";

// Figma: „Bento — Opinie” — desktop 969:2256, mobile 1041:3426. Kartka: 969:2302.
// Nagłówek: label, H2 w dwóch tonach (średnia i liczba z bazy), link „Wszystkie opinie” + Strzałka.
// Pod spodem: kafel wyróżniony (gradient Żeliwo → Iskra) | kolumna z dwiema kartami (Opinia).
// Sekcja wraca na PDP — dane przez propsy; Home: OpinieHome (pobiera z bazy).

export type OpinieProps = {
  etykieta: string;
  opinie: OpiniaDane[];
  podsumowanie: { srednia: number; liczba: number };
  link?: { tekst: string; href: string };
  id?: string;
  className?: string;
};

function liczbaOsob(n: number) {
  const d = n % 10;
  const s = n % 100;
  if (n === 1) return "1 osoba, która kupiła.";
  if (d >= 2 && d <= 4 && (s < 12 || s > 14)) return `${n} osoby, które kupiły.`;
  return `${n} osób, które kupiły.`;
}

function inicjaly(autor: string) {
  return autor
    .split(/\s+/)
    .map((c) => c[0] ?? "")
    .join("")
    .replace(/[^\p{L}]/gu, "")
    .slice(0, 2)
    .toUpperCase();
}

/** Zastępczy awatar (inicjały na surface/page), gdy autor nie ma zdjęcia. */
function awatarZastepczy(autor: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" fill="#f5f5f0"/><text x="24" y="29" text-anchor="middle" font-family="monospace" font-size="14" fill="#111111">${inicjaly(autor)}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function etykietaProduktu(o: OpiniaDane) {
  return o.produkt.sklad ? `${o.produkt.nazwa} · ${o.produkt.sklad}` : o.produkt.nazwa;
}

function Wyrozniona({ opinia }: { opinia: OpiniaDane }) {
  return (
    <figure className="flex h-full flex-col justify-between gap-xl rounded-tile bg-(image:--gradient-zeliwo-iskra) p-3xl text-text-on-image">
      <div className="flex flex-col gap-l">
        <p role="img" aria-label={`${opinia.ocena}/5`} className="type-body">
          {"★".repeat(opinia.ocena)}
        </p>
        <blockquote className="type-h3">
          <p>„{opinia.tresc}”</p>
        </blockquote>
      </div>
      <figcaption className="flex items-center gap-m">
        {opinia.awatar ? (
          <Image
            src={adresAwatara(opinia.awatar)}
            alt=""
            width={48}
            height={48}
            className="size-(--size-avatar) shrink-0 rounded-tile object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="flex size-(--size-avatar) shrink-0 items-center justify-center rounded-tile bg-surface-page type-label text-text-primary"
          >
            {inicjaly(opinia.autor)}
          </span>
        )}
        <div className="flex min-w-0 flex-col gap-xs">
          <Link
            href={opinia.produkt.href}
            className="type-label text-text-on-image-muted underline-offset-4 hover:text-text-on-image hover:underline"
          >
            {etykietaProduktu(opinia)}
          </Link>
          <p className="flex items-end gap-s type-body">
            <span className="text-text-on-image">{opinia.autor}</span>
            {opinia.miasto && <span className="text-text-on-image-muted">{opinia.miasto}</span>}
          </p>
        </div>
      </figcaption>
    </figure>
  );
}

export function Opinie({
  etykieta,
  opinie,
  podsumowanie,
  link,
  id = "opinie",
  className,
}: OpinieProps) {
  const [pierwsza, ...reszta] = opinie;
  const srednia = podsumowanie.srednia.toLocaleString("pl-PL", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  return (
    <section
      id={id}
      aria-labelledby={`${id}-naglowek`}
      className={cn("flex scroll-mt-4xl flex-col gap-s px-s pb-s", className)}
    >
      <header className="flex flex-col gap-10 px-m pt-4xl pb-xl md:flex-row md:items-end md:justify-between md:px-2xl md:pt-section md:pb-4xl">
        <div className="flex flex-col gap-m">
          <p className="type-label text-text-secondary">{etykieta}</p>
          <h2 id={`${id}-naglowek`} className="flex flex-col type-h1">
            <span className="text-text-primary">{srednia} na 5.</span>
            <span className="text-text-muted">{liczbaOsob(podsumowanie.liczba)}</span>
          </h2>
        </div>
        {link && (
          <Link
            href={link.href}
            className="group flex items-center gap-m self-start type-label text-text-primary md:self-auto"
          >
            {link.tekst}
            <StrzalkaKafla styl="ciemny" />
          </Link>
        )}
      </header>

      {pierwsza && (
        <div className="flex flex-col gap-s md:grid md:h-160 md:grid-cols-2 lg:grid-cols-[752px_1fr]">
          <OpinieWejscie indeks={0}>
            <Wyrozniona opinia={pierwsza} />
          </OpinieWejscie>
          {reszta.length > 0 && (
            <div className="flex min-h-0 flex-col gap-s">
              {reszta.map((o, i) => (
                <OpinieWejscie key={o.id} indeks={i + 1} className="md:flex-1">
                  <Opinia
                    ocena={o.ocena}
                    cytat={`„${o.tresc}”`}
                    produkt={etykietaProduktu(o)}
                    autor={o.autor}
                    miasto={o.miasto ?? ""}
                    avatarSrc={o.awatar ? adresAwatara(o.awatar) : awatarZastepczy(o.autor)}
                    className="h-full"
                  />
                </OpinieWejscie>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

/** Sekcja „Opinie” na Home: 3 opinie (wyróżniona pierwsza) i podsumowanie z bazy. */
export async function OpinieHome({ className }: { className?: string }) {
  const [opinie, podsumowanie] = await Promise.all([
    pobierzOpinie({ limit: 3 }),
    podsumowanieOpinii(),
  ]);
  return (
    <Opinie
      etykieta="Opinie"
      opinie={opinie}
      podsumowanie={podsumowanie}
      link={{ tekst: "Wszystkie opinie", href: "/#opinie" }}
      className={className}
    />
  );
}

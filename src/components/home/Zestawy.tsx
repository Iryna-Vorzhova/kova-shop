import Link from "next/link";
import { ZestawOpis } from "@/components/produkt/ZestawOpis";
import { ParallaxImage } from "@/components/ui/ParallaxImage";
import { formatujCene } from "@/lib/cena";
import { cn } from "@/lib/cn";
import { kafleWedlug } from "@/lib/katalog";
import { zestawyHome } from "./dane-zestawow";

// Figma: „Bento — Zestawy (3 bloki)” — desktop 966:2298, mobile 1041:3369.
// Kartka: „Kartka dla Claude Code / Zestawy” (966:2402).
// Wyśrodkowany nagłówek, potem 3 bloki: duży kafel ze zdjęciem zestawu (link do PDP) | kolumna:
// opis (Zestaw — opis) + zdjęcie „w użyciu”. Blok 2 odwrócony. Mobile: wszystko w kolumnie.
// Dane zestawów (nazwa, skład, cena, cena przed, zdjęcie) — z bazy; oszczędność = cenaPrzed − cena.

function Pigulka({ children, kropka }: { children: string; kropka?: boolean }) {
  return (
    <p className="flex items-center gap-s rounded-pill px-m py-s type-label text-text-on-image glass">
      {kropka && <span aria-hidden className="size-2 shrink-0 rounded-pill bg-action-primary" />}
      {children}
    </p>
  );
}

export async function Zestawy({ className }: { className?: string }) {
  const t = zestawyHome;
  const kafle = await kafleWedlug(t.bloki.map((b) => b.slug));

  return (
    <section
      aria-labelledby="zestawy-naglowek"
      className={cn("flex flex-col gap-s px-s pb-s", className)}
    >
      <header className="flex flex-col items-center gap-m px-m pt-4xl pb-xl text-center md:px-0 md:pt-section md:pb-4xl">
        <p className="type-label text-text-secondary">{t.etykieta}</p>
        <h2 id="zestawy-naglowek" className="type-h1 text-text-primary">
          {t.naglowek[0]} <span className="text-text-muted">{t.naglowek[1]}</span>
        </h2>
        <p className="type-body-l text-text-secondary">{t.lead}</p>
      </header>

      {t.bloki.map((blok, i) => {
        const zestaw = kafle.find((k) => k.slug === blok.slug);
        if (!zestaw) return null;
        const odwrocony = i % 2 === 1;
        const oszczednosc = zestaw.cenaPrzed !== null ? zestaw.cenaPrzed - zestaw.cena : 0;

        return (
          <div
            key={blok.slug}
            className={cn(
              "flex flex-col gap-s md:grid md:h-220",
              odwrocony
                ? "md:grid-cols-[2fr_3fr] lg:grid-cols-[1fr_2fr]"
                : "md:grid-cols-[3fr_2fr] lg:grid-cols-[2fr_1fr]",
            )}
          >
            {/* Duży kafel — cały prowadzi do PDP (dla czytnika i klawiatury wystarczy przycisk w opisie). */}
            <Link
              href={zestaw.href}
              tabIndex={-1}
              aria-hidden
              className={cn(
                "relative block h-90 overflow-hidden rounded-tile bg-surface-inverse md:h-full",
                odwrocony && "md:order-last",
              )}
            >
              {zestaw.kafel && (
                <ParallaxImage
                  src={zestaw.kafel.src}
                  alt={zestaw.kafel.alt}
                  sizes="(min-width: 1024px) 66vw, (min-width: 768px) 60vw, 100vw"
                  className="size-full"
                />
              )}
              {oszczednosc > 0 && (
                <div className="absolute top-l left-l">
                  <Pigulka>{`Oszczędzasz ${formatujCene(oszczednosc)}`}</Pigulka>
                </div>
              )}
            </Link>

            <div className="flex min-h-0 flex-col gap-s">
              <ZestawOpis
                etykieta={blok.etykieta}
                nazwa={zestaw.nazwaPelna}
                sklad={zestaw.sklad ?? ""}
                opis={blok.opis}
                korzysci={blok.korzysci}
                cena={zestaw.cena}
                cenaPrzed={zestaw.cenaPrzed ?? undefined}
                href={zestaw.href}
                przycisk={t.przycisk}
                className="md:flex-1"
              />
              <div className="relative h-60 shrink-0 overflow-hidden rounded-tile bg-surface-inverse md:h-86">
                <ParallaxImage
                  src={blok.wUzyciu.src}
                  alt={blok.wUzyciu.alt}
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 40vw, 100vw"
                  className="size-full"
                />
                <div className="absolute bottom-l left-l">
                  <Pigulka kropka>{blok.wUzyciu.podpis}</Pigulka>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}

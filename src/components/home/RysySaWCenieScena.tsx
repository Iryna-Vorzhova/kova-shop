"use client";

import { useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import * as m from "motion/react-m";
import Image from "next/image";
import { LeniwyRuch } from "@/components/ui/LeniwyRuch";
import { useLayoutEffect, useRef, useState } from "react";

// Figma: „Kartka dla Claude Code / Scroll story „Rysy są w cenie”” (957:2268) + Storyboard (956:2295).
// Tylko desktop (≥ 768 px). Tor ok. 250vh, w nim kafel sticky (top 88, 100vh − 96: pod przyklejoną
// nawigacją, decyzja w docs/decyzje.md; Figma: top 8, 100vh − 16).
// Progress 0 → 1 w obrębie toru:
//   0–0.6  okno rośnie z 384×216 do całego kafla (clip-path: inset(… round 8px)), zoom 1.1 → 1;
//   0–0.3  górne zdanie w górę i znika (y −40, opacity 0), dolne w dół;
//   0.6–0.8 podpis miejsca (opacity 0 → 1);
//   0.8–1  kafel się odpina (koniec toru).
// prefers-reduced-motion → od razu stan końcowy (zdjęcie w całym kaflu), bez pinowania.
// Paralaksy tu nie ma — ruchem zdjęcia steruje scroll story (wyjątek z kartki).

type Props = {
  src: string;
  alt: string;
  podpis: string;
  etykieta: string;
  gorne: string;
  dolne: string;
};

type Wcinki = { t: number; r: number; b: number; l: number };

function useClipPath(postep: MotionValue<number>, start: Wcinki) {
  return useTransform(postep, (p) => {
    const k = 1 - Math.min(1, Math.max(0, p / 0.6));
    return `inset(${start.t * k}px ${start.r * k}px ${start.b * k}px ${start.l * k}px round 8px)`;
  });
}

export function RysySaWCenieScena({ src, alt, podpis, etykieta, gorne, dolne }: Props) {
  const tor = useRef<HTMLDivElement>(null);
  const kafel = useRef<HTMLDivElement>(null);
  const okno = useRef<HTMLDivElement>(null);
  const bezRuchu = useReducedMotion();
  const [start, ustawStart] = useState<Wcinki | null>(null);

  // Położenie okna (384×216) względem kafla — punkt startowy clip-path.
  useLayoutEffect(() => {
    const k = kafel.current;
    const o = okno.current;
    if (!k || !o) return;
    const zmierz = () => {
      const a = k.getBoundingClientRect();
      const b = o.getBoundingClientRect();
      ustawStart({
        t: b.top - a.top,
        l: b.left - a.left,
        r: a.right - b.right,
        b: a.bottom - b.bottom,
      });
    };
    zmierz();
    const ro = new ResizeObserver(zmierz);
    ro.observe(k);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: tor, offset: ["start start", "end end"] });
  const clipPath = useClipPath(scrollYProgress, start ?? { t: 0, r: 0, b: 0, l: 0 });
  const zoom = useTransform(scrollYProgress, [0, 0.6], [1.1, 1]);
  const yGora = useTransform(scrollYProgress, [0, 0.3], [0, -40]);
  const yDol = useTransform(scrollYProgress, [0, 0.3], [0, 40]);
  const tekst = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const podpisWidoczny = useTransform(scrollYProgress, [0.6, 0.8], [0, 1]);

  const koniec = bezRuchu;

  return (
    <LeniwyRuch>
      <div ref={tor} className={koniec ? undefined : "h-[250vh]"}>
        <div
          ref={kafel}
          className="sticky top-22 isolate flex h-[calc(100svh-96px)] min-h-140 flex-col items-center justify-center gap-xl overflow-hidden rounded-tile bg-surface-inverse p-4xl text-center"
        >
          <m.div
            className="flex flex-col items-center gap-xl"
            style={koniec ? { opacity: 0 } : { y: yGora, opacity: tekst }}
          >
            <p className="type-label text-text-inverse-muted">{etykieta}</p>
            <h2 className="type-h1 text-text-inverse">{gorne}</h2>
          </m.div>

          {/* Miejsce okna w układzie (zdjęcie leży niżej, przycięte clip-path). */}
          <div ref={okno} aria-hidden className="h-54 w-96 shrink-0" />

          <m.h2
            className="type-h1 text-text-inverse-muted"
            style={koniec ? { opacity: 0 } : { y: yDol, opacity: tekst }}
          >
            {dolne}
          </m.h2>

          <m.figure
            className="absolute inset-0 -z-10 m-0"
            style={{
              clipPath: koniec ? undefined : clipPath,
              // Do pierwszego pomiaru — okno tylko w miejscu ramki (bez błysku całego zdjęcia).
              visibility: start || koniec ? "visible" : "hidden",
            }}
          >
            <m.div className="absolute inset-0" style={koniec ? undefined : { scale: zoom }}>
              <Image src={src} alt={alt} fill sizes="100vw" className="object-cover" />
            </m.div>
            <m.figcaption
              className="absolute bottom-l left-l flex items-center gap-s rounded-pill px-m py-s type-label whitespace-nowrap text-text-on-image glass"
              style={koniec ? undefined : { opacity: podpisWidoczny }}
            >
              <span aria-hidden className="size-1.5 shrink-0 rounded-pill bg-action-primary" />
              {podpis}
            </m.figcaption>
          </m.figure>
        </div>
      </div>
    </LeniwyRuch>
  );
}

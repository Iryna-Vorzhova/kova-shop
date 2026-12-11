"use client";

import { useReducedMotion, type Transition } from "motion/react";
import * as m from "motion/react-m";
import { LeniwyRuch } from "@/components/ui/LeniwyRuch";
import { ParallaxImage } from "@/components/ui/ParallaxImage";
import { usePoZaladowaniu } from "@/components/ui/usePoZaladowaniu";

// Figma: „Hero — bento (Kalstore)” → „Kafel — wideo (pętla 9 s)” (933:2589 / 1041:3246).
// Zamiast pliku wideo: 3 ujęcia po 3 s (park → garaż → góry), przenikanie 0,6 s, powolny zoom
// 1 → 1.08, podpis miejsca zmienia się razem z ujęciem. Klatki kluczowe 1:1 z animacji w Figmie.
// prefers-reduced-motion → pierwsze ujęcie i pierwszy podpis, bez ruchu.
// Ujęcia 2 i 3 (widać je od 2,4 s) ładują się 1 s po zdarzeniu load — nie spowalniają pierwszego.

export type KlipHero = { src: string; alt: string; podpis: string };

type Klatki = { animate: Record<string, number[]>; transition: Transition };

const powtarzaj = { duration: 9, repeat: Infinity } as const;
const W = [0.5, 0, 0.5, 1] as const;

// Ujęcia (opacity + scale), indeksy 0..2.
const ujecia: Klatki[] = [
  {
    animate: { scale: [1, 1.08, 1.08, 0.97, 0.97, 1] },
    transition: { ...powtarzaj, times: [0, 0.3344, 0.7221, 0.7222, 0.9333, 1], ease: "linear" },
  },
  {
    animate: { opacity: [0, 0, 1, 1, 0, 0], scale: [1, 1, 1.08, 1.08] },
    transition: {
      opacity: {
        ...powtarzaj,
        times: [0, 0.2667, 0.3333, 0.6677, 0.6678, 1],
        ease: [W, "easeInOut", W, "linear", "linear"],
      },
      scale: { ...powtarzaj, times: [0, 0.2667, 0.6678, 1], ease: "linear" },
    },
  },
  {
    animate: { opacity: [0, 0, 1, 1, 0], scale: [1, 1, 1.08] },
    transition: {
      opacity: {
        ...powtarzaj,
        times: [0, 0.6, 0.6667, 0.9333, 1],
        ease: [W, "easeInOut", W, "easeInOut"],
      },
      scale: { ...powtarzaj, times: [0, 0.6, 1], ease: "linear" },
    },
  },
];

// Podpisy (opacity + y).
const podpisy: Klatki[] = [
  {
    animate: { opacity: [1, 1, 0, 0, 1] },
    transition: {
      ...powtarzaj,
      times: [0, 0.3, 0.3333, 0.9667, 1],
      ease: [W, "easeOut", W, "easeOut"],
    },
  },
  {
    animate: { opacity: [0, 0, 1, 1, 0, 0], y: [8, 8, 0, 0] },
    transition: {
      opacity: {
        ...powtarzaj,
        times: [0, 0.3333, 0.3667, 0.6333, 0.6667, 1],
        ease: [W, "easeOut", W, "easeOut", "linear"],
      },
      y: { ...powtarzaj, times: [0, 0.3333, 0.3778, 1], ease: ["linear", "easeOut", "linear"] },
    },
  },
  {
    animate: { opacity: [0, 0, 1, 1, 0], y: [8, 8, 0, 0] },
    transition: {
      opacity: {
        ...powtarzaj,
        times: [0, 0.6667, 0.7, 0.9667, 1],
        ease: [W, "easeOut", W, "easeOut"],
      },
      y: { ...powtarzaj, times: [0, 0.6667, 0.7111, 1], ease: ["linear", "easeOut", "linear"] },
    },
  },
];

export function HeroKlipy({ klipy }: { klipy: KlipHero[] }) {
  const bezRuchu = useReducedMotion();
  const reszta = usePoZaladowaniu(1000);

  return (
    <LeniwyRuch>
      <figure className="relative isolate h-120 overflow-hidden rounded-tile bg-surface-inverse md:h-full">
        {klipy.map((k, i) => (
          <m.div
            key={k.src}
            aria-hidden={i > 0 || undefined}
            className="absolute inset-0"
            initial={{ opacity: i === 0 ? 1 : 0, scale: 1 }}
            animate={bezRuchu ? undefined : ujecia[i]?.animate}
            transition={bezRuchu ? undefined : ujecia[i]?.transition}
          >
            {(i === 0 || (reszta && !bezRuchu)) && (
              <ParallaxImage
                src={k.src}
                alt={i === 0 ? k.alt : ""}
                sizes="(min-width: 768px) 50vw, 100vw"
                preload={i === 0}
                loading={i === 0 ? undefined : "eager"}
                fetchPriority={i === 0 ? "high" : undefined}
                className="size-full"
              />
            )}
          </m.div>
        ))}
        <figcaption className="absolute bottom-l left-m md:left-l">
          {klipy.map((k, i) => (
            <m.span
              key={k.podpis}
              aria-hidden={i > 0 || undefined}
              className="absolute bottom-0 left-0 flex items-center gap-s rounded-pill px-m py-s type-label whitespace-nowrap text-text-on-image glass"
              initial={{ opacity: i === 0 ? 1 : 0, y: i === 0 ? 0 : 8 }}
              animate={bezRuchu ? undefined : podpisy[i]?.animate}
              transition={bezRuchu ? undefined : podpisy[i]?.transition}
            >
              <span aria-hidden className="size-1.5 shrink-0 rounded-pill bg-action-primary" />
              {k.podpis}
            </m.span>
          ))}
        </figcaption>
      </figure>
    </LeniwyRuch>
  );
}

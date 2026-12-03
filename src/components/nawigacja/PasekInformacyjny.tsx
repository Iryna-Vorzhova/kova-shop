import { Fragment } from "react";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Pasek informacyjny” (1026:6325).
// Globalny pasek nad stroną: Żeliwo, Geist Mono 11, wysokość 32, tekst bez linku.
// Desktop (kontener ≥ 768 px): teksty obok siebie, rozdzielone „·”. Mobile: jeden tekst, przewijany (CSS).
// Przy prefers-reduced-motion przewijanie jest wyłączone — widać pierwszy tekst.

const animacja = `
@keyframes kova-pasek-przewijanie {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
.kova-pasek-tasma { animation: kova-pasek-przewijanie 24s linear infinite; }
@media (prefers-reduced-motion: reduce) {
  .kova-pasek-tasma { animation: none; }
}
`;

// Geist Mono 11 / tracking 0.08em — w Figmie poza stylami tekstu; type-label z rozmiarem 11 px.
const tekst = "type-label text-[11px]";

export function PasekInformacyjny({ teksty, className }: { teksty: string[]; className?: string }) {
  return (
    <div
      className={cn("@container overflow-hidden bg-surface-inverse text-text-inverse", className)}
    >
      <style href="kova-pasek-informacyjny" precedence="default">
        {animacja}
      </style>

      {/* Desktop */}
      <p className={cn("hidden h-8 items-center justify-center gap-l @3xl:flex", tekst)}>
        {teksty.map((t, i) => (
          <Fragment key={t}>
            {i > 0 && (
              <span aria-hidden className="text-text-inverse-muted">
                ·
              </span>
            )}
            <span>{t}</span>
          </Fragment>
        ))}
      </p>

      {/* Mobile: taśma z dwiema kopiami tekstów (druga ukryta dla czytników) */}
      <div className="@3xl:hidden">
        <p className="sr-only">{teksty.join(" · ")}</p>
        <div aria-hidden className={cn("kova-pasek-tasma flex h-8 w-max items-center", tekst)}>
          {[0, 1].map((kopia) => (
            <span key={kopia} className="flex">
              {teksty.map((t) => (
                <span key={t} className="flex w-[100cqw] shrink-0 justify-center whitespace-nowrap">
                  {t}
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

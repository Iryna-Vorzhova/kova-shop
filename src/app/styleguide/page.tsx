import type { Metadata } from "next";
import { Formularze } from "./_sekcje/Formularze";
import { Nawigacja } from "./_sekcje/Nawigacja";
import { Podstawy } from "./_sekcje/Podstawy";
import { Procesy } from "./_sekcje/Procesy";
import { Produkt } from "./_sekcje/Produkt";

export const metadata: Metadata = {
  title: "Styleguide — KOVA",
  robots: { index: false, follow: false },
};

const spis = [
  ["podstawy", "Podstawy"],
  ["formularze", "Formularze"],
  ["nawigacja", "Nawigacja"],
  ["produkt", "Produkt"],
  ["procesy", "Procesy"],
] as const;

export default function Styleguide() {
  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-4xl px-m py-3xl md:px-3xl">
      <header className="flex flex-col gap-m">
        <p className="type-label text-text-accent">Design system „Ślady”</p>
        <h1 className="type-h1">Styleguide</h1>
        <nav aria-label="Spis sekcji">
          <ul className="flex flex-wrap gap-s">
            {spis.map(([id, nazwa]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="inline-flex h-8 items-center rounded-pill border border-border-default px-m type-label hover:bg-surface-card"
                >
                  {nazwa}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <Podstawy />
      <Formularze />
      <Nawigacja />
      <Produkt />
      <Procesy />
    </main>
  );
}

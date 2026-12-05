import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

// Figma: „Logowanie — błąd — Ślady” (1096:9854), „Rejestracja — Ślady” (1093:8668) i pokrewne.
// Kafel 640 px na środku (padding xl), kolumna 400 px z odstępami xl. Mobile: pełna szerokość.

export function KafelAuth({ children }: { children: ReactNode }) {
  return (
    <div className="flex justify-center px-s pt-section pb-4xl">
      <div className="flex w-full flex-col items-center rounded-tile bg-surface-card p-l md:w-160 md:p-xl">
        <div className="flex w-full max-w-100 flex-col gap-xl">{children}</div>
      </div>
    </div>
  );
}

/**
 * Figma „Zakładki” (Zaloguj się / Załóż konto). To dwa adresy, więc zamiast tablisty — nawigacja
 * z linkami w wyglądzie zakładek (aria-current="page" na bieżącej).
 */
export function PrzelacznikKonta({
  aktywny,
  dalej,
}: {
  aktywny: "logowanie" | "rejestracja";
  dalej?: string;
}) {
  const zapytanie = dalej ? `?dalej=${encodeURIComponent(dalej)}` : "";
  const linki = [
    { id: "logowanie", etykieta: "Zaloguj się", href: `/logowanie${zapytanie}` },
    { id: "rejestracja", etykieta: "Załóż konto", href: `/rejestracja${zapytanie}` },
  ] as const;
  return (
    <nav aria-label="Konto" className="flex h-12 w-full gap-xs rounded-tile bg-surface-page p-xs">
      {linki.map((l) => {
        const biezacy = l.id === aktywny;
        return (
          <Link
            key={l.id}
            href={l.href}
            aria-current={biezacy ? "page" : undefined}
            className={cn(
              "flex min-w-0 flex-1 items-center justify-center rounded-control border type-label transition-colors duration-200",
              biezacy
                ? "border-border-default bg-surface-card text-text-primary"
                : "border-transparent text-text-secondary hover:text-text-primary",
            )}
          >
            {l.etykieta}
          </Link>
        );
      })}
    </nav>
  );
}

/** Nagłówek H2 z drugą częścią w kolorze text/muted (np. „Witaj z powrotem. Trening czeka.”). */
export function TytulAuth({ pierwsze, drugie }: { pierwsze: string; drugie?: string }) {
  return (
    <h1 className="type-h2 text-text-primary">
      {pierwsze}
      {drugie && (
        <>
          {" "}
          <span className="text-text-muted">{drugie}</span>
        </>
      )}
    </h1>
  );
}

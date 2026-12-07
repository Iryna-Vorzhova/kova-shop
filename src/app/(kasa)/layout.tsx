import Link from "next/link";
import { NaglowekKasy } from "@/components/procesy/NaglowekKasy";

// Układ kasy (Figma: „Kasa — 1 Dane / 2 Dostawa / 3 Płatność”, 1079:6957 …): skrócony nagłówek
// zamiast nawigacji sklepu i jedna linia stopki. Bez banera cookie — kasa nie używa analityki.
// Szerokość maks. 1440 (jak ramki Figmy), wyśrodkowana — na szerszych ekranach formularz się nie rozciąga.

const LINKI = [
  { etykieta: "Regulamin", href: "/regulamin" },
  { etykieta: "Polityka prywatności", href: "/polityka-prywatnosci" },
  { etykieta: "Dostawa i zwroty", href: "/pomoc/dostawa" },
];

export default function UkladKasy({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-360 flex-col gap-s p-s">
      <a
        href="#tresc"
        className="sr-only z-50 rounded-control bg-surface-card px-m py-s type-label focus:not-sr-only focus:fixed focus:top-s focus:left-s"
      >
        Przejdź do treści
      </a>
      <NaglowekKasy />
      <main id="tresc" className="flex flex-1 flex-col">
        {children}
      </main>
      <footer className="flex flex-wrap items-center justify-center gap-x-m gap-y-s px-m py-l type-label text-text-secondary">
        <span>© 2026 KOVA</span>
        {LINKI.map((l) => (
          <Link key={l.href} href={l.href} className="underline hover:text-text-primary">
            {l.etykieta}
          </Link>
        ))}
        <a href="mailto:support@kovakettlebell.com" className="underline hover:text-text-primary">
          Pomoc: support@kovakettlebell.com
        </a>
      </footer>
    </div>
  );
}

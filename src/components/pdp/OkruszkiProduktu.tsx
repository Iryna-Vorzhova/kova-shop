import Link from "next/link";
import { cn } from "@/lib/cn";

// Figma: kafel zakupu PDP — „Sklep / Kettlebelle / KOVA” (desktop), „Sklep / Kettlebelle” (mobile).
// Komponent „Okruszki” (1105:627) przełącza się kontenerem 768 px, a kafel zakupu ma 392 px —
// pokazałby wersję „← rodzic”. Tu układ jak w ramce PDP: ścieżka jako linki, bieżąca strona
// tylko na desktopie. Adresy z Mapy nawigacji (docs/inwentarz.md, sekcja 5).

export type Okruszek = { etykieta: string; href: string };

export function OkruszkiProduktu({
  sciezka,
  biezaca,
  className,
}: {
  sciezka: Okruszek[];
  biezaca: string;
  className?: string;
}) {
  return (
    <nav aria-label="Okruszki" className={cn("type-label text-text-secondary", className)}>
      <ol className="flex flex-wrap items-center gap-x-s">
        {sciezka.map((o, i) => (
          <li key={o.href} className="flex items-center gap-x-s">
            <Link
              href={o.href}
              className="inline-flex py-s transition-colors duration-200 hover:text-text-primary"
            >
              {o.etykieta}
            </Link>
            <span aria-hidden className={cn(i === sciezka.length - 1 && "hidden md:inline")}>
              /
            </span>
          </li>
        ))}
        <li className="hidden md:block">
          <span aria-current="page" className="inline-flex py-s">
            {biezaca}
          </span>
        </li>
      </ol>
    </nav>
  );
}

/** Ścieżka okruszków wg rodzaju produktu (Mapa nawigacji). */
export function sciezkaProduktu(rodzaj: "kettlebell" | "zestaw" | "akcesorium"): Okruszek[] {
  const kategoria = {
    kettlebell: { etykieta: "Kettlebelle", href: "/sklep?kategoria=kettlebelle" },
    zestaw: { etykieta: "Zestawy", href: "/sklep?kategoria=zestawy" },
    akcesorium: { etykieta: "Akcesoria", href: "/sklep?kategoria=akcesoria" },
  }[rodzaj];
  return [{ etykieta: "Sklep", href: "/sklep" }, kategoria];
}

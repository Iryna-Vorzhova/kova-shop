import type { ReactNode } from "react";
import { Ikona } from "@/components/ikony/Ikona";
import { KodRabatowy } from "@/components/koszyk/KodRabatowy";
import { Razem, WierszKwoty } from "@/components/koszyk/Kwoty";
import { KrokiKasy } from "@/components/procesy/KrokiKasy";
import { ListaKorzysci } from "@/components/produkt/Korzysc";
import { PozycjaKoszyka } from "@/components/produkt/PozycjaKoszyka";
import { formatujCene } from "@/lib/cena";
import type { WidokKoszyka } from "@/lib/kasa/widok";

// Rama kroków kasy (Figma 1079:6957 / 1079:7550): kafel z krokami i formularzem + „Twoje zamówienie”.
// Desktop: zamówienie w kolumnie z prawej. Mobile: zwinięte „Pokaż zamówienie (2) · 868 zł” nad krokami.

const KROKI = [
  { etykieta: "Dane", href: "/checkout" },
  { etykieta: "Dostawa", href: "/checkout/dostawa" },
  { etykieta: "Płatność", href: "/checkout/platnosc" },
];

const KORZYSCI = ["Wymiana wagi gratis w 30 dni", "Darmowy zwrot w 14 dni"];

type Props = {
  krok: 1 | 2 | 3;
  widok: WidokKoszyka;
  /** Koszt dostawy (grosze) — po wyborze w kroku 2. */
  dostawa: { cena: number; nazwa: string | null };
  children: ReactNode;
};

function Zamowienie({ widok, dostawa }: Pick<Props, "widok" | "dostawa">) {
  const razem = widok.suma + dostawa.cena;
  const tekstDostawy = `${dostawa.cena === 0 ? "Gratis" : formatujCene(dostawa.cena)}${
    dostawa.nazwa ? ` · ${dostawa.nazwa}` : ""
  }`;
  return (
    <div className="flex flex-col gap-l">
      <ul className="flex flex-col">
        {widok.linie.map((l, i) => (
          <li key={l.id}>
            <PozycjaKoszyka
              wariant="kompaktowa"
              href={l.href}
              src={l.zdjecie?.src ?? null}
              alt={l.zdjecie?.alt ?? ""}
              nazwa={l.nazwa}
              opisWariantu={`${l.opis} · ${l.ilosc} szt.`}
              cena={l.razem}
              ilosc={l.ilosc}
              className={i === 0 ? "border-t-0 pt-0" : undefined}
            />
          </li>
        ))}
      </ul>
      <dl className="flex flex-col gap-s border-t border-border-default pt-l">
        <WierszKwoty etykieta="Produkty" wartosc={formatujCene(widok.suma)} />
        <WierszKwoty etykieta="Dostawa" wartosc={tekstDostawy} />
      </dl>
      <KodRabatowy />
      <Razem kwota={razem} dopisek="Cena zawiera VAT." />
      <ListaKorzysci korzysci={KORZYSCI} />
    </div>
  );
}

export function RamaKasy({ krok, widok, dostawa, children }: Props) {
  const razem = widok.suma + dostawa.cena;
  return (
    <div className="flex flex-col items-start gap-s md:flex-row">
      {/* Mobile: zwinięte zamówienie */}
      <details className="group w-full rounded-tile bg-surface-card md:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-m px-l py-l [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-s type-label text-text-primary">
            Pokaż zamówienie ({widok.produkty})
            <Ikona
              nazwa="chevron-down"
              rozmiar={16}
              className="transition-transform group-open:rotate-180"
            />
          </span>
          <span className="type-h4 text-text-primary">{formatujCene(razem)}</span>
        </summary>
        <div className="px-l pb-l">
          <Zamowienie widok={widok} dostawa={dostawa} />
        </div>
      </details>

      <section className="flex w-full min-w-0 flex-1 flex-col gap-xl rounded-tile bg-surface-card px-l pt-l pb-xl md:px-16 md:pt-xl md:pb-2xl">
        <KrokiKasy krok={krok} kroki={KROKI} />
        {children}
      </section>

      <aside
        aria-labelledby="twoje-zamowienie"
        className="hidden w-118 shrink-0 flex-col gap-xl rounded-tile bg-surface-card p-2xl md:sticky md:top-s md:flex"
      >
        <h2 id="twoje-zamowienie" className="type-label text-text-secondary">
          Twoje zamówienie ({widok.produkty})
        </h2>
        <Zamowienie widok={widok} dostawa={dostawa} />
      </aside>
    </div>
  );
}

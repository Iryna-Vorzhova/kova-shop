import Link from "next/link";
import { Ikona } from "@/components/ikony/Ikona";
import { Okruszki } from "@/components/nawigacja/Okruszki";
import { KafelProduktu } from "@/components/produkt/KafelProduktu";
import { ListaKorzysci } from "@/components/produkt/Korzysc";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { formatujCene } from "@/lib/cena";
import { pobierzWidokKoszyka } from "@/lib/kasa/serwer";
import { liczbaProduktow } from "@/lib/kasa/widok";
import { kafleWedlug } from "@/lib/katalog";
import { KodRabatowy } from "./KodRabatowy";
import { Razem, WierszKwoty } from "./Kwoty";
import { ListaKoszyka } from "./ListaKoszyka";

// Figma: „Koszyk — Desktop/Mobile — Ślady” (1073:5575 / 1073:6736),
// „Koszyk — pusty” (1073:5797 / 1073:6938). Teksty z Figmy.
// Pasek kasy na mobile — z „Notatek UX — Koszyk” (+ Do dodania): „Razem 868 zł · Przejdź do kasy”.

const KORZYSCI = [
  "Darmowa dostawa i zwrot w UE",
  "Wymiana wagi gratis w 30 dni",
  "Płatność: BLIK, karta, przelew",
];

export async function StronaKoszyka() {
  const widok = await pobierzWidokKoszyka();
  if (widok.linie.length === 0) return <PustyKoszyk />;

  const tytulDopisek = `${liczbaProduktow(widok.produkty)}, ${formatujCene(widok.suma)}.`;

  return (
    <div className="mx-auto flex w-full max-w-360 flex-col gap-s px-s pb-s">
      <header className="flex flex-col gap-m rounded-tile bg-surface-card px-xl pt-28 pb-xl md:px-2xl md:pt-32 md:pb-2xl">
        <Okruszki sciezka={[{ etykieta: "Strona główna", href: "/" }]} biezaca="Koszyk" />
        <h1 className="type-h2 text-text-primary">
          Twój koszyk. <span className="text-text-muted">{tytulDopisek}</span>
        </h1>
      </header>

      <div className="flex flex-col items-start gap-s md:flex-row">
        <section
          aria-label="Produkty w koszyku"
          className="w-full min-w-0 flex-1 rounded-tile bg-surface-card px-l pt-l pb-xl md:px-2xl md:pb-2xl"
        >
          <ListaKoszyka linie={widok.linie} podpowiedz={widok.podpowiedz} />
        </section>

        <aside
          aria-labelledby="podsumowanie"
          className="flex w-full flex-col gap-l rounded-tile bg-surface-card p-xl md:sticky md:top-28 md:w-118 md:shrink-0 md:p-2xl"
        >
          <h2 id="podsumowanie" className="type-label text-text-secondary">
            Podsumowanie
          </h2>
          <dl className="flex flex-col gap-s">
            <WierszKwoty
              etykieta={`Produkty (${widok.produkty})`}
              wartosc={formatujCene(widok.suma)}
            />
            <WierszKwoty etykieta="Dostawa" wartosc="0 zł · gratis" />
            <WierszKwoty etykieta="Rabat" wartosc="—" />
          </dl>
          <KodRabatowy />
          <Razem kwota={widok.suma} dopisek="Z VAT. Wysyłka jutro, dostawa w 1–2 dni robocze." />
          <div className="flex flex-col gap-s">
            {widok.gotowy ? (
              <ButtonSplit href="/checkout" pelnaSzerokosc>
                Przejdź do kasy
              </ButtonSplit>
            ) : (
              <ButtonSplit disabled pelnaSzerokosc>
                Przejdź do kasy
              </ButtonSplit>
            )}
            {/* Uwagi z testów: „czy muszę mieć konto, żeby kupić?” */}
            <p className="type-body-s text-text-secondary">
              Kupujesz bez zakładania konta. Wystarczy e-mail i adres dostawy.
            </p>
          </div>
          <ListaKorzysci korzysci={KORZYSCI} />
          <Link
            href="/sklep"
            className="flex items-center gap-s self-start py-s type-label text-text-primary transition-colors duration-200 hover:text-text-accent"
          >
            <Ikona nazwa="arrow-left" rozmiar={16} />
            Kontynuuj zakupy
          </Link>
        </aside>
      </div>

      {/* Pasek kasy na mobile (notatka UX) — widoczny od pierwszego ekranu */}
      {widok.gotowy && (
        <div className="sticky bottom-0 z-20 -mx-s flex items-center gap-m border-t border-border-default bg-surface-card px-m py-s md:hidden">
          <p className="flex flex-col">
            <span className="type-label text-text-secondary">Razem</span>
            <span className="type-h4 text-text-primary">{formatujCene(widok.suma)}</span>
          </p>
          <ButtonSplit href="/checkout" pelnaSzerokosc className="flex-1">
            Przejdź do kasy
          </ButtonSplit>
        </div>
      )}
    </div>
  );
}

// ─── Pusty koszyk ─────────────────────────────────────────────────────────────

const POLECANE = ["kova-kettlebell-16", "kova-kettlebell-12", "starter"];
const NAGLOWKI: Record<string, string> = {
  "kova-kettlebell-16": "Najczęściej wybierany",
  "kova-kettlebell-12": "Pierwszy kettle",
};

async function polecane() {
  try {
    return (await kafleWedlug(POLECANE)).filter((k) => k.kafel);
  } catch {
    return [];
  }
}

export async function PustyKoszyk() {
  const produkty = await polecane();
  return (
    <div className="mx-auto flex w-full max-w-360 flex-col gap-s px-s pb-s">
      <section className="flex flex-col items-center gap-l rounded-tile bg-surface-card px-l pt-32 pb-2xl text-center md:pt-40 md:pb-3xl">
        <span className="flex size-12 items-center justify-center rounded-control border border-border-default text-text-primary">
          <Ikona nazwa="cart-outline" rozmiar={20} />
        </span>
        <p className="type-label text-text-secondary">Koszyk · 0 produktów</p>
        <h1 className="type-h2 text-text-primary">Twój koszyk jest pusty.</h1>
        <p className="max-w-115 type-body-l text-text-secondary">
          Większość osób zaczyna od 16 kg. Jeśli nie wiesz, od czego zacząć — trzy pytania
          wystarczą.
        </p>
        <div className="flex w-full flex-col items-stretch gap-s md:w-auto md:flex-row md:items-center">
          <ButtonSplit href="/sklep" pelnaSzerokosc className="md:w-auto">
            Zobacz kettlebelle
          </ButtonSplit>
          <ButtonSplit
            href="/dobierz-wage"
            wariant="secondary"
            pelnaSzerokosc
            className="md:w-auto"
          >
            Dobierz wagę
          </ButtonSplit>
        </div>
      </section>

      {produkty.length > 0 && (
        <section aria-labelledby="polecane" className="flex flex-col gap-s">
          <h2 id="polecane" className="px-l pt-2xl pb-m type-h3 text-text-primary md:px-2xl">
            Najczęściej wybierane. <span className="text-text-muted">Na dobry start.</span>
          </h2>
          <ul className="grid gap-s md:grid-cols-3">
            {produkty.map((k, i) => {
              const zestaw = k.rodzaj === "zestaw";
              const oszczednosc = k.cenaPrzed ? k.cenaPrzed - k.cena : 0;
              return (
                <li key={k.slug}>
                  <KafelProduktu
                    href={k.href}
                    src={k.kafel!.src}
                    alt={k.kafel!.alt}
                    naglowek={
                      zestaw && oszczednosc > 0
                        ? `Oszczędzasz ${formatujCene(oszczednosc)}`
                        : (NAGLOWKI[k.slug] ?? k.plakietka)
                    }
                    nazwa={k.nazwa}
                    material={zestaw ? k.sklad : k.slug === "kova-kettlebell-16" ? "Żeliwo" : null}
                    ocena={zestaw ? null : k.ocena}
                    cena={k.cena}
                    sizes="(min-width: 768px) 472px, 100vw"
                    priorytet={i === 0}
                    className="h-110! md:h-92!"
                  />
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

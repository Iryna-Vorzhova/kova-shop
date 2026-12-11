import { Ikona } from "@/components/ikony/Ikona";
import { KafelZdjecia } from "@/components/o-marce/KafelZdjecia";
import { PodpisZdjecia } from "@/components/o-marce/PodpisZdjecia";
import { OsCzasuKrok } from "@/components/procesy/OsCzasuKrok";
import { PozycjaKoszyka } from "@/components/produkt/PozycjaKoszyka";
import { Plakietka } from "@/components/produkt/Plakietka";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { formatujCene } from "@/lib/cena";
import { cn } from "@/lib/cn";
import { dzienDostawy } from "@/lib/kasa/dostawa";
import type { KatalogKoszyka } from "@/lib/kasa/katalog-koszyka";
import type { Zamowienie } from "@/lib/zamowienia/odczyt";
import { osCzasu, wDzienTygodnia } from "@/lib/zamowienia/os-czasu";

// Figma: „Potwierdzenie zamówienia — Ślady” (desktop 1088:7680, mobile 1088:7954).
// Bento: dziękujemy + zdjęcie · co dalej (oś czasu) + zamówienie · plan 30 dni + film · konto.
// Linki „Pobierz fakturę (PDF)” i „Zmień adres dostawy” nie mają jeszcze ekranów — pominięte (PR).

const TRENINGI = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));

function Szczegol({ etykieta, children }: { etykieta: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-xs">
      <dt className="type-label text-text-secondary">{etykieta}</dt>
      <dd className="type-body text-text-primary">{children}</dd>
    </div>
  );
}

export function PotwierdzenieZamowienia({
  z,
  katalog,
  teraz,
}: {
  z: Zamowienie;
  katalog: KatalogKoszyka;
  teraz: Date;
}) {
  const oplacone = z.status !== "oczekuje_na_platnosc" && z.status !== "anulowane";
  const kroki = osCzasu({ status: z.status, utworzone: z.utworzone, metoda: z.dostawa.id }, teraz);
  const pierwszyTrening = wDzienTygodnia(dzienDostawy(z.dostawa.id, z.utworzone));
  const dostawa = [
    z.dostawa.nazwa,
    z.dostawa.kiedy,
    z.dostawa.cena === 0 ? "Gratis" : formatujCene(z.dostawa.cena),
  ];

  return (
    <div className="mx-auto flex w-full max-w-360 flex-col gap-s px-s pb-s">
      {/* Bento — dziękujemy */}
      <div className="flex flex-col gap-s md:flex-row">
        <section className="flex flex-1 flex-col justify-end gap-l rounded-tile bg-surface-card px-l pt-2xl pb-xl md:px-2xl md:pt-40 md:pb-2xl">
          {/* Uwagi z testów: nie było jasne, że płatność przeszła. Wyraźny komunikat na samej górze. */}
          {oplacone ? (
            <div
              role="status"
              className="flex items-start gap-m rounded-control bg-feedback-success-surface p-m md:p-l"
            >
              <Ikona
                nazwa="check-circle-outline"
                rozmiar={32}
                className="shrink-0 text-feedback-success-text"
              />
              <div className="flex flex-col gap-xs">
                <p className="type-h4 text-text-primary">
                  Płatność przyjęta — {formatujCene(z.razem)}.
                </p>
                <p className="type-body-s text-text-secondary">
                  Zamówienie #{z.numer} jest opłacone. Nic więcej nie musisz robić.
                </p>
              </div>
            </div>
          ) : (
            <p className="flex items-center gap-s type-label text-feedback-warning-text">
              <Ikona nazwa="error" />
              Czekamy na płatność · Zamówienie #{z.numer}
            </p>
          )}
          <h1 className="type-h1 text-text-primary">
            Dzięki, {z.imie}. <span className="text-text-muted">Twój KOVA jest już w drodze.</span>
          </h1>
          <p className="type-body-l text-text-secondary">
            Potwierdzenie wysłaliśmy na {z.email}. Link do śledzenia przyjdzie, gdy kurier odbierze
            paczkę.
          </p>
        </section>
        <KafelZdjecia
          src="/zdjecia/zamowienie/pierwszy-trening.webp"
          alt="Kettlebell 16 kg na podłodze sali treningowej"
          sizes="(min-width: 768px) 472px, 100vw"
          className="h-90 p-l md:h-auto md:w-118 md:shrink-0"
        >
          <PodpisZdjecia>{`Pierwszy trening · ${pierwszyTrening}`}</PodpisZdjecia>
        </KafelZdjecia>
      </div>

      {/* Bento — co dalej */}
      <div className="flex flex-col gap-s md:flex-row">
        <section
          aria-labelledby="co-dalej"
          className="flex flex-1 flex-col gap-xl rounded-tile bg-surface-card p-l md:p-2xl"
        >
          <h2 id="co-dalej" className="type-label text-text-secondary">
            Co dalej
          </h2>
          <ol className="flex flex-col">
            {kroki.map((k, i) => (
              <OsCzasuKrok
                key={k.tytul}
                stan={k.stan}
                data={k.data}
                kiedy={k.kiedy}
                przedrostek={k.przedrostek}
                tytul={k.tytul}
                opis={k.opis}
                pokazLinie={i < kroki.length - 1}
              />
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="zamowienie"
          className="flex flex-col gap-l rounded-tile bg-surface-card p-l md:w-118 md:shrink-0 md:p-2xl"
        >
          <div className="flex items-center justify-between gap-m">
            <h2 id="zamowienie" className="type-label text-text-secondary">
              Zamówienie #{z.numer}
            </h2>
            {oplacone && <Plakietka>Zapłacono</Plakietka>}
          </div>
          <ul>
            {z.pozycje.map((p, i) => {
              const w = p.wariant ? katalog.warianty[p.wariant] : undefined;
              return (
                <li key={p.id}>
                  <PozycjaKoszyka
                    wariant="kompaktowa"
                    href={w?.href ?? "/sklep"}
                    src={w?.zdjecie?.src ?? null}
                    alt={w?.zdjecie?.alt ?? ""}
                    nazwa={p.nazwa}
                    opisWariantu={[p.opis, `${p.ilosc} szt.`].filter(Boolean).join(" · ")}
                    cena={p.cena}
                    ilosc={p.ilosc}
                    className={cn(i === 0 && "border-t-0 pt-0")}
                  />
                </li>
              );
            })}
          </ul>
          <p className="flex items-baseline justify-between border-t border-border-default pt-l">
            <span className="type-body text-text-secondary">Razem z VAT</span>
            <span className="type-h3 text-text-primary">{formatujCene(z.razem)}</span>
          </p>
          <dl className="flex flex-col gap-m border-t border-border-default pt-l">
            <Szczegol etykieta="Adres dostawy">{`${z.imie} ${z.nazwisko}, ${z.adres}`}</Szczegol>
            {z.dostawa.paczkomat && <Szczegol etykieta="Paczkomat">{z.dostawa.paczkomat}</Szczegol>}
            <Szczegol etykieta="Dostawa">{dostawa.join(" · ")}</Szczegol>
            {z.platnosc && <Szczegol etykieta="Płatność">{z.platnosc}</Szczegol>}
            {z.nip && <Szczegol etykieta="Faktura">{`${z.firma} · NIP ${z.nip}`}</Szczegol>}
          </dl>
        </section>
      </div>

      {/* Bento — zaczynasz */}
      <div className="flex flex-col gap-s md:flex-row">
        <section
          aria-labelledby="plan"
          className="flex flex-1 flex-col justify-between gap-xl rounded-tile bg-surface-inverse p-l md:p-2xl"
        >
          <div className="flex flex-col gap-m">
            <p className="type-label text-text-inverse-muted">Plan „Pierwsze 30 dni” · w cenie</p>
            <h2 id="plan" className="type-h2 text-text-inverse">
              12 treningów.{" "}
              <span className="text-text-inverse-muted">Pierwszy {pierwszyTrening}.</span>
            </h2>
            <p className="type-body text-text-inverse-muted">
              Po 20 minut, 3 razy w tygodniu przez 4 tygodnie. Każdy z filmem i licznikiem
              powtórzeń. Pierwszy odblokuje się w dniu dostawy.
            </p>
          </div>
          <ol aria-label="Treningi planu" className="grid grid-cols-4 gap-s md:flex md:flex-wrap">
            {TRENINGI.map((n, i) => (
              <li
                key={n}
                className={cn(
                  "flex h-14 items-center justify-center rounded-control type-label md:w-14",
                  i === 0
                    ? "bg-action-primary text-text-on-accent"
                    : "border-white/16 border text-text-inverse-muted",
                )}
              >
                {n}
              </li>
            ))}
          </ol>
          <ButtonSplit href="/konto/plan" wariant="secondary" className="self-start">
            Zobacz pierwszy trening
          </ButtonSplit>
        </section>

        <KafelZdjecia
          src="/zdjecia/zamowienie/film-swing.webp"
          alt="Trenująca osoba w przysiadzie chwyta kettlebell przed swingiem"
          sizes="(min-width: 768px) 472px, 100vw"
          przyciemnienie
          className="h-90 gap-m p-l md:h-auto md:w-118 md:shrink-0"
        >
          <span
            aria-hidden
            className="absolute top-l left-l flex size-14 items-center justify-center rounded-control text-text-on-image glass"
          >
            <Ikona nazwa="play_arrow" />
          </span>
          <p className="type-label text-text-on-image-muted">Film · 5 minut</p>
          <p className="type-h3 text-text-on-image">
            Zanim paczka dojdzie: jak dobrze zrobić swing.
          </p>
        </KafelZdjecia>
      </div>

      {/* Kafel — konto */}
      <section className="flex flex-col items-start gap-l rounded-tile bg-surface-card p-l md:flex-row md:items-center md:justify-between md:p-2xl">
        <div className="flex flex-1 flex-col gap-s">
          <h2 className="type-h3 text-text-primary">
            Chcesz śledzić to zamówienie?{" "}
            <span className="text-text-muted">Załóż konto jednym kliknięciem.</span>
          </h2>
          <p className="type-body text-text-secondary">
            E-mail i adres już mamy. Wystarczy hasło — konto zapamięta dane i plan treningowy.
          </p>
        </div>
        <ButtonSplit href="/rejestracja" wariant="ciemny">
          Załóż konto
        </ButtonSplit>
      </section>
    </div>
  );
}

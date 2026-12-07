import { WierszZamowienia } from "@/components/procesy/WierszZamowienia";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { cn } from "@/lib/cn";
import type { ZamowienieNaLiscie } from "@/lib/konto/zamowienia";

// Figma: „Zamówienia — Ślady” (1103:10567 / mobile 1103:10771) i
// „Zamówienia — brak zamówień — Ślady” (1103:12706 / 1103:12872).

export function liczbaZamowien(n: number): string {
  const r10 = n % 10;
  const r100 = n % 100;
  if (n === 1) return "1 zamówienie";
  if (r10 >= 2 && r10 <= 4 && (r100 < 12 || r100 > 14)) return `${n} zamówienia`;
  return `${n} zamówień`;
}

/** Nagłówek kafla: pierwsza część + druga w kolorze muted. */
export function TytulKafla({
  pierwsze,
  drugie,
  rozmiar = "h3",
  tag: Tag = "h2",
  naCiemnym,
  className,
}: {
  pierwsze: string;
  drugie?: string;
  /** Wygląd z Figmy: H2 (48/56) albo H3 (32/40); na mobile oba 24/32. */
  rozmiar?: "h2" | "h3";
  /** Poziom w dokumencie — główny nagłówek strony to h1. */
  tag?: "h1" | "h2";
  naCiemnym?: boolean;
  className?: string;
}) {
  return (
    <Tag
      className={cn(
        rozmiar === "h3" ? "type-h3" : "type-h2",
        naCiemnym ? "text-text-inverse" : "text-text-primary",
        className,
      )}
    >
      {pierwsze}
      {drugie && (
        <span className={naCiemnym ? "text-text-inverse-muted" : "text-text-muted"}> {drugie}</span>
      )}
    </Tag>
  );
}

function KafelProgres() {
  return (
    // Ślady/Gradient/Żeliwo → Iskra z ramki (kąt jak w Figmie: ~146° mobile, ~169° desktop).
    <section className="flex flex-col items-start gap-l rounded-tile bg-[linear-gradient(146deg,#111111_14%,#992900_54%,#ff4500_86%)] px-l py-xl md:bg-[linear-gradient(169deg,#111111_14%,#992900_54%,#ff4500_86%)] md:p-2xl">
      <TytulKafla pierwsze="Czas na cięższą wagę?" drugie="15% taniej." naCiemnym />
      <p className="type-body text-text-inverse-muted">
        Masz już KOVA, więc kolejną wagę kupisz taniej. Kod PROGRES15 działa przez 30 dni.
      </p>
      <ButtonSplit href="/sklep?kategoria=kettlebelle" pelnaSzerokosc className="w-full md:w-auto">
        Wybierz kolejną wagę
      </ButtonSplit>
    </section>
  );
}

export function ZamowieniaKonta({ zamowienia }: { zamowienia: ZamowienieNaLiscie[] }) {
  if (zamowienia.length === 0) {
    return (
      <section className="flex flex-col gap-l rounded-tile bg-surface-card px-l py-xl md:p-2xl">
        <TytulKafla tag="h1" pierwsze="Twoje zamówienia." drugie="Jeszcze pusto." />
        <p className="type-body-l text-text-secondary">
          Twój pierwszy kettlebell jest o jedno kliknięcie stąd. Nie wiesz, jaką wagę wybrać? Quiz
          zajmie minutę.
        </p>
        <div className="flex flex-col gap-s md:flex-row">
          <ButtonSplit href="/sklep" pelnaSzerokosc className="w-full md:w-auto">
            Zobacz kettlebelle
          </ButtonSplit>
          <ButtonSplit
            href="/dobierz-wage"
            wariant="secondary"
            pelnaSzerokosc
            className="w-full md:w-auto"
          >
            Dobierz wagę
          </ButtonSplit>
        </div>
      </section>
    );
  }

  return (
    <>
      <KafelProgres />
      <section className="flex flex-col gap-l rounded-tile bg-surface-card px-l py-xl md:p-2xl">
        <TytulKafla
          pierwsze="Twoje zamówienia."
          drugie={`${liczbaZamowien(zamowienia.length)}.`}
          tag="h1"
        />
        <div>
          <div
            aria-hidden
            className="hidden gap-m pb-s type-label text-text-secondary md:grid md:grid-cols-[minmax(0,200px)_minmax(0,160px)_minmax(0,180px)_minmax(0,120px)_1fr]"
          >
            <span>Zamówienie</span>
            <span>Data</span>
            <span>Status</span>
            <span>Razem</span>
          </div>
          <ul>
            {zamowienia.map((z) => (
              <li key={z.numer}>
                <WierszZamowienia
                  href={`/konto/zamowienia/${z.numer}`}
                  numer={`#${z.numer}`}
                  data={z.data}
                  status={z.status}
                  razem={z.razem}
                />
              </li>
            ))}
          </ul>
        </div>
        <p className="type-body-s text-text-secondary">
          Statusy: Opłacone · Spakowane · Wysłane · Dostarczone. O każdej zmianie piszemy na maila.
        </p>
      </section>
    </>
  );
}

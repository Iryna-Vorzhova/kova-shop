// Figma (O marce): „Nagłówek sekcji” — etykieta + H2 z drugą częścią w kolorze muted.

export function NaglowekSekcji({
  id,
  etykieta,
  tytul,
  dopisek,
}: {
  id: string;
  etykieta: string;
  tytul: string;
  /** Druga część tytułu (text/muted). */
  dopisek: string;
}) {
  return (
    <header className="flex flex-col gap-s px-l pt-3xl pb-l md:pt-4xl md:pb-xl">
      <p className="type-label text-text-secondary">{etykieta}</p>
      <h2 id={id} className="type-h2 text-text-primary">
        {tytul} <span className="text-text-muted">{dopisek}</span>
      </h2>
    </header>
  );
}

// Znacznik JSON-LD. „<” zamieniony, żeby tekst z bazy nie zamknął znacznika <script>.
export function JsonLd({ dane }: { dane: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(dane).replace(/</g, "\u003c") }}
    />
  );
}

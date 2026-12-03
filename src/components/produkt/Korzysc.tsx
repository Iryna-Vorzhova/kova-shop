import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Korzyść” (1068:488).
// Wiersz korzyści z ikoną ✓ (text/accent) i linią nad. W kaflu zakupu PDP i opisie zestawu.
// Maks. 3–4 w jednej liście. Element <li> — umieść w <ul> (np. ListaKorzysci).

export function Korzysc({ children, className }: { children: string; className?: string }) {
  return (
    <li
      className={cn(
        "flex items-center gap-m border-t border-border-default py-m type-body text-text-primary",
        className,
      )}
    >
      <Ikona nazwa="check" rozmiar={20} className="shrink-0 text-text-accent" />
      <span className="min-w-0 flex-1">{children}</span>
    </li>
  );
}

export function ListaKorzysci({
  korzysci,
  zamknieta,
  className,
}: {
  korzysci: string[];
  /** Linia także pod ostatnią korzyścią (jak w „Zestaw — opis”). */
  zamknieta?: boolean;
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "flex w-full flex-col",
        zamknieta && "border-b border-border-default",
        className,
      )}
    >
      {korzysci.map((k) => (
        <Korzysc key={k}>{k}</Korzysc>
      ))}
    </ul>
  );
}

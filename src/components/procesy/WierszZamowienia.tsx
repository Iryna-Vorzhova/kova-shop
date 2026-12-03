import Link from "next/link";
import { Plakietka } from "@/components/produkt/Plakietka";
import { formatujCene } from "@/lib/cena";
import { cn } from "@/lib/cn";
import { NAZWA_STATUSU, dataIso, formatujDate, type StatusZamowienia } from "./zamowienie";

// Figma: 📒UI KIT → „Wiersz zamówienia” (1100:660), warianty Desktop/Mobile.
// Desktop: kolumny Zamówienie · Data · Status · Razem + link. Mobile: karta w dwóch liniach.
// Status = Plakietka (Świt: Wysłane/Opłacone/Spakowane, Żeliwo: Dostarczone).
// Cały wiersz klikalny — jeden link, „Zobacz zamówienie →” to tylko tekst w środku.

type Props = {
  href: string;
  /** Np. „#KV-10482”. */
  numer: string;
  data: Date;
  status: StatusZamowienia;
  /** Kwota w groszach. */
  razem: number;
  /** Tekst linku (Figma: „Zobacz zamówienie →”). */
  tekstLinku?: string;
  className?: string;
};

export function WierszZamowienia({
  href,
  numer,
  data,
  status,
  razem,
  tekstLinku = "Zobacz zamówienie →",
  className,
}: Props) {
  return (
    <Link
      href={href}
      className={cn(
        "group grid w-full grid-cols-[1fr_auto] items-center gap-x-m gap-y-s border-t border-border-default py-m [grid-template-areas:'numer_status''data_razem''link_link']",
        "md:grid-cols-[minmax(0,200px)_minmax(0,160px)_minmax(0,180px)_minmax(0,120px)_1fr] md:gap-y-0 md:[grid-template-areas:'numer_data_status_razem_link']",
        className,
      )}
    >
      <span className="type-label text-text-primary [grid-area:numer]">{numer}</span>
      <time dateTime={dataIso(data)} className="type-body text-text-secondary [grid-area:data]">
        {formatujDate(data)}
      </time>
      <span className="justify-self-end [grid-area:status] md:justify-self-start">
        <Plakietka kolor={status === "dostarczone" ? "zeliwo" : "swit"}>
          {NAZWA_STATUSU[status]}
        </Plakietka>
      </span>
      <span className="justify-self-end type-body text-text-primary [grid-area:razem] md:justify-self-start">
        {formatujCene(razem)}
      </span>
      <span className="py-s type-label whitespace-nowrap text-text-primary transition-colors duration-200 [grid-area:link] group-hover:text-text-accent md:ml-[10px]">
        {tekstLinku}
      </span>
    </Link>
  );
}

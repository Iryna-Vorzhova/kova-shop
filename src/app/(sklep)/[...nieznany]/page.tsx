import type { Metadata } from "next";
import { notFound } from "next/navigation";

// Każdy adres, którego nie obsługuje żadna inna trasa, trafia tutaj i dostaje 404
// w układzie sklepu ((sklep)/not-found.tsx). Trasy statyczne i dynamiczne (np. /styleguide,
// /sklep, /produkt/[slug]) mają pierwszeństwo przed catch-all, więc nie są przechwytywane.

// Strona zawsze rzuca notFound(), więc walidacja „instant” (cacheComponents) nie ma czego
// sprawdzić — bez tego dev overlay zgłasza „Could not validate `instant`”.
export const instant = false;

// Tytuł także po stronie klienta (bez tego po hydratacji wraca domyślny tytuł z układu głównego).
export const metadata: Metadata = {
  title: "Błąd 404",
  description: "Link może być stary albo z literówką. Wracajmy na trasę.",
};

export default function NieznanyAdres(): never {
  notFound();
}

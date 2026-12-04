"use client";

import Form from "next/form";
import { Sortowanie } from "@/components/produkt/Sortowanie";
import { cn } from "@/lib/cn";
import { SORTOWANIA, type StanFiltrow } from "./filtry";

// Sortowanie Sklepu (📒UI KIT „Sortowanie” 1052:1562) jako formularz GET /sklep z ukrytymi
// polami bieżących filtrów. Z JS: zmiana opcji od razu wysyła formularz (next/form →
// nawigacja po stronie klienta). Bez JS: przycisk „Sortuj” w <noscript>.

export function SortowanieSklepu({ stan, className }: { stan: StanFiltrow; className?: string }) {
  return (
    <Form
      action="/sklep"
      scroll={false}
      className={cn("flex items-center gap-s", className)}
      onChange={(e) => {
        const pole = e.target as unknown;
        if (pole instanceof HTMLSelectElement && pole.name === "sortuj") pole.form?.requestSubmit();
      }}
    >
      {stan.kategoria.map((k) => (
        <input key={`k-${k}`} type="hidden" name="kategoria" value={k} />
      ))}
      {stan.waga.map((w) => (
        <input key={`w-${w}`} type="hidden" name="waga" value={w} />
      ))}
      {stan.wykonczenie.map((w) => (
        <input key={`f-${w}`} type="hidden" name="wykonczenie" value={w} />
      ))}
      <Sortowanie
        key={stan.sortuj}
        name="sortuj"
        etykieta="Sortuj:"
        opcje={SORTOWANIA.map((s) => ({ wartosc: s.wartosc, etykieta: s.etykieta }))}
        domyslnaWartosc={stan.sortuj}
        // Mobile: pole dzieli rząd z „Filtry (N)” — za długi tekst się ucina (…).
        className="w-full! min-w-0! md:w-60! max-md:[&>span]:min-w-0 max-md:[&>span]:truncate"
      />
      <noscript>
        <button
          type="submit"
          className="h-(--size-control) rounded-control border border-border-default px-m type-label"
        >
          Sortuj
        </button>
      </noscript>
    </Form>
  );
}

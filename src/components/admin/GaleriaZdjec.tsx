"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { Komunikat } from "@/components/formularze/Komunikat";
import { StrefaPrzesylania } from "@/components/formularze/StrefaPrzesylania";
import { Ikona } from "@/components/ikony/Ikona";
import { Plakietka } from "@/components/produkt/Plakietka";
import {
  MAKS_ZDJECIE_BAJTY,
  TYPY_ZDJEC,
  type ZdjecieFormularza,
} from "@/lib/admin/produkt-schemat";
import { przetworzZdjecie } from "@/lib/akcje/admin-produkty";
import { cn } from "@/lib/cn";
import { klientPrzegladarki } from "@/lib/supabase/przegladarka";

// Figma: kafel „Zdjęcia” w „Admin — Edytuj produkt” — Strefa przesyłania, miniatury 120 px
// (pierwsza = „Główne”, obrys Iskry), „Pierwsze zdjęcie jest główne. Kolejność zmienisz,
// przeciągając.”, błąd „Ten plik jest za duży.” pod miniaturami.
// Kolejność: przeciąganie myszą albo przyciski ← → (klawiatura). Plik idzie z przeglądarki
// prosto do Storage (limit akcji serwera 1 MB), serwer robi z niego WebP + AVIF.

type Blad = { tytul: string; opis: string };

const ZA_DUZY: Blad = {
  tytul: "Ten plik jest za duży.",
  opis: "Maksymalnie 5 MB. Zmniejsz zdjęcie i spróbuj jeszcze raz.",
};
const ZLY_TYP: Blad = {
  tytul: "Tego pliku nie da się dodać.",
  opis: "Wybierz zdjęcie JPG albo PNG.",
};

export function GaleriaZdjec({
  zdjecia,
  slug,
  onZmiana,
  blad,
}: {
  zdjecia: ZdjecieFormularza[];
  slug: string;
  onZmiana: (zdjecia: ZdjecieFormularza[]) => void;
  blad?: ReactNode;
}) {
  const [bladPliku, ustawBlad] = useState<Blad | null>(null);
  const [wToku, ustawWToku] = useState(0);
  const [przeciagane, ustawPrzeciagane] = useState<number | null>(null);

  async function dodaj(pliki: File[]) {
    ustawBlad(null);
    const ok = pliki.filter((p) => {
      if (!(TYPY_ZDJEC as readonly string[]).includes(p.type)) return (ustawBlad(ZLY_TYP), false);
      if (p.size > MAKS_ZDJECIE_BAJTY) return (ustawBlad(ZA_DUZY), false);
      return true;
    });
    if (!ok.length) return;
    ustawWToku((n) => n + ok.length);
    const magazyn = klientPrzegladarki().storage.from("produkty");
    let lista = zdjecia;
    for (const plik of ok) {
      try {
        const sciezka = `zrodla/${crypto.randomUUID()}.${plik.type === "image/png" ? "png" : "jpg"}`;
        const { error } = await magazyn.upload(sciezka, plik, { contentType: plik.type });
        if (error) throw error;
        const w = await przetworzZdjecie(sciezka, slug);
        if (w.ok) {
          lista = [...lista, w.zdjecie];
          onZmiana(lista);
        } else ustawBlad({ tytul: w.tytul, opis: w.opis });
      } catch {
        ustawBlad({ tytul: "Nie udało się wgrać zdjęcia.", opis: "Spróbuj jeszcze raz." });
      } finally {
        ustawWToku((n) => n - 1);
      }
    }
  }

  function przesun(z: number, na: number) {
    if (na < 0 || na >= zdjecia.length || z === na) return;
    const lista = [...zdjecia];
    const [el] = lista.splice(z, 1);
    lista.splice(na, 0, el);
    onZmiana(lista);
  }

  return (
    <div className="flex flex-col gap-l">
      <StrefaPrzesylania
        tytul="Przeciągnij zdjęcia tutaj"
        tytulPrzeciaganie="Upuść, żeby dodać"
        podpowiedz="albo wybierz z dysku · JPG albo PNG, do 5 MB"
        accept="image/jpeg,image/png"
        multiple
        onPliki={dodaj}
      />
      {zdjecia.length > 0 && (
        <ul className="flex flex-wrap gap-s" aria-label="Zdjęcia produktu, w kolejności">
          {zdjecia.map((z, i) => (
            <li
              key={z.sciezka}
              draggable
              onDragStart={() => ustawPrzeciagane(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (przeciagane !== null) przesun(przeciagane, i);
                ustawPrzeciagane(null);
              }}
              onDragEnd={() => ustawPrzeciagane(null)}
              className={cn(
                "group relative size-30 cursor-grab overflow-hidden rounded-control bg-surface-page",
                i === 0 && "outline-2 -outline-offset-2 outline-action-primary",
                przeciagane === i && "opacity-50",
              )}
            >
              <Image
                src={z.url}
                alt={`Zdjęcie ${i + 1}`}
                fill
                sizes="120px"
                className="pointer-events-none object-cover"
              />
              {i === 0 ? (
                <Plakietka kolor="iskra" className="absolute top-1.5 left-1.5">
                  Główne
                </Plakietka>
              ) : (
                <span className="absolute top-1.5 left-1.5 rounded-control bg-surface-inverse px-s py-xs type-label text-text-inverse">
                  {i + 1}
                </span>
              )}
              <span className="absolute inset-x-1.5 bottom-1.5 flex justify-between gap-xs opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100">
                <span className="flex gap-xs">
                  <PrzyciskZdjecia
                    etykieta={`Przesuń zdjęcie ${i + 1} wcześniej`}
                    onClick={() => przesun(i, i - 1)}
                    disabled={i === 0}
                  >
                    <Ikona nazwa="arrow-left" rozmiar={16} />
                  </PrzyciskZdjecia>
                  <PrzyciskZdjecia
                    etykieta={`Przesuń zdjęcie ${i + 1} dalej`}
                    onClick={() => przesun(i, i + 1)}
                    disabled={i === zdjecia.length - 1}
                  >
                    <Ikona nazwa="arrow-right" rozmiar={16} />
                  </PrzyciskZdjecia>
                </span>
                <PrzyciskZdjecia
                  etykieta={`Usuń zdjęcie ${i + 1}`}
                  onClick={() => onZmiana(zdjecia.filter((_, j) => j !== i))}
                >
                  <Ikona nazwa="close" rozmiar={16} />
                </PrzyciskZdjecia>
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="type-body-s text-text-secondary">
        Pierwsze zdjęcie jest główne. Kolejność zmienisz, przeciągając.
      </p>
      <div aria-live="polite" className="empty:hidden">
        {wToku > 0 && <p className="type-body-s text-text-secondary">Przygotowuję zdjęcie…</p>}
        {bladPliku && <Komunikat typ="blad" tytul={bladPliku.tytul} opis={bladPliku.opis} />}
        {blad && !bladPliku && <Komunikat typ="blad" tytul="Zdjęcia" opis={String(blad)} />}
      </div>
    </div>
  );
}

function PrzyciskZdjecia({
  etykieta,
  children,
  onClick,
  disabled,
}: {
  etykieta: string;
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={etykieta}
      onClick={onClick}
      disabled={disabled}
      className="flex size-8 cursor-pointer items-center justify-center rounded-control bg-surface-card text-text-primary disabled:hidden"
    >
      {children}
    </button>
  );
}

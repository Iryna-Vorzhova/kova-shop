"use client";

import Image from "next/image";
import { useActionState, useEffect, useRef } from "react";
import { Ikona } from "@/components/ikony/Ikona";
import { PozycjaKoszyka } from "@/components/produkt/PozycjaKoszyka";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { useZamknijOknoPrzyUkryciu } from "@/components/ui/useZamknijOknoPrzyUkryciu";
import { ogloszZmianeKoszyka } from "@/components/uklad/useLiczbaKoszyka";
import { dodajDoKoszyka, type PodgladDodania } from "@/lib/akcje/koszyk";
import { formatujCene } from "@/lib/cena";
import { liczbaProduktow } from "@/lib/kasa/widok";

// Figma: „Mini-koszyk — Desktop/Mobile — Ślady” (1073:5976 / 1073:7106), „Notatki UX — Mini-koszyk”.
// Szuflada z prawej (desktop) albo od dołu (mobile). <dialog> + showModal: fokus w szufladzie,
// tło nieaktywne, Esc zamyka, po zamknięciu fokus wraca na „Dodaj do koszyka”. Klik w tło też zamyka.
// „Pasuje do tego” — tylko mata, dodawana przyciskiem +.

export function MiniKoszyk({
  podglad,
  onZamknij,
}: {
  podglad: PodgladDodania | null;
  onZamknij: () => void;
}) {
  const okno = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = okno.current;
    if (!d) return;
    if (podglad && !d.open) d.showModal();
    if (!podglad && d.open) d.close();
  }, [podglad]);
  useZamknijOknoPrzyUkryciu(okno);

  return (
    <dialog
      ref={okno}
      aria-labelledby="mini-koszyk-tytul"
      onClose={onZamknij}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="m-0 mt-auto h-auto max-h-[90dvh] w-full max-w-none overflow-y-auto rounded-t-tile bg-surface-card p-0 text-text-primary backdrop:bg-surface-inverse/40 md:mt-s md:mr-s md:ml-auto md:h-[calc(100dvh-var(--spacing-s)*2)] md:max-h-none md:w-110 md:rounded-tile"
    >
      {podglad && (
        <Tresc key={podglad.znacznik} podglad={podglad} zamknij={() => okno.current?.close()} />
      )}
    </dialog>
  );
}

function Tresc({ podglad, zamknij }: { podglad: PodgladDodania; zamknij: () => void }) {
  const [mata, dodajMate, trwa] = useActionState(dodajDoKoszyka, null);
  useEffect(() => {
    if (mata?.status === "ok") ogloszZmianeKoszyka();
  }, [mata]);
  // Po dodaniu maty: nowa suma, bez sekcji „Pasuje do tego”.
  const poMacie = mata?.status === "ok" ? mata.podglad : null;
  const p = poMacie
    ? { ...podglad, razem: poMacie.razem, produkty: poMacie.produkty, mata: null }
    : podglad;

  return (
    <>
      <div className="flex min-h-full flex-col gap-l px-l pt-m pb-l md:px-xl md:pt-xl md:pb-l">
        <span aria-hidden className="mx-auto h-1 w-10 rounded-pill bg-border-default md:hidden" />
        <div className="flex items-center justify-between gap-m">
          <h2 id="mini-koszyk-tytul" className="flex items-center gap-s type-h4 text-text-primary">
            <Ikona
              nazwa="check-circle-outline"
              rozmiar={24}
              className="text-feedback-success-text"
            />
            Dodano do koszyka
          </h2>
          <button
            type="button"
            aria-label="Zamknij"
            onClick={zamknij}
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-control border border-border-default text-text-primary transition-colors duration-200 hover:border-border-strong"
          >
            <Ikona nazwa="close" rozmiar={20} />
          </button>
        </div>

        <PozycjaKoszyka
          wariant="kompaktowa"
          href={p.href}
          src={p.zdjecie?.src ?? null}
          alt={p.zdjecie?.alt ?? ""}
          nazwa={p.nazwa}
          opisWariantu={p.opis}
          cena={p.cena}
          ilosc={p.ilosc}
          etykietaIlosc="Ilość:"
          className="border-t-0 py-0"
        />

        {p.mata && (
          <form
            action={dodajMate}
            className="flex flex-col gap-m rounded-control bg-surface-page p-l"
          >
            <p className="type-label text-text-secondary">Pasuje do tego</p>
            <div className="flex items-center gap-m">
              <span className="relative size-14 shrink-0 overflow-hidden rounded-control bg-surface-inverse">
                {p.mata.zdjecie && (
                  <Image
                    src={p.mata.zdjecie.src}
                    alt=""
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                )}
              </span>
              <p className="flex min-w-0 flex-1 flex-col gap-xs">
                <span className="type-body text-text-primary">{p.mata.nazwa}</span>
                <span className="type-label text-text-secondary">{formatujCene(p.mata.cena)}</span>
              </p>
              <input type="hidden" name="wariant" value={p.mata.id} />
              <input type="hidden" name="ilosc" value="1" />
              <button
                type="submit"
                disabled={trwa}
                aria-label={`Dodaj do koszyka: ${p.mata.nazwa}`}
                className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-control bg-surface-inverse text-text-inverse transition-colors duration-200 hover:bg-action-primary hover:text-text-on-accent disabled:cursor-wait"
              >
                <Ikona nazwa="add" rozmiar={20} />
              </button>
            </div>
            {mata?.status === "blad" && (
              <p role="alert" className="type-body-s text-feedback-error-text">
                {mata.komunikat}
              </p>
            )}
          </form>
        )}

        <div className="mt-auto flex flex-col gap-l border-t border-border-default pt-l">
          <p className="flex items-baseline justify-between gap-m">
            <span className="type-body text-text-secondary">
              Razem · {liczbaProduktow(p.produkty)}
            </span>
            <span className="type-h3 text-text-primary">{formatujCene(p.razem)}</span>
          </p>
          <div className="flex flex-col gap-m">
            <ButtonSplit href="/checkout" pelnaSzerokosc onClick={zamknij}>
              Przejdź do kasy
            </ButtonSplit>
            <ButtonSplit href="/koszyk" wariant="secondary" pelnaSzerokosc onClick={zamknij}>
              Zobacz koszyk
            </ButtonSplit>
          </div>
          <p className="type-body-s text-text-secondary">
            Bez zakładania konta · Darmowa dostawa i zwrot · Wymiana wagi gratis w 30 dni
          </p>
        </div>
      </div>
    </>
  );
}

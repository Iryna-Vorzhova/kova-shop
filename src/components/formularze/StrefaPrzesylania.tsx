"use client";

import { useId, useState, type ComponentProps, type DragEvent, type ReactNode } from "react";
import { Ikona } from "@/components/ikony/Ikona";
import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Strefa przesyłania” (1126:661).
// Dropzone na zdjęcia. Cała strefa klikalna (otwiera wybór pliku) i dostępna z klawiatury
// (natywny input type="file" w etykiecie). Przeciąganie: obrys Iskry. Błąd: mówi, co poprawić.

type Props = Omit<ComponentProps<"input">, "type" | "children" | "onChange"> & {
  /** „Przeciągnij zdjęcia tutaj”. */
  tytul: ReactNode;
  /** „Upuść, żeby dodać” — w trakcie przeciągania. */
  tytulPrzeciaganie: ReactNode;
  /** Linia pod tytułem (formaty, limit). */
  podpowiedz?: ReactNode;
  /** Błąd z zewnątrz (np. z serwera). */
  blad?: ReactNode;
  /** Limit rozmiaru jednego pliku w bajtach. */
  maksBajty?: number;
  /** Tekst błędu, gdy plik przekracza `maksBajty`. */
  bladZaDuzy?: ReactNode;
  onPliki?: (pliki: File[]) => void;
};

export function StrefaPrzesylania({
  tytul,
  tytulPrzeciaganie,
  podpowiedz,
  blad,
  maksBajty,
  bladZaDuzy,
  onPliki,
  id,
  className,
  disabled,
  ...inputProps
}: Props) {
  const autoId = useId();
  const poleId = id ?? autoId;
  const [przeciaganie, setPrzeciaganie] = useState(false);
  const [bladWewnetrzny, setBladWewnetrzny] = useState<ReactNode>(null);
  const bladWidoczny = blad ?? bladWewnetrzny;

  function przyjmij(lista: FileList | null) {
    const pliki = lista ? Array.from(lista) : [];
    if (pliki.length === 0) return;
    if (maksBajty !== undefined && pliki.some((p) => p.size > maksBajty)) {
      setBladWewnetrzny(bladZaDuzy ?? null);
      return;
    }
    setBladWewnetrzny(null);
    onPliki?.(pliki);
  }

  function nadStrefa(e: DragEvent<HTMLLabelElement>) {
    if (disabled) return;
    e.preventDefault();
    setPrzeciaganie(true);
  }

  return (
    <label
      htmlFor={poleId}
      onDragEnter={nadStrefa}
      onDragOver={nadStrefa}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPrzeciaganie(false);
      }}
      onDrop={(e) => {
        if (disabled) return;
        e.preventDefault();
        setPrzeciaganie(false);
        przyjmij(e.dataTransfer.files);
      }}
      className={cn(
        "flex w-full cursor-pointer flex-col items-center gap-3 rounded-tile border-dashed px-l py-xl text-center transition-colors duration-200",
        "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-action-primary",
        "has-disabled:cursor-not-allowed has-disabled:opacity-60",
        przeciaganie
          ? "border-2 border-action-primary bg-surface-highlight"
          : bladWidoczny
            ? "border-2 border-feedback-error-border bg-feedback-error-surface"
            : "border border-border-strong bg-surface-page",
        className,
      )}
    >
      <input
        {...inputProps}
        id={poleId}
        type="file"
        disabled={disabled}
        aria-invalid={bladWidoczny ? true : undefined}
        onChange={(e) => {
          przyjmij(e.currentTarget.files);
        }}
        className="sr-only"
      />
      <Ikona
        nazwa="add"
        rozmiar={32}
        className={
          bladWidoczny && !przeciaganie ? "text-feedback-error-text" : "text-action-primary"
        }
      />
      <span
        aria-live="polite"
        className={cn(
          "type-body-l",
          bladWidoczny && !przeciaganie ? "text-feedback-error-text" : "text-text-primary",
        )}
      >
        {przeciaganie ? tytulPrzeciaganie : (bladWidoczny ?? tytul)}
      </span>
      {podpowiedz && <span className="type-body-s text-text-secondary">{podpowiedz}</span>}
    </label>
  );
}

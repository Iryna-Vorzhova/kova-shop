"use client";

import { useRouter } from "next/navigation";
import { Ikona } from "@/components/ikony/Ikona";

// × w „Pasku quizu”: zamyka quiz i wraca do poprzedniej strony.
// Bez historii (wejście z linku) — przejście na `awaryjnie` (domyślnie Home).
// Uwagi z testów: w quizie nie ma menu i nie było jasne, jak wrócić — przy × jest napis „Wyjdź”.

export function ZamknijQuiz({
  etykieta,
  awaryjnie = "/",
}: {
  /** Pełna nazwa dla czytnika ekranu, np. „Zamknij”. Widoczny napis to „Wyjdź”. */
  etykieta: string;
  awaryjnie?: string;
}) {
  const router = useRouter();
  return (
    <button
      type="button"
      title={etykieta}
      onClick={() => (window.history.length > 1 ? router.back() : router.push(awaryjnie))}
      className="flex h-(--size-control) shrink-0 cursor-pointer items-center gap-s rounded-control border border-border-default bg-surface-card pr-s pl-m type-label text-text-primary transition-colors duration-200 hover:bg-action-primary hover:text-text-on-accent"
    >
      Wyjdź
      <Ikona nazwa="close" rozmiar={20} />
    </button>
  );
}

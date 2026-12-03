"use client";

import { useRouter } from "next/navigation";
import { PrzyciskIkony } from "@/components/nawigacja/PrzyciskIkony";

// × w „Pasku quizu”: zamyka quiz i wraca do poprzedniej strony.
// Bez historii (wejście z linku) — przejście na `awaryjnie` (domyślnie Home).

export function ZamknijQuiz({
  etykieta,
  awaryjnie = "/",
}: {
  etykieta: string;
  awaryjnie?: string;
}) {
  const router = useRouter();
  return (
    <PrzyciskIkony
      wariant="secondary"
      ikona="close"
      etykieta={etykieta}
      onClick={() => (window.history.length > 1 ? router.back() : router.push(awaryjnie))}
    />
  );
}

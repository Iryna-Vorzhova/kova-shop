"use client";

import { usePathname, useRouter } from "next/navigation";
import { ListaRozwijana } from "@/components/formularze/ListaRozwijana";
import { cn } from "@/lib/cn";
import { TEMATY_POMOCY } from "./tematy";

// Mobile: „Temat pomocy (przełącznik)” — instancja „Lista rozwijana” (1126:645) w kaflu nagłówka.
// „Notatki UX — Pomoc w Moim koncie” pkt 04: zamiast bocznego menu, bez przewijanych pasków.
// Wybór tematu od razu przechodzi na stronę (natywny <select>).

export function PrzelacznikTematu({ className }: { className?: string }) {
  const sciezka = usePathname();
  const router = useRouter();
  return (
    <ListaRozwijana
      label="Temat pomocy"
      value={sciezka}
      onChange={(e) => router.push(e.target.value)}
      className={cn("md:hidden", className)}
    >
      {TEMATY_POMOCY.map((t) => (
        <option key={t.href} value={t.href}>
          {t.etykieta}
        </option>
      ))}
    </ListaRozwijana>
  );
}

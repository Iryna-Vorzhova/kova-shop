import type { Metadata } from "next";
import { Suspense } from "react";
import { ZamowieniaKonta } from "@/components/konto/ZamowieniaKonta";
import { wymagajUzytkownika } from "@/lib/konto/sesja";
import { zamowieniaKonta } from "@/lib/konto/zamowienia";

export const metadata: Metadata = { title: "Zamówienia", robots: { index: false } };

async function Tresc() {
  const u = await wymagajUzytkownika("/konto/zamowienia");
  return <ZamowieniaKonta zamowienia={await zamowieniaKonta(u.id)} />;
}

export default function Zamowienia() {
  return (
    <Suspense fallback={<div className="h-140 rounded-tile bg-surface-card" aria-busy />}>
      <Tresc />
    </Suspense>
  );
}

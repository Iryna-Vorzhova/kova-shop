import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { KafelAuth } from "@/components/konto/KafelAuth";
import { Rejestracja } from "@/components/konto/FormularzRejestracji";
import { bezpiecznyAdres } from "@/lib/konto/adresy";
import { pobierzUzytkownika } from "@/lib/konto/sesja";

export const metadata: Metadata = { title: "Załóż konto", robots: { index: false } };

async function Tresc({ searchParams }: PageProps<"/rejestracja">) {
  const p = await searchParams;
  const dalej = typeof p.dalej === "string" ? bezpiecznyAdres(p.dalej) : undefined;
  if (await pobierzUzytkownika()) redirect(dalej ?? "/konto");
  return <Rejestracja dalej={dalej} />;
}

export default function StronaRejestracji(props: PageProps<"/rejestracja">) {
  return (
    <KafelAuth>
      <Suspense fallback={<div className="h-160" aria-busy />}>
        <Tresc {...props} />
      </Suspense>
    </KafelAuth>
  );
}

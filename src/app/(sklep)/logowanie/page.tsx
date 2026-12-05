import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LinkTekstowy } from "@/components/nawigacja/LinkTekstowy";
import { FormularzLogowania } from "@/components/konto/FormularzLogowania";
import { KafelAuth, PrzelacznikKonta, TytulAuth } from "@/components/konto/KafelAuth";
import { bezpiecznyAdres } from "@/lib/konto/adresy";
import { pobierzUzytkownika } from "@/lib/konto/sesja";

export const metadata: Metadata = { title: "Zaloguj się", robots: { index: false } };

async function Tresc({ searchParams }: PageProps<"/logowanie">) {
  const p = await searchParams;
  const dalej = typeof p.dalej === "string" ? bezpiecznyAdres(p.dalej) : undefined;
  if (await pobierzUzytkownika()) redirect(dalej ?? "/konto");
  return (
    <>
      <PrzelacznikKonta aktywny="logowanie" dalej={dalej} />
      <TytulAuth pierwsze="Witaj z powrotem." drugie="Trening czeka." />
      <FormularzLogowania dalej={dalej} bladLinku={p.blad === "link"} />
      <div className="flex flex-col gap-s border-t border-border-default pt-l">
        <p className="type-body text-text-primary">Wolisz bez konta? Nie ma sprawy.</p>
        <LinkTekstowy href="/koszyk">Kup jako gość →</LinkTekstowy>
      </div>
    </>
  );
}

export default function Logowanie(props: PageProps<"/logowanie">) {
  return (
    <KafelAuth>
      <Suspense fallback={<div className="h-140" aria-busy />}>
        <Tresc {...props} />
      </Suspense>
    </KafelAuth>
  );
}

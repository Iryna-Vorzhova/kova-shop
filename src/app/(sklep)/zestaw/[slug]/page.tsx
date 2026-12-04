import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { metadaneProduktu, StronaProduktu } from "@/components/pdp/StronaProduktu";
import { pobierzProdukt, slugiProduktow } from "@/lib/produkt";

// Figma: 🎨UI → „PDP zestawu — Desktop — Ślady” (1112:14237) i „PDP zestawu — Mobile — Ślady” (1112:14616).
// Tylko zestawy (kettlebelle i mata mają /produkt/[slug]).
// Wybrane wykończenie w adresie: /zestaw/performance?wykonczenie=surowa-stal.

export async function generateStaticParams() {
  return (await slugiProduktow("zestaw")).map((slug) => ({ slug }));
}

async function produkt(slug: string) {
  const p = await pobierzProdukt(slug);
  return p && p.rodzaj === "zestaw" ? p : null;
}

export async function generateMetadata({ params }: PageProps<"/zestaw/[slug]">): Promise<Metadata> {
  const p = await produkt((await params).slug);
  return p ? metadaneProduktu(p) : {};
}

export default async function StronaZestawu({ params, searchParams }: PageProps<"/zestaw/[slug]">) {
  const p = await produkt((await params).slug);
  if (!p) notFound();
  const wykonczenie = searchParams.then((s) =>
    typeof s.wykonczenie === "string" ? s.wykonczenie : null,
  );
  return <StronaProduktu produkt={p} wykonczenie={wykonczenie} />;
}

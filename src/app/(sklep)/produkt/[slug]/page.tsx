import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { metadaneProduktu, StronaProduktu } from "@/components/pdp/StronaProduktu";
import { pobierzProdukt, slugiProduktow } from "@/lib/produkt";

// Figma: 🎨UI → „PDP — Desktop — Ślady” (1061:3652) i „PDP — Mobile — Ślady” (1062:3871).
// Kettlebelle i mata (zestawy mają /zestaw/[slug]). Każda waga to osobny produkt.
// Wybrane wykończenie w adresie: /produkt/kova-kettlebell-16?wykonczenie=surowa-stal.

export async function generateStaticParams() {
  return (await slugiProduktow("pozostale")).map((slug) => ({ slug }));
}

async function produkt(slug: string) {
  const p = await pobierzProdukt(slug);
  return p && p.rodzaj !== "zestaw" ? p : null;
}

export async function generateMetadata({
  params,
}: PageProps<"/produkt/[slug]">): Promise<Metadata> {
  const p = await produkt((await params).slug);
  return p ? metadaneProduktu(p) : {};
}

export default async function StronaPdp({ params, searchParams }: PageProps<"/produkt/[slug]">) {
  const p = await produkt((await params).slug);
  if (!p) notFound();
  const wykonczenie = searchParams.then((s) =>
    typeof s.wykonczenie === "string" ? s.wykonczenie : null,
  );
  return <StronaProduktu produkt={p} wykonczenie={wykonczenie} />;
}

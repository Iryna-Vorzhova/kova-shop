import type { Metadata } from "next";
import { CzteryObietnice } from "@/components/home/CzteryObietnice";
import { Hero } from "@/components/home/Hero";
import { Miejsca } from "@/components/home/Miejsca";
import { OpinieHome } from "@/components/home/Opinie";
import { RysySaWCenie } from "@/components/home/RysySaWCenie";
import { ZacznijTutaj } from "@/components/home/ZacznijTutaj";
import { Zestawy } from "@/components/home/Zestawy";
import { ZobaczZBliska } from "@/components/home/ZobaczZBliska";
import { zobaczZBliskaHome } from "@/components/home/dane-hotspotow";
import { JsonLd } from "@/components/seo/JsonLd";
import { daneOrganizacji } from "@/lib/seo";

// Figma: 🎨UI → „Home — Desktop — Ślady” i „Home — Mobile — Ślady”, sekcje w kolejności z ramki.
// Dane produktów i opinii z Supabase („use cache”), więc cała strona trafia do statycznej powłoki.

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <JsonLd dane={daneOrganizacji()} />
      <Hero />
      <RysySaWCenie />
      <CzteryObietnice />
      <ZacznijTutaj />
      <ZobaczZBliska dane={zobaczZBliskaHome} />
      <Zestawy />
      <Miejsca />
      <OpinieHome />
    </>
  );
}

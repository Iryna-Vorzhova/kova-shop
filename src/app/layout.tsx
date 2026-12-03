import type { Metadata } from "next";
import { cn } from "@/lib/cn";
import { geist, geistMono, spaceGrotesk } from "./fonty";
import "./globals.css";

// Opis z hero Home (Figma): „Jeden kettlebell zamiast stojaka sprzętu. Bez karnetu i bez grafiku.”
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "KOVA — Twoja siłownia. Wszędzie.", template: "%s — KOVA" },
  description: "Jeden kettlebell zamiast stojaka sprzętu. Bez karnetu i bez grafiku.",
  openGraph: { type: "website", locale: "pl_PL", siteName: "KOVA" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pl"
      className={cn(spaceGrotesk.variable, geist.variable, geistMono.variable, "h-full")}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}

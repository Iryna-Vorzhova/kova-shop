import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";

// Tylko grubości użyte w ekranach „Ślady” (Figma): Space Grotesk 400/500, Geist 400, Geist Mono 500.
export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const geist = Geist({
  subsets: ["latin", "latin-ext"],
  weight: ["400"],
  variable: "--font-geist",
  display: "swap",
});

export const geistMono = Geist_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["500"],
  variable: "--font-geist-mono",
  display: "swap",
});

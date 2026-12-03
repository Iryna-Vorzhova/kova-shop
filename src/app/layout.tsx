import type { Metadata } from "next";
import { cn } from "@/lib/cn";
import { geist, geistMono, spaceGrotesk } from "./fonty";
import "./globals.css";

export const metadata: Metadata = {
  title: "KOVA",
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

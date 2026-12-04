import type { Metadata } from "next";
import { Strona404 } from "@/components/strona-404/Strona404";

// 404 w układzie sklepu (pasek, nawigacja, stopka z (sklep)/layout.tsx).
// Renderowana, gdy w grupie (sklep) padnie notFound() — także z catch-all [...nieznany]
// dla każdego nieznanego adresu. Status HTTP 404 i noindex dodaje Next.js.

export const metadata: Metadata = {
  title: "Błąd 404",
  description: "Link może być stary albo z literówką. Wracajmy na trasę.",
};

export default function NieZnaleziono() {
  return <Strona404 />;
}

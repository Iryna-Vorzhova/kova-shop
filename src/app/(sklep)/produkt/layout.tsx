import { DostawcaWykonczenia } from "@/components/pdp/WybraneWykonczenie";

// Układ stron produktu: wybrane wykończenie przeżywa przejście między wagami (8 → 24 kg),
// więc galeria i kafel zakupu nie wracają na chwilę do domyślnego koloru.

export default function UkladProduktu({ children }: LayoutProps<"/produkt">) {
  return <DostawcaWykonczenia>{children}</DostawcaWykonczenia>;
}

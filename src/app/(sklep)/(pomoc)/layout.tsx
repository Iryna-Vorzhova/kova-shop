import { KafelPomocy } from "@/components/pomoc/KafelPomocy";
import { MenuPomocy } from "@/components/pomoc/MenuPomocy";

// Układ stron Pomocy (Figma: „Moje konto — Pomoc — …”, wersja dla gościa — docs/decyzje.md G).
// Desktop: kolumna boczna 320 px (menu Pomocy + „Kafel — pomoc”) i główna kolumna z kaflami.
// Mobile: bez bocznego menu (przełącznik „Temat pomocy” jest w nagłówku strony),
// „Kafel — pomoc” na końcu treści.

export default function UkladPomocy({ children }: LayoutProps<"/">) {
  return (
    <div className="flex w-full flex-col gap-s px-s pt-section pb-4xl md:flex-row md:items-start">
      <div className="hidden w-[320px] shrink-0 flex-col gap-s md:flex">
        <MenuPomocy />
        <KafelPomocy />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-s">
        {children}
        <KafelPomocy className="md:hidden" />
      </div>
    </div>
  );
}

import { Suspense } from "react";
import { KafelMenuKonta } from "@/components/konto/MenuKonta";
import { KafelPomocy } from "@/components/pomoc/KafelPomocy";
import { MenuPomocy } from "@/components/pomoc/MenuPomocy";
import { daneMenuKonta } from "@/lib/konto/menu";
import { pobierzUzytkownika } from "@/lib/konto/sesja";

// Układ stron Pomocy (Figma: „Moje konto — Pomoc — …”).
// Desktop: kolumna boczna 320 px (menu + „Kafel — pomoc”) i główna kolumna z kaflami.
// Gość: samo menu Pomocy z „Zaloguj się” (decyzja G). Zalogowany: pełne menu konta
// z rozwiniętą grupą „Pomoc” i aktywną podpozycją.
// Mobile: bez bocznego menu (przełącznik „Temat pomocy” jest w nagłówku strony),
// „Kafel — pomoc” na końcu treści.

async function Menu() {
  const u = await pobierzUzytkownika();
  return u ? <KafelMenuKonta dane={daneMenuKonta(u)} /> : <MenuPomocy />;
}

export default function UkladPomocy({ children }: LayoutProps<"/">) {
  return (
    <div className="flex w-full flex-col gap-s px-s pt-section pb-4xl md:flex-row md:items-start">
      <div className="hidden w-[320px] shrink-0 flex-col gap-s md:flex">
        <Suspense fallback={<MenuPomocy />}>
          <Menu />
        </Suspense>
        <KafelPomocy />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-s">
        {children}
        <KafelPomocy className="md:hidden" />
      </div>
    </div>
  );
}

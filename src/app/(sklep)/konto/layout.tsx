import { Suspense } from "react";
import { KafelMenuKonta, KafelPowrotu, KafelWyloguj } from "@/components/konto/MenuKonta";
import { daneMenuKonta } from "@/lib/konto/menu";
import { wymagajUzytkownika } from "@/lib/konto/sesja";

// Układ Mojego konta (Figma: „Zamówienia — Ślady” 1103:10567 i pokrewne).
// Desktop: kafel menu 320 px + główna kolumna. Mobile: bez menu — „← Moje konto” u góry,
// „Wyloguj” na dole (na samym /konto lista menu jest treścią strony).
// Dostęp: proxy przekierowuje gościa, a tu i w każdej stronie sesję sprawdzamy jeszcze raz na serwerze.

async function Menu() {
  const u = await wymagajUzytkownika("/konto");
  return <KafelMenuKonta dane={daneMenuKonta(u)} />;
}

export default function UkladKonta({ children }: LayoutProps<"/konto">) {
  return (
    <div className="flex w-full flex-col gap-s px-s pt-section pb-4xl md:flex-row md:items-start">
      <div className="hidden w-[320px] shrink-0 md:block">
        <Suspense fallback={<div className="h-112 rounded-tile bg-surface-card" />}>
          <Menu />
        </Suspense>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-s">
        <KafelPowrotu />
        {children}
        <KafelWyloguj />
      </div>
    </div>
  );
}

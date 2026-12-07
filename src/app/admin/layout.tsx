import type { Metadata } from "next";
import { Suspense } from "react";
import { BrakDostepu, LogowanieAdmina } from "@/components/admin/BramaAdmina";
import { MenuAdmina } from "@/components/admin/MenuAdmina";
import { pobierzUzytkownika } from "@/lib/konto/sesja";

// Panel admina — osobny układ, bez nawigacji sklepu i banera cookie. Bramka:
// gość → logowanie, konto bez roli admin → „Brak dostępu”, admin → menu + strona.
// Każda strona i akcja panelu sprawdza rolę jeszcze raz (wymagajAdmina / adminAkcji),
// a bazę chroni RLS (is_admin()).

export const metadata: Metadata = {
  title: { default: "Panel admina", template: "%s — Panel admina KOVA" },
  robots: { index: false, follow: false },
};

async function Brama({ children }: { children: React.ReactNode }) {
  const u = await pobierzUzytkownika();
  if (!u) return <LogowanieAdmina />;
  if (!u.admin) return <BrakDostepu />;
  return (
    <div className="flex flex-1 flex-col gap-s p-s md:flex-row md:items-start">
      <MenuAdmina />
      <main id="tresc" className="flex min-w-0 flex-1 flex-col gap-s">
        {children}
      </main>
    </div>
  );
}

export default function UkladAdmina({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface-page">
      <a
        href="#tresc"
        className="sr-only z-50 rounded-control bg-surface-card px-m py-s type-label focus:not-sr-only focus:fixed focus:top-s focus:left-s"
      >
        Przejdź do treści
      </a>
      <Suspense fallback={<div className="flex-1" aria-busy />}>
        <Brama>{children}</Brama>
      </Suspense>
    </div>
  );
}

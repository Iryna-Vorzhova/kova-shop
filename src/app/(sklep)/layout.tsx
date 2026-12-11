import { PasekInformacyjny } from "@/components/nawigacja/PasekInformacyjny";
import { Stopka } from "@/components/nawigacja/Stopka";
import { BanerCookie } from "@/components/uklad/BanerCookie";
import { Naglowek } from "@/components/uklad/Naglowek";
import { NewsletterStopki } from "@/components/uklad/NewsletterStopki";
import { daneStopki } from "@/lib/nawigacja";

// Układ sklepu (Figma, ramki „— Ślady”): pasek informacyjny, pływająca nawigacja nad treścią
// (przyklejona przy przewijaniu; leży bezpośrednio w <body>, żeby trzymała się do końca strony),
// treść z marginesem 8 px, stopka bento. Kasa ma osobny, skrócony układ (faza 6).

export default function UkladSklepu({ children }: LayoutProps<"/">) {
  return (
    <>
      <a
        href="#tresc"
        className="sr-only z-50 rounded-control bg-surface-card px-m py-s type-label focus:not-sr-only focus:fixed focus:top-s focus:left-s"
      >
        Przejdź do treści
      </a>
      <PasekInformacyjny
        teksty={["Darmowa dostawa w całej UE", "Dożywotnia gwarancja na każdy odlew"]}
      />
      <Naglowek />
      <main id="tresc" className="flex flex-1 flex-col">
        {children}
      </main>
      <Stopka dane={daneStopki} newsletter={<NewsletterStopki />} />
      <BanerCookie />
    </>
  );
}

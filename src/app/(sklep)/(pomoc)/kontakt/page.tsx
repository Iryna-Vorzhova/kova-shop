import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Ikona, type NazwaIkony } from "@/components/ikony/Ikona";
import { FormularzKontaktu } from "@/components/pomoc/FormularzKontaktu";
import { NaglowekPomocy } from "@/components/pomoc/NaglowekPomocy";
import { cn } from "@/lib/cn";

// Figma: „Moje konto — Pomoc — Kontakt” (desktop 1106:13419, mobile 1106:13633).
// Bez „Kafla — pomoc” (jesteśmy już na stronie kontaktu).

export const metadata: Metadata = {
  title: "Kontakt",
  description:
    "Pytanie o wagę, zamówienie albo cokolwiek innego. Odpowiadamy w ciągu jednego dnia roboczego.",
  alternates: { canonical: "C:/Program Files/Git/kontakt" },
};

// TODO(Figma): adresy profili social media — brak w Figmie i w Mapie nawigacji (jak w Stopce).
const SOCIAL: { ikona: NazwaIkony; etykieta: string }[] = [
  { ikona: "instagram-outline", etykieta: "Instagram" },
  { ikona: "tiktok-outline", etykieta: "TikTok" },
  { ikona: "youtube-outline", etykieta: "YouTube" },
];

function KafelKontaktu({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-s rounded-tile bg-surface-card p-xl", className)}>
      {children}
    </div>
  );
}

export default function StronaKontaktu() {
  return (
    <>
      <NaglowekPomocy
        biezaca="Kontakt"
        tytul="Napisz do nas."
        tytulMuted="Odpisze człowiek."
        lead="Pytanie o wagę, zamówienie albo cokolwiek innego. Odpowiadamy w ciągu jednego dnia roboczego."
      />

      <div className="flex flex-col gap-s md:flex-row md:items-start">
        <section
          aria-label="Formularz kontaktowy"
          className="flex min-w-0 flex-1 rounded-tile bg-surface-card px-l py-xl md:p-2xl"
        >
          <FormularzKontaktu />
        </section>

        <div className="flex flex-col gap-s md:w-[360px] md:shrink-0">
          <KafelKontaktu>
            <Ikona nazwa="email-outline" rozmiar={24} className="text-text-primary" />
            <h2 className="type-label text-text-secondary">E-mail</h2>
            <a
              href="mailto:support@kovakettlebell.com"
              className="type-body-l break-all text-text-primary underline-offset-4 hover:text-text-accent hover:underline"
            >
              support@kovakettlebell.com
            </a>
          </KafelKontaktu>
          <KafelKontaktu>
            <Ikona nazwa="calendar_month" rozmiar={24} className="text-text-primary" />
            <h2 className="type-label text-text-secondary">Godziny</h2>
            <p className="type-body-l text-text-primary">pon.–pt., 9:00–18:00</p>
          </KafelKontaktu>
          <KafelKontaktu className="gap-m">
            <h2 className="type-label text-text-secondary">Social media</h2>
            <ul className="flex gap-m">
              {SOCIAL.map((s) => (
                <li key={s.ikona}>
                  <Ikona nazwa={s.ikona} rozmiar={24} etykieta={s.etykieta} />
                </li>
              ))}
            </ul>
            <p className="type-body-s text-text-secondary">
              Pokazujemy treningi i odpowiadamy w wiadomościach.
            </p>
          </KafelKontaktu>
        </div>
      </div>
    </>
  );
}

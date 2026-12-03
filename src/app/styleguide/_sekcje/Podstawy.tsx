import tokeny from "@/styles/tokens.json";
import { Ikona } from "@/components/ikony/Ikona";
import { IKONY, type NazwaIkony } from "@/components/ikony/sciezki";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { Komponent, Sekcja, Wariant } from "./Pokaz";

const skale = tokeny.primitive as Record<string, Record<string, string>>;
const nazwySkal: Record<string, string> = {
  black: "Żeliwo (Black)",
  orange: "Iskra (Orange)",
  gray: "Beton (Gray)",
  red: "Błąd (Red)",
  green: "Sukces (Green)",
  yellow: "Uwaga (Yellow)",
};

export function Podstawy() {
  return (
    <Sekcja id="podstawy" tytul="Podstawy">
      <Komponent nazwa="Kolory — prymitywy" figma="996:1807">
        <div className="gap-m flex flex-col">
          {Object.entries(skale).map(([skala, stopnie]) => (
            <div key={skala} className="gap-xs flex flex-col">
              <p className="type-label">{nazwySkal[skala]}</p>
              <div className="gap-xs flex flex-wrap">
                {Object.keys(stopnie)
                  .reverse()
                  .map((k) => (
                    <div key={k} className="gap-xs flex w-20 flex-col">
                      <div
                        className="rounded-control border-border-default h-12 border"
                        style={{ background: `var(--color-${skala}-${k})` }}
                      />
                      <span className="type-body-s">{k}</span>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </Komponent>

      <Komponent nazwa="Kolory — role" figma="998:1814">
        <div className="gap-s grid w-full grid-cols-[repeat(auto-fill,minmax(14rem,1fr))]">
          {Object.keys(tokeny.semantic).map((rola) => (
            <div key={rola} className="gap-s flex items-center">
              <div
                className="rounded-control border-border-default size-10 shrink-0 border"
                style={{ background: `var(--color-${rola})` }}
              />
              <span className="type-body-s">{rola}</span>
            </div>
          ))}
        </div>
      </Komponent>

      <Komponent
        nazwa="Typografia"
        figma="989:1787"
        opis="Style Desktop / Mobile przełączają się poniżej 768 px."
      >
        <div className="gap-m flex flex-col">
          <p className="type-h1">H1 Space Grotesk</p>
          <p className="type-h2">H2 Space Grotesk</p>
          <p className="type-h3">H3 Space Grotesk</p>
          <p className="type-h4">H4 Space Grotesk</p>
          <p className="type-body-l">Body L Geist — zażółć gęślą jaźń 0123456789</p>
          <p className="type-body">Body Geist — zażółć gęślą jaźń 0123456789</p>
          <p className="type-body-s">Body S Geist — zażółć gęślą jaźń 0123456789</p>
          <p className="type-label">Label Geist Mono — zażółć gęślą jaźń</p>
        </div>
      </Komponent>

      <Komponent nazwa="Odstępy i promienie" figma="978:1802">
        <div className="gap-s flex flex-col">
          {Object.keys(tokeny.value.space).map((k) => (
            <div key={k} className="gap-m flex items-center">
              <span className="type-label w-28">space/{k}</span>
              <div className="bg-action-primary h-4" style={{ width: `var(--spacing-${k})` }} />
            </div>
          ))}
        </div>
        <div className="gap-m flex">
          {Object.keys(tokeny.value.radius).map((k) => (
            <Wariant key={k} nazwa={`radius/${k}`}>
              <div
                className="border-border-strong bg-surface-card size-16 border"
                style={{ borderRadius: `var(--radius-${k})` }}
              />
            </Wariant>
          ))}
        </div>
      </Komponent>

      <Komponent
        nazwa="Ikony"
        figma="1018:3634"
        opis="Material Symbols Outlined · weight 400 · siatka 24. Własne: kettlebell, social."
      >
        <div className="gap-m grid w-full grid-cols-[repeat(auto-fill,minmax(11rem,1fr))]">
          {(Object.keys(IKONY) as NazwaIkony[]).map((n) => (
            <div key={n} className="gap-s flex items-center">
              <Ikona nazwa={n} />
              <span className="type-body-s">{n}</span>
            </div>
          ))}
        </div>
      </Komponent>

      <Komponent
        nazwa="Button — split"
        figma="953:3577"
        opis="Przycisk dzielony: etykieta + kwadrat ze strzałką, wysokość 40. Hover: strzałka skręca w górę, etykieta się wydłuża. Pressed: oba elementy w kolorze hover."
      >
        {(["primary", "secondary", "ciemny"] as const).map((w) => (
          <div key={w} className="gap-l flex flex-wrap">
            <Wariant nazwa={`${w} · default (najedź, kliknij)`}>
              <ButtonSplit wariant={w}>Zobacz kettlebelle</ButtonSplit>
            </Wariant>
            <Wariant nazwa={`${w} · disabled`}>
              <ButtonSplit wariant={w} disabled>
                Zobacz kettlebelle
              </ButtonSplit>
            </Wariant>
          </div>
        ))}
      </Komponent>
    </Sekcja>
  );
}

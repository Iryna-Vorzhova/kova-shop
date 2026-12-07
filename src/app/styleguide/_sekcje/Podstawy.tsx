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
        <div className="flex flex-col gap-m">
          {Object.entries(skale).map(([skala, stopnie]) => (
            <div key={skala} className="flex flex-col gap-xs">
              <p className="type-label">{nazwySkal[skala]}</p>
              <div className="flex flex-wrap gap-xs">
                {Object.keys(stopnie)
                  .reverse()
                  .map((k) => (
                    <div key={k} className="flex w-20 flex-col gap-xs">
                      <div
                        className="h-12 rounded-control border border-border-default"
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
        <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-s">
          {Object.keys(tokeny.semantic).map((rola) => (
            <div key={rola} className="flex items-center gap-s">
              <div
                className="size-10 shrink-0 rounded-control border border-border-default"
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
        <div className="flex flex-col gap-m">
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
        <div className="flex flex-col gap-s">
          {Object.keys(tokeny.value.space).map((k) => (
            <div key={k} className="flex items-center gap-m">
              <span className="w-28 type-label">space/{k}</span>
              <div className="h-4 bg-action-primary" style={{ width: `var(--spacing-${k})` }} />
            </div>
          ))}
        </div>
        <div className="flex gap-m">
          {Object.keys(tokeny.value.radius).map((k) => (
            <Wariant key={k} nazwa={`radius/${k}`}>
              <div
                className="size-16 border border-border-strong bg-surface-card"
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
        <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-m">
          {(Object.keys(IKONY) as NazwaIkony[]).map((n) => (
            <div key={n} className="flex items-center gap-s">
              <Ikona nazwa={n} />
              <span className="type-body-s">{n}</span>
            </div>
          ))}
        </div>
      </Komponent>

      <Komponent
        nazwa="Button — split"
        figma="953:3577"
        opis="Przycisk dzielony: etykieta + kwadrat ze strzałką, wysokość 40. Hover i Pressed: strzałka przejeżdża w prawo; Primary — oba elementy w primary-hover, Secondary — oba na tle strony (kwadrat bez obramowania), Ciemny bez zmiany koloru."
      >
        {(["primary", "secondary", "ciemny"] as const).map((w) => (
          <div key={w} className="flex flex-wrap gap-l">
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

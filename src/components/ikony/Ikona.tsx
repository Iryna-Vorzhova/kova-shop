import type { SVGProps } from "react";
import { IKONY, type NazwaIkony } from "./sciezki";

type Props = Omit<SVGProps<SVGSVGElement>, "children"> & {
  nazwa: NazwaIkony;
  /** Rozmiar w px (siatka 24). Domyślnie 24. */
  rozmiar?: number;
  /** Tekst dla czytnika ekranu. Bez niego ikona jest dekoracyjna (aria-hidden). */
  etykieta?: string;
};

export function Ikona({ nazwa, rozmiar = 24, etykieta, ...rest }: Props) {
  return (
    <svg
      width={rozmiar}
      height={rozmiar}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={etykieta ? "img" : undefined}
      aria-label={etykieta}
      aria-hidden={etykieta ? undefined : true}
      focusable="false"
      {...rest}
    >
      {IKONY[nazwa].map((k, i) =>
        "obrys" in k && k.obrys ? (
          <path
            key={i}
            d={k.d}
            fill={"wypelnij" in k && k.wypelnij ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <path key={i} d={k.d} fill="currentColor" />
        ),
      )}
    </svg>
  );
}

export type { NazwaIkony };

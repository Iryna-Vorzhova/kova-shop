"use client";

import { useActionState, useEffect, useState } from "react";
import { Komunikat } from "@/components/formularze/Komunikat";
import { ListaRozwijana } from "@/components/formularze/ListaRozwijana";
import { PoleTekstowe } from "@/components/formularze/PoleTekstowe";
import { PoleWieloliniowe } from "@/components/formularze/PoleWieloliniowe";
import { PoleWyboru } from "@/components/formularze/PoleWyboru";
import { LinkTekstowy } from "@/components/nawigacja/LinkTekstowy";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import type { EdycjaProduktu, RodzajProduktu } from "@/lib/admin/produkt";
import { cenaDoPola, slugZNazwy, type ZdjecieFormularza } from "@/lib/admin/produkt-schemat";
import { napiszSzkic } from "@/lib/akcje/admin-ai";
import { dodajProdukt, zapiszProdukt, type StanProduktu } from "@/lib/akcje/admin-produkty";
import { GaleriaZdjec } from "./GaleriaZdjec";

// Figma: „Admin — Edytuj produkt — Ślady” (1127:15611 / mobile 1127:15757).
// „Dodaj produkt” — ten sam formularz, pusty (propozycja z docs/decyzje.md C).
// Kolumny: lewa (Podstawowe, Zdjęcia), prawa 400 px (Cena i magazyn, Wariant); na dole pasek
// „Niezapisane zmiany: …” z Anuluj / Zapisz. Szkic z AI wpisuje się do pola Opis — zapis po „Zapisz”.

const START: StanProduktu = { status: "start" };

const KATEGORIE: { id: RodzajProduktu; nazwa: string }[] = [
  { id: "kettlebell", nazwa: "Kettlebelle" },
  { id: "akcesorium", nazwa: "Akcesoria" },
];
const WAGI = [8, 12, 16, 20, 24, 28, 32];

type Pola = {
  nazwa: string;
  slug: string;
  opis: string;
  cena: string;
  cenaPrzed: string;
  stan: string;
  aktywny: boolean;
  zdjecia: ZdjecieFormularza[];
};

const NAZWY_ZMIAN: Record<keyof Pola, string> = {
  nazwa: "nazwa",
  slug: "slug",
  opis: "opis",
  zdjecia: "zdjęcia",
  cena: "cena",
  cenaPrzed: "cena przed promocją",
  stan: "stan magazynu",
  aktywny: "widoczność",
};

function polaZFormularza(f: FormData): Pola {
  const t = (k: string) => String(f.get(k) ?? "");
  const zdjecia = JSON.parse(t("zdjecia") || "[]") as Omit<ZdjecieFormularza, "url">[];
  return {
    nazwa: t("nazwa"),
    slug: t("slug"),
    opis: t("opis"),
    cena: t("cena"),
    cenaPrzed: t("cenaPrzed"),
    stan: t("stan"),
    aktywny: f.get("aktywny") === "on",
    zdjecia: zdjecia.map((z) => ({ ...z, url: "" })),
  };
}

function zmiany(a: Pola, b: Pola): string[] {
  return (Object.keys(NAZWY_ZMIAN) as (keyof Pola)[])
    .filter((k) =>
      k === "zdjecia"
        ? a.zdjecia.map((z) => z.sciezka).join() !== b.zdjecia.map((z) => z.sciezka).join()
        : a[k] !== b[k],
    )
    .map((k) => NAZWY_ZMIAN[k]);
}

function Kafel({
  tytul,
  children,
  className,
}: {
  tytul: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-label={tytul}
      className={`flex flex-col gap-l rounded-tile bg-surface-card p-l md:p-xl ${className ?? ""}`}
    >
      <h2 className="type-label text-text-secondary">{tytul}</h2>
      {children}
    </section>
  );
}

export function FormularzProduktu({
  produkt,
  wykonczenia,
  zapisano,
}: {
  produkt: EdycjaProduktu | null;
  wykonczenia: { id: string; nazwa: string }[];
  zapisano?: boolean;
}) {
  const nowy = produkt === null;
  const startowe: Pola = {
    nazwa: produkt?.nazwa ?? "",
    slug: produkt?.slug ?? "",
    opis: produkt?.opis ?? "",
    cena: cenaDoPola(produkt?.cena ?? null),
    cenaPrzed: cenaDoPola(produkt?.cenaPrzed ?? null),
    stan: produkt ? String(produkt.stan) : "",
    aktywny: produkt?.aktywny ?? true,
    zdjecia: produkt?.zdjecia ?? [],
  };
  const [poczatek, ustawPoczatek] = useState(startowe);
  const [pola, ustawPola] = useState(startowe);
  const [slugRecznie, ustawSlugRecznie] = useState(!nowy);
  const [kategoria, ustawKategorie] = useState<RodzajProduktu>(produkt?.rodzaj ?? "kettlebell");
  const [waga, ustawWage] = useState(produkt?.waga ? String(produkt.waga) : "");
  const [wykonczenie, ustawWykonczenie] = useState(produkt?.wykonczenie?.id ?? "");
  const [szkic, ustawSzkic] = useState<{ trwa: boolean; blad?: { tytul: string; opis: string } }>({
    trwa: false,
  });
  const akcjaSerwera = produkt ? zapiszProdukt.bind(null, produkt.wariantId) : dodajProdukt;
  const [stan, akcja, trwa] = useActionState(async (prev: StanProduktu, dane: FormData) => {
    const wynik = await akcjaSerwera(prev, dane);
    // Po zapisie wysłane wartości stają się nowym punktem odniesienia dla „Niezapisane zmiany”.
    if (wynik.status === "zapisano") ustawPoczatek(polaZFormularza(dane));
    return wynik;
  }, START);

  const lista = zmiany(poczatek, pola);
  const brudny = lista.length > 0;
  useEffect(() => {
    if (!brudny) return;
    const ostrzez = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", ostrzez);
    return () => window.removeEventListener("beforeunload", ostrzez);
  }, [brudny]);

  const ustaw = <K extends keyof Pola>(k: K, v: Pola[K]) => ustawPola((p) => ({ ...p, [k]: v }));
  const komunikat =
    stan.komunikat ??
    (zapisano && !brudny && stan.status === "start"
      ? { tytul: "Produkt zapisany.", opis: "Zmiany są już widoczne w sklepie." }
      : undefined);
  const nazwaWykonczenia = wykonczenia.find((w) => w.id === wykonczenie)?.nazwa ?? null;
  const tytul = produkt
    ? [produkt.nazwa, produkt.waga ? `${produkt.waga} kg` : null].filter(Boolean).join(" ")
    : null;

  async function generujSzkic() {
    ustawSzkic({ trwa: true });
    const w = await napiszSzkic({
      nazwa: pola.nazwa,
      kategoria,
      waga: waga ? Number(waga) : null,
      wykonczenie: nazwaWykonczenia,
    });
    if (w.ok) {
      ustaw("opis", w.opis);
      ustawSzkic({ trwa: false });
    } else ustawSzkic({ trwa: false, blad: { tytul: w.tytul, opis: w.opis } });
  }

  return (
    <form action={akcja} noValidate className="flex flex-col gap-s" aria-busy={trwa || undefined}>
      <input
        type="hidden"
        name="zdjecia"
        value={JSON.stringify(pola.zdjecia.map(({ url: _, ...z }) => z))}
      />

      <header className="flex flex-col gap-l rounded-tile bg-surface-card p-l md:p-xl">
        <LinkTekstowy href="/admin/produkty" className="self-start no-underline">
          ← Wszystkie produkty
        </LinkTekstowy>
        <h1 className="type-h2 text-text-primary">
          {nowy ? (
            "Dodaj produkt."
          ) : (
            <>
              Edytuj: <span className="text-text-muted">{tytul}.</span>
            </>
          )}
        </h1>
        <div aria-live="polite" className="empty:hidden">
          {komunikat && (
            <Komunikat
              typ={stan.status === "blad" ? "blad" : "sukces"}
              tytul={komunikat.tytul}
              opis={komunikat.opis}
            />
          )}
          {stan.status === "blad" && !stan.komunikat && stan.bledy && (
            <Komunikat
              typ="blad"
              tytul="Popraw zaznaczone pola."
              opis="Nic nie zostało zapisane."
            />
          )}
        </div>
      </header>

      <div className="flex flex-col gap-s lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-s">
          <Kafel tytul="Podstawowe">
            {produkt && produkt.liczbaWariantow > 1 && (
              <p className="type-body-s text-text-secondary">
                Nazwa, slug, opis i zdjęcia są wspólne dla {produkt.liczbaWariantow} wykończeń tego
                produktu.
              </p>
            )}
            <PoleTekstowe
              name="nazwa"
              label="Nazwa"
              required
              value={pola.nazwa}
              onChange={(e) => {
                const v = e.target.value;
                ustawPola((p) => ({
                  ...p,
                  nazwa: v,
                  slug: slugRecznie ? p.slug : slugZNazwy([v, waga ? `${waga}-kg` : ""].join(" ")),
                }));
              }}
              blad={stan.bledy?.nazwa}
            />
            <PoleTekstowe
              name="slug"
              label="Slug (adres strony)"
              required
              value={pola.slug}
              onChange={(e) => {
                ustawSlugRecznie(true);
                ustaw("slug", e.target.value.toLowerCase());
              }}
              blad={stan.bledy?.slug}
            />
            <div className="flex flex-col gap-s">
              <PoleWieloliniowe
                name="opis"
                label="Opis"
                rows={6}
                value={pola.opis}
                onChange={(e) => ustaw("opis", e.target.value)}
                podpowiedz="AI dostaje nazwę, wagę, wykończenie i ton marki. Nic nie zapisuje się samo."
                blad={stan.bledy?.opis}
                aria-busy={szkic.trwa || undefined}
              />
              <div className="flex flex-col gap-s md:flex-row md:items-center md:gap-m">
                <ButtonSplit
                  type="button"
                  wariant="secondary"
                  onClick={generujSzkic}
                  disabled={szkic.trwa}
                >
                  {szkic.trwa ? "Piszę szkic…" : "✦ Napisz szkic z AI"}
                </ButtonSplit>
                <p className="type-body-s text-text-secondary">
                  Po wygenerowaniu: przeczytaj, popraw i zapisz.
                </p>
              </div>
              <div aria-live="polite" className="empty:hidden">
                {szkic.blad && (
                  <Komunikat typ="blad" tytul={szkic.blad.tytul} opis={szkic.blad.opis} />
                )}
              </div>
            </div>
          </Kafel>

          <Kafel tytul="Zdjęcia">
            <GaleriaZdjec
              zdjecia={pola.zdjecia}
              slug={pola.slug}
              onZmiana={(z) => ustaw("zdjecia", z)}
              blad={stan.bledy?.zdjecia}
            />
          </Kafel>
        </div>

        <div className="flex flex-col gap-s lg:w-100 lg:shrink-0">
          <Kafel tytul="Cena i magazyn">
            <PoleTekstowe
              name="cena"
              label="Cena"
              inputMode="decimal"
              required
              value={pola.cena}
              onChange={(e) => ustaw("cena", e.target.value)}
              blad={stan.bledy?.cena}
            />
            <PoleTekstowe
              name="cenaPrzed"
              label="Cena przed promocją (opcjonalnie)"
              inputMode="decimal"
              value={pola.cenaPrzed}
              onChange={(e) => ustaw("cenaPrzed", e.target.value)}
              podpowiedz="Gdy ją wpiszesz, sklep sam pokaże najniższą cenę z 30 dni przed obniżką."
              blad={stan.bledy?.cenaPrzed}
            />
            <PoleTekstowe
              name="stan"
              label="Stan magazynu"
              inputMode="numeric"
              required
              value={pola.stan}
              onChange={(e) => ustaw("stan", e.target.value)}
              blad={stan.bledy?.stan}
            />
          </Kafel>

          <Kafel tytul="Wariant">
            <ListaRozwijana
              name="waga"
              label="Waga"
              value={waga}
              onChange={(e) => ustawWage(e.target.value)}
              disabled={!nowy || kategoria !== "kettlebell"}
              blad={stan.bledy?.waga}
            >
              <option value="">—</option>
              {(produkt?.waga && !WAGI.includes(produkt.waga) ? [...WAGI, produkt.waga] : WAGI).map(
                (w) => (
                  <option key={w} value={w}>
                    {w} kg
                  </option>
                ),
              )}
            </ListaRozwijana>
            <ListaRozwijana
              name="wykonczenie"
              label="Wykończenie"
              value={wykonczenie}
              onChange={(e) => ustawWykonczenie(e.target.value)}
              disabled={!nowy}
              blad={stan.bledy?.wykonczenie}
            >
              <option value="">—</option>
              {wykonczenia.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.nazwa}
                </option>
              ))}
            </ListaRozwijana>
            <ListaRozwijana
              name="kategoria"
              label="Kategoria"
              value={kategoria}
              onChange={(e) => ustawKategorie(e.target.value as RodzajProduktu)}
              disabled={!nowy}
              blad={stan.bledy?.kategoria}
            >
              {(nowy
                ? KATEGORIE
                : [
                    {
                      id: kategoria,
                      nazwa: {
                        kettlebell: "Kettlebelle",
                        zestaw: "Zestawy",
                        akcesorium: "Akcesoria",
                      }[kategoria],
                    },
                  ]
              ).map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nazwa}
                </option>
              ))}
            </ListaRozwijana>
            {!nowy && (
              <p className="type-body-s text-text-secondary">
                Wagi, wykończenia i kategorii nie zmienisz w gotowym produkcie — dodaj nowy.
              </p>
            )}
            <PoleWyboru
              name="aktywny"
              label="Pokazuj w sklepie"
              checked={pola.aktywny}
              onChange={(e) => ustaw("aktywny", e.target.checked)}
            />
          </Kafel>
        </div>
      </div>

      <div className="sticky bottom-s z-10 flex flex-col gap-m rounded-tile bg-surface-card p-l md:flex-row md:items-center md:justify-end md:px-xl">
        <p className="type-body-s text-text-secondary" aria-live="polite">
          {brudny ? `Niezapisane zmiany: ${lista.join(", ")}` : ""}
        </p>
        <div className="flex gap-s max-md:flex-col">
          <ButtonSplit href="/admin/produkty" wariant="secondary">
            Anuluj
          </ButtonSplit>
          <ButtonSplit type="submit" disabled={trwa}>
            {trwa ? "Zapisuję…" : "Zapisz"}
          </ButtonSplit>
        </div>
      </div>
    </form>
  );
}

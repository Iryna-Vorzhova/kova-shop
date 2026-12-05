"use client";

import {
  CardCvcElement,
  CardExpiryElement,
  CardNumberElement,
  Elements,
  ExpressCheckoutElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { loadStripe, type StripeElementStyle } from "@stripe/stripe-js";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { GrupaOpcji, OpcjaWyboru } from "@/components/formularze/OpcjaWyboru";
import { Komunikat } from "@/components/formularze/Komunikat";
import { PoleTekstowe } from "@/components/formularze/PoleTekstowe";
import { PoleWyboru } from "@/components/formularze/PoleWyboru";
import { Etykieta, klasyRamki } from "@/components/formularze/wspolne";
import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { przygotujPlatnosc, zakonczPlatnosc } from "@/lib/akcje/platnosc";
import { formatujCene } from "@/lib/cena";
import { cn } from "@/lib/cn";

// Figma: „Kasa — 3 Płatność” (1079:7227) i „… — błąd płatności” (1079:7387), mobile 1079:7744 / 7863.
// Stripe w trybie testowym (decyzja K): pola karty to ramki Stripe (iframe) w naszych polach,
// BLIK — kod 6 cyfr, Apple Pay / Google Pay — przycisk portfela (gdy urządzenie go obsługuje).
// Po kliknięciu: „Składamy twoje zamówienie…”, przycisk zablokowany do odpowiedzi płatności.

const kluczPubliczny = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripePromise = kluczPubliczny ? loadStripe(kluczPubliczny, { locale: "pl" }) : null;

type Metoda = "blik" | "karta" | "portfel";

type Props = { razem: number; imie: string; email: string };

const STYL: StripeElementStyle = {
  base: {
    color: "#111111",
    fontFamily: "Geist, system-ui, sans-serif",
    fontSize: "16px",
    lineHeight: "24px",
    "::placeholder": { color: "#7f7f7f" },
  },
  invalid: { color: "#c62828" },
};

const BLAD_PLATNOSCI = {
  tytul: "Płatność nie przeszła.",
  opis: "Nic nie zostało pobrane. Sprawdź dane karty albo wybierz BLIK.",
};

export function FormularzPlatnosci(props: Props) {
  if (!stripePromise) {
    return (
      <Komunikat
        typ="blad"
        tytul="Płatności testowe nie są jeszcze włączone."
        opis="Brakuje klucza Stripe w konfiguracji sklepu."
      />
    );
  }
  return (
    <Elements
      stripe={stripePromise}
      options={{
        locale: "pl",
        mode: "payment",
        amount: props.razem,
        currency: "pln",
        allowedPaymentMethodTypes: ["card"],
      }}
    >
      <Formularz {...props} />
    </Elements>
  );
}

function PoleStripe({
  etykieta,
  children,
}: {
  etykieta: string;
  children: (id: string) => ReactNode;
}) {
  const id = useId();
  return (
    <div className="flex w-full flex-col gap-s">
      <Etykieta htmlFor={id}>{etykieta}</Etykieta>
      <div
        className={cn(klasyRamki({ wewnatrz: true }), "flex h-12 items-center px-m [&>div]:w-full")}
      >
        {children(id)}
      </div>
    </div>
  );
}

function Formularz({ razem, imie, email }: Props) {
  const stripe = useStripe();
  const elements = useElements();
  const [metoda, ustawMetode] = useState<Metoda>("karta");
  const [regulamin, ustawRegulamin] = useState(false);
  const [kodBlik, ustawKodBlik] = useState("");
  const [trwa, ustawTrwa] = useState(false);
  const [blad, ustawBlad] = useState<{ tytul: string; opis?: string } | null>(null);
  const [bladPola, ustawBladPola] = useState<{ regulamin?: string; blik?: string }>({});
  // Apple Pay / Google Pay — null: jeszcze nie wiadomo, false: urządzenie ich nie obsługuje.
  const [portfel, ustawPortfel] = useState<boolean | null>(null);
  const komunikat = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (blad) komunikat.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [blad]);

  function zakonczZBledem(b: { tytul: string; opis?: string }, wroc?: string) {
    if (wroc) {
      window.location.assign(wroc);
      return;
    }
    ustawBlad(b);
    ustawTrwa(false);
  }

  async function zakoncz(zamowienie: string) {
    const wynik = await zakonczPlatnosc(zamowienie); // przekierowuje do /zamowienie/[id]
    if (wynik) zakonczZBledem(BLAD_PLATNOSCI);
  }

  async function zaplacPortfelem() {
    if (!stripe || !elements) return;
    if (!regulamin) {
      ustawBladPola({ regulamin: "Zaakceptuj Regulamin i Politykę prywatności." });
      return;
    }
    ustawTrwa(true);
    ustawBlad(null);
    const { error: bladDanych } = await elements.submit();
    if (bladDanych) return zakonczZBledem(BLAD_PLATNOSCI);
    const p = await przygotujPlatnosc("card", true);
    if (!p.ok) return zakonczZBledem({ tytul: p.komunikat }, p.wroc);
    const { error } = await stripe.confirmPayment({
      elements,
      clientSecret: p.clientSecret,
      confirmParams: { return_url: `${window.location.origin}/checkout/platnosc` },
      redirect: "if_required",
    });
    if (error) return zakonczZBledem(BLAD_PLATNOSCI);
    await zakoncz(p.zamowienie);
  }

  async function zaplac() {
    if (!stripe || !elements || trwa) return;
    const bledy: typeof bladPola = {};
    if (!regulamin) bledy.regulamin = "Zaakceptuj Regulamin i Politykę prywatności.";
    if (metoda === "blik" && !/^[0-9]{6}$/.test(kodBlik)) bledy.blik = "Kod BLIK ma 6 cyfr.";
    ustawBladPola(bledy);
    if (Object.keys(bledy).length > 0) return;

    ustawTrwa(true);
    ustawBlad(null);
    const p = await przygotujPlatnosc(metoda === "blik" ? "blik" : "card", regulamin);
    if (!p.ok) return zakonczZBledem({ tytul: p.komunikat }, p.wroc);

    const wynik =
      metoda === "blik"
        ? await stripe.confirmBlikPayment(p.clientSecret, {
            payment_method: { blik: {}, billing_details: { name: imie, email } },
            payment_method_options: { blik: { code: kodBlik } },
          })
        : await stripe.confirmCardPayment(p.clientSecret, {
            payment_method: {
              card: elements.getElement(CardNumberElement)!,
              billing_details: { name: imie, email },
            },
          });
    if (wynik.error) {
      return zakonczZBledem(
        metoda === "blik"
          ? {
              tytul: BLAD_PLATNOSCI.tytul,
              opis: "Nic nie zostało pobrane. Sprawdź kod BLIK albo wybierz kartę.",
            }
          : BLAD_PLATNOSCI,
      );
    }
    await zakoncz(p.zamowienie);
  }

  return (
    <form
      noValidate
      aria-busy={trwa || undefined}
      onSubmit={(e) => {
        e.preventDefault();
        void zaplac();
      }}
      className="flex flex-col gap-l"
    >
      <GrupaOpcji legenda="Sposób płatności" ukryjLegende>
        <OpcjaWyboru
          name="metoda"
          value="blik"
          checked={metoda === "blik"}
          onChange={() => ustawMetode("blik")}
          tytul="BLIK"
          opis="Kod z aplikacji banku"
        />
        <OpcjaWyboru
          name="metoda"
          value="karta"
          checked={metoda === "karta"}
          onChange={() => ustawMetode("karta")}
          tytul="Karta"
          opis="Visa, Mastercard"
        />
        <OpcjaWyboru
          name="metoda"
          value="portfel"
          checked={metoda === "portfel"}
          onChange={() => ustawMetode("portfel")}
          tytul="Apple Pay / Google Pay"
          opis="Szybka płatność z telefonu"
        />
      </GrupaOpcji>

      {metoda === "karta" && (
        <div className="flex flex-col gap-l">
          <PoleStripe etykieta="Numer karty">
            {(id) => (
              <CardNumberElement
                id={id}
                options={{ style: STYL, showIcon: false, disableLink: true }}
              />
            )}
          </PoleStripe>
          <div className="grid grid-cols-2 gap-m">
            <PoleStripe etykieta="Data ważności">
              {(id) => <CardExpiryElement id={id} options={{ style: STYL }} />}
            </PoleStripe>
            <PoleStripe etykieta="CVC">
              {(id) => <CardCvcElement id={id} options={{ style: STYL }} />}
            </PoleStripe>
          </div>
        </div>
      )}

      {metoda === "blik" && (
        <PoleTekstowe
          name="blik"
          label="Kod BLIK"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={kodBlik}
          onChange={(e) => ustawKodBlik(e.target.value.replace(/\D/g, "").slice(0, 6))}
          podpowiedz="Tryb testowy: wpisz dowolne 6 cyfr."
          blad={bladPola.blik}
        />
      )}

      {metoda === "portfel" && (
        <div className="flex flex-col gap-m">
          <ExpressCheckoutElement
            options={{ paymentMethods: { applePay: "always", googlePay: "always", link: "never" } }}
            onReady={(e) => ustawPortfel(Boolean(e.availablePaymentMethods))}
            onConfirm={() => void zaplacPortfelem()}
          />
          {portfel === false && (
            <Komunikat
              typ="info"
              tytul="Ta przeglądarka nie obsługuje Apple Pay ani Google Pay."
              opis="Wybierz kartę albo BLIK."
            />
          )}
        </div>
      )}

      <PoleWyboru
        name="regulamin"
        label="Akceptuję Regulamin i Politykę prywatności"
        checked={regulamin}
        onChange={(e) => ustawRegulamin(e.target.checked)}
        blad={bladPola.regulamin}
      />

      <div ref={komunikat} aria-live="assertive" className="empty:hidden">
        {blad && <Komunikat typ="blad" tytul={blad.tytul} opis={blad.opis} />}
      </div>

      {metoda !== "portfel" && (
        <ButtonSplit type="submit" pelnaSzerokosc disabled={trwa || !stripe}>
          {trwa ? "Składamy twoje zamówienie…" : `Zapłać ${formatujCene(razem)}`}
        </ButtonSplit>
      )}
    </form>
  );
}

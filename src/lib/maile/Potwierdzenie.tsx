import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import { formatujCene } from "@/lib/cena";
import type { Zamowienie } from "@/lib/zamowienia/odczyt";

// Mail „Potwierdzenie zamówienia” (React Email, decyzja C). Figma nie ma maila — teksty z ekranu
// „Potwierdzenie zamówienia — Ślady” (1088:7680), kolory z tokenów (Kreda, Żeliwo, Iskra).
// Dane sprzedawcy fikcyjne, z dopiskiem „projekt demonstracyjny” (decyzja A3/K).

const KOLOR = {
  tlo: "#f5f5f0",
  karta: "#fdfdfc",
  tekst: "#111111",
  drugi: "#626260",
  linia: "#c4c4c0",
  iskra: "#ff4400",
};

const font = "Geist, Helvetica, Arial, sans-serif";
const mono = "'Geist Mono', Menlo, monospace";

export function MailPotwierdzenia({ z, adresStrony }: { z: Zamowienie; adresStrony: string }) {
  const etykieta = {
    fontFamily: mono,
    fontSize: 12,
    letterSpacing: "0.96px",
    textTransform: "uppercase" as const,
    color: KOLOR.drugi,
    margin: "0 0 4px",
  };
  const zwykly = {
    fontFamily: font,
    fontSize: 16,
    lineHeight: "24px",
    color: KOLOR.tekst,
    margin: 0,
  };
  return (
    <Html lang="pl">
      <Head />
      <Preview>{`Zamówienie #${z.numer} — ${formatujCene(z.razem)}`}</Preview>
      <Body style={{ backgroundColor: KOLOR.tlo, margin: 0, padding: "24px 8px" }}>
        <Container
          style={{ maxWidth: 560, backgroundColor: KOLOR.karta, borderRadius: 8, padding: 40 }}
        >
          <Text
            style={{ ...etykieta, color: "#2e7d32" }}
          >{`Zapłacono · Zamówienie #${z.numer}`}</Text>
          <Heading
            as="h1"
            style={{
              fontFamily: font,
              fontSize: 32,
              lineHeight: "40px",
              fontWeight: 400,
              color: KOLOR.tekst,
              margin: "8px 0 16px",
            }}
          >
            {`Dzięki, ${z.imie}. `}
            <span style={{ color: "#7f7f7f" }}>Twój KOVA jest już w drodze.</span>
          </Heading>
          <Text style={{ ...zwykly, color: KOLOR.drugi }}>
            Link do śledzenia przyjdzie, gdy kurier odbierze paczkę.
          </Text>

          <Hr style={{ borderColor: KOLOR.linia, margin: "32px 0 16px" }} />
          {z.pozycje.map((p) => (
            <Section key={p.id} style={{ padding: "8px 0" }}>
              <Text style={zwykly}>
                {p.nazwa}
                <span style={{ float: "right" }}>{formatujCene(p.cena)}</span>
              </Text>
              <Text style={{ ...etykieta, margin: "4px 0 0" }}>
                {[p.opis, `${p.ilosc} szt.`].filter(Boolean).join(" · ")}
              </Text>
            </Section>
          ))}
          <Hr style={{ borderColor: KOLOR.linia, margin: "16px 0" }} />
          <Text style={{ ...zwykly, color: KOLOR.drugi }}>
            Dostawa
            <span style={{ float: "right", color: KOLOR.tekst }}>
              {z.dostawa.cena === 0 ? "Gratis" : formatujCene(z.dostawa.cena)}
            </span>
          </Text>
          <Text style={{ ...zwykly, fontSize: 24, lineHeight: "32px", marginTop: 16 }}>
            Razem z VAT
            <span style={{ float: "right" }}>{formatujCene(z.razem)}</span>
          </Text>

          <Hr style={{ borderColor: KOLOR.linia, margin: "32px 0 16px" }} />
          <Text style={etykieta}>Adres dostawy</Text>
          <Text style={zwykly}>{`${z.imie} ${z.nazwisko}, ${z.adres}`}</Text>
          {z.dostawa.paczkomat && <Text style={zwykly}>{`Paczkomat ${z.dostawa.paczkomat}`}</Text>}
          <Text style={{ ...etykieta, marginTop: 16 }}>Dostawa</Text>
          <Text style={zwykly}>{`${z.dostawa.nazwa} · ${z.dostawa.kiedy}`}</Text>
          {z.platnosc && (
            <>
              <Text style={{ ...etykieta, marginTop: 16 }}>Płatność</Text>
              <Text style={zwykly}>{z.platnosc}</Text>
            </>
          )}
          {z.nip && (
            <>
              <Text style={{ ...etykieta, marginTop: 16 }}>Faktura</Text>
              <Text style={zwykly}>{`${z.firma} · NIP ${z.nip}`}</Text>
            </>
          )}

          <Section style={{ marginTop: 32 }}>
            <Link
              href={`${adresStrony}/zamowienie/${z.id}`}
              style={{
                backgroundColor: KOLOR.iskra,
                color: KOLOR.tekst,
                fontFamily: mono,
                fontSize: 12,
                letterSpacing: "0.96px",
                textTransform: "uppercase",
                padding: "12px 20px",
                borderRadius: 4,
                display: "inline-block",
              }}
            >
              Zobacz zamówienie
            </Link>
          </Section>
        </Container>
        <Text
          style={{
            fontFamily: font,
            fontSize: 12,
            lineHeight: "16px",
            color: KOLOR.drugi,
            textAlign: "center",
            margin: "16px 0 0",
          }}
        >
          KOVA — projekt demonstracyjny. Nie pobieramy prawdziwych płatności. Pomoc:
          support@kovakettlebell.com
        </Text>
      </Body>
    </Html>
  );
}

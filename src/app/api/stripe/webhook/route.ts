import type Stripe from "stripe";
import { sekretWebhooka, stripe } from "@/lib/platnosci/stripe";
import { klientAdmina } from "@/lib/supabase/admin";
import { potwierdzZamowienie } from "@/lib/zamowienia/serwer";

// Webhook Stripe (decyzja K): źródło prawdy o płatności, także gdy klient zamknie kartę przed
// powrotem. Podpis sprawdzany sekretem STRIPE_WEBHOOK_SECRET; bez niego — 400.
// Lokalnie: `stripe listen --forward-to localhost:3000/api/stripe/webhook`.

export async function POST(req: Request) {
  const s = stripe();
  const sekret = sekretWebhooka();
  const podpis = req.headers.get("stripe-signature");
  if (!s || !sekret || !podpis) return new Response("Brak konfiguracji", { status: 400 });

  let zdarzenie: Stripe.Event;
  try {
    zdarzenie = s.webhooks.constructEvent(await req.text(), podpis, sekret);
  } catch {
    return new Response("Zły podpis", { status: 400 });
  }

  const pi = zdarzenie.data.object as Stripe.PaymentIntent;
  const idZamowienia = typeof pi.metadata?.order_id === "string" ? pi.metadata.order_id : null;
  if (!idZamowienia) return new Response("ok");

  if (zdarzenie.type === "payment_intent.succeeded") {
    await potwierdzZamowienie(idZamowienia);
  } else if (zdarzenie.type === "payment_intent.canceled") {
    await klientAdmina()
      .from("orders")
      .update({ status: "anulowane" })
      .eq("id", idZamowienia)
      .eq("status", "oczekuje_na_platnosc");
  }
  return new Response("ok");
}

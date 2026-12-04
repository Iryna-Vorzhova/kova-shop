import { cacheLife, cacheTag } from "next/cache";
import { klientPubliczny } from "@/lib/supabase/publiczny";

// Pytania na stronę /pomoc/faq (tabela `faq`, tag 'strona-faq'), pogrupowane po `category`.
// Kolejność grup = kolejność pierwszego pytania z grupy (sort_order). Publiczne, „use cache”, tag „faq”.

export type PytanieFaq = { id: string; pytanie: string; odpowiedz: string };
export type GrupaFaq = { kategoria: string; pytania: PytanieFaq[] };

export async function pobierzFaqStrony(): Promise<GrupaFaq[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("faq");

  const { data, error } = await klientPubliczny()
    .from("faq")
    .select("id, category, question, answer, sort_order")
    .contains("tags", ["strona-faq"])
    .eq("is_published", true)
    .order("sort_order");
  if (error) throw new Error(`FAQ: ${error.message}`);

  const grupy = new Map<string, PytanieFaq[]>();
  for (const w of data) {
    const lista = grupy.get(w.category) ?? [];
    lista.push({ id: w.id, pytanie: w.question, odpowiedz: w.answer });
    grupy.set(w.category, lista);
  }
  return [...grupy].map(([kategoria, pytania]) => ({ kategoria, pytania }));
}

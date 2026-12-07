// Podsumowanie raportów Lighthouse CI (lighthouse/<mobile|desktop>/manifest.json) — tabela do docs/lighthouse.md.
// Użycie: node scripts/lighthouse-podsumowanie.mjs [--audyty] [katalog, domyślnie lighthouse]
// (np. artefakt pobrany z CI — ścieżki raportów liczone względem manifestu).
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";

const audyty = process.argv.includes("--audyty");
const katalog = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "lighthouse";
const kat = ["performance", "accessibility", "best-practices", "seo"];

for (const tryb of ["desktop", "mobile"]) {
  const plik = join(katalog, tryb, "manifest.json");
  if (!existsSync(plik)) continue;
  const manifest = JSON.parse(readFileSync(plik, "utf8"));
  // Mediana z kilku przebiegów (isRepresentativeRun), a gdy jeden przebieg — ten jeden.
  const wiersze = manifest.filter((m) => m.isRepresentativeRun !== false);
  console.log(`\n### ${tryb === "desktop" ? "Desktop" : "Mobile"}\n`);
  console.log("| Strona | Perf | A11y | BP | SEO | LCP | CLS | TBT |");
  console.log("| --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const m of wiersze) {
    const r = JSON.parse(readFileSync(join(katalog, tryb, basename(m.jsonPath)), "utf8"));
    const a = r.audits;
    const sciezka = new URL(r.finalDisplayedUrl ?? m.url).pathname;
    const pkt = kat.map((k) => Math.round(r.categories[k].score * 100));
    console.log(
      `| \`${sciezka}\` | ${pkt.join(" | ")} | ${(a["largest-contentful-paint"].numericValue / 1000).toFixed(2)} s | ${a["cumulative-layout-shift"].numericValue.toFixed(3)} | ${Math.round(a["total-blocking-time"].numericValue)} ms |`,
    );
    if (audyty) {
      for (const k of kat)
        for (const ref of r.categories[k].auditRefs) {
          const au = a[ref.id];
          if (ref.weight > 0 && au.score !== null && au.score < 0.9)
            console.log(`    - [${k}] ${ref.id}: ${au.displayValue ?? ""} (${au.score})`);
        }
      const lcp = a["lcp-breakdown-insight"]?.details?.items?.find((i) => i.type === "node");
      if (lcp) console.log(`    - LCP: ${lcp.selector}`);
    }
  }
}

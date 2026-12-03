// Generuje src/styles/tokens.css z src/styles/tokens.json (zmienne z Figmy).
// Tryb „Mobile” z kolekcji Value i style tekstu Mobile → media query (width < 48rem).
import { readFileSync, writeFileSync } from "node:fs";

const t = JSON.parse(readFileSync(new URL("../src/styles/tokens.json", import.meta.url), "utf8"));
const px = (n) => (n === 0 ? "0" : `${n}px`);
const ref = (v) => (v.startsWith("#") ? v : `var(--color-${v.replace(".", "-")})`);

const theme = [
  "  --color-*: initial;",
  "  --radius-*: initial;",
  "  --color-transparent: transparent;",
  "  --color-current: currentColor;",
];
const root = [];
const mobile = [];

for (const [skala, stopnie] of Object.entries(t.primitive))
  for (const [k, v] of Object.entries(stopnie)) theme.push(`  --color-${skala}-${k}: ${v};`);
for (const [k, v] of Object.entries(t.semantic)) theme.push(`  --color-${k}: ${ref(v)};`);

const grupy = { space: "spacing", radius: "radius", size: "size", border: "border-width" };
for (const [grupa, wartosci] of Object.entries(t.value))
  for (const [k, [d, m]] of Object.entries(wartosci)) {
    const nazwa = `--${grupy[grupa]}-${k}`;
    (grupa === "space" || grupa === "radius" ? theme : root).push(`  ${nazwa}: ${px(d)};`);
    if (d !== m) mobile.push(`    ${nazwa}: ${px(m)};`);
  }

theme.push("  --font-display: var(--font-space-grotesk), system-ui, sans-serif;");
theme.push("  --font-sans: var(--font-geist), system-ui, sans-serif;");
theme.push("  --font-mono: var(--font-geist-mono), ui-monospace, monospace;");

const utilities = [];
for (const [k, s] of Object.entries(t.typography)) {
  const [ds, dl, dt] = s.desktop;
  const [ms, ml, mt] = s.mobile;
  root.push(
    `  --type-${k}-size: ${px(ds)};`,
    `  --type-${k}-leading: ${px(dl)};`,
    `  --type-${k}-tracking: ${dt / 100}em;`,
  );
  if (ds !== ms) mobile.push(`    --type-${k}-size: ${px(ms)};`);
  if (dl !== ml) mobile.push(`    --type-${k}-leading: ${px(ml)};`);
  if (dt !== mt) mobile.push(`    --type-${k}-tracking: ${mt / 100}em;`);
  utilities.push(
    `@utility type-${k} {`,
    `  font-family: var(--font-${s.font});`,
    `  font-weight: ${s.weight};`,
    `  font-size: var(--type-${k}-size);`,
    `  line-height: var(--type-${k}-leading);`,
    `  letter-spacing: var(--type-${k}-tracking);`,
    ...(s.uppercase ? ["  text-transform: uppercase;"] : []),
    `}`,
  );
}

for (const [k, v] of Object.entries(t.styles)) root.push(`  --${k}: ${v};`);

const css = `/* Plik generowany: npm run tokeny (z src/styles/tokens.json). Nie edytuj ręcznie. */

@theme static {
${theme.join("\n")}
}

:root {
${root.join("\n")}
}

@media (width < 48rem) {
  :root {
${mobile.join("\n")}
  }
}

${utilities.join("\n")}
`;

writeFileSync(new URL("../src/styles/tokens.css", import.meta.url), css);
console.log("tokens.css: gotowe");

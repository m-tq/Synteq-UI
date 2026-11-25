#!/usr/bin/env node
// Synteq UI theme audit - zero dependencies. Usage: node scripts/audit-contrast.mjs [--verbose]
// Parses css/theme-dark.css + css/theme-light.css, computes WCAG 2.2 contrast + OKLCH sanity checks.
// Exit code 1 on any hard failure (use it in CI / pre-commit).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const verbose = process.argv.includes('--verbose');

// ---------- colour math ----------
const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join('');
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255); };
const lin = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const over = (fg, alpha, bg) => fg.map((v, i) => v * alpha + bg[i] * (1 - alpha));   // == color-mix(fg a%, transparent) painted on bg
const oklab = c => { const [r, g, b] = c.map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
          1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
          0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; };
const chroma = c => Math.hypot(oklab(c)[1], oklab(c)[2]);
const dE = (a, b) => 100 * Math.hypot(...oklab(a).map((v, i) => v - oklab(b)[i]));

// ---------- token parsing ----------
function parseTheme(file, selectorHint) {
  const css = readFileSync(join(root, 'css', file), 'utf8').replace(/\r\n/g, '\n');
  const start = css.indexOf(selectorHint);
  const block = css.slice(css.indexOf('{', start) + 1, css.indexOf('\n}', start));
  const t = {};
  for (const m of block.matchAll(/--sq-([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,6})\s*;/g)) t[m[1]] = hex(m[2]);
  return t;
}
const themes = {
  dark: parseTheme('theme-dark.css', ':root,'),
  light: parseTheme('theme-light.css', '[data-theme="light"],'),
};

// ---------- checks ----------
let fails = 0, warns = 0, total = 0;
function check(theme, label, fg, bg, need, soft = false) {
  total++;
  if (!fg || !bg) { fails++; console.log(`  FAIL [${theme}] ${label}: token missing`); return; }
  const r = ratio(fg, bg);
  if (r + 1e-9 < need) { soft ? warns++ : fails++; console.log(`  ${soft ? 'WARN' : 'FAIL'} [${theme}] ${label}: ${r.toFixed(2)} < ${need}`); }
  else if (verbose) console.log(`  ok   [${theme}] ${label}: ${r.toFixed(2)}`);
}

const SURF = ['canvas', 'sidebar', 'inset', 'hover'];
const STATUS = [['brand', 'brand-ink'], ['status-info', 'status-info-ink'], ['status-running', 'status-running-ink'],
                ['status-warning', 'status-warning-ink'], ['status-error', 'status-error-ink']];
const TINTS = [0.10, 0.14, 0.16, 0.26];          // every tonal percentage used in the CSS

for (const [name, T] of Object.entries(themes)) {
  console.log(`\n== ${name} ==`);
  for (const t of ['text', 'text-strong', 'text-subtle'])
    for (const s of SURF) check(name, `${t} on ${s}`, T[t], T[s], 4.5);
  for (const [a, ink] of STATUS) {
    for (const s of [...SURF, 'overlay']) check(name, `${a} (text/icon) on ${s}`, T[a], T[s], 4.5);
    for (const s of ['canvas', 'hover', 'overlay'])
      for (const p of TINTS) check(name, `${ink} on ${Math.round(p * 100)}% ${a} tint over ${s}`, T[ink], T[a] && T[s] ? over(T[a], p, T[s]) : null, 4.5);
    check(name, `text-on-solid on ${a}`, T['text-on-solid'], T[a], 4.5);
    check(name, `${a} icon/dot vs canvas (non-text)`, T[a], T.canvas, 3);
  }
  for (const s of ['canvas', 'hover', 'inset']) check(name, `border-control vs ${s} (WCAG 1.4.11)`, T['border-control'], T[s], 3);
  check(name, 'avatar: brand on 18% brand tint', T.brand, T.brand && T.sidebar ? over(T.brand, 0.18, T.sidebar) : null, 4.5);
  check(name, 'nav menu active: brand on 12% brand tint', T.brand, T.brand && T.overlay ? over(T.brand, 0.12, T.overlay) : null, 4.5);
  check(name, 'accent-purple on canvas', T['accent-purple'], T.canvas, 4.5);

  // Surface separability (fills that carry affordance: inputs, default buttons, hover)
  total += 2;
  const sep = (k, min) => { const r = ratio(T[k], T.canvas); if (r < min) { warns++; console.log(`  WARN [${name}] ${k} vs canvas only ${r.toFixed(3)}:1 (want >= ${min}:1)`); } };
  sep('inset', 1.05); sep('hover', 1.09);

  // Chroma + hue guard: stops accents collapsing into grey again (the original light-mode regression)
  const minC = name === 'light' ? 0.09 : 0.09;
  for (const [a] of STATUS) { total++; const c = T[a] ? chroma(T[a]) : 0;
    if (c < minC) { fails++; console.log(`  FAIL [${name}] ${a} chroma ${c.toFixed(3)} < ${minC} (colour reads as grey)`); } }
  const names = ['brand', 'status-info', 'status-warning', 'status-error', 'accent-purple'];
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) { total++;
    const d = dE(T[names[i]], T[names[j]]); if (d < 12) { fails++; console.log(`  FAIL [${name}] ${names[i]} vs ${names[j]} dE ${d.toFixed(1)} < 12 (hard to tell apart)`); } }
  for (const [a] of STATUS.slice(0, 1)) { total++; const d = dE(T[a], T.text);
    if (d < 12) { fails++; console.log(`  FAIL [${name}] ${a} vs text dE ${d.toFixed(1)} < 12 (active nav colour-only state invisible)`); } }
}
console.log(`\n${total} checks, ${fails} failure(s), ${warns} warning(s)`);
process.exit(fails ? 1 : 0);

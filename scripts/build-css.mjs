#!/usr/bin/env node
// Optional zero-dependency CSS bundle: inlines css/synteq-ui.css imports and
// writes css/synteq-ui.min.css. Source files stay canonical; runtime stays
// dependency-free. Usage: node scripts/build-css.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const entry = join(root, 'css/synteq-ui.css');
const out = join(root, 'css/synteq-ui.min.css');
const seen = new Set();

function inline(file) {
  const abs = resolve(file);
  if (seen.has(abs)) return '';
  seen.add(abs);
  const source = readFileSync(abs, 'utf8');
  const base = dirname(abs);
  return source.replace(/@import\s+url\(\s*['"]?([^'")]+)['"]?\s*\)\s*;|@import\s+['"]([^'"]+)['"]\s*;/g, (_, a, b) => {
    const target = join(base, a || b);
    return inline(target);
  });
}

function minify(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>~])\s*/g, '$1')
    .replace(/;}/g, '}')
    .replace(/url\(data:[^)]*\)/g, (m) => m.replace(/\s+/g, ' '))
    .trim() + '\n';
}

const bundled = inline(entry);
const minified = minify(bundled);
writeFileSync(out, minified);
console.log(`built ${out} (${(Buffer.byteLength(minified) / 1024).toFixed(1)} KB raw, ${bundled.length} chars source)`);

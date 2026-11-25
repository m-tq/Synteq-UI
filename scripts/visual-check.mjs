// Screenshots every explorer section in BOTH themes. Usage:
//   npm i -D playwright && npx playwright install chromium
//   node scripts/visual-check.mjs <outDir>        -> <outDir>/<theme>-<section>.png
// Compare a baseline run (before changes) to a run after; light must show distinct
// blue / amber / pink / green status colours, dark must be (nearly) unchanged.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(process.argv[2] || 'shots');
mkdirSync(out, { recursive: true });
const sections = ['tokens', 'buttons', 'badges', 'inputs', 'forms', 'overlays', 'table', 'feedback', 'tree', 'code'];

const browser = await chromium.launch();
for (const theme of ['light', 'dark']) {
  const ctx = await browser.newContext({ viewport: { width: 1360, height: 860 } });
  await ctx.addInitScript(t => { try { localStorage.setItem('sq-theme', t); } catch (_) {} }, theme);
  const page = await ctx.newPage();
  await page.goto(pathToFileURL(join(root, 'examples/components.html')).href);
  await page.waitForTimeout(500);
  // freeze motion so screenshots are deterministic
  await page.addStyleTag({ content: '*{animation:none!important;transition:none!important}.sq-fade-up,.sq-stagger>*{opacity:1!important;transform:none!important}' });
  for (const id of sections) {
    await page.evaluate(i => document.getElementById(i)?.scrollIntoView({ block: 'start' }), id);
    await page.waitForTimeout(200);
    await page.screenshot({ path: join(out, `${theme}-${id}.png`) });
  }
  await ctx.close();
}
await browser.close();
console.log('saved to', out);

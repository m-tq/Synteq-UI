// Optional layout + screenshot check. Usage:
//   npm i -D playwright && npx playwright install chromium
//   node scripts/visual-check.mjs <outDir>   -> <outDir>/<theme>-<section>.png
// Also verifies clipped topbar titles, horizontal overflow, topbar/content edge
// alignment, 44px touch targets on coarse layouts, and toast-over-dialog.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(process.argv[2] || 'shots');
mkdirSync(out, { recursive: true });
const sections = ['tokens', 'buttons', 'badges', 'inputs', 'forms', 'overlays', 'table', 'feedback', 'tree', 'code'];
const viewports = [
  [320, 568], [360, 740], [390, 844], [720, 900],
  [1024, 768], [1366, 768], [1920, 1080]
];
const pages = ['explorer/components.html', 'templates/dashboard.html'];
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };

const browser = await chromium.launch();
for (const theme of ['light', 'dark']) {
  const ctx = await browser.newContext({ viewport: { width: 1360, height: 860 } });
  await ctx.addInitScript(t => { try { localStorage.setItem('sq-theme', t); } catch (_) {} }, theme);
  const page = await ctx.newPage();
  await page.goto(pathToFileURL(join(root, 'explorer/components.html')).href);
  await page.waitForTimeout(500);
  await page.addStyleTag({ content: '*{animation:none!important;transition:none!important}.sq-fade-up,.sq-stagger>*{opacity:1!important;transform:none!important}' });
  for (const id of sections) {
    await page.evaluate(i => document.getElementById(i)?.scrollIntoView({ block: 'start' }), id);
    await page.waitForTimeout(200);
    await page.screenshot({ path: join(out, `${theme}-${id}.png`) });
  }
  await ctx.close();
}

for (const rel of pages) {
  for (const [width, height] of viewports) {
    const coarse = width <= 720;
    const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: coarse });
    const page = await ctx.newPage();
    await page.goto(pathToFileURL(join(root, rel)).href);
    await page.waitForTimeout(700);
    const label = `${rel} @${width}x${height}`;
    const metrics = await page.evaluate(() => {
      const visible = el => {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0;
      };
      const title = document.querySelector('.sq-topbar__title');
      const left = document.querySelector('.sq-topbar__left');
      const right = document.querySelector('.sq-topbar__right');
      const section = [...document.querySelectorAll('.sq-section')].find(el => !el.closest('[hidden]') && visible(el));
      const content = document.querySelector('.sq-content');
      const rect = el => el ? el.getBoundingClientRect().toJSON() : null;
      const targets = [...document.querySelectorAll(
        '.sq-btn,.sq-iconbtn,.sq-search,.sq-tabs__tab,.sq-pagination__btn,.sq-tag__dismiss,' +
        '.sq-nav__more,.sq-nav__item,.sq-table__sort,.sq-breadcrumb__item,.sq-range,' +
        '.sq-table__check .sq-checkbox,.sq-dialog__close,.sq-alert__dismiss,.sq-tree__toggle,' +
        '.sq-input-group__affix'
      )].filter(visible).map(el => ({ sel: el.className || el.tagName, r: rect(el) }));
      return {
        title: title && { sw: title.scrollWidth, cw: title.clientWidth, r: rect(title) },
        left: rect(left), right: rect(right), section: rect(section), content: rect(content),
        hscroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        cscroll: content ? content.scrollWidth - content.clientWidth : 0,
        targets
      };
    });
    if (metrics.title) {
      check(metrics.title.sw <= metrics.title.cw + 1, `${label}: clipped topbar title (${metrics.title.sw}/${metrics.title.cw})`);
      if (metrics.right) check(metrics.title.r.right <= metrics.right.left + 1, `${label}: title overlaps topbar actions`);
    }
    check(metrics.hscroll <= 1, `${label}: horizontal page overflow ${metrics.hscroll}px`);
    check(metrics.cscroll <= 1, `${label}: horizontal content overflow ${metrics.cscroll}px`);
    if (metrics.left && metrics.section) {
      check(Math.abs(metrics.left.left - metrics.section.left) <= 1, `${label}: topbar/section left edge misaligned`);
    }
    if (metrics.right && metrics.section) {
      check(Math.abs(metrics.right.right - metrics.section.right) <= 1, `${label}: topbar/section right edge misaligned`);
    }
    if (coarse) {
      for (const t of metrics.targets) {
        check(t.r.width >= 43.5 && t.r.height >= 43.5, `${label}: touch target <44px (${String(t.sel).slice(0, 40)} ${t.r.width.toFixed(0)}x${t.r.height.toFixed(0)})`);
      }
    }
    if (width === 1024) {
      const toast = await page.evaluate(async () => {
        const dlg = document.querySelector('dialog');
        if (!dlg) return { skip: true };
        dlg.showModal();
        const item = SynteqUI.toast('Check toast above dialog', { kind: 'err', dismissible: true, duration: 5000 });
        await new Promise(r => setTimeout(r, 250));
        const r = item.getBoundingClientRect();
        const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        const ok = !!(top && top.closest('.sq-toast'));
        item.querySelector('.sq-toast__dismiss').click();
        dlg.close();
        return { ok };
      });
      if (!toast.skip) check(toast.ok, `${label}: toast not interactive above dialog`);
    }
    await ctx.close();
  }
}

await browser.close();
if (failures.length) {
  for (const f of failures) console.error('FAIL ' + f);
  process.exitCode = 1;
} else {
  console.log('visual checks passed');
}
console.log('screenshots saved to', out);

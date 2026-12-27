#!/usr/bin/env node
// Synteq UI static framework audit - zero dependencies.
// Run: node scripts/audit-framework.mjs
// Complements: scripts/audit-contrast.mjs (color), axe-core (a11y runtime),
//              scripts/sync-icons.mjs --check (inventory provenance).
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const warnings = [];
const stats = {};

function fail(area, message) { errors.push(`[${area}] ${message}`); }
function warn(area, message) { warnings.push(`[${area}] ${message}`); }
function rel(file) { return relative(root, file).replace(/\\/g, '/'); }

function walk(dir, filter, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === '.git' || name === 'node_modules' || name === 'worktrees') continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, filter, out);
    else if (filter(full)) out.push(full);
  }
  return out;
}

// 1. Required files
const required = [
  'css/synteq-ui.css', 'css/synteq-utilities.min.css', 'css/tokens.css', 'css/base.css', 'css/home.css', 'css/fonts.css', 'css/print.css',
  'js/synteq-ui.js',
  'icons/synteq-icons.json', 'icons/synteq-icons.js', 'icons/MATERIAL_ICONS_LICENSE.txt',
  'fonts/MaterialIcons-Regular.ttf', 'fonts/MaterialIconsOutlined-Regular.otf',
  'explorer/components.html', 'explorer/icons.html', 'templates/dashboard.html',
  'scripts/audit-contrast.mjs', 'scripts/build-utilities.mjs', 'scripts/sync-icons.mjs',
  'README.md', 'DESIGN.md', 'SKILL.md', 'CHANGELOG.md',
];
for (const file of required) {
  if (!existsSync(join(root, file))) fail('files', `missing required file ${file}`);
}
stats.requiredFiles = required.length;

// 2. ASCII-only text source files (fonts/images are binary assets)
const textFiles = walk(root, (f) => /\.(css|js|mjs|html|md|json|svg)$/i.test(f) && !/[\\/]fonts[\\/]/.test(f));
const nonAscii = [];
for (const file of textFiles) {
  const text = readFileSync(file, 'utf8');
  if (/[^\x00-\x7F]/.test(text)) {
    const line = text.split(/\r?\n/).findIndex((l) => /[^\x00-\x7F]/.test(l)) + 1;
    nonAscii.push(`${rel(file)}:${line}`);
  }
}
if (nonAscii.length) fail('ascii', `non-ASCII characters in: ${nonAscii.slice(0, 8).join(', ')}`);
stats.textFiles = textFiles.length;

// 3. JS syntax via node --check
const jsFiles = walk(root, (f) => /\.(js|mjs)$/i.test(f) && !/synteq-icons\.js$/.test(f));
for (const file of jsFiles) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (err) {
    fail('js', `syntax error in ${rel(file)}: ${String(err.stderr || err.message).split('\n')[0]}`);
  }
}
stats.jsFiles = jsFiles.length;

// 4. CSS checks
const cssFiles = walk(join(root, 'css'), (f) => f.endsWith('.css'));
const componentCssFiles = cssFiles.filter((f) => /[\\/]css[\\/]components[\\/]/.test(f));
const cssText = Object.fromEntries(cssFiles.map((f) => [f, readFileSync(f, 'utf8')]));
const allCss = Object.values(cssText).join('\n');
for (const [file, source] of Object.entries(cssText)) {
  const stripped = source.replace(/\/\*[\s\S]*?\*\//g, '');
  let depth = 0;
  for (const ch of stripped) {
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
    if (depth < 0) break;
  }
  if (depth !== 0) fail('css', `unbalanced braces in ${rel(file)}`);
  if (/@import\s+(?:url\()?['"]?https?:/i.test(source)) fail('css', `external @import in ${rel(file)}`);
}
const cssDefs = new Set([...allCss.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((m) => m[1]));
for (const [file, source] of Object.entries(cssText)) {
  for (const m of source.matchAll(/var\(\s*(--[a-z0-9-]+)\s*(,)?/gi)) {
    if (!cssDefs.has(m[1]) && !m[2]) fail('css', `undefined custom property ${m[1]} in ${rel(file)}`);
  }
}
let rawHex = 0;
let rawPx = 0;
// Exceptions allowed by P2-2: 1px hairlines, 2px outlines/focus rings, media-query
// breakpoints, and all token values (declared in tokens.css). Every other raw px
// in component CSS is counted.
for (const file of componentCssFiles) {
  const source = cssText[file]
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/@media[^{]*/g, '');
  rawHex += [...source.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].length;
  rawPx += [...source.matchAll(/(?<![\w-])(\d+)px\b/g)]
    .filter((m) => {
      const n = Number(m[1]);
      return n !== 0 && n !== 1 && n !== 2;
    }).length;
}
if (rawHex) fail('tokens', `${rawHex} raw hex color(s) in component CSS (use tokens.css)`);
const sidebarSource = cssText[join(root, 'css/components/sidebar.css')] || '';
if (/\.sq-aside__brand\s*\{[^}]*\bmin-width:\s*var\(--sq-size-148\)/.test(sidebarSource)) {
  fail('sidebar', 'brand wrapper must hug content (no fixed 148px min-width)');
}
if (/\.sq-aside__brand\s*\{[^}]*\bfont-size:\s*0\b/.test(sidebarSource) || /\.sq-aside__footer[^{]*\{[^}]*\bfont-size:\s*0\b/.test(sidebarSource)) {
  fail('sidebar', 'brand/footer labels must stay visible and centred (no font-size: 0 hiding)');
}
if (/\.sq-app\.nav-collapsed\s+\.sq-dock-toggle\s*\{[^}]*border-radius:\s*var\(--sq-radius-pill\)/.test(sidebarSource)) {
  fail('sidebar', 'collapsed dock toggle must be a square with slight radius, not a pill/circle');
}
const baseSource = cssText[join(root, 'css/base.css')] || '';
if (!/dialog:not\(\[open\]\)\s*\{\s*display:\s*none\s*!important/.test(baseSource)) {
  fail('dialog', 'base.css must hide closed <dialog> elements (dialog:not([open]) { display: none !important })');
}
for (const [file, source] of Object.entries(cssText)) {
  if (/@media[^{]*max-width:\s*(?:1080|420)px/.test(source)) {
    fail('breakpoints', `${rel(file)}: asymmetric max-width breakpoint (use 1079px below lg 1080px, 380px compact-s, 720px compact)`);
  }
}
stats.cssFiles = cssFiles.length;
stats.componentRawPx = rawPx;
if (rawPx > 0) warn('tokens', `${rawPx} raw px values remain in component CSS (sizes/borders; prefer tokens where possible)`);

// 5. HTML checks
function stripHtmlForChecks(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<pre\b[\s\S]*?<\/pre>/gi, '')
    .replace(/<code\b[\s\S]*?<\/code>/gi, '');
}
function stripTags(html) {
  return html
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
function attr(attrs, name) {
  const m = attrs.match(new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'));
  return m ? (m[2] != null ? m[2] : m[3]) : null;
}
const htmlFiles = ['index.html', 'explorer/components.html', 'explorer/icons.html', 'templates/dashboard.html'];
for (const file of htmlFiles) {
  const path = join(root, file);
  if (!existsSync(path)) continue;
  const raw = readFileSync(path, 'utf8');
  const html = stripHtmlForChecks(raw);

  if (!/<html[^>]*\blang=["'][^"']+["']/i.test(html)) fail('html', `${file}: missing <html lang>`);
  if (!/<meta[^>]*name=["']viewport["']/i.test(html)) fail('html', `${file}: missing viewport meta`);
  if (!/<meta[^>]*name=["']viewport["'][^>]*viewport-fit=cover/i.test(html)) fail('mobile', `${file}: viewport meta missing viewport-fit=cover`);
  if (/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(?:[^0-9]|$)/i.test(html)) fail('a11y', `${file}: viewport disables pinch zoom`);
  if (!/<title>[^<]+<\/title>/i.test(html)) fail('html', `${file}: missing <title>`);
  if (!/<meta[^>]*name=["']description["']/i.test(html)) fail('html', `${file}: missing meta description`);
  if (/<svg\b[^>]*class=["'][^"']*\bsq-icon\b/i.test(html)) fail('icons', `${file}: inline <svg class="sq-icon"> must use Material icon markup`);

  const ids = [...html.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]);
  const seen = new Set();
  const dup = new Set();
  for (const id of ids) { if (seen.has(id)) dup.add(id); seen.add(id); }
  if (dup.size) fail('html', `${file}: duplicate id(s): ${[...dup].join(', ')}`);

  for (const m of html.matchAll(/<img\b([^>]*)>/gi)) {
    if (!/\balt\s*=/i.test(m[1])) fail('a11y', `${file}: <img> without alt`);
  }
  for (const m of html.matchAll(/<a\b([^>]*)>/gi)) {
    const a = m[1];
    if (/target\s*=\s*["']_blank["']/i.test(a) && !/rel\s*=\s*["'][^"']*noopener/i.test(a)) {
      fail('security', `${file}: target="_blank" link missing rel="noopener"`);
    }
  }
  for (const m of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
    const attrs = m[1];
    const visible = stripTags(m[2]);
    const named = visible || /\b(aria-label|aria-labelledby|title)\s*=/i.test(attrs);
    if (!named) fail('a11y', `${file}: unnamed button <button${attrs.slice(0, 60)}>`);
  }
  for (const m of html.matchAll(/<([a-z0-9-]+)\b([^>]*\brole\s*=\s*["']progressbar["'][^>]*)>/gi)) {
    if (!/\b(aria-label|aria-labelledby)\s*=/i.test(m[2])) fail('a11y', `${file}: progressbar without accessible name`);
  }
  if (/<[^>]*class=["'][^"']*\bsq-tabs\b[^"']*["'][^>]*role=["']tablist["']/i.test(html) ||
      /<[^>]*role=["']tablist["'][^>]*class=["'][^"']*\bsq-tabs\b[^"']*["']/i.test(html)) {
    fail('a11y', `${file}: role="tablist" must be on .sq-tabs__list, not .sq-tabs (panels are not tabs)`);
  }
  for (const m of html.matchAll(/<[^>]*role=["']tablist["'][^>]*>/gi)) {
    if (!/sq-tabs__list/.test(m[0])) warn('a11y', `${file}: tablist without .sq-tabs__list class`);
  }
  for (const m of html.matchAll(/<([a-z0-9-]+)\b[^>]*\bon[a-z]+\s*=\s*["'][^"']*["'][^>]*>/gi)) {
    if (!/\bsq-/.test(m[0])) fail('security', `${file}: inline event handler on ${m[1]}`);
  }

  // Skip link present on app-shell pages and target exists
  if (/class=["'][^"']*(sq-app|icons-shell)/.test(html)) {
    const skip = html.match(/<a\b[^>]*class=["'][^"']*sq-skip-link[^"']*["'][^>]*href=["']#([^"']+)["']/i);
    if (!skip) fail('a11y', `${file}: missing .sq-skip-link`);
    else if (!ids.includes(skip[1])) fail('a11y', `${file}: skip link target #${skip[1]} not found`);
  }

  // Heading order
  const headings = [...html.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));
  if (!headings.includes(1)) fail('a11y', `${file}: missing <h1>`);
  let prev = 0;
  for (const level of headings) {
    if (prev && level > prev + 1) fail('a11y', `${file}: heading jump h${prev} -> h${level}`);
    prev = level;
  }

  // Form control labelling (aria-label/labelledby, label[for], or wrapped in label)
  const labelRanges = [];
  for (const m of html.matchAll(/<label\b[^>]*>[\s\S]*?<\/label>/gi)) {
    labelRanges.push([m.index, m.index + m[0].length]);
  }
  const labelFor = new Set([...html.matchAll(/<label\b[^>]*\bfor\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]));
  for (const m of html.matchAll(/<(input|select|textarea)\b([^>]*)>/gi)) {
    const tag = m[1].toLowerCase();
    const attrs = m[2];
    if (tag === 'input' && /type\s*=\s*["']hidden["']/i.test(attrs)) continue;
    const id = attr(attrs, 'id');
    const wrappedByLabel = labelRanges.some(([start, end]) => m.index >= start && m.index < end);
    const labelled = /\b(aria-label|aria-labelledby)\s*=/i.test(attrs) || wrappedByLabel || (id && labelFor.has(id));
    if (!labelled) fail('a11y', `${file}: unlabeled <${tag}${id ? ' id=' + id : ''}>`);
  }

  for (const m of html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)\s*=\s*["']https?:\/\//gi)) {
    fail('security', `${file}: external runtime asset ${m[0].slice(0, 80)}`);
  }

  if (/@media[^{]*max-width:\s*(?:1080|420)px/.test(raw)) {
    fail('breakpoints', `${file}: asymmetric max-width breakpoint (use 1079px below lg 1080px, 380px compact-s, 720px compact)`);
  }

  // A tag must not carry duplicate class attributes (the second silently loses
  // its classes in browsers, causing missing widths/gaps in explorer previews).
  for (const tag of html.matchAll(/<[a-zA-Z][^>]*>/g)) {
    const count = (tag[0].match(/\bclass\s*=/g) || []).length;
    if (count > 1) fail('html', `${file}: duplicate class attribute on ${tag[0].slice(0, 90)}`);
  }

  // Navbar corner rules live in css/components/sidebar.css; page-level CSS must
  // not fork/redefine them (this is how the explorer used to lose centring).
  const styleBlocks = raw.match(/<style\b[^>]*>[\s\S]*?<\/style>/gi) || [];
  for (const block of styleBlocks) {
    if (/(?:^|[\s,}])(?:\.sq-user(?:__[a-z]+)?|\.sq-aside__(?:brand|footer)|\.sq-dock-toggle)\s*\{/.test(block)) {
      fail('sidebar', `${file}: page CSS overrides framework navbar classes; keep them in css/components/sidebar.css`);
      break;
    }
  }

  // Main screens never scroll (templates, explorer, homepage). Scrolling
  // belongs to specific components (.sq-panel-scroll, .sq-log--scroll,
  // .sq-table-wrap--scroll) - never a whole view section or data wrapper.
  if (/\bsq-content--views\b/.test(html)) {
    if (/<[a-zA-Z][^>]*\bclass=["'][^"']*\bsq-data-scroll\b/.test(html)) {
      fail('scroll', `${file}: .sq-data-scroll wraps the main view; use a component-level scroll (e.g. .sq-panel-scroll)`);
    }
    if (/<[a-zA-Z][^>]*\bclass=["'][^"']*\bsq-section--scroll\b/.test(html)) {
      fail('scroll', `${file}: .sq-section--scroll makes the main screen scroll; scroll a specific component instead`);
    }
  }
  if (/<main\b[^>]*\bclass=["'][^"']*\bsq-scroll\b/.test(html)) {
    fail('scroll', `${file}: <main> must not use .sq-scroll; put overflow on the specific component`);
  }
}

// 6. Icon inventory consistency + Material source provenance
try {
  const inventory = JSON.parse(readFileSync(join(root, 'icons/synteq-icons.json'), 'utf8'));
  const iconNames = Object.keys(inventory.icons || {});
  stats.icons = iconNames.length;
  if (iconNames.length < 1000) fail('icons', `Material inventory too small (${iconNames.length} icons)`);
  const src = inventory.source || {};
  if (src.provider !== 'Google Material Design Icons') fail('icons', 'missing Google Material Design Icons source metadata');
  if (src.repository !== 'https://github.com/google/material-design-icons') fail('icons', 'missing Material Design Icons repository metadata');
  if (src.releaseTag !== '4.0.0') fail('icons', 'Material inventory must pin releaseTag 4.0.0');
  if (src.license !== 'Apache-2.0') fail('icons', 'missing Material Apache-2.0 license metadata');
  if (!src.font || !existsSync(join(root, src.font))) fail('icons', 'missing self-hosted Material Icons font');
  if (!inventory.aliases || typeof inventory.aliases !== 'object') fail('icons', 'missing legacy alias map');
  for (const [alias, target] of Object.entries(inventory.aliases || {})) {
    if (!inventory.icons[target]) fail('icons', `alias ${alias} points to unknown Material icon ${target}`);
  }
  for (const [name, entry] of Object.entries(inventory.icons || {})) {
    if (!entry.id || !entry.id.startsWith('material:')) fail('icons', `icon ${name} has invalid id`);
    if (!entry.ligature || !/^[a-z0-9_]+$/.test(entry.ligature)) fail('icons', `icon ${name} has invalid Material ligature`);
    if (entry.body && (/<script|foreignObject|on[a-z]+\s*=|style\s*=|href\s*=/i.test(entry.body))) fail('icons', `icon ${name} contains unsafe attributes`);
  }
  const sandbox = { window: {} };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(readFileSync(join(root, 'icons/synteq-icons.js'), 'utf8'), sandbox);
  const jsInv = sandbox.window.SynteqIconInventory;
  if (!jsInv) fail('icons', 'icons/synteq-icons.js did not register window.SynteqIconInventory');
  else if (JSON.stringify(jsInv) !== JSON.stringify(inventory)) fail('icons', 'icons/synteq-icons.js is out of sync with icons/synteq-icons.json');
} catch (err) {
  fail('icons', `inventory check failed: ${err.message}`);
}

// 6b. Icon usage - every static glyph and runtime icon name must exist
try {
  const inventory = JSON.parse(readFileSync(join(root, 'icons/synteq-icons.json'), 'utf8'));
  const canonical = new Set(Object.keys(inventory.icons || {}));
  const aliasMap = inventory.aliases || {};
  const iconIssues = [];
  function checkIcon(name, where, allowAlias) {
    const raw = String(name || '').trim();
    if (!raw || !/^[a-z0-9_:-]+$/i.test(raw)) return;
    const clean = raw.replace(/^material:/, '');
    if (canonical.has(clean)) return;
    if (allowAlias && aliasMap[clean] && canonical.has(aliasMap[clean])) return;
    iconIssues.push(`${where}: missing Material icon "${raw}"`);
  }
  const scanIconMarkup = (text, where) => {
    for (const m of text.matchAll(/<span\b[^>]*class=["'][^"']*\bsq-icon\b[^"']*["'][^>]*>\s*([a-z0-9_]+)\s*<\/span>/gi)) {
      checkIcon(m[1], where, false);
    }
    for (const m of text.matchAll(/\bdata-sq-icon\s*=\s*["']([^"']+)["']/gi)) {
      checkIcon(m[1], where, true);
    }
    for (const m of text.matchAll(/\bicon\s*:\s*["']([a-z0-9_-]+)["']/gi)) {
      checkIcon(m[1], where, false);
    }
    for (const m of text.matchAll(/SynteqUI\.icon\(\s*["']([^"']+)["']/gi)) {
      checkIcon(m[1], where, true);
    }
  };
  for (const file of htmlFiles) {
    const abs = join(root, file);
    if (existsSync(abs)) scanIconMarkup(readFileSync(abs, 'utf8'), file);
  }
  for (const file of jsFiles) {
    scanIconMarkup(readFileSync(file, 'utf8'), rel(file));
  }
  if (iconIssues.length) {
    for (const issue of iconIssues) fail('icons', issue);
  }
  stats.iconRefsChecked = true;
} catch (err) {
  fail('icons', `icon usage check failed: ${err.message}`);
}

// 7. Version sync + docs drift
const jsText = readFileSync(join(root, 'js/synteq-ui.js'), 'utf8');
const versionMatch = jsText.match(/version:\s*'([^']+)'/);
const version = versionMatch ? versionMatch[1] : null;
stats.version = version;
if (!version) fail('version', 'cannot read version from js/synteq-ui.js');
else {
  const frameworkCss = readFileSync(join(root, 'css/components/framework.css'), 'utf8');
  if (!frameworkCss.includes(`Version ${version}`)) fail('version', `framework.css version header does not match ${version}`);
  const skill = readFileSync(join(root, 'SKILL.md'), 'utf8');
  if (!skill.includes(`**Version:** ${version}`)) fail('version', `SKILL.md version does not match ${version}`);
  const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
  if (!changelog.includes(`## ${version}`)) fail('version', `CHANGELOG.md missing ## ${version}`);
  const index = readFileSync(join(root, 'index.html'), 'utf8');
  if (!index.includes(`v${version}`)) fail('version', `index.html badge missing v${version}`);
  if (!index.includes(`Synteq UI ${version}`)) fail('version', `index.html footer missing Synteq UI ${version}`);
  const readme = readFileSync(join(root, 'README.md'), 'utf8');
  if (!readme.includes(`Version ${version}`)) warn('version', `README.md may not mention version ${version}`);
}
for (const doc of ['README.md', 'DESIGN.md', 'SKILL.md']) {
  const text = readFileSync(join(root, doc), 'utf8');
  if (!text.includes('synteq-icons.js') || !text.includes('Material Icons')) {
    fail('docs', `${doc} must document the self-hosted Material Icons inventory integration`);
  }
}
stats.errors = errors.length;
stats.warnings = warnings.length;

for (const w of warnings) console.warn('WARN ' + w);
if (errors.length) {
  for (const e of errors) console.error('FAIL ' + e);
  console.error(`\nFramework audit failed: ${errors.length} error(s), ${warnings.length} warning(s).`);
  process.exit(1);
}
console.log(`Framework audit passed: ${stats.cssFiles} CSS files, ${stats.jsFiles} JS files, ${stats.textFiles} text files, ${stats.icons} icons, version ${stats.version}.`);
if (warnings.length) console.log(`Warnings: ${warnings.length} (non-blocking).`);

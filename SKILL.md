---
name: synteq-ui
description: Implements clean, viewport-locked dashboard UIs using the Synteq UI framework. Zero external dependencies, offline-first, Google Sans Code + self-hosted Google Material Icons font, line-separator architecture (no cards), responsive bottom-dock / mobile tab bar with single toggle, safe-area + 44px touch targets, dual-theme (dark/light), advanced data table, axis-labelled charts, tree, stepper, code blocks, form drafts, print support, and a Tailwind-style JIT utility compiler that emits only used classes as minified CSS. Use when building operator dashboards, cloud resource UIs, admin panels, desktop/PWA apps, or any text-first data-dense interface.
---

## Framework Identity

- **Name:** Synteq UI
- **Version:** 3.3.0
- **Location in project:** `css/` + `js/` + optional `icons/` at the repository root
- **Single CSS entry point:** `css/synteq-ui.css` - imports in order: `fonts.css` (WOFF2 first + Material Icons) -> `tokens.css` -> `theme-dark.css` + `theme-light.css` -> `base.css` -> 17 component files (`icons`, `shell`, `sidebar`, `topbar`, `content`, `data`, `controls`, `forms`, `overlays`, `feedback`, `tables`, `charts`, `tree`, `stepper`, `code`, `framework`, `motion`) -> `print.css`
- **Single JS entry point:** `js/synteq-ui.js` - exposes the `SynteqUI` global; auto-inits theme, dock, views + history, scroll-spy, icon inventory, motion engine, toast, command palette, tables, tree, stepper, code blocks, form drafts and data helpers
- **Optional icon inventory module:** load `icons/synteq-icons.js` before `js/synteq-ui.js` to enable `SynteqUI.icon()`, `SynteqUI.icons`, and `[data-sq-icon]` slots (offline, Google Material Design Icons 4.0.0 + legacy aliases)
- **Audit commands:** `node scripts/audit-contrast.mjs`, `node scripts/audit-framework.mjs`, `node scripts/sync-icons.mjs --check`, `node scripts/build-utilities.mjs --check` (axe-core: 0 violations target)
- **Optional bundle:** `node scripts/build-css.mjs` writes one minified `css/synteq-ui.min.css`; source files stay canonical and runtime stays dependency-free
- **Optional Tailwind-style utilities:** `node scripts/build-utilities.mjs` JIT-scans `index.html`, `explorer/` and `templates/` and writes only used utility classes to minified `css/synteq-utilities.min.css`; `--check` verifies sync. Link it after the component stylesheet. Supports spacing, sizing, flex/grid, typography, token colors with `/opacity`, borders/radius, states and `sm:`/`md:`/`lg:`/`xl:` responsive variants plus bracket arbitrary values
- **Dedicated surfaces:** `index.html` homepage, `explorer/components.html` component explorer, `templates/dashboard.html` working mock-data dashboard template (`explorer/dashboard.*` removed)
- **Font:** Google Sans Code (SIL OFL) + Google Material Icons 4.0.0 (Apache-2.0), self-hosted in `fonts/`, loaded exclusively via `css/fonts.css`
- **Zero external network requests** - fully offline-capable once files are on disk

---

## Nine Non-Negotiable Rules

Every implementation MUST honor all nine. Violating any one of them breaks the design system.

1. Body MUST never scroll - set `height: 100dvh; overflow: hidden` on both `html` and `body`. App main screens MUST NOT scroll either: scrollbars exist only inside specific components that need them (`.sq-panel-scroll`, `.sq-log--scroll`, `.sq-table-wrap--scroll`). Never wrap an entire view in a scroller; `.sq-data-scroll` and `.sq-section--scroll` are legacy/deprecated (the component explorer uses `.sq-panel-scroll` per view body).
2. Font MUST be Google Sans Code loaded from `fonts/` via the `fonts.css` import - NEVER link to Google Fonts or any CDN.
3. MUST use only `--sq-*` CSS custom properties for any value that maps to a design token (color, spacing, radius, type size, motion). Never write raw hex, px, or rem values in component CSS.
4. MUST NOT use cards, `box-shadow`, or tonal backgrounds to separate content areas. Visual hierarchy comes exclusively from `.sq-section` top-border hairlines. Exception: floating layers (menu, popover, dialog, toast, tip, dock drop-up) may use `--sq-shadow-overlay`; in-flow content never does.
5. MUST have exactly ONE navigation dock toggle button - the modern handle integrated at the dock's right edge with `data-sq-dock-toggle` (never a hamburger in the topbar). It hides/shows the sticky bottom dock, rotates its chevron, and keeps `aria-label`/`aria-expanded` in sync; when collapsed it floats as a **square handle with slight radius** (`--sq-radius-control`, never a circle/pill) to restore the dock. Never add a second close button.
6. MUST use `aria-label` on every icon-only interactive element (buttons, links, icon controls).
7. One section MUST fill exactly one screen: vertical padding belongs to `.sq-section`, never to `.sq-content`, and the section content is centred on both axes. **One menu item = one dedicated screen** via `.sq-content--views` (only one view visible; the main view clips instead of scrolling - only a specific component such as an activity list, log tail or table may scroll inside it; `.sq-section--scroll` is legacy/deprecated). Desktop dock shows full labels and all text; mobile dock shows 3-4 single-word destinations + a `Menu` drop-up listing every destination (no `<` `>` movers, no clipping).
8. The active dock item MUST colour both icon and label with `--sq-brand`; dock toggles MUST be idempotent so repeated init calls never double-bind.
9. Every button and button-style link MUST carry a mini Material icon glyph (`<span class="sq-icon sq-icon--14" aria-hidden="true">name</span>`). Ghost buttons MUST tint both the icon and the label by intent: `.sq-icon--err` (destructive/logout), `.sq-icon--warn` (caution/restart), `.sq-icon--info` (neutral/navigation), `.sq-icon--brand` (positive/refresh), or `.sq-icon--ok` (success).

---

## Utility Layer & Surface Rules (Mandatory)

Agents MUST follow these in addition to the nine rules above:

- **U1 - JIT only, never dump all utilities.** After changing markup or JS class names, run `node scripts/build-utilities.mjs`. Output `css/synteq-utilities.min.css` MUST contain only utility classes actually used by `index.html`, `explorer/` and `templates/`; verify with `node scripts/build-utilities.mjs --check`.
- **U2 - Never hand-edit generated CSS.** `css/synteq-utilities.min.css` is a generated, minified artifact. Change `scripts/build-utilities.mjs` or markup, then rebuild. All final CSS artifacts (`css/synteq-utilities.min.css`, `css/synteq-ui.min.css`, template CSS) MUST stay minified.
- **U3 - Load order.** Pages using utility classes MUST link `css/synteq-utilities.min.css` **after** `css/synteq-ui.css` or `css/synteq-ui.min.css`.
- **U4 - Scanner-visible classes.** Keep utility classes literal in HTML `class="..."` attributes, JS markup strings (`class="..."`), or JS class contexts (`classList.add/remove/toggle(...)`, `className = ...`, `setAttribute('class', ...)`). Do not build utility class names dynamically with string concatenation/template interpolation; the JIT scanner only sees literal tokens.
- **U5 - Token-backed utilities.** Prefer utilities mapped to `--sq-*` tokens (`p-4`, `gap-3`, `text-sm`, `bg-canvas`, `text-strong`, `border-line`, `bg-brand/16`, `rounded-control`). Use bracket arbitrary values only when a token does not exist. Responsive variants are mobile-first: `sm:` 480px, `md:` 721px, `lg:` 1080px, `xl:` 1280px; states: `hover:`, `focus:`, `focus-visible:`, `active:`, `disabled:`.
- **U6 - Dedicated surfaces.** `index.html` is the homepage, `explorer/components.html` is the component explorer, `explorer/icons.html` is the icon explorer, and `templates/dashboard.html` (+ `dashboard.js`, minified `dashboard.css`) is the dashboard template. Do NOT add dashboard projects back under `explorer/`; new full-page templates belong under `templates/`.
- **U7 - New markup must pass the full audit.** Run `node scripts/audit-framework.mjs`, `node scripts/audit-contrast.mjs`, `node scripts/sync-icons.mjs --check`, and `node scripts/build-utilities.mjs --check` before finishing.
- **U8 - No missing icons; everything must render.** Every static `.sq-icon` ligature name and every `icon:` data value MUST exist in `icons/synteq-icons.json` as a canonical Material icon name (for example `launch`, `insights`, `sync`, not `rocket_launch`, `monitor_heart`, `restart_alt`). Legacy aliases are allowed only where the runtime resolves them (`data-sq-icon`, `SynteqUI.icon(...)`). `node scripts/audit-framework.mjs` fails on any unknown icon name - never ship a glyph that renders as raw text.
- **U9 - Navbar brand/footer wrappers hug content and centre.** `.sq-aside__brand` and `.sq-aside__footer` MUST use `width: auto` + extra inline padding (no fixed width/min-width, no `font-size: 0` text hiding at tablet widths). Icon + label/name/email MUST be vertically centred against the wrapper (`align-items: center`, `justify-content: center`), and wrapper width follows the text/data length plus padding. Do not reintroduce fixed-size brand/footer boxes or hide `.sq-user__info` above the mobile breakpoint. Never redefine `.sq-user*`, `.sq-aside__brand`, `.sq-aside__footer` or `.sq-dock-toggle` in page inline `<style>`; they belong to `css/components/sidebar.css` (the component explorer and templates inherit them directly).
- **U10 - No main-screen scrollbar; scroll specific components only.** In `.sq-content--views` pages (templates and explorer), the view/section itself MUST NOT scroll and MUST NOT wrap its content in `.sq-data-scroll` or `.sq-section--scroll` (both legacy/deprecated). Put `overflow-y: auto` only on the specific component that needs it: `.sq-panel-scroll` (activity feeds, compact lists, form bodies, explorer reference bodies), `.sq-log--scroll`, `.sq-table-wrap--scroll`, or `.sq-nav__menu`. Example: `templates/dashboard` Overview scrolls only `#activity-list`; explorer views scroll only `.cx-view-scroll`. `scripts/audit-framework.mjs` fails pages that reintroduce whole-view scrolling or put `.sq-scroll` on `<main>`.
- **U11 - Spacing and markup hygiene.** Keep content breathing: sections use 20px gap + 24px padding desktop (16px/20px mobile), `.sq-content--views` sections use 20px desktop / 16px mobile padding; form field gap is 8px; compact table rows use 6px vertical padding; mobile table-card preview/field rows use 12px vertical padding; `.sq-panel-scroll` reserves 8px end padding + stable gutter. Never place two `class` attributes on one element (the browser drops the second, losing widths/gaps) - `scripts/audit-framework.mjs` fails duplicate `class` attributes. Avoid raw px/hex values in explorer/template CSS where a `--sq-*` token exists.

---

## HTML Shell Template

Minimum boilerplate for any new page. Adjust the `<title>`, breadcrumb copy, and nav items; keep everything else as-is.

```html
<!DOCTYPE html>
<html lang="en" data-theme="dark" class="theme-dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>My Dashboard - Synteq UI</title>
  <meta name="description" content="My Dashboard - built with Synteq UI." />
  <meta name="color-scheme" content="dark light" />
  <meta name="theme-color" content="#101115" />
  <script>
    /* Synteq theme boot - must run before the stylesheet paints (no flash of the wrong theme). */
    (function () {
      try {
        var s = localStorage.getItem('sq-theme');
        var t = s || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
        var r = document.documentElement;
        r.setAttribute('data-theme', t);
        r.className = (r.className.replace(/\btheme-\S+/g, '') + ' theme-' + t).trim();
      } catch (e) {}
    })();
  </script>
  <link rel="stylesheet" href="css/synteq-ui.css" />
</head>
<body>
<a class="sq-skip-link" href="#main-content">Skip to main content</a>

<div class="sq-app" id="app">

<!-- STICKY BOTTOM NAVIGATION DOCK -->
  <aside class="sq-aside" aria-label="Primary navigation" id="sidebar">

    <a href="#" class="sq-aside__brand" aria-label="App home">
      <span class="sq-aside__brand-mark" aria-hidden="true">
        <!-- 12x12 inline SVG logo mark -->
      </span>
      AppName
    </a>

    <nav class="sq-nav" aria-label="Primary navigation links">
      <a href="#" class="sq-nav__item sq-nav__item--active" aria-current="page">
        <span class="sq-icon sq-icon--16" aria-hidden="true">dashboard</span>
        Nav Item
      </a>
      <a href="#" class="sq-nav__item">
        <span class="sq-icon sq-icon--16" aria-hidden="true">settings</span>
        Another Item
      </a>
    </nav>

    <div class="sq-aside__footer">
      <span class="sq-dot" role="img" aria-label="Online"></span>
      <a href="#" class="sq-user" aria-label="Account: User Name">
        <span class="sq-avatar" aria-hidden="true">UN</span>
        <span class="sq-user__info">
          <span class="sq-user__name">User Name</span>
          <span class="sq-user__email">user@example.com</span>
        </span>
      </a>
    </div>
  </aside>

  <!-- The ONE dock handle: integrated with the bottom dock, no hamburger -->
  <button class="sq-dock-toggle" type="button" data-sq-dock-toggle
          aria-controls="sidebar" aria-expanded="true" aria-label="Hide navigation">
    <span class="sq-icon sq-icon--18 sq-dock-toggle__icon" aria-hidden="true">expand_more</span>
  </button>

  <!-- TOPBAR - no hamburger; the dock handle above owns show/hide -->
  <header class="sq-topbar" role="banner">
    <div class="sq-topbar__left">
      <h1 class="sq-topbar__title">Page Title</h1>
    </div>

    <div class="sq-topbar__right">
      <button class="sq-iconbtn sq-theme-toggle" type="button" data-sq-toggle-theme aria-label="Toggle theme">
        <span class="sq-icon sq-icon--16 sq-icon--moon" aria-hidden="true">brightness_2</span>
        <span class="sq-icon sq-icon--16 sq-icon--sun" aria-hidden="true">wb_sunny</span>
      </button>
    </div>
  </header>

  <!-- MAIN - only this element scrolls -->
  <main class="sq-main" aria-label="Main content">
    <div class="sq-content sq-scroll" id="main-content" tabindex="-1">

      <!-- sections go here -->

    </div>
  </main>

</div>

<!-- Optional: offline Material Icons inventory -->
<script src="icons/synteq-icons.js"></script>
<script src="js/synteq-ui.js"></script>
</body>
</html>
```

---

## Quick Component Reference

Copy-paste blueprints. All snippets are self-contained and work inside `.sq-content.sq-scroll`.

### Sidebar nav item (active + default)

```html
<!-- Active item (current page) -->
<a href="#" class="sq-nav__item sq-nav__item--active" aria-current="page">
  <span class="sq-icon sq-icon--16" aria-hidden="true">check</span>
  Instances
  <span class="sq-nav__badge">4</span>
</a>

<!-- Default item -->
<a href="#" class="sq-nav__item">
  <span class="sq-icon sq-icon--16" aria-hidden="true">check</span>
  Networks
</a>
```

### Section with head

```html
<div class="sq-section">
  <div class="sq-section__head">
    <h2 class="sq-section__title">
      <span class="sq-icon sq-icon--14" aria-hidden="true">check</span>
      Section Title
    </h2>
    <span class="sq-section__meta">updated 5s ago</span>
  </div>
  <!-- section content -->
</div>
```

**Titleless section head:** when the topbar already names the current view and
the section title would duplicate it, omit `.sq-section__title` and add
`.sq-section__head--end`. Meta text and action buttons stay pinned to the
trailing edge in the same position they occupied beside the title.

```html
<div class="sq-section__head sq-section__head--end">
  <div class="sq-head-actions"><!-- buttons stay right-aligned --></div>
</div>
```

### Stat strip (3 stats)

```html
<div class="sq-stat-strip">
  <div class="sq-stat">
    <span class="sq-stat__label">vCPU</span>
    <div class="sq-stat__value">4 <span class="sq-unit">cores</span></div>
  </div>
  <div class="sq-stat">
    <span class="sq-stat__label">RAM</span>
    <div class="sq-stat__value">8 <span class="sq-unit">GB</span></div>
  </div>
  <div class="sq-stat">
    <span class="sq-stat__label">Storage</span>
    <div class="sq-stat__value">160 <span class="sq-unit">GB SSD</span></div>
  </div>
</div>
```

### KV list (3 rows)

```html
<div class="sq-kv">
  <div class="sq-kv__row">
    <span class="sq-kv__label">Hostname</span>
    <span class="sq-kv__value sq-mono">octra</span>
  </div>
  <div class="sq-kv__row">
    <span class="sq-kv__label">OS</span>
    <span class="sq-kv__value">Ubuntu 24.04 LTS</span>
  </div>
  <div class="sq-kv__row">
    <span class="sq-kv__label">Region</span>
    <span class="sq-kv__value">AMS1 - Amsterdam</span>
  </div>
</div>
```

Each row gets a `1px` top border automatically. No extra CSS needed.

### Gauge

`data-sq-gauge` on the outer element drives `initGauges()` on load. Provide `role="progressbar"` + aria attributes for accessibility.

```html
<div class="sq-gauge" data-sq-gauge="72"
     role="progressbar" aria-label="CPU usage"
     aria-valuenow="72" aria-valuemin="0" aria-valuemax="100">
  <div class="sq-gauge__head">
    <span class="sq-gauge__label">CPU</span>
    <span class="sq-gauge__value">72<span class="sq-gauge__max"> / 100%</span></span>
  </div>
  <div class="sq-gauge__track">
    <div class="sq-gauge__fill"></div>
  </div>
</div>
```

To override auto-coloring with brand tint (e.g. bandwidth):

```html
<div class="sq-gauge__track">
  <div class="sq-gauge__fill sq-gauge__fill--brand"></div>
</div>
```

### Segmented button bar

```html
<div class="sq-seg" role="group" aria-label="Instance actions">
  <button class="sq-seg__btn" aria-label="Open console">
    <span class="sq-icon sq-icon--14" aria-hidden="true">check</span>
    Console
  </button>
  <button class="sq-seg__btn" aria-label="Power options">
    <span class="sq-icon sq-icon--14" aria-hidden="true">check</span>
    Power
  </button>
  <button class="sq-seg__btn" aria-label="Reboot instance">
    <span class="sq-icon sq-icon--14" aria-hidden="true">check</span>
    Reboot
  </button>
</div>
```

### Button variants

Every button needs a mini-icon. Ghost icon + label are tinted by intent.

```html
<button class="sq-btn">
  <span class="sq-icon sq-icon--14" aria-hidden="true">check</span>
  Default
</button>
<button class="sq-btn sq-btn--primary">
  <span class="sq-icon sq-icon--14" aria-hidden="true">check</span>
  Primary
</button>
<button class="sq-btn sq-btn--brand">
  <span class="sq-icon sq-icon--14" aria-hidden="true">check</span>
  Brand
</button>
<button class="sq-btn sq-btn--ghost">
  <span class="sq-icon sq-icon--14 sq-icon--info" aria-hidden="true">check</span>
  Ghost
</button>
<button class="sq-btn sq-btn--block">
  <span class="sq-icon sq-icon--14" aria-hidden="true">check</span>
  Full width
</button>

<!-- Tonal status actions: tinted background (16%), status-coloured label -->
<button class="sq-btn sq-btn--info">
  <span class="sq-icon sq-icon--14" aria-hidden="true">check</span>
  Info
</button>
<button class="sq-btn sq-btn--warn">
  <span class="sq-icon sq-icon--14" aria-hidden="true">check</span>
  Warning
</button>
<button class="sq-btn sq-btn--danger">
  <span class="sq-icon sq-icon--14" aria-hidden="true">check</span>
  Danger
</button>

<!-- Ghost intent tints: destructive, caution, neutral, positive, success -->
<button class="sq-btn sq-btn--ghost">
  <span class="sq-icon sq-icon--14 sq-icon--err" aria-hidden="true">check</span>
  Logout
</button>
<button class="sq-btn sq-btn--ghost">
  <span class="sq-icon sq-icon--14 sq-icon--warn" aria-hidden="true">check</span>
  Restart
</button>
<button class="sq-btn sq-btn--ghost">
  <span class="sq-icon sq-icon--14 sq-icon--brand" aria-hidden="true">check</span>
  Refresh
</button>

<!-- Icon-only button - aria-label required -->
<button class="sq-btn sq-iconbtn" aria-label="Options">
  <span class="sq-icon sq-icon--16" aria-hidden="true">check</span>
</button>
```

`--info` / `--warn` / `--danger` are tonal: they never fill the whole surface, so
they stay distinguishable from `--brand` (solid accent; `--primary` is an alias).
Labels use the matching per-theme ink token
(`--sq-brand-ink`, `--sq-status-{info,running,warning,error}-ink`) so they clear WCAG AA in both themes.

### Badge variants

```html
<span class="sq-badge">Default</span>
<span class="sq-badge sq-badge--info">Info</span>
<span class="sq-badge sq-badge--ok">Running</span>
<span class="sq-badge sq-badge--warn">Degraded</span>
<span class="sq-badge sq-badge--err">Error</span>
<span class="sq-badge sq-badge--brand">New</span>
```

### Status: one signal per state, never both

- **dot + text** - `<span class="sq-status"><span class="sq-dot"></span> Running</span>`
- **badge + text** - `<span class="sq-badge sq-badge--ok">Running</span>`

Nesting a `.sq-dot` inside a `.sq-badge` is not supported: the badge colour
already carries the state.

### Bar chart (JS-rendered)

HTML declares the container; JS populates it. Set `--sq-bars-cols` to match your sample count.

```html
<div class="sq-bars" id="net-bars"
     role="img" aria-label="Network I/O chart"
     style="--sq-bars-cols: 24;"></div>
```

```js
// samples: Array of [inPct, outPct], each value 0-100
SynteqUI.renderBars(document.getElementById('net-bars'), [
  [12, 4], [18, 6], [35, 10], [52, 16], [44, 14], [38, 12],
  [30, 8], [34, 10], [42, 13], [48, 15], [52, 16], [45, 14]
]);
```

### Sparkline (JS-rendered)

```html
<svg class="sq-spark" id="cpu-spark"
     viewBox="0 0 200 40" preserveAspectRatio="none"
     role="img" aria-label="CPU usage trend"></svg>
```

```js
// raw values - auto-scaled to fit the viewBox
SynteqUI.renderSparkline(
  document.getElementById('cpu-spark'),
  [18, 22, 31, 40, 36, 34, 38, 35, 33, 34, 29, 36, 42, 38, 34]
);
```

Add `.sq-spark--out` to the `<svg>` to use the outbound (pink) color palette instead of the default inbound (green).

Add `.sq-spark--tall` (56 px) or set `--sq-spark-h` for a custom height. Fewer than
two values clears the path and sets `data-sq-spark-empty="true"`.

### Data table

```html
<div class="sq-table-wrap">
  <table class="sq-table">
    <thead>
      <tr><th scope="col">Peer</th><th scope="col" class="sq-table__num">Lag</th><th scope="col">Source</th></tr>
    </thead>
    <tbody>
      <tr>
        <td class="sq-table__mono">oct3SUwRsi...v2v4Bm</td>
        <td class="sq-table__num">8</td>
        <td class="sq-table__mute">epoch_root</td>
      </tr>
      <tr class="is-stale"><td>...</td><td class="sq-table__num">-</td><td>cached</td></tr>
    </tbody>
  </table>
</div>
```

Cell modifiers: `__num` (right, mono), `__mono`, `__mute`, row/cell `is-stale`,
`.sq-table--fixed` for equal columns. Wrap in `.sq-table-wrap` when rows can overflow.

**Scrollable table + sticky header:** use `.sq-table-wrap.sq-table-wrap--scroll`
with `.sq-table.sq-table--sticky` and add `tabindex="0"` + `role="region"` +
`aria-label` on the wrapper. The wrapper owns the scrollbar; `thead th` sticks
at its top edge (`--sq-table-head-top`, default `0px`). Keep filters/toolbars
above the wrapper (outside it) so they stay fixed while rows scroll underneath
and the header sticks right below that component. As a flex child of a view it
fills the remaining height; inside a scroll body cap it with `max-height`.

### Log viewer

```html
<div class="sq-log sq-log--scroll sq-log--bordered" role="log" aria-label="Log tail">
  <div class="sq-log__row">
    <span class="sq-log__ts">14:33:05</span>
    <span class="sq-log__level">INFO</span>
    <span class="sq-log__comp">consensus</span>
    <span class="sq-log__msg">event = post_finalize_root_verified epoch = 1756254</span>
  </div>
  <div class="sq-log__row sq-log__row--warn">
    <span class="sq-log__ts">14:33:07</span>
    <span class="sq-log__level sq-log__level--warn">WARN</span>
    <span class="sq-log__comp">p2p</span>
    <span class="sq-log__msg">event = frame_budget_rejected reason = frame_count_budget</span>
  </div>
</div>
```

`--scroll` caps the height (`--sq-log-h`, default 420 px), `--bordered` adds the
hairlines, `--row--warn/--error` colour the rail. Component hidden `<=720px`,
timestamp hidden `<=380px`.

---

## Overlay Components

### Tabs

```html
<div class="sq-tabs" data-sq-tabs>
  <div class="sq-tabs__list" role="tablist" aria-label="Settings tabs">
    <button class="sq-tabs__tab" role="tab" aria-selected="true" 
            aria-controls="panel-general" id="tab-general">
      General
    </button>
    <button class="sq-tabs__tab" role="tab" aria-selected="false" 
            aria-controls="panel-security" id="tab-security">
      Security
    </button>
    <button class="sq-tabs__tab" role="tab" aria-selected="false" 
            aria-controls="panel-billing" id="tab-billing">
      Billing
    </button>
  </div>

  <div class="sq-tabs__panel" role="tabpanel" id="panel-general" 
       aria-labelledby="tab-general" aria-hidden="false">
    <p>General settings panel content.</p>
  </div>

  <div class="sq-tabs__panel" role="tabpanel" id="panel-security" 
       aria-labelledby="tab-security" aria-hidden="true">
    <p>Security settings panel content.</p>
  </div>

  <div class="sq-tabs__panel" role="tabpanel" id="panel-billing" 
       aria-labelledby="tab-billing" aria-hidden="true">
    <p>Billing settings panel content.</p>
  </div>
</div>
```

Tabs auto-init with roving tabindex (arrow keys navigate). Use `data-sq-tabs` to enable JS behavior. `role="tablist"` goes on `.sq-tabs__list` (tabs only) - panels stay outside the list with `role="tabpanel"`.

### Accordion

```html
<div class="sq-accordion">
  <details class="sq-accordion__item" open>
    <summary class="sq-accordion__trigger">What is Synteq UI?</summary>
    <div class="sq-accordion__content">
      <p>Synteq UI is a viewport-locked, offline-first dashboard framework.</p>
    </div>
  </details>

  <details class="sq-accordion__item">
    <summary class="sq-accordion__trigger">How do I get started?</summary>
    <div class="sq-accordion__content">
      <p>Link to synteq-ui.css and synteq-ui.js in your HTML.</p>
    </div>
  </details>
</div>
```

Uses native `<details>` for progressive enhancement. Multiple items can be open simultaneously.

### Menu dropdown

```html
<div style="position: relative;">
  <button class="sq-btn" data-sq-menu-trigger="actions-menu" 
          aria-haspopup="menu" aria-expanded="false">
    Actions
  </button>
  <div class="sq-menu sq-menu--bottom" id="actions-menu" role="menu" hidden>
    <button class="sq-menu__item" role="menuitem">
      <span class="sq-icon sq-icon--16" aria-hidden="true">check</span>
      Edit
    </button>
    <button class="sq-menu__item" role="menuitem">Refresh</button>
    <hr class="sq-menu__separator" />
    <button class="sq-menu__item" role="menuitem">Delete</button>
  </div>
</div>
```

JS runtime wires `data-sq-menu-trigger`. Position variants: `sq-menu--top`, `sq-menu--bottom`, `sq-menu--left`, `sq-menu--right`. Auto-dismiss on click outside or Escape.

### Popover

```html
<div style="position: relative;">
  <button class="sq-btn" data-sq-popover-trigger="help-popover" 
          aria-haspopup="dialog">
    Help
  </button>
  <div class="sq-popover" id="help-popover" role="dialog" hidden>
    Click tabs to navigate. Use arrow keys for keyboard navigation.
  </div>
</div>
```

Rich variant with title:

```html
<div class="sq-popover sq-popover--rich" id="info-popover" role="dialog" hidden>
  <div class="sq-popover__title">Instance Details</div>
  <p>4 vCPU, 8 GB RAM, 160 GB SSD<br>Region: US East</p>
</div>
```

JS runtime wires `data-sq-popover-trigger`. Auto-dismiss on click outside or Escape.

### Dialog (Modal)

```html
<dialog class="sq-dialog" id="demo-dialog">
  <div class="sq-dialog__header">
    <h2 class="sq-dialog__title">Dialog Title</h2>
    <button class="sq-dialog__close" onclick="this.closest('dialog').close()" 
            aria-label="Close dialog">
      <span class="sq-icon sq-icon--16" aria-hidden="true">check</span>
    </button>
  </div>
  <div class="sq-dialog__body">
    <p>Dialog content goes here.</p>
  </div>
  <div class="sq-dialog__footer">
    <button class="sq-btn sq-btn--ghost" onclick="this.closest('dialog').close()">
      Cancel
    </button>
    <button class="sq-btn sq-btn--primary" onclick="this.closest('dialog').close()">
      Save Changes
    </button>
  </div>
</dialog>

<!-- Trigger -->
<button class="sq-btn" onclick="document.getElementById('demo-dialog').showModal()">
  Open Dialog
</button>
```

Size variants: `sq-dialog--sm`, `sq-dialog--lg`. Uses native `<dialog>` element. Backdrop click closes modal.

**Centring:** `.sq-dialog` sets `margin: auto` (with `max-height` + `overflow-y: auto`) because the framework reset zeroes the UA `dialog { margin: auto }`. Without it every modal is pinned to the top-left corner. Never override the dialog `margin` with `0`.

**Command palettes** (`<form method="dialog" class="sq-command">` + `data-sq-search-input`
+ `data-sq-command="#section"` rows) are wired by the runtime: input filters the
rows, **Enter activates the first visible row** (implicit form submission is
cancelled so the palette does not close silently), and the filter is reset when
the dialog closes.

### Toast notification

```js
// Default toast
SynteqUI.toast('Operation completed');

// With options
SynteqUI.toast('File saved successfully', {
  kind: 'ok',        // 'info' | 'ok' | 'warn' | 'err'
  duration: 4000,    // ms (default 4000)
  dismissible: true  // show close button
});
```

Markup triggers carry the kind as an attribute:

```html
<button class="sq-btn sq-btn--primary" data-sq-toast="Deployment completed" data-sq-toast-kind="ok">
  Success toast
</button>
<button class="sq-btn sq-btn--warn" data-sq-toast="Memory above 85%" data-sq-toast-kind="warn">
  Warning toast
</button>
```

Toasts stack in the bottom-right corner and auto-dismiss. Kinds add an icon plus a
left accent rail (`--info` uses `--sq-status-info`).

---

## Feedback Components

### Alert / Banner

```html
<div class="sq-alert sq-alert--info" role="alert">
  <span class="sq-icon sq-icon--16 sq-alert__icon" aria-hidden="true">info</span>
  <div class="sq-alert__content">
    <div class="sq-alert__title">Update Available</div>
    <div class="sq-alert__message">Version 2.1.0 is ready to install.</div>
  </div>
  <button class="sq-alert__dismiss" aria-label="Dismiss alert">
    <span class="sq-icon sq-icon--14" aria-hidden="true">check</span>
  </button>
</div>
```

Variants: `sq-alert--info`, `sq-alert--ok`, `sq-alert--warn`, `sq-alert--err`. Left border rail matches kind color.

### Progress bar

```html
<div class="sq-progress" role="progressbar" aria-valuenow="65" 
     aria-valuemin="0" aria-valuemax="100">
  <div class="sq-progress__head">
    <span class="sq-progress__label">Upload progress</span>
    <span class="sq-progress__value">65%</span>
  </div>
  <div class="sq-progress__track">
    <div class="sq-progress__fill" style="width: 65%;"></div>
  </div>
</div>
```

Color variants: `sq-progress__fill--ok`, `sq-progress__fill--warn`, `sq-progress__fill--err`.

Indeterminate (loading state):

```html
<div class="sq-progress__track">
  <div class="sq-progress__fill sq-progress__fill--indeterminate"></div>
</div>
```

### Animated UI

Buttons and copy triggers get the press transition and a lightweight ripple
automatically (pointer clicks from the cursor, keyboard activation from the
centre). No markup is required; the ripple is skipped under reduced motion.

Header loading line - add one empty element to the topbar (optional; the runtime
injects it if missing), then toggle it:

```html
<header class="sq-topbar">
  ...
  <div class="sq-topbar__loader" aria-hidden="true"></div>
</header>
```

```js
SynteqUI.setLoading(true);        // first .sq-topbar
SynteqUI.setLoading(false);
SynteqUI.setLoading(true, el);    // any specific .sq-topbar
```

The line is additive to `.sq-spinner`: page-level work uses the baseline line,
local controls keep the circle spinner. Both stay animated when
`prefers-reduced-motion: reduce` is active, at a slower rate.

### Custom motion presets and scroll reveal

Entrance classes: `.sq-fade-up`, `.sq-fade-down`, `.sq-fade-left`,
`.sq-fade-right`, `.sq-fade-in`, `.sq-zoom-in`, `.sq-zoom-out`, `.sq-blur-in`.
Attention cues: `.sq-pop`, `.sq-shake`; hover utility: `.sq-hover-lift`.
Retime any preset with `--sq-motion-duration` / `--sq-motion-ease`.

```html
<!-- Reveal on scroll (default fade-up; optional delay in ms) -->
<div data-sq-reveal="fade-right" data-sq-reveal-delay="120">...</div>

<!-- Staggered children on scroll (optional preset value) -->
<div data-sq-stagger="fade-left">
  <div>...</div>
  <div>...</div>
</div>
```

```js
// WAAPI presets: fade-up, fade-down, fade-left, fade-right, fade-in (alias fade),
// zoom-in, zoom-out, blur-in, pop, shake, pulse
SynteqUI.animate(el, { preset: 'zoom-in', duration: 420, delay: 80 });
SynteqUI.animateAll('.list > *', { preset: 'fade-left', stagger: 60 });
SynteqUI.stagger(container, { preset: 'fade-up', stagger: 80 });
SynteqUI.initReveal('#dynamic-panel'); // after injecting [data-sq-reveal] content

// Custom preset; frames receives resolved motion tokens
SynteqUI.registerMotion('tilt-in', {
  duration: 'slow',
  easing: 'easeSpring',
  frames: function (t) {
    return [
      { opacity: 0, transform: 'translateY(' + t.distance + 'px) rotate(-2deg)' },
      { opacity: 1, transform: 'translateY(0) rotate(0deg)' }
    ];
  }
});
```

Reveal is progressive enhancement: `[data-sq-reveal]` stays visible without JS;
the runtime adds `.sq-motion-ready` to `<html>` and `.is-revealed` on entry.
`animate()` dispatches `sq:motionend`; reduced motion drops movement and keeps a
short opacity response for user-requested replays.

Interactive motion is built into the components (no extra markup):
- Controls/dock/nav: hover lift, inline icon scale, active press, click ripple,
  copy success pop, active dock icon pop, theme icon spin.
- Forms: checkbox check-in, radio dot-in, switch knob spring, field hover
  borders, invalid error fade-down, checkbox/radio active press.
- Overlays: tab underline scaleX + panel enter, accordion content enter, menu
  item press, dialog/toast dismiss icon rotate.
- Data/tables: sparkline/line-chart path draw, bar/stacked column grow with
  stagger, table row enter stagger, pagination/stepper active pop, tree group
  enter, code copy pop.
Tokens for these live in `tokens.css` (`--sq-motion-lift-sm`,
`--sq-motion-press-y`, `--sq-motion-press-scale`, `--sq-motion-press-scale-sm`,
`--sq-motion-icon-scale`, `--sq-motion-rotate`, `--sq-motion-rotate-sm`).

The explorer previews presets at **5x slow-mo** with explicit reveal/stagger
replay buttons; those demo controls pass `force: true` so a click is visible
even under reduced motion. Framework ambient motion still honors the OS setting:
hover/active transforms, chart draws, and delayed row/bar/column animations are
suppressed under `prefers-reduced-motion: reduce`.

### One-view-per-screen mode (menu = one screen)

Use `.sq-content.sq-content--views` instead of `.sq-content.sq-scroll` when each
menu item should show one full screen, never a long stacked page. Each direct
child is a view: `.sq-section` or `.sq-view` (put `hidden` on every view except
the default one). Nav items still use `href="#view-id"`; clicks and hash deep
links call `SynteqUI.showView(id)` with the built-in directional transition,
active nav syncing and `sq:viewchange` / `sq:navchange` events. The content
column clips; the main screen never scrolls. Only the specific component that
needs it scrolls (`.sq-panel-scroll`, `.sq-log--scroll`,
`.sq-table-wrap--scroll`).

```html
<div class="sq-content sq-content--views" id="main-content" tabindex="-1">
  <section class="sq-section" id="overview">
    <div class="sq-section__head">...</div>
    <!-- main screen stays fixed; only the activity component scrolls -->
    <div class="sq-panel-scroll" tabindex="0" role="region" aria-label="Recent activity">
      <!-- activity rows -->
    </div>
  </section>
  <section class="sq-section" id="transactions" hidden>
    <div class="sq-section__head">...</div>
    <div class="sq-table-toolbar"><!-- fixed filter/toolbar above the scroll region --></div>
    <!-- direct flex child: fills remaining screen height and scrolls -->
    <div class="sq-table-wrap sq-table-wrap--scroll" tabindex="0" role="region" aria-label="Transactions">
      <table class="sq-table sq-table--sticky">...</table>
    </div>
  </section>
</div>
```

Rules for view layouts: the section is a flex column (`overflow: hidden`);
section head, filter/toolbar and alert blocks are fixed children; keep the view
content sized to the screen (`flex: 1; min-height: 0`) and give overflow only to
the component that needs it - `.sq-panel-scroll` for a bounded feed/list/form
body (set `--sq-panel-h`), `.sq-log--scroll` for logs, and make tables direct
`.sq-table-wrap--scroll` flex children; use `.sq-table--sticky` on every data
table; add `tabindex="0"` on every scroll region for keyboard access. Do NOT wrap
the whole view in `.sq-data-scroll` or use `.sq-section--scroll` (both legacy).
Call `SynteqUI.initViews()` only after replacing
view markup dynamically; nav clicks and hash changes are wired automatically.
Nav clicks push a history entry (`showView(id, { push: true })`) and `initViews()`
binds `hashchange` + `popstate`, so the browser/Android Back button returns to
the previous view. Re-selecting the active view is a no-op.

### Mobile + Desktop App Behaviors

- **Safe areas:** every page uses `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />`.
  The shell consumes `--sq-safe-top/right/bottom/left` (`env(safe-area-inset-*)`)
  in the topbar, dock and content so notches, rounded corners and home indicators
  never cover controls. Never disable pinch zoom.
- **Touch targets:** on coarse pointers and `<= 720px`, controls get a `44px`
  minimum hit area (`--sq-touch-min`) with spacing (`--sq-touch-gap`); form fields
  use `16px` text (`--sq-input-font-mobile`) so iOS Safari does not zoom on focus.
- **Desktop vs mobile separation (explicit):**
  - Desktop shows full nav labels (`.sq-nav__label`), full filter fields and full
    action text. Mobile hides `.sq-nav__label`, shows single-word `.sq-nav__short`
    labels, and simplifies fields to icons.
  - Utilities: `.sq-desktop-only` (hidden `<=720px`), `.sq-mobile-only` (hidden on
    desktop). Mark desktop-only copy instead of squeezing it onto phones.
- **Mobile navigation:** `<= 720px` hides the dock brand/footer and turns `.sq-nav`
  into a full-width tab bar. It shows a handful of destinations (4 above 380px, 3
  at `<=380px`; the active destination is always included) with single-word labels, plus
  a `Menu` button that opens a drop-up listing **all** destinations with full
  labels. No `<` `>` movers. Desktop overflow still offers drag/wheel scroll and
  a `More` drop-up listing all destinations. Keep primary tabs to 3-5; never clip
  or overlap labels.
- **Dock show/hide:** one `.sq-dock-toggle` button at the dock's right edge
  (`data-sq-dock-toggle`), not a topbar hamburger. Open: edge handle with
  chevron-down; collapsed: floating square with slight radius (`--sq-radius-control`)
  and chevron-up. `aria-expanded` and
  `aria-label` stay in sync and state persists in `localStorage` (`sq-sidebar`).
- **Bottom sheets:** at `<= 720px` `.sq-dialog` docks to the bottom edge with safe
  area padding and stacked full-width footer actions.
- **Draft recovery:** add `data-sq-autosave="unique-form-key"` to a form to
  restore named fields from `sessionStorage` after a call, app switch or reload.
  Password/file fields and `data-sq-no-draft` fields are never saved; submit
  clears the draft unless `data-sq-keep-draft` is present.
- **Print:** `css/print.css` releases the viewport lock and hides topbar/dock/
  overlays, printing every `.sq-content--views` section in order.
- **UI rule checklist (apply to every screen):** one menu = one dedicated screen;
  handful of tabs + explicit icon+label; actions in context (not hidden in secondary
  menus); progressive disclosure (cards, pagination, paged icons, More); consistent
  grouping and familiar components; 4px base grid, 8px rhythm (`--sq-space-*`); max two
  font families (Google Sans Code + Material Icons glyphs); rem type tokens;
  hierarchy via size/weight/contrast; high-contrast pairs (run
  `audit-contrast.mjs`); no new inline styles or `!important`; shared component CSS
  files. Prefer clear labels over ambiguity; avoid truncation/overlap and packing
  every action on one screen.

```html
<form class="sq-form" data-sq-autosave="install-form">
  <input class="sq-input" name="host" autocomplete="url" inputmode="url" />
  <button class="sq-btn sq-btn--primary" type="submit">
    <span class="sq-icon sq-icon--14" aria-hidden="true">check</span>
    Deploy
  </button>
</form>
```

When a mobile screen has one primary action, put it last in a `.sq-btn__stack`
or `.sq-dialog__footer` (bottom sheet); keep secondary actions ghost/tonal.

### Page / view transition effect

`synteq-ui.js` also ships a directional page-transition motion effect. It
transforms the outgoing view off-screen (fade + `translate3d` + `scale`), then
brings the incoming view in from the opposite side. Rapid calls supersede older
transitions; reduced motion swaps instantly.

```js
SynteqUI.transitionView(fromEl, toEl, {
  direction: 'forward' // 'forward'/'left' | 'back'/'right' | 'up' | 'down'
}).then(function () {
  // incoming view is visible and settled
});

document.addEventListener('sq:viewleave', function (e) {
  console.log(e.target.id, e.detail.to, e.detail.direction);
});
document.addEventListener('sq:viewenter', function (e) {
  console.log(e.target.id, e.detail.from, e.detail.direction);
});
```

Tune the effect with `--sq-motion-page-distance` (default `28px`) and
`--sq-motion-page-scale` (default `0.985`). Options: `distance`, `scale`,
`outDuration`, `inDuration`, `easeOut`, `easeIn`, `force`. Full working
template: `templates/dashboard.html` (mock operations dashboard with charts,
gauges, sortable/filterable deployments table, log stream, settings form,
dialogs and toasts).

### Breadcrumb

```html
<nav class="sq-breadcrumb" aria-label="Breadcrumb">
  <a href="#" class="sq-breadcrumb__item">Home</a>
  <span class="sq-breadcrumb__separator">/</span>
  <a href="#" class="sq-breadcrumb__item">Settings</a>
  <span class="sq-breadcrumb__separator">/</span>
  <span class="sq-breadcrumb__item" aria-current="page">Security</span>
</nav>
```

Current page item is not clickable. Use any separator character.

### Empty state

```html
<div class="sq-empty">
  <span class="sq-icon sq-empty__icon" aria-hidden="true">inbox</span>
  <div class="sq-empty__title">No instances found</div>
  <div class="sq-empty__message">
    Get started by creating your first instance. It only takes a minute.
  </div>
  <div class="sq-empty__action">
    <button class="sq-btn sq-btn--primary">Create Instance</button>
  </div>
</div>
```

### Skeleton (loading placeholder)

```html
<!-- Text line -->
<span class="sq-skeleton sq-skeleton--text">&nbsp;</span>

<!-- Title -->
<span class="sq-skeleton sq-skeleton--title">&nbsp;</span>

<!-- Circle (avatar) -->
<span class="sq-skeleton sq-skeleton--circle">&nbsp;</span>

<!-- Button -->
<span class="sq-skeleton sq-skeleton--btn">&nbsp;</span>

<!-- Custom size -->
<span class="sq-skeleton" style="height: 14px; width: 72%;">&nbsp;</span>
```

Shimmer animation auto-plays. Use `&nbsp;` for non-empty content.

### Spinner

```html
<span class="sq-spinner" role="status" aria-label="Loading"></span>
<span class="sq-spinner sq-spinner--sm" role="status" aria-label="Loading"></span>
<span class="sq-spinner sq-spinner--lg" role="status" aria-label="Loading"></span>
```

### Tag / Chip (dismissible badge)

```html
<span class="sq-tag">
  Default
</span>

<span class="sq-tag sq-tag--brand">
  Featured
</span>

<span class="sq-tag sq-tag--ok">
  Active
  <button class="sq-tag__dismiss" aria-label="Remove tag">
    <span class="sq-icon sq-icon--12" aria-hidden="true">check</span>
  </button>
</span>
```

Variants: `sq-tag--brand`, `sq-tag--ok`, `sq-tag--warn`, `sq-tag--err`. Pill-shaped with optional dismiss button.

---

## Form Components

### Text input with field wrapper

```html
<div class="sq-field">
  <label for="username" class="sq-field__label sq-field__label--required">Username</label>
  <input type="text" id="username" class="sq-input" placeholder="Enter username" 
         aria-required="true" aria-describedby="username-hint">
  <span id="username-hint" class="sq-field__hint">Must be 3-20 characters, alphanumeric only</span>
</div>
```

Invalid state (shows error, hides hint):

```html
<div class="sq-field sq-field--invalid">
  <label for="email" class="sq-field__label">Email</label>
  <input type="email" id="email" class="sq-input" aria-invalid="true" 
         aria-describedby="email-error">
  <span id="email-error" class="sq-field__error">Please enter a valid email address</span>
</div>
```

### Textarea

```html
<div class="sq-field">
  <label for="notes" class="sq-field__label">Notes</label>
  <textarea id="notes" class="sq-textarea" rows="4" placeholder="Enter notes..."></textarea>
</div>
```

### Select dropdown

```html
<div class="sq-field">
  <label for="region" class="sq-field__label">Region</label>
  <select id="region" class="sq-select">
    <option value="">Select a region</option>
    <option value="us-east">US East</option>
    <option value="us-west">US West</option>
    <option value="eu-central">EU Central</option>
  </select>
</div>
```

### Checkbox

```html
<label class="sq-checkbox-label">
  <input type="checkbox" class="sq-checkbox">
  I agree to the terms and conditions
</label>
```

### Radio group

```html
<div class="sq-field">
  <span class="sq-field__label">Instance size</span>
  <div class="sq-radio-group" role="radiogroup" aria-label="Instance size">
    <label class="sq-radio-label">
      <input type="radio" name="size" value="small" class="sq-radio">
      Small (2 vCPU, 4 GB)
    </label>
    <label class="sq-radio-label">
      <input type="radio" name="size" value="medium" class="sq-radio" checked>
      Medium (4 vCPU, 8 GB)
    </label>
    <label class="sq-radio-label">
      <input type="radio" name="size" value="large" class="sq-radio">
      Large (8 vCPU, 16 GB)
    </label>
  </div>
</div>
```

### Switch (toggle)

```html
<label class="sq-switch-label">
  <input type="checkbox" class="sq-switch" role="switch">
  Enable auto-renewal
</label>
```

### Input group (prefix/suffix)

```html
<div class="sq-field">
  <label for="amount" class="sq-field__label">Amount</label>
  <div class="sq-input-group">
    <span class="sq-input-group__affix">$</span>
    <input type="number" id="amount" class="sq-input" placeholder="0.00">
    <span class="sq-input-group__affix">USD</span>
  </div>
</div>
```

### Range slider

```html
<div class="sq-range-label">
  <div class="sq-range-label__head">
    <span class="sq-range-label__name">CPU Limit</span>
    <span class="sq-range-label__value">75%</span>
  </div>
  <input type="range" class="sq-range" min="0" max="100" value="75" 
         aria-label="CPU limit percentage">
</div>
```

**States:** All form controls support `:disabled`, `:focus-visible`, and `[aria-invalid="true"]`. Disabled controls get 40-50% opacity and `cursor: not-allowed`. Invalid controls show a pink border, and keep a single pink focus ring while focused (never a pink border *plus* a brand ring). Each control draws exactly one focus indicator: fields, selects, checkbox, radio and switch use a `2px` brand ring; an input group uses its own `:focus-within` border and the inner input draws no ring.

**Touch targets:** Under `@media (pointer: coarse)`, checkbox/radio/switch sizes increase to meet 44x44 px minimum.

---

## Advanced Data Components

### Sortable, selectable, paginated table

```html
<div class="sq-table-toolbar">
  <div class="sq-table-toolbar__start">
    <span class="sq-table-toolbar__title">Instances</span>
    <span class="sq-table-toolbar__meta" data-sq-table-count>0 rows</span>
  </div>
  <div class="sq-table-toolbar__end">
    <label class="sq-table-toolbar__filter">
      <span class="sq-icon sq-icon--14" aria-hidden="true">check</span>
      <input type="search" data-sq-table-filter placeholder="Filter rows..." aria-label="Filter rows" />
    </label>
  </div>
</div>

<div class="sq-table-wrap">
  <table class="sq-table sq-table--sticky sq-table--compact" data-sq-table data-sq-page-size="6">
    <thead>
      <tr>
        <th class="sq-table__check"><input type="checkbox" class="sq-checkbox" data-sq-select-all aria-label="Select all rows" /></th>
        <th>
          <button class="sq-table__sort" data-sq-sort="text">
            Instance
            <span class="sq-icon sq-icon--12" aria-hidden="true">check</span>
          </button>
        </th>
        <th class="sq-table__num"><button class="sq-table__sort" data-sq-sort="number">CPU %</button></th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="sq-table__check"><input type="checkbox" class="sq-checkbox" data-sq-row-select aria-label="Select octra-01" /></td>
        <td class="sq-table__mono">octra-01</td>
        <td class="sq-table__num">42</td>
      </tr>
    </tbody>
  </table>
</div>

<nav class="sq-pagination" data-sq-table-pagination aria-label="Table pagination"></nav>
```

`data-sq-table` is the only required hook - `initTables()` (part of `init()`) finds the toolbar, filter, counter and pagination inside the enclosing `[data-sq-table-scope]` or `.sq-section`. Sorting sets `aria-sort` and emits `sq:sort`; selection emits `sq:rowselection`; paging emits `sq:pagechange`. Call `SynteqUI.initTables()` again after injecting rows - it clears the cached row list and re-scans tbody.

**Mobile card list (`data-sq-table-cards`).** Add `data-sq-table-cards` to a
`data-sq-table`; use `data-sq-card-title-col="1"` for the summary column and add
`data-sq-card-preview` to `<th>` cells whose values must stay visible in the card
preview (title + first status badge appear automatically). **Mandatory:** every
data table with status badges or row actions MUST enable `data-sq-table-cards`,
set `data-sq-card-title-col`, and mark preview columns so status and actions stay
reachable on phones without horizontal scroll. On `<=720px` the table
wrapper hides, no table header row is shown, and the current page renders as cards:
- **Collapsed:** only the header (title + status badge + chevron) is visible;
  preview fields, detail fields and the action footer are all inside
  `.sq-table-card__details` and stay hidden.
- **Expand:** `data-sq-card-preview` fields appear first as a single-column
  per-row list (label + value on one line, never side-by-side stacked cards),
  followed by a `<dl class="sq-table-card__fields">` for the remaining labelled
  fields. The status-badge cell already shown in the header is
  skipped, so expanded cards never duplicate data.
- **Footer:** columns marked `.sq-table__actions` move to an icon-only action footer
  (edit/delete/report/etc. with `aria-label`) at the bottom of the expanded detail;
  it is hidden while collapsed and never inline in the preview.
- **Separator rule:** when the toolbar above already supplies a top line, the card
  list does not add a second top border; the first card never adds one either.
- **Pagination/filter:** shared with desktop; controls forward clicks/changes to
  original row controls. Desktop table markup stays unchanged.

`sq-table-toolbar__filter` + refresh on mobile: the filter collapses to a search
icon that expands into the field on tap/focus, refresh becomes icon-only, and both
are aligned 44x44. Wrap action text in `<span class="sq-btn__label">` so mobile can
hide the text while desktop keeps it.

```html
<table class="sq-table sq-table--sticky sq-table--compact"
       id="instances" data-sq-table data-sq-page-size="6"
       data-sq-table-cards data-sq-card-title-col="1">
  <thead>
    <tr>
      <th class="sq-table__check">...</th>
      <th>Instance</th>
      <th data-sq-card-preview>Region</th>
      <th>Status</th>
      <th class="sq-table__actions">Actions</th>
    </tr>
  </thead>
  ...
</table>
```

### Line / area chart (JS-rendered)

```html
<div class="sq-chart">
  <div class="sq-chart__head">
    <span class="sq-chart__title">Request rate</span>
    <span class="sq-chart__meta">last 12 intervals</span>
  </div>
  <div class="sq-chart__body">
    <svg class="sq-chart__svg" id="chart-line" viewBox="0 0 640 168" role="img"
         aria-label="Request rate and error rate"></svg>
  </div>
  <div class="sq-chart__legend" data-sq-chart-legend></div>
</div>
```

```js
SynteqUI.renderLineChart(document.getElementById('chart-line'), [
  { name: 'Requests', values: [120, 148, 132, 176, 210, 198, 242, 268, 251, 289, 312, 334] },
  { name: 'Errors',   values: [8, 12, 6, 18, 14, 22, 11, 26, 19, 15, 24, 17] }
], { labels: ['T-11', 'T-10', 'T-9', 'T-8', 'T-7', 'T-6', 'T-5', 'T-4', 'T-3', 'T-2', 'T-1', 'now'], yTicks: 4 });
```

Axes, gridlines, tick labels, the legend and the hover tooltip (with crosshair) are generated. Chart height comes from `--sq-chart-h` (default `168px`). Always keep `role="img"` plus an `aria-label` on the `<svg>`.

### Stacked bars (JS-rendered)

```html
<div class="sq-chart">
  <div class="sq-chart__head"><span class="sq-chart__title">Traffic by class</span></div>
  <div class="sq-chart__body">
    <div class="sq-chart__cols" id="chart-stacked" role="img" aria-label="Stacked traffic"></div>
  </div>
  <div class="sq-chart__xlabels" data-sq-chart-labels></div>
  <div class="sq-chart__legend" data-sq-chart-legend></div>
</div>
```

```js
SynteqUI.renderStackedBars(document.getElementById('chart-stacked'), [
  { name: 'Read',  values: [42, 48, 51, 44, 58, 62, 57, 66] },
  { name: 'Write', values: [18, 22, 19, 26, 24, 31, 28, 34] },
  { name: 'Admin', values: [6, 4, 8, 5, 7, 6, 9, 5] }
], { labels: ['09:00', '09:05', '09:10', '09:15', '09:20', '09:25', '09:30', '09:35'] });
```

Series 1 is always at the baseline; hovering a column dims siblings and opens the tooltip.

---

## Navigation & Content Components

### Tree (expand / collapse, max 3 levels)

```html
<div class="sq-tree" data-sq-tree>
  <div class="sq-tree__item">
    <div class="sq-tree__row">
      <button class="sq-tree__toggle" aria-expanded="true" aria-label="Collapse us-east-1">
        <span class="sq-icon sq-icon--14" aria-hidden="true">check</span>
      </button>
      <span class="sq-tree__label">us-east-1</span>
      <span class="sq-tree__meta">3 nodes</span>
    </div>
    <div class="sq-tree__group">
      <div class="sq-tree__item">
        <div class="sq-tree__row">
          <span class="sq-tree__spacer" aria-hidden="true"></span>
          <span class="sq-tree__label sq-tree__label--mono">octra-01</span>
          <span class="sq-tree__meta">running</span>
        </div>
      </div>
    </div>
  </div>
</div>
```

`aria-expanded` on the toggle drives the rotated caret *and* group visibility. Leaf rows use `.sq-tree__spacer` so labels stay aligned. Keyboard: `ArrowUp`/`ArrowDown` move between visible nodes, `ArrowRight` expands or enters, `ArrowLeft` collapses or goes to the parent, `Home`/`End` jump to the edges. Only three nesting levels are supported - deeper trees log a console warning.

### Stepper / timeline

```html
<div class="sq-stepper" data-sq-stepper data-sq-step="2">
  <div class="sq-stepper__item">
    <span class="sq-stepper__marker" aria-hidden="true">
      <span class="sq-icon sq-icon--12" aria-hidden="true">check</span>
    </span>
    <div class="sq-stepper__body">
      <div class="sq-stepper__title">Provision instance</div>
      <div class="sq-stepper__desc">Compute, network and volume created.</div>
      <div class="sq-stepper__meta">00:42</div>
    </div>
  </div>
  <!-- additional items: number or check glyph in the marker -->
</div>
```

```js
SynteqUI.setStep(stepperEl, 3);   // 0-based; earlier items become is-complete
stepperEl.addEventListener('sq:stepchange', function (e) { console.log(e.detail.index); });
```

States applied by `setStep()`: `is-complete`, `is-active` (gets `aria-current="step"`), `is-pending`. Add `is-error` manually for a failed step. `.sq-stepper--horizontal` switches to a row layout that folds back to vertical below 720px.

### Code block (line numbers + copy)

```html
<div class="sq-code" data-sq-code data-sq-line-numbers>
  <div class="sq-code__head">
    <span class="sq-code__title">install.sh</span>
    <div class="sq-code__actions">
      <button class="sq-code__copy" data-sq-code-copy="Copied" aria-label="Copy code">Copy</button>
    </div>
  </div>
  <div class="sq-code__body">
    <pre class="sq-code__pre"><code>npm install
npx synteq build --theme dark</code></pre>
  </div>
</div>
```

The gutter (`.sq-code__lines`) is generated from the `<pre>` text, so never hand-write line numbers. `data-sq-line-numbers="false"` opts out. The code area never wraps - it scrolls horizontally - which keeps the gutter aligned. Use `.sq-code--plain` for a canvas surface and `.sq-code--scroll` for a bounded height (`--sq-code-h`).

---

## JS API Reference

All methods are on the `SynteqUI` global, available after `synteq-ui.js` loads.

| Method | Signature | Notes |
|---|---|---|
| `setTheme` | `setTheme(theme: 'dark' \| 'light' \| 'system' \| registered) -> string` | Applies the theme. Explicit choices persist to `localStorage`; `'system'` removes the key and follows the OS live. Unknown names warn and do nothing. |
| `getTheme` | `getTheme() -> 'dark' \| 'light'` | Reads current `data-theme` attribute |
| `getThemeMode` | `getThemeMode() -> 'system' \| 'dark' \| 'light' \| registered` | Returns the user-facing mode, not just the resolved theme |
| `registerTheme` | `registerTheme(name, 'dark' \| 'light') -> void` | Registers a third theme before `setTheme(name)` |
| `toggleTheme` | `toggleTheme() -> string` | Flips between dark and light |
| `renderGauge` | `renderGauge(fillEl, pct, opts?)` | `pct` is 0-100. `opts.kind`: `'auto'` (default, thresholds), `'brand'` (quorum/bandwidth), `'neutral'` (no state colour). Also updates `aria-valuenow` on the progressbar parent. |
| `renderBars` | `renderBars(stageEl, samples, opts?)` | Each sample is `[inPct, outPct]`, 0-100. `opts.minCols` pads short series with empty columns; `opts.stepSec` labels tooltips as `T-30s`. Clears and rebuilds the container. Sets `data-sq-bars-empty` when there is no data. |
| `renderSparkline` | `renderSparkline(svgEl, values)` | Raw values, auto-scaled into the SVG `viewBox` (default `0 0 200 40`). Fewer than 2 values clears the path and sets `data-sq-spark-empty`. Series is remembered and redrawn on resize. |
| `renderLineChart` | `renderLineChart(svgEl, series, opts?)` | `series` = `[{ name, values: [] }]`. `opts`: `labels`, `yTicks`, `xTickEvery`, `min`, `max`, `unit`, `decimals`, `format`, `area`. Draws axes, gridlines and tick labels, fills `[data-sq-chart-legend]`, and shows a hover tooltip + crosshair. Redraws on resize. |
| `renderStackedBars` | `renderStackedBars(colsEl, series, opts?)` | `series` = `[{ name, values: [] }]`; elements are summed per column. `opts`: `labels`, `max`, `minCols`, `unit`, `format`. Fills `[data-sq-chart-labels]` and `[data-sq-chart-legend]`; hover dims siblings and opens the tooltip. |
| `initTables` | `initTables()` | Wires every `[data-sq-table]`: sorting, selection (shift-click ranges), filtering, pagination. Idempotent - call after injecting rows. |
| `sortTable` | `sortTable(tableEl, colIndex, direction, opts?) -> boolean` | `direction` = `'ascending' \| 'descending'`; `opts.type` = `'text' \| 'number' \| 'date'`. Updates `aria-sort` and re-renders the current page. |
| `initTree` | `initTree()` | Wires every `[data-sq-tree]`: toggle clicks, roving keyboard navigation and `aria-expanded` syncing. Warns when a tree is deeper than 3 levels. |
| `setStep` | `setStep(stepperEl, index) -> number` | Marks items before `index` `is-complete`, `index` `is-active` (with `aria-current="step"`), the rest `is-pending`. Emits `sq:stepchange`. |
| `initStepper` | `initStepper()` | Applies `data-sq-step` (default `0`) to every `[data-sq-stepper]`. |
| `initCodeBlocks` | `initCodeBlocks()` | Generates the line-number gutter and wires `[data-sq-code-copy]` for every `[data-sq-code]`. |
| `scrollToSection` | `scrollToSection(id, opts?) -> boolean` | Scrolls `.sq-content` to `#id`; `opts.behavior` = `'smooth' \| 'auto'`. In `.sq-content--views` mode it delegates to `showView(id)`. Hash deep links (`/#logs`) and `hashchange` are handled automatically. |
| `showView` | `showView(id, opts?) -> boolean` | One-view-per-screen mode: shows the matching direct `.sq-section` / `.sq-view` inside `.sq-content--views`, hides the others, syncs active nav, updates the hash (`opts.updateHash !== false`; `opts.push:true` pushes a history entry so browser Back works), resets scroll inside the incoming view and emits `sq:viewchange` (`{from,to,item}`) + `sq:navchange`. `opts.animate:false` swaps instantly; `opts.direction` overrides the transition direction; repeated calls for the active view are no-ops. |
| `initViews` | `initViews()` | Wires `.sq-content--views`: resolves initial view from `#hash`, active nav or first view; binds `hashchange` + `popstate` so Back/Forward return to the previous view; called automatically on `DOMContentLoaded`; idempotent. |
| `initFormDrafts` | `initFormDrafts(scope?) -> number` | Wires `form[data-sq-autosave]`: restores sessionStorage drafts on init, saves named fields on input/change (250ms debounce), skips password/file/`data-sq-no-draft` fields, clears on submit unless `data-sq-keep-draft`. Emits `sq:draftsave` / `sq:draftrestore`. Called automatically on DOMContentLoaded. |
| `clearFormDraft` | `clearFormDraft(form)` | Removes the stored sessionStorage draft for a `data-sq-autosave` form. |
| `tip` | `tip(anchorEl, message, opts?) -> Element` | Transient anchored label (the copy handler shows "Copied" through it). `opts.kind` = `'info' \| 'ok' \| 'warn' \| 'err'`, `opts.duration` default 1500 ms. Fixed-positioned, viewport-clamped, `role="status"`, one at a time. |
| `animate` | `animate(el, presetOrOpts?) -> Animation \| null` | WAAPI custom motion engine. `presetOrOpts` is a preset string or `{ preset, duration, delay, easing, iterations, direction, fill, force }`. Presets: `fade-up`, `fade-down`, `fade-left`, `fade-right`, `fade-in` (alias `fade`), `zoom-in`, `zoom-out`, `blur-in`, `pop`, `shake`, `pulse`. Reads tokens from `tokens.css`, cancels running animations first, emits `sq:motionend`, and under reduced motion swaps movement for a 120 ms opacity-only response unless `force: true`. |
| `animateAll` | `animateAll(targets, presetOrOpts?) -> Animation[]` | Animates a selector, element list or NodeList with automatic stagger delay (`opts.stagger`, default `--sq-stagger-step`). |
| `stagger` | `stagger(container, presetOrOpts?) -> Animation[]` | Animates direct children of a container in sequence. |
| `registerMotion` | `registerMotion(name, def) -> string` | Registers a custom WAAPI preset. `def.frames` is a keyframe array or `function(tokens)` receiving resolved tokens (`distance`, `distanceSm`, `lift`, `liftSm`, `pressScale`, `pressScaleSm`, `iconScale`, `scale`, `scaleLg`, `blur`, `instant`, `fast`, `normal`, `slow`, `slower`, `stagger`, `ease`, `easeOut`, `easeIn`, `easeSpring`); `duration`/`easing` accept token keys or raw values. |
| `getMotionTokens` | `getMotionTokens() -> object` | Returns the resolved motion token values listed above (from `tokens.css`, with safe defaults before styles load). |
| `transitionView` | `transitionView(fromEl, toEl, opts?) -> Promise<boolean>` | Custom page transition with transform. `opts.direction`: `forward`/`left`, `back`/`right`, `up`, `down`; also `distance`, `scale`, `outDuration`, `inDuration`, `easeOut`, `easeIn`, `force`. Dispatches `sq:viewleave` / `sq:viewenter`; superseded calls cancel cleanly; reduced motion swaps instantly. |
| `initReveal` | `initReveal(scope?)` | Wires `[data-sq-reveal]` inside scope (document default) with IntersectionObserver. Adds `.sq-motion-ready` on `<html>` and `.is-revealed` on entry; idempotent per element. Under reduced motion reveals immediately. |
| `reveal` | `reveal(target)` | Immediately marks an element, list or selector as `.is-revealed`. |
| `replayAnimation` | `replayAnimation(el, opts?) -> Animation \| null` | Backwards-compatible alias for `animate()`, defaulting to the `fade-up` preset. Same reduced-motion cross-fade behavior. |
| `icon` | `icon(name, opts?) -> string` | Renders Material icon markup from the local inventory (`<span class="sq-icon ...">ligature</span>`; custom inventories with `body` still render inline SVG). `opts`: `size` (12/14/16/18/20/24/32, default 16), `tint` (`mute/brand/info/ok/warn/err`), `outlined`, `className`, `label` (adds `role="img"` + escaped `aria-label`; otherwise `aria-hidden="true"`). Accepts Material name, `material:name`, or legacy alias (`arrow-left`). Returns `''` when missing. |
| `icons` | `icons.list() / get(name) / source() / collections() / aliases()` | Inventory metadata APIs. `list()` returns `{ name, id, category, keywords }[]`; `get()` adds `ligature` / `body`; `source()` returns Google Material Design Icons 4.0.0 + Apache-2.0 provenance; `aliases()` returns legacy-name -> Material-name map. |
| `initIcons` | `initIcons(scope?) -> number` | Hydrates `[data-sq-icon]` slots inside scope (document default). Reads `data-sq-size`/`data-sq-icon-size`, `data-sq-tint`/`data-sq-icon-tint`, `data-sq-label`/`aria-label`. Idempotent per slot; returns count mounted. |
| `registerIconInventory` | `registerIconInventory(data) -> boolean` | Registers/replaces inventory data (same schema as `icons/synteq-icons.json`). Strips script-capable tags, event handlers, external/style references. |
| `setLoading` | `setLoading(active, target?) -> boolean` | Toggles `.is-loading` and `aria-busy` on a `.sq-topbar` (first one by default). The header line then animates via `.sq-topbar__loader`. |
| `prefersReducedMotion` | `prefersReducedMotion() -> boolean` | Reports the live `prefers-reduced-motion: reduce` state; use it to show an honest "reduced motion" hint in demos. |
| `initSparklines` | `initSparklines()` | Renders every `.sq-spark` from its stored series or `data-sq-spark="1,2,3"`. Called automatically on `DOMContentLoaded`. |
| `initNavDock` | `initNavDock()` | Adds drag-to-scroll and the `More` drop-up when dock destinations overflow. Called automatically on `DOMContentLoaded`. |
| `initGauges` | `initGauges()` | Processes all `[data-sq-gauge]` elements in the DOM. Called automatically on `DOMContentLoaded`. |
| `sidebarToggle` | `sidebarToggle()` | Toggles open/closed based on current state and viewport width |
| `sidebarOpen` | `sidebarOpen()` | Shows the sticky bottom dock and updates toggle accessibility state. |
| `sidebarClose` | `sidebarClose()` | Hides the sticky bottom dock and updates toggle accessibility state. |

---

## Dock Toggle Wiring (single button rule)

**There is exactly one dock toggle in the entire page.** It is the modern handle
integrated with the bottom dock and carries `data-sq-dock-toggle`. Do not use a
topbar hamburger. The JS runtime wires it automatically - no manual listener needed.

```html
<!-- Sibling of .sq-aside, visually attached at the dock's right edge. -->
<button class="sq-dock-toggle" type="button" data-sq-dock-toggle
        aria-controls="sidebar" aria-expanded="true" aria-label="Hide navigation">
  <span class="sq-icon sq-icon--18 sq-dock-toggle__icon" aria-hidden="true">expand_more</span>
</button>
```

Open: the handle sits at the dock's right edge with a chevron-down. Collapsed:
`.nav-collapsed` hides the dock and the same handle floats as a square with a
slight radius (`--sq-radius-control`, never a circle/pill) and the chevron
rotated up; `aria-label` becomes "Show navigation".

**All viewports:** toggle adds/removes `.nav-collapsed` on `.sq-app#app`. The dock slides away and the content area expands without introducing page scroll.

The dock remains sticky at the bottom on mobile. Do **not** add group labels
(`.sq-nav__group-label`) inside the dock - the horizontal strip only renders
icon + label items. When destinations overflow the strip:

- the strip becomes drag-scrollable (mouse/pen) and accepts horizontal wheel input;
- a `More` button (with a drop-up listing every off-screen item) is injected automatically by `SynteqUI.initNavDock()`;
- the active item is scrolled into view whenever the scroll-spy changes.

**Automatic close triggers (no code required):**
- Pressing `Escape` closes the `More` drop-up (the dock itself stays visible)
- Clicking a navigation item smooth-scrolls to its target section while the dock remains available

The sidebar itself has **no close button**. Do not add one - it creates a two-toggle situation that conflicts with sidebar state management.

Dock visibility preference is persisted under `localStorage` key `sq-sidebar`.

---

## Theme Switching

Set initial theme on `<html>`:

```html
<html data-theme="dark" class="theme-dark">   <!-- or data-theme="light" -->
```

Switch at runtime:

```js
SynteqUI.setTheme('light');        // explicit
SynteqUI.setTheme('system');       // follow OS live; clears saved key
SynteqUI.toggleTheme();            // flip
SynteqUI.getTheme();               // -> 'dark' | 'light'
SynteqUI.getThemeMode();           // -> 'system' | 'dark' | 'light'
SynteqUI.registerTheme('mytheme', 'dark');
SynteqUI.setTheme('mytheme');
```

Wire any button automatically - no JS needed:

```html
<button data-sq-toggle-theme aria-label="Toggle theme">...</button>
```

When no explicit choice exists, the runtime follows `prefers-color-scheme` live and does **not** write to `localStorage`. Choose `system` to clear the saved key; choose dark/light to pin it. Theme changes emit `sq:themechange`.

---

## Icon Usage

All icons are Google Material Icons glyphs from the self-hosted 4.0.0 ligature
font (`fonts/MaterialIcons-Regular.ttf`, Apache-2.0). Write the Material ligature
name as the span's text; no inline SVG paths, no icon CDN. Always include
`aria-hidden="true"` on decorative icons. Icon-only interactive elements need an
`aria-label` on the button/link, not on the icon.

```html
<!-- Decorative icon inside a labeled button -->
<button class="sq-iconbtn" aria-label="Copy to clipboard">
  <span class="sq-icon sq-icon--16" aria-hidden="true">content_copy</span>
</button>

<!-- Outlined Material face -->
<span class="sq-icon sq-icon--outlined sq-icon--16" aria-hidden="true">home</span>
```

**Size classes** (apply alongside `sq-icon`):

| Class | Rendered size |
|---|---|
| `sq-icon--12` | 12 x 12 px |
| `sq-icon--14` | 14 x 14 px |
| `sq-icon--16` | 16 x 16 px |
| `sq-icon--18` | 18 x 18 px |
| `sq-icon--20` | 20 x 20 px |
| `sq-icon--24` | 24 x 24 px |
| `sq-icon--32` | 32 x 32 px |

**Tint classes** (optional, stack with size class):

| Class | Color |
|---|---|
| `sq-icon--mute` | Subtle/muted text color |
| `sq-icon--brand` | Brand accent |
| `sq-icon--info` | Blue / informational |
| `sq-icon--ok` | Green / success |
| `sq-icon--warn` | Brown / warning |
| `sq-icon--err` | Pink / error |

Base class `sq-icon` is always required. Example with size and tint:

```html
<span class="sq-icon sq-icon--16 sq-icon--ok" aria-hidden="true">check_circle</span>
```

### Offline Material icon inventory

Load `icons/synteq-icons.js` **before** `js/synteq-ui.js` to use the local
1,503-icon inventory from Google Material Design Icons 4.0.0 (Apache-2.0, no
runtime CDN) plus 189 legacy alias names (`x`, `arrow-left`, `terminal`, ...).
Browse/search at `explorer/icons.html` (deep link `?icon=name`); provenance lives
in `icons/synteq-icons.json`. Regenerate with
`node scripts/sync-icons.mjs --zip path/to/material-design-icons-4.0.0.zip` or
verify with `--check`.

```html
<!-- Hydrated slots (decorative; omit aria-hidden and add data-sq-label/aria-label when standalone) -->
<span data-sq-icon="terminal" data-sq-size="16" data-sq-tint="brand" aria-hidden="true"></span>
<span data-sq-icon="search" data-sq-size="16" role="img" aria-label="Search"></span>

<!-- JS templates -->
<span id="slot"></span>
<script>
  slot.innerHTML = SynteqUI.icon('search', { size: 16, label: 'Search' });
  SynteqUI.initIcons('#dynamic-panel'); // after injecting [data-sq-icon] slots
</script>
```

`SynteqUI.icons.list/get/source/collections/aliases()` expose metadata;
`registerIconInventory(data)` accepts custom inventory JSON (sanitized; inline
SVG bodies are still supported for custom sets). Material names (`search`),
prefixed ids (`material:search`) and legacy aliases (`lucide:search`/`search`)
resolve to the same glyph.

---

## Common Mistakes to Avoid

1. **Adding a second dock toggle or a topbar hamburger.** The framework manages dock state through a single `data-sq-dock-toggle` handle. A second toggle (or old hamburger) creates competing state sources and breaks the desktop/mobile show-hide logic.

2. **Using `min-height: 100%` or `overflow: auto` on `body`/`html`.** Synteq UI's viewport lock requires `height: 100dvh; overflow: hidden` on both. Any deviation reintroduces a page scrollbar and breaks the shell grid.

3. **Hard-coding color or spacing values in component styles.** Writing `color: #fff` or `padding: 16px` bypasses the token system. Theme switching and future token updates will silently break those elements. Always use `var(--sq-text-strong)` and `var(--sq-space-4)`.

4. **Wrapping content in card elements with `box-shadow` or tonal backgrounds.** Synteq UI's flat surface model means every surface is the same canvas color. Visual grouping comes from `.sq-section` hairlines only. Introducing elevation or tonal wrappers breaks visual consistency. (Exception: `--sq-shadow-overlay` on floating layers only.)

5. **Linking to Google Fonts CDN for Google Sans Code.** The font is self-hosted in `fonts/`. A CDN link introduces an external network request, breaks offline-first operation, and loads a different version of the typeface than the one the design was built against.

6. **Rendering a sparkline without a `viewBox`.** `renderSparkline` draws in viewBox units (default `0 0 200 40`). Keep a `viewBox` on the `<svg>` (any size works) instead of relying on rendered pixel dimensions - that is what keeps the path inside the chart at every breakpoint. Call `SynteqUI.initSparklines()` after dynamic content changes so new charts (and resized ones) are redrawn.

7. **Hiding elements with `.hidden = true` on a component that sets its own `display`.** `.sq-btn`, `.sq-menu` and friends declare `display: flex/inline-flex`, which beats the UA `[hidden]` rule. `base.css` now ships `[hidden] { display: none !important; }`; if you add a component with a `display` rule, rely on that reset instead of writing another `[hidden]` override.

8. **Giving a field two focus indicators.** The global `:focus-visible` outline in `base.css` is the ring everything else uses. Text fields, selects and checkboxes draw their own brand ring, so never add `border-color` *and* an outline on the same focus state - that is the double-border bug. Keep one indicator per control.

9. **Overriding `.sq-dialog { margin }`.** The modal is centred by `margin: auto` (the UA rule is zeroed by the framework reset). Setting `margin: 0` or a custom value drags the dialog to the top-left corner.


## Button conventions (required)
Every button MUST pair a mini icon with a colored, context-appropriate label:
- `.sq-btn--brand` primary action (deploy/submit); `.sq-btn--primary` is an alias
- `.sq-btn--ok` positive action (pay, save, grant); `.sq-btn--success` is an alias
- `.sq-btn--warn` caution (rotate key, unlimited); `.sq-btn--warning` is an alias
- `.sq-btn--danger` destructive
- `.sq-btn--info` neutral (refresh, logs, copy)
Include a Material `<span class="sq-icon sq-icon--14" aria-hidden="true">name</span>` (12-16px). `.sq-btn .sq-icon` handles sizing/spacing.

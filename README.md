# Synteq UI

Version 3.3.0 - a desktop-app-grade, mobile-first, viewport-locked dashboard framework built on six hard rules, plus a Tailwind-style utility compiler:

1. **No page scrollbar** - the shell matches the screen exactly; app main screens never scroll. `.sq-content--views` makes **one menu = one dedicated screen** (component explorer uses 19 views); scrollbars exist only inside specific components that need them (`.sq-panel-scroll`, `.sq-log--scroll`, `.sq-table-wrap--scroll`). Do not wrap an entire app view in a scroller; `.sq-section--scroll` and `.sq-data-scroll` are legacy/deprecated - the component explorer scrolls its view body inside `.sq-panel-scroll` instead.
2. **Responsive on any screen** - clear desktop/mobile split: desktop shows full labels, fields and text; mobile shows single-word nav tabs (3-4) + a `Menu` drop-up, icon-only toolbar controls with expanding search, and preview/expand card tables with icon action footers; fluid rem type, safe-area insets, 44px touch targets, clamp-based layout, centred sections; dialogs become bottom sheets and forms use 16px text
3. **Simple & lightweight** - lean token set, flat surfaces, zero runtime dependencies
4. **No cards or wrappers** - visual hierarchy comes from hairline line separators only; the only shadow exception is `--sq-shadow-overlay` on floating layers
5. **Lightweight motion** - press + ripple feedback, custom motion presets (CSS + WAAPI), scroll reveal, stagger, header line loading, smooth gauge fills, pulse indicators; ambient motion auto-disabled with `prefers-reduced-motion`
6. **Material icons** - every button and button-style link carries a mini Google Material Icons glyph from the self-hosted 4.0.0 font; ghost buttons tint both icon and label by intent (danger, warning, info, brand, success)

---

## File Map

```
synteq-ui/
|-- index.html              - GitHub Pages landing page
|-- css/
|   |-- tokens.css            - fluid type scale, 4px spacing, radii, motion, layout shell vars, form tokens
|   |-- theme-dark.css        - dark palette (default)
|   |-- theme-light.css       - light palette
|   |-- base.css              - viewport lock, in-content scroll, reset, a11y, typography utils
|   |-- fonts.css             - self-hosted Google Sans Code + Material Icons @font-face
|   |-- print.css             - print stylesheet (releases viewport lock, hides chrome)
|   |-- synteq-ui.css         - master @import (single <link> for consumers)
|   |-- synteq-utilities.min.css - generated Tailwind-style utilities (only classes used, minified)
|   |-- home.css            - minified homepage-only glue (tokens + aligned breakpoints)
|   `-- components/
|       |-- icons.css         - Material Icons glyph sizing (12-32px), outlined modifier, tint helpers, `data-sq-icon` slot
|       |-- shell.css         - viewport-locked app grid with bottom dock + safe-area insets
|       |-- sidebar.css       - sticky bottom dock / mobile tab bar + Menu/More drop-up + integrated dock toggle
|       |-- topbar.css        - breadcrumb, search trigger, icon buttons, scroll state, loading line
|       |-- content.css       - sections, hairline separators, layout grids, stat strip, `.sq-content--views`
|       |-- data.css          - stat blocks, KV rows, slim gauges, sparkline, bar chart, data table, log viewer, legend
|       |-- controls.css      - buttons, segmented bar, input, badges, kbd pill, avatar
|       |-- forms.css         - field wrapper, text inputs, textarea, select, checkbox, radio, switch, input group, range
|       |-- overlays.css      - tabs, accordion, menu, popover, dialog (mobile bottom sheet), toast
|       |-- feedback.css      - alert, progress, spinner, breadcrumb, empty state, skeleton, tag
|       |-- tables.css        - toolbar, sortable headers, row selection, pagination, sticky head, mobile card list
|       |-- charts.css        - line/area chart, stacked bars, hover tooltip, chart legend
|       |-- tree.css          - expand/collapse hierarchy (3 levels)
|       |-- stepper.css       - vertical progress indicator / timeline
|       |-- code.css          - syntax-free code surface with gutter & copy
|       |-- framework.css     - density control, forced-colors, 44px touch targets, mobile form text
|       `-- motion.css        - custom motion presets, ripple, scroll reveal, stagger, attention cues, hover lift
|-- js/
|   `-- synteq-ui.js          - runtime: theme, dock, scroll-spy, views + history, gauges, charts, tables, tree,
|                               stepper, code blocks, form drafts, motion engine, icon APIs, toast, command palette
|-- icons/
|   |-- synteq-icons.json     - canonical inventory manifest (Google Material Design Icons 4.0.0, Apache-2.0)
|   |-- synteq-icons.js       - generated offline inventory module (load before js/synteq-ui.js)
|   `-- MATERIAL_ICONS_LICENSE.txt - Apache-2.0 license from the Material Icons archive
|-- fonts/                    - Google Sans Code WOFF2/TTF + MaterialIcons-Regular.ttf + MaterialIconsOutlined-Regular.otf
|-- scripts/                  - audit-contrast.mjs, audit-framework.mjs, build-utilities.mjs, sync-icons.mjs, visual-check.mjs, build-css.mjs
|-- CHANGELOG.md
|-- explorer/
|   |-- icons.html            - searchable Material Icons inventory explorer
|   |-- icons.css             - icon inventory page styles
|   |-- icons.js              - search/catalog/dialog/copy logic for the inventory
|   |-- favicon.svg           - demo favicon
|   `-- components.html       - dedicated interactive component explorer (19 view screens)
`-- templates/
    |-- dashboard.html        - working mock-data operations dashboard template
    |-- dashboard.css         - tiny minified template-specific glue
    `-- dashboard.js          - mock data, charts, tables, stream, dialogs and toasts
```

`index.html` is the dedicated homepage. `explorer/components.html` is the
dedicated component explorer. `templates/dashboard.html` is a separate,
runnable dashboard template - it is not mixed into `explorer/`.

---

## Quick Start

```html
<!DOCTYPE html>
<html lang="en" data-theme="dark" class="theme-dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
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

  <div class="sq-app">
    <aside class="sq-aside">...</aside>
    <header class="sq-topbar">...</header>
    <main class="sq-main">
      <div class="sq-content sq-scroll" id="main-content" tabindex="-1">
        <!-- your sections here -->
      </div>
    </main>
  </div>

  <!-- Optional: local offline Material Icons inventory -->
  <script src="icons/synteq-icons.js"></script>
  <script src="js/synteq-ui.js"></script>
</body>
</html>
```

The `sq-app` grid locks to the viewport. `sq-content.sq-scroll` is the only element that produces a scrollbar. Navigation is a sticky bottom dock on desktop and mobile; a modern handle at the dock's right edge (`.sq-dock-toggle`, `data-sq-dock-toggle`) hides/shows it without changing document scroll - there is no topbar hamburger.

### GitHub Pages

`index.html` at the repository root is a ready-to-serve landing page. Push the
repo, open **Settings -> Pages**, choose **Deploy from a branch**, and serve the
root of your default branch - no build step. Relative links resolve under the
repository subpath automatically.

---

## Tailwind-Style Utilities (JIT, minified)

Synteq UI keeps its component classes (`.sq-*`) and adds an optional
Tailwind-style utility layer backed by the same `--sq-*` tokens. The compiler
is zero-dependency and **only emits classes that are actually used**:

```bash
node scripts/build-utilities.mjs          # scans index.html, explorer/, templates/
node scripts/build-utilities.mjs --check  # CI drift check
```

Output: `css/synteq-utilities.min.css` (single minified line). Link it after the
component stylesheet:

```html
<link rel="stylesheet" href="css/synteq-ui.min.css" />
<link rel="stylesheet" href="css/synteq-utilities.min.css" />
```

Fundamentals mirrored from Tailwind:

| Family | Examples |
|---|---|
| Layout | `flex`, `grid`, `hidden`, `items-center`, `justify-between`, `gap-4`, `grid-cols-3`, `col-span-2` |
| Sizing | `w-full`, `min-w-0`, `h-dvh`, `max-w-content`, `size-4` |
| Spacing | `p-4`, `px-3`, `mt-2`, `mx-auto`, `-mt-2`, `space-y-2` |
| Type | `text-xs..3xl`, `font-semibold`, `leading-tight`, `tracking-wider`, `uppercase`, `truncate`, `mono` |
| Color | `bg-canvas`, `text-strong`, `text-subtle`, `border-line`, `bg-brand/16`, `text-ok` |
| Borders | `border`, `border-t`, `border-line`, `rounded-control`, `rounded-pill` |
| Position | `relative`, `absolute`, `inset-0`, `z-40`, `overflow-y-auto` |
| States | `hover:bg-hover`, `focus:text-brand`, `active:opacity-80`, `disabled:opacity-40` |
| Responsive | `sm:`, `md:` (721px), `lg:` (1080px), `xl:` (1280px), mobile-first |
| Arbitrary | `grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]`, `p-[12px]` |

Values map to tokens wherever a token exists (`p-4` -> `var(--sq-space-4)`,
`text-brand` -> `var(--sq-brand)`, `bg-brand/16` -> `color-mix(...)`). The
scanner reads HTML `class` attributes and JS class-bearing contexts (`class="..."`,
`classList.add/remove/toggle(...)`, `className = ...`, `setAttribute('class', ...)`),
so keep utility classes literal in markup/scripts; unsupported or unused classes
cost zero bytes. `--check` fails when the generated stylesheet is stale.

---

## UI Invariants

These are enforced by the framework CSS/JS, not by each app:

- The shell is viewport-locked. `body` never scrolls; only an in-content
  region or a data table may scroll.
- `.sq-content` has no vertical padding. Vertical spacing belongs to
  `.sq-section`, which fills exactly one screen and centres its content on
  both axes.
- The dock handle (`data-sq-dock-toggle`) hides the dock (slide/fade + grid row
  collapse), so content grows into the freed space. Collapsed, the handle floats
  as a square with a slight radius (`--sq-radius-control`, never a circle/pill)
  and the chevron rotated up; `aria-label`/`aria-expanded` follow the state.
  Toggle bindings are idempotent across repeated `SynteqUI.init()` calls.
- The active dock item colours both its icon and its label with the brand
  colour.
## Browser Support

Synteq UI targets modern browsers with CSS custom properties, CSS Grid, and native `<dialog>` support:

| Browser | Minimum Version | Notes |
|---------|----------------|-------|
| **Chrome / Edge** | 90+ | Full support |
| **Firefox** | 88+ | Full support |
| **Safari** | 15.4+ | Full support (including iOS Safari) |
| **Opera** | 76+ | Full support |

### Required Features

- **CSS Custom Properties** - all theming and tokens
- **CSS Grid** - viewport-locked app shell layout
- **`<dialog>` element** - modal dialogs
- **`<details>` / `<summary>`** - accordion component
- **`color-mix()`** - tonal badge/alert backgrounds (degrades gracefully)
- **`dvh` units** - viewport height with mobile address bar compensation (falls back to `vh`)
- **`clamp()`** - fluid type scale and responsive spacing

### Progressive Enhancement

- **`prefers-reduced-motion`** - ambient animations auto-disable when user prefers reduced motion; loading spinners, header line loading and indeterminate progress stay active
- **`prefers-color-scheme`** - follows the OS live when the user has not pinned a theme
- **`forced-colors`** - automatic Windows High Contrast Mode support
- **JavaScript optional** - static content renders without JS; interactive features (tabs, menus, toasts) require `synteq-ui.js`

### Not Supported

- Internet Explorer 11 and below
- Legacy Edge (pre-Chromium)
- Safari < 15.4 (lacks `<dialog>` support)

All examples tested on Chrome 120+, Firefox 121+, Safari 17+, and Edge 120+.

---

## Navigation Dock

- Items are **icon + label only** - the dock never renders group labels such as
  "Workspace" or "Account". Remove `.sq-nav__group-label` from navigation markup
  (the class is hidden by CSS for backwards compatibility).
- **Explicit desktop/mobile separation.** Desktop shows full labels
  (`.sq-nav__label`), full fields and full action text. Mobile (`<=720px`) shows
  single-word `.sq-nav__short` labels and simplifies toolbar fields to icons.
  `.sq-desktop-only` / `.sq-mobile-only` utilities make this visible in markup.
- **Desktop dock:** while destinations fit the strip is centred with CSS
  `safe center`; on overflow it can be dragged (mouse/pen), accepts horizontal
  wheel input, and a `More` button injects a drop-up listing **all** destinations.
- **Mobile dock:** shows a handful of destinations (4 above 380px, 3 at `<=380px`; the
  active item is always included) with single-word labels, plus a `Menu` button
  opening a drop-up listing **all** destinations with full labels. No `<` `>`
  movers, no clipping, no overlapping controls.
- **Show/hide:** one `.sq-dock-toggle` handle integrated at the dock's right edge
  (`data-sq-dock-toggle`). No hamburger in the topbar; when collapsed it floats as
  a small square with slight radius (`--sq-radius-control`, never a circle/pill)
  to restore the dock. State persists in `localStorage` (`sq-sidebar`).
- **Brand/footer sizing:** `.sq-aside__brand` and `.sq-aside__footer` hug their
  text/data plus inline padding (no fixed width/min-width); icon + label/name/email
  are centred vertically against the dock row.
- **Icon integrity:** every static `.sq-icon` ligature and `icon:` data name must
  exist in the Material inventory as a canonical icon (`launch`, `insights`,
  `sync`), verified by `scripts/audit-framework.mjs`; unknown names fail the audit.
- Nothing extra to wire: `initNavDock()` and the scroll-spy are part of the
  default runtime initialisation.

### Section links & deep links

Nav items use `href="#section-id"`, so the runtime can both scroll and keep the
URL shareable:

```html
<a href="#logs" class="sq-nav__item">Logs</a>
```

- Clicking a nav item scrolls the section into view, updates the active state
  **and** writes the hash with `history.replaceState` (no jump, shareable URL).
- Loading `/#logs` scrolls to that section once the page settles; `hashchange`
  is honoured as well.
- Programmatic scroll (e.g. after an async render changed the layout):

```js
SynteqUI.scrollToSection('logs');            // or '#logs'
SynteqUI.scrollToSection('logs', { behavior: 'auto' });
```

-> Returns `false` when the id does not exist.

---

## Copy to clipboard

Add `data-sq-copy` to any button or link - the runtime handles it by delegation,
so buttons created *after* page load work too:

```html
<button class="sq-btn sq-btn--icon" aria-label="Copy address"
        data-sq-copy="oct3oMBjs5Jx...">copy</button>
```

- Empty `data-sq-copy=""` copies the text of the button's **previous sibling**
  (handy for label/value pairs).
- The attribute value is read at click time, so you can keep it in sync with
  live data without re-binding.
- Feedback: a **"Copied" tip** appears above the button, `.sq-copy--ok` tints it
  green for 1.8 s and `aria-label` flips to the confirmation text. Customise the
  wording per button with `data-sq-copy-label="Address copied"`; a failed copy
  shows `Copy failed` in the error tint instead.
- On insecure origins (`http://` without a secure context) it falls back to a
  hidden textarea + `execCommand('copy')` instead of failing silently.

---

## Click feedback

Every control (`.sq-btn`, `.sq-iconbtn`, `.sq-seg__btn`, `.sq-search`, the
sidebar/theme toggle, the dock's `More` button and anything with `data-sq-copy`)
gets the same press treatment: a 1 px push, a 0.985 inward scale, an 8 %
`currentColor` wash and a lightweight ripple. No elevation and no ripple
library - the ripple is one runtime-injected span.

For your own actions, show the same transient label the copy handler uses:

```js
SynteqUI.tip(button, 'Refreshed');                    // ok tint, 1.5 s
SynteqUI.tip(button, 'Auto-refresh paused', { kind: 'warn' });
SynteqUI.tip(button, 'Request failed', { kind: 'err', duration: 2500 });
```

The tip is fixed-positioned above the anchor (below when there is no room),
clamped to the viewport, `role="status"` for assistive tech, and only one exists
at a time - rapid clicks replace it instead of stacking.

---

## Theme

Set `data-theme="dark"` or `data-theme="light"` on `<html>`. Switches at runtime:

```js
SynteqUI.setTheme('light');        // explicit
SynteqUI.setTheme('system');       // follow OS live; clears saved key
SynteqUI.toggleTheme();
SynteqUI.getTheme();               // -> 'dark' | 'light'
SynteqUI.getThemeMode();           // -> 'system' | 'dark' | 'light'
SynteqUI.registerTheme('mytheme', 'dark');
SynteqUI.setTheme('mytheme');
```

Add `data-sq-toggle-theme` to any button for automatic wiring.  
Only an explicit theme choice is persisted in `localStorage` (`sq-theme`); following `system` removes the key. Unknown theme names warn and are ignored, and every change emits `sq:themechange`. The inline boot script in `<head>` applies the saved/system theme before the stylesheet paints, preventing a flash of the wrong theme.

---

## Sections & Line Separators

Synteq UI has no cards. Content is organized into `.sq-section` blocks separated by a single `1px` top border. Every section fills the space between the topbar and the dock and **centres its content vertically**, while the section column is **centred horizontally** at `--sq-content-max` (default `1200px`).

```html
<div class="sq-section">
  <div class="sq-section__head">
    <h2 class="sq-section__title">Resource Usage</h2>
    <span class="sq-section__meta">updated 5s ago</span>
  </div>
  <!-- content -->
</div>
```

Add `.sq-section--top` to opt out of vertical centring, or `.sq-section--compact`
to drop the full-viewport minimum height. Nested sections (for example inside a
live preview) never inherit the viewport height.

For inline stat separation, use the stat strip (vertical hairlines between items):

```html
<div class="sq-stat-strip">
  <div class="sq-stat">
    <span class="sq-stat__label">vCPU</span>
    <div class="sq-stat__value">4 <span class="sq-unit">cores</span></div>
  </div>
  <div class="sq-stat">...</div>
</div>
```

---

## Gauges

Add `data-sq-gauge="72"` to the track element and `.sq-gauge__fill` inside it. `initGauges()` runs automatically on DOMContentLoaded.

```html
<div class="sq-gauge" data-sq-gauge="72"
     role="progressbar" aria-label="CPU" aria-valuenow="72"
     aria-valuemin="0" aria-valuemax="100">
  <div class="sq-gauge__head">
    <span class="sq-gauge__label">CPU</span>
    <span class="sq-gauge__value">72<span class="sq-gauge__max"> / 100%</span></span>
  </div>
  <div class="sq-gauge__track">
    <div class="sq-gauge__fill"></div>
  </div>
</div>
```

Update imperatively:

```js
const fill = document.querySelector('.sq-gauge__fill');
SynteqUI.renderGauge(fill, 88);                       // auto-colors: ok / warn / err
SynteqUI.renderGauge(fill, 100, { kind: 'brand' });   // quorum / bandwidth gauge
SynteqUI.renderGauge(fill, 42,  { kind: 'neutral' }); // no state colour
```

Color thresholds: `< 75%` -> green, `75-89%` -> brown, `>= 90%` -> pink.

`kind` options:

| Value | Fill colour | Use for |
|---|---|---|
| `auto` (default) | ok / warn / err by threshold | CPU, memory, disk |
| `brand` | `--sq-brand` | quorum progress, bandwidth |
| `neutral` | `--sq-text-strong` | secondary/comparison bars |

---

## Bar Chart (Network I/O)

```js
// samples: Array of [inPct, outPct] - each 0-100
SynteqUI.renderBars(document.getElementById('net-bars'), [
  [12, 4], [18, 6], [35, 10], [52, 16], ...
], { minCols: 24, stepSec: 5 });
```

| Option | Default | Purpose |
|---|---|---|
| `minCols` | `0` | Pad the series with empty leading columns so a short series still renders slim bars instead of a few fat ones |
| `stepSec` | `null` | Seconds per sample; turns the tooltip into `T-30s v 3.2% ^ 1.1%` |

If an `[inPct, outPct]` pair totals more than 100, the chart expands its scale
for the whole series so the tallest column still fits; normal pairs keep their
absolute 0-100 height.

```html
<div class="sq-bars" id="net-bars"
     role="img" aria-label="Network I/O chart"
     style="--sq-bars-cols:24;"></div>
```

When the series is empty the container gets `data-sq-bars-empty="true"` (styled at 35 % opacity) so you can show a "collecting samples..." hint next to it.

---

## Sparkline

```js
SynteqUI.renderSparkline(
  document.getElementById('cpu-spark'),
  [18, 22, 31, 40, 36, 34, 38, 35, 33, 34] // raw values, auto-scaled
);
```

```html
<svg class="sq-spark" id="cpu-spark"
     viewBox="0 0 200 40" preserveAspectRatio="none"
     role="img" aria-label="CPU trend"></svg>
```

Add `.sq-spark--out` to use the outbound (pink) color palette.
`.sq-spark--tall` raises the chart to 56 px (or set `--sq-spark-h` on any
instance). When fewer than two samples are available the runtime clears the path
and sets `data-sq-spark-empty="true"` instead of leaving stale data on screen.

The sparkline is drawn in **viewBox units** (the `<svg viewBox>` above, defaulting to
`0 0 200 40`), so the same path scales to any rendered width without overflowing.
The series is remembered and redrawn on resize; `SynteqUI.initSparklines()` renders
every `.sq-spark` automatically, including `<svg class="sq-spark" data-sq-spark="12,18,9,22">`.

---

## Line & Area Chart

Axis-labelled line/area chart drawn in element pixel units, so tick labels stay
crisp at any width and the chart redraws (debounced) on resize.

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
], {
  labels: ['T-11', 'T-10', 'T-9', 'T-8', 'T-7', 'T-6', 'T-5', 'T-4', 'T-3', 'T-2', 'T-1', 'now'],
  yTicks: 4,          // requested gridline count (rounded to a "nice" step)
  decimals: 0,        // or format: v => v.toFixed(1)
  unit: '',           // appended to every tick + tooltip value
  area: true,         // false for pure lines
  min: 0, max: 400,   // pin the domain instead of auto-scaling
  xTickEvery: 2       // density of x labels
});
```

The hover tooltip (`.sq-chart__tip`) is created on demand inside
`.sq-chart__body`: move the pointer over the plot and it snaps to the nearest
sample, draws a dashed crosshair and lists every series with its swatch and
value. Chart height is controlled by `--sq-chart-h` (default `168px`, `128px`
under 720px).

| Class | Purpose |
|---|---|
| `.sq-chart` | Column frame: head, body, legend |
| `.sq-chart__svg` | Line/area canvas (`height: var(--sq-chart-h)`) |
| `.sq-chart__grid` / `__axis` / `__tick` | Gridlines, value axis, tick labels (generated) |
| `.sq-chart__area` / `__line` / `__dot` | Series primitives (generated) |
| `.sq-chart__s1...s5` | Series tints: brand, tel-out, warning, info, purple |
| `.sq-chart__cursor` | Dashed hover crosshair (generated) |
| `.sq-chart__tip` | Hover tooltip (generated) |
| `.sq-chart__legend` | Legend row; add `data-sq-chart-legend` to auto-fill it |

---

## Stacked Bars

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
], { labels: ['09:00', '09:05', '09:10', '09:15', '09:20', '09:25', '09:30', '09:35'], unit: ' req/s' });
```

Columns share a single scale (the largest stack), segments are appended in
series order and the CSS renders them bottom-up, so series 1 always sits on the
baseline. Hovering a column dims its siblings and shows the tooltip with the
label and every series value. Pass `max` to pin the scale, or `minCols` to pad
short series with empty columns.

---

## Data Table

Slim, text-first tables for peer lists, ledger rows, log summaries - hairline rows
only, tabular numbers, no zebra striping.

```html
<div class="sq-table-wrap">
  <table class="sq-table">
    <thead>
      <tr>
        <th scope="col">Peer</th>
        <th scope="col" class="sq-table__num">Head epoch</th>
        <th scope="col" class="sq-table__num">Lag</th>
        <th scope="col">Source</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="sq-table__mono">oct3SUwRsi...v2v4Bm</td>
        <td class="sq-table__num">1,756,258</td>
        <td class="sq-table__num">8</td>
        <td class="sq-table__mute">epoch_root</td>
      </tr>
      <tr class="is-stale">...</tr>
    </tbody>
  </table>
</div>
```

For mobile, add `data-sq-table data-sq-table-cards` (optionally `data-sq-card-title-col="1"`)
to render the current page as an expandable card list under `<=720px` while keeping
the same filter and pagination controls:

```html
<table class="sq-table sq-table--sticky sq-table--compact"
       data-sq-table data-sq-page-size="6"
       data-sq-table-cards data-sq-card-title-col="1">
  ...
</table>
```

Collapsed cards show only the header (title + first status badge + chevron);
preview fields, detail fields and the action footer are hidden. Expanding reveals a
single-column, one-field-per-row list for `<th data-sq-card-preview>` fields
followed by `<dl class="sq-table-card__fields">` for the remaining labelled
columns (label + value on the same row, never side-by-side stacked blocks). The status
cell is skipped in detail because the header badge already shows it - no duplicate
data. Columns marked `.sq-table__actions` move to the icon-only action footer
(edit/report/delete/etc. with `aria-label`) at the bottom of the expanded detail.
Buttons, links and checkboxes forward to the original row controls, so existing
handlers keep working. No table header row is shown on mobile, and when the toolbar
above already supplies a top line the card list adds none. Desktop keeps the full
table.

Mobile toolbar: `.sq-table-toolbar__filter` collapses to a search icon that expands
into the field on tap/focus; refresh buttons wrap their text in `.sq-btn__label`
(so it hides on mobile) and become icon-only. Both are aligned 44x44; desktop keeps
the full field and text.

| Class | Purpose |
|---|---|
| `.sq-table-wrap` | Horizontal scroll container with a thin scrollbar (long addresses / wide tables) |
| `.sq-table` | `border-collapse`, `--sq-text-sm`, tabular numbers, hover row |
| `.sq-table__num` | Right-aligned mono cell (counts, epochs, bytes) |
| `.sq-table__mono` | Mono cell, default alignment (hashes, addresses) |
| `.sq-table__mute` | Quiet metadata cell |
| `tr.is-stale` / `td.is-stale` | Dims cached/stale rows without hiding them |
| `.sq-table--fixed` | `table-layout: fixed` for equal-width columns |

Cells never wrap (`white-space: nowrap`) - truncate long values in the cell with
`.sq-mono` + your own `text-overflow` or keep the table inside `.sq-table-wrap`.

### Advanced table features

The table module layers sorting, selection, filtering and pagination on top of
the base `.sq-table`. One runtime call (`initTables()`, already part of the
default `init()`) wires everything found in the enclosing
`[data-sq-table-scope]` or `.sq-section`.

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

| Hook | Purpose |
|---|---|
| `data-sq-table` | Marks the table for the runtime; the only required attribute |
| `data-sq-page-size` | Rows per page (omit for a single, unfiltered page) |
| `data-sq-sort="text\|number\|date"` | Comparator for that column's button |
| `data-sq-select-all` / `data-sq-row-select` | Select-all + per-row checkboxes (shift-click selects a range) |
| `data-sq-table-filter` | Live text filter over the row contents |
| `data-sq-table-count` | Element that receives `n rows` / `n of m selected` |
| `data-sq-table-pagination` | Container the runtime fills with page buttons |
| `data-sq-empty-label` | Copy for the generated "no matching rows" row |

Sorting writes `aria-sort="ascending|descending"` on the header cell and removes
it from the others, so screen readers announce the active column. Selection
emits `sq:rowselection`, sorting emits `sq:sort`, and paging emits
`sq:pagechange` - all bubble, so a single listener on the section is enough:

```js
document.addEventListener('sq:rowselection', function (e) {
  console.log(e.detail.count, e.detail.rows);
});

SynteqUI.initTables();          // re-scan + clear cached rows after dynamic updates
SynteqUI.sortTable(tableEl, 3, 'descending');   // programmatic sort
```

Density modifiers: `.sq-table--compact` (tighter vertical padding) and
`.sq-table--dense` (smaller type + padding). Add `.sq-table--sticky` to pin the
header inside a scrolling `.sq-table-wrap`.

---

## Log Viewer

Mono rows with level accents, built for streaming tails.

```html
<div class="sq-log sq-log--scroll sq-log--bordered" role="log" aria-label="Node log tail">
  <div class="sq-log__row">
    <span class="sq-log__ts">14:33:05</span>
    <span class="sq-log__level">INFO</span>
    <span class="sq-log__comp">consensus</span>
    <span class="sq-log__msg">component = consensus event = post_finalize_root_verified epoch = 1756254</span>
  </div>
  <div class="sq-log__row sq-log__row--warn">
    <span class="sq-log__ts">14:33:07</span>
    <span class="sq-log__level sq-log__level--warn">WARN</span>
    <span class="sq-log__comp">p2p</span>
    <span class="sq-log__msg">event = frame_budget_rejected reason = frame_count_budget</span>
  </div>
</div>
```

| Class | Purpose |
|---|---|
| `.sq-log` | Flex column, mono 11 px, 1.55 line-height |
| `.sq-log--scroll` | `max-height: var(--sq-log-h, 420px)` + thin scrollbar + `overscroll-behavior: contain` |
| `.sq-log--bordered` | Hairline top + bottom separators |
| `.sq-log__row` | One line: ts - level - component - message, 2 px transparent left rail |
| `.sq-log__row--warn` / `--error` | Brown / pink left rail (error also tints the row) |
| `.sq-log__level--warn` / `--error` / `--fatal` | Level text colour |
| `.sq-log__empty` | Centered placeholder for "waiting for log stream..." |

On `<=720px` the component column is hidden; on `<=380px` the timestamp is hidden as
well, so the message keeps full width on phones.

---

## Tree

Expand/collapse hierarchy, three levels maximum. Indentation is produced by
nesting the groups - each level owns its own hairline rail, so no depth maths is
needed. `aria-expanded` on the toggle is the single source of truth.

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

| Class / hook | Purpose |
|---|---|
| `data-sq-tree` | Enables the runtime (click + keyboard handling) |
| `.sq-tree__item` | One node: a row plus an optional `.sq-tree__group` |
| `.sq-tree__row` | Toggle - label - meta on one line |
| `.sq-tree__toggle` | Caret button; rotate is driven by `aria-expanded` |
| `.sq-tree__spacer` | Keeps leaf labels aligned with sibling toggles |
| `.sq-tree__group` | Nested children; hidden when the parent is collapsed |
| `.sq-tree__label--mono` | Mono treatment for resource ids |

Keyboard model (focus lives on the toggles): `ArrowDown` / `ArrowUp` move
between visible nodes, `ArrowRight` expands or enters the first child,
`ArrowLeft` collapses or jumps to the parent, `Home` / `End` jump to the edges.
A tree deeper than three levels still renders, but `initTree()` logs a warning -
the design system only supports three.

---

## Stepper / Timeline

Vertical progress indicator for multi-step flows and deployment timelines.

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
  <!-- more items -->
</div>
```

| Class | Purpose |
|---|---|
| `.sq-stepper` | Column container; `data-sq-stepper` + `data-sq-step` drive the state |
| `.sq-stepper__item` | Grid row: marker column + body; owns the connecting rail |
| `.sq-stepper__marker` | Circle marker (number, check icon or anything inline) |
| `.sq-stepper__title` / `__desc` / `__meta` | Body slots |
| `is-complete` / `is-active` / `is-pending` / `is-error` | Applied by `setStep()`; `is-error` is manual |
| `.sq-stepper--horizontal` | Row layout that folds back to vertical below 720px |

```js
SynteqUI.setStep(stepperEl, 3);          // 0-based; marks 0-2 complete
stepperEl.addEventListener('sq:stepchange', function (e) {
  console.log(e.detail.index);
});
```

The active item receives `aria-current="step"`, so assistive technology can
announce the current position without extra markup.

---

## Code Block

Syntax-free code surface with an optional header bar, a runtime-generated
line-number gutter and a copy button.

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

| Class / hook | Purpose |
|---|---|
| `data-sq-code` | Enables the runtime (gutter + copy wiring) |
| `data-sq-line-numbers="false"` | Opt out of the gutter |
| `.sq-code__head` | Optional bar with title and actions |
| `.sq-code__body` | Flex row: gutter (generated) + `<pre>` |
| `.sq-code__pre` | `white-space: pre`, horizontal scroll, no wrapping |
| `[data-sq-code-copy]` | Copy trigger; the attribute value is the confirmation label |
| `.sq-code--plain` / `.sq-code--scroll` | Canvas surface / bounded height (`--sq-code-h`) |
| `.sq-code--plain` caption | `.sq-code__caption` for a footnote under the block |

Line numbers are generated from the `<pre>` text on init, and the code copy
button reuses the same clipboard helper and "Copied" tip as `[data-sq-copy]`.
The gutter is hidden below 720px so code keeps the full width on phones.

---

## Controls

```html
<!-- Button variants (every button needs a mini-icon) -->
<button class="sq-btn"><span class="sq-icon sq-icon--14" aria-hidden="true">check</span> Default</button>
<button class="sq-btn sq-btn--primary"><span class="sq-icon sq-icon--14" aria-hidden="true">check</span> Primary</button>
<button class="sq-btn sq-btn--brand"><span class="sq-icon sq-icon--14" aria-hidden="true">check</span> Brand</button>
<button class="sq-btn sq-btn--info"><span class="sq-icon sq-icon--14" aria-hidden="true">check</span> Info</button>
<button class="sq-btn sq-btn--warn"><span class="sq-icon sq-icon--14" aria-hidden="true">check</span> Warning</button>
<button class="sq-btn sq-btn--danger"><span class="sq-icon sq-icon--14" aria-hidden="true">check</span> Danger</button>
<button class="sq-btn sq-btn--ghost"><span class="sq-icon sq-icon--14 sq-icon--info" aria-hidden="true">check</span> Ghost</button>
<button class="sq-btn sq-btn--ghost"><span class="sq-icon sq-icon--14 sq-icon--err" aria-hidden="true">check</span> Logout</button>
<button class="sq-btn sq-btn--icon" aria-label="Options"><span class="sq-icon sq-icon--16" aria-hidden="true">check</span></button>
<button class="sq-btn sq-btn--block"><span class="sq-icon sq-icon--14" aria-hidden="true">check</span> Full width</button>

<!-- Segmented bar -->
<div class="sq-seg" role="group" aria-label="Actions">
  <button class="sq-seg__btn"><span class="sq-icon sq-icon--14" aria-hidden="true">check</span> Console</button>
  <button class="sq-seg__btn"><span class="sq-icon sq-icon--14" aria-hidden="true">check</span> Power</button>
  <button class="sq-seg__btn"><span class="sq-icon sq-icon--14" aria-hidden="true">check</span> Reboot</button>
</div>

<!-- Badges -->
<span class="sq-badge sq-badge--info">Info</span>
<span class="sq-badge sq-badge--ok">Running</span>
<span class="sq-badge sq-badge--warn">Degraded</span>
<span class="sq-badge sq-badge--err">Error</span>
<span class="sq-badge sq-badge--brand">New</span>

<!-- Keyboard pill -->
<kbd class="sq-kbd">Ctrl K</kbd>
```

### Semantic variants

`info` and `warn` (alias `warning`) exist everywhere a state colour is accepted,
so one status never has to borrow another's hue:

| Component | Info | Warning |
|---|---|---|
| Button | `.sq-btn--info` | `.sq-btn--warn` / `.sq-btn--warning` |
| Badge | `.sq-badge--info` | `.sq-badge--warn` |
| Tag | `.sq-tag--info` | `.sq-tag--warn` |
| Alert | `.sq-alert--info` | `.sq-alert--warn` |
| Toast | `kind: 'info'` | `kind: 'warn'` |
| Tip | `.sq-tip--info` | `.sq-tip--warn` |
| Progress fill | `.sq-progress__fill--info` | `.sq-progress__fill--warn` |
| Gauge fill | `.sq-gauge__fill--info` | `.sq-gauge__fill--warn` |
| Status dot | `.sq-dot--info` | `.sq-dot--warn` |
| Icon tint | `.sq-icon--info` | `.sq-icon--warn` |
| Log row / level | `--info` | `--warn` |

Tonal variants (button / badge / tag / log level) pair the status hue with an
explicit per-theme ink token (`--sq-brand-ink`, `--sq-status-{info,running,warning,error}-ink`),
verified at every tint percentage by `scripts/audit-contrast.mjs`.

### Focus treatment

Each control draws exactly **one** focus indicator:

- text fields, textarea, select -> 2px brand ring (`outline`, -1px offset straddling the visible control border)
- checkbox, radio, switch, range -> 2px brand ring (2px offset)
- input group -> the group border turns brand (`:focus-within`), the inner input draws nothing
- everything else (buttons, links, nav items) -> the global `:focus-visible` outline from `base.css`

Invalid fields keep the error signal by turning the *ring* pink instead of adding a
second pink border underneath it.

---

## Animated UI

Interaction motion is deliberately small: a press transition, a currentColor
ripple, custom entrance/attention presets, scroll reveal, and loading indicators
that never block the page.

### Custom motion presets

Motion primitives live in `css/tokens.css` (`--sq-ease`, `--sq-ease-spring`,
durations, stagger step, distances, scale, blur, and page-transition distance /
scale). `css/components/motion.css` exposes the entrance utilities:

| Class / Attribute | Effect |
|---|---|
| `.sq-fade-up` `.sq-fade-down` `.sq-fade-left` `.sq-fade-right` `.sq-fade-in` | Directional fade entrance (`--sq-dur-normal`) |
| `.sq-zoom-in` `.sq-zoom-out` | Scale entrance |
| `.sq-blur-in` | Blur + fade entrance |
| `.sq-pop` `.sq-shake` | One-shot attention cues |
| `.sq-hover-lift` | Hover translate using `--sq-motion-lift` |
| `data-sq-reveal="<preset>"` | Reveal on viewport entry; default `fade-up` |
| `data-sq-reveal-delay="120"` | Optional delay in milliseconds |
| `data-sq-stagger="<preset>"` | Staggered children on viewport entry |

Retime any preset per element with `--sq-motion-duration` or
`--sq-motion-ease`; stagger delay is driven by `--sq-stagger-step`.

```html
<div data-sq-reveal="fade-right" data-sq-reveal-delay="120">...</div>

<div class="sq-stagger" style="--sq-stagger-step: 80ms;">
  <div>...</div>
  <div>...</div>
</div>
```

```js
SynteqUI.animate(el, { preset: 'zoom-in', duration: 420, delay: 80 });
SynteqUI.animateAll('.list > *', { preset: 'fade-left', stagger: 60 });
SynteqUI.stagger(container, { preset: 'fade-up', stagger: 80 });
SynteqUI.initReveal('#dynamic-panel'); // call after injecting markup
```

Presets: `fade-up`, `fade-down`, `fade-left`, `fade-right`, `fade-in` (legacy
alias `fade`), `zoom-in`, `zoom-out`, `blur-in`, `pop`, `shake`, `pulse`.
`SynteqUI.animate()` uses WAAPI with `fill: both` and dispatches `sq:motionend`
on the element when done. Add a custom preset at runtime:

```js
SynteqUI.registerMotion('tilt-in', {
  duration: 'slow',          // token key or milliseconds
  easing: 'easeSpring',      // token key or any CSS easing
  frames: function (t) {
    return [
      { opacity: 0, transform: 'translateY(' + t.distance + 'px) rotate(-2deg)' },
      { opacity: 1, transform: 'translateY(0) rotate(0deg)' }
    ];
  }
});
```

The frames callback receives resolved motion tokens (`instant`, `fast`, `normal`,
`slow`, `slower`, `stagger`, `distance`, `distanceSm`, `lift`, `liftSm`,
`pressScale`, `pressScaleSm`, `iconScale`, `scale`, `scaleLg`, `blur`, `ease`,
`easeOut`, `easeIn`, `easeSpring`). Read the live values yourself with
`SynteqUI.getMotionTokens()`.

### Interaction and component motion

The framework now ships a full interaction layer, not just mount animations:

- **Controls and dock** - hover lift (`--sq-motion-lift-sm`), icon scale,
  active press (`translateY` + `--sq-motion-press-scale`), ripple on click, and
  a spring pop when a copy action succeeds. Dock items lift on hover and pop
  their active icon; the theme toggle spins its icon; the brand mark tilts.
- **Forms** - animated checkmark and radio dot, spring-eased switch knob,
  checkbox/radio press scale, hovering field borders, and a fade-down error
  message.
- **Overlays** - tab underline scales in from the centre, tab panels fade-up on
  switch, accordion content slides open, menu items press, dialog/toast close
  icons rotate on hover, and dialog/popover/menu entrances use motion tokens.
- **Data viz** - sparkline and line-chart paths draw in, chart areas/dots fade
  in, bar and stacked columns grow up with staggered delays, and gauge/progress
  fills animate color + width.
- **Tables, tree, stepper, code** - table rows enter with stagger and smooth
  hover/selection color transitions, pagination page changes pop, tree groups
  expand with a fade, the active stepper marker pops, and copy buttons pop on
  success.

### Page / view transitions

`SynteqUI.transitionView(fromEl, toEl, opts)` animates a page switch with a
directional transform: the outgoing view slides out (`translate3d` + `scale` +
fade), then the incoming view slides in from the opposite side. Options:
`direction` (`forward`/`left`, `back`/`right`, `up`, `down`), `distance`,
`scale`, `outDuration`, `inDuration`, `easeOut`, `easeIn`, `force`. It returns
a Promise, supersedes interrupted transitions, dispatches `sq:viewleave` on the
outgoing view and `sq:viewenter` on the incoming view (after reveal), and swaps
instantly under reduced motion.

```js
var current = document.querySelector('.view:not([hidden])');
var next = document.getElementById('view-settings');
SynteqUI.transitionView(current, next, { direction: 'forward' }).then(function () {
  // incoming view is visible and settled
});
```

`templates/dashboard.html` uses this on every sidebar item, `[data-goto]` button
and dialog workflow. Tune the effect with `--sq-motion-page-distance` and
`--sq-motion-page-scale`.

`explorer/components.html` previews motion at **5x slow-mo** with explicit
replay buttons (which force the animation so it stays visible even when the OS
reports reduced motion). The framework itself still honours the OS preference.

### Click ripple

Every `.sq-btn`, `.sq-iconbtn`, `.sq-seg__btn`, `.sq-search`, sidebar/theme
toggle, dock `More` button, `.sq-nav__item`, `.sq-nav__menu-item`,
`.sq-menu__item`, `.sq-pagination__btn`, `.sq-code__copy`, `.sq-dialog__close`,
`.sq-toast__dismiss`, `.sq-alert__dismiss`, `.sq-tag__dismiss` and
`[data-sq-copy]` trigger gets the press treatment plus a lightweight ripple.
Pointer clicks start at the cursor; keyboard activation starts at the centre.
The ripple is skipped when `prefers-reduced-motion: reduce` is active.

### Header loading line

Add one empty line element to the topbar (or let `setLoading` create it), then
toggle it from the runtime:

```html
<header class="sq-topbar">
  ...
  <div class="sq-topbar__loader" aria-hidden="true"></div>
</header>
```

```js
SynteqUI.setLoading(true);                 // app header
SynteqUI.setLoading(false);                // stop
SynteqUI.setLoading(true, previewTopbar);  // any .sq-topbar element
```

The line sits on the header baseline and is additive to `.sq-spinner`: use it
for page-level work, keep the circle spinner for local controls.

Mount animation fires automatically on `.sq-stagger` children.  
For scroll-triggered stagger, add `data-sq-stagger` (optionally with a preset, e.g. `data-sq-stagger="fade-left"`) to the container - the JS runtime observes it and adds `.sq-stagger` on entry.

```html
<div data-sq-stagger="fade-up">
  <!-- each child fades up in sequence -->
  <div>...</div>
  <div>...</div>
</div>
```

For single-element reveals on scroll, use `data-sq-reveal` and an optional
`data-sq-reveal-delay`. The runtime adds `.sq-motion-ready` to `<html>`, then
`.is-revealed` as each element intersects; content remains visible without JS.
`data-sq-reveal` supports `fade-up` (default), `fade-down`, `fade-left`,
`fade-right`, `fade-in`, `zoom-in`, `zoom-out` and `blur-in`.

Skeleton shimmer for loading states:
```html
<span class="sq-skeleton" style="width:120px;height:14px;display:block;">&nbsp;</span>
```

### Replaying an animation

CSS animations cannot simply be re-triggered once they finished, and under
`prefers-reduced-motion: reduce` the global guard in `base.css` shortens every
animation to `0.001ms` - a class toggle then looks like "nothing happened".
Use the runtime helper instead:

```js
// fade-up (default), 280ms
SynteqUI.replayAnimation(document.getElementById('anim-target'));

// other presets / durations
SynteqUI.replayAnimation(el, { preset: 'zoom-in', duration: 420 });
SynteqUI.replayAnimation(el, { preset: 'fade-up', force: true }); // ignore reduced motion
```

`replayAnimation` is a backwards-compatible alias for `animate()`; both cancel
any running animation on the element and drive the effect through the Web
Animations API (WAAPI), so they always restart. When the user prefers reduced
motion, movement is dropped and a 120ms opacity-only response plays instead of
silently doing nothing - a replay is a user-initiated action, so it should still
be visible. Query the state with `SynteqUI.prefersReducedMotion()` when you want
to explain that in the UI.

All *ambient* motion (reveal, stagger, shimmer, pulse) is suppressed when
`prefers-reduced-motion: reduce` is active (set in `base.css`). Hover/active
transforms are neutralised, row/bar/column animation delays are zeroed, and
chart draw loops are skipped. Essential loading indicators (`.sq-spinner`,
`.sq-progress__fill--indeterminate`, `.sq-topbar__loader`) stay animated at a
slower rate so a loading state never looks frozen. The explorer's explicit
5x replay controls pass `force: true` only for the clicked preview.

---

## Key-Value Rows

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
</div>
```

Each row gets a `1px` top border automatically. No manual rules needed.

---

## Applied UI Principles

These rules are enforced across framework components and demo pages:

- **Structure:** one menu item maps to one dedicated screen (`.sq-content--views`);
  each screen answers "where am I / what can I do / where next" with a clear title,
  actions in context and a handful of destinations.
- **Navigation:** explicit desktop/mobile split - desktop shows full labels and
  fields; mobile shows 3-4 single-word tabs + a `Menu` drop-up listing all
  destinations; desktop overflow uses `More`; no `<` `>` movers; labels never clip
  or overlap; active state is colour + weight, never a floating pill. The dock
  show/hide handle is integrated at the dock's right edge (no hamburger).
- **Responsive tables:** every table with status badges or row actions MUST opt into
  `data-sq-table-cards` + `data-sq-card-title-col` + `data-sq-card-preview` so
  mobile cards preview important fields, expand to full
  detail, and move actions into an icon-only footer; toolbar filter expands from a
  search icon and refresh is icon-only; desktop shows full table/toolbar.
- **Progressive disclosure:** expandable mobile table cards, paginated icon explorer
  (120 tiles + load more), paginated/filtered tables, `More` drop-up, collapsible
  accordions and dialogs for secondary detail.
- **Visual hierarchy:** size, weight and contrast carry importance; one brand accent
  plus status colours; no decorative colour sprawl; body text >= 12px mobile / 13px
  desktop via rem tokens.
- **Spacing + type:** 4px base grid with an 8px primary rhythm through `--sq-space-1..8`; max two families
  (Google Sans Code text + self-hosted Material Icons glyphs); `html { font-size: 100% }`
  and rem type tokens; no new inline styles or `!important` in components.
- **Familiar controls:** native buttons, links, `dialog`, `input`, `select`,
  checkboxes, switches and tabs first; no reinvented mobile-only gestures required;
  touch feedback, focus-visible rings and reduced-motion support everywhere.
- **Common components:** shared CSS under `css/components/*` and runtime under
  `js/synteq-ui.js`; page-specific styles stay in example files only.

## Icons

All icons use the self-hosted **Google Material Icons 4.0.0** ligature font
(`fonts/MaterialIcons-Regular.ttf`, Apache-2.0). No icon CDN and no inline SVG
path duplication - write the Material ligature name as the span's text:

```html
<span class="sq-icon sq-icon--16 sq-icon--mute" aria-hidden="true">search</span>
<span class="sq-icon sq-icon--outlined sq-icon--16" aria-hidden="true">home</span>
```

| Class | Size |
|---|---|
| `sq-icon--12` | 12 x 12 px |
| `sq-icon--14` | 14 x 14 px |
| `sq-icon--16` | 16 x 16 px |
| `sq-icon--18` | 18 x 18 px |
| `sq-icon--20` | 20 x 20 px |
| `sq-icon--24` | 24 x 24 px |
| `sq-icon--32` | 32 x 32 px |

Tint helpers: `sq-icon--mute`, `sq-icon--brand`, `sq-icon--info`, `sq-icon--ok`, `sq-icon--warn`, `sq-icon--err`.
Add `sq-icon--outlined` for the outlined Material face; default is the filled face.

### Offline Material icon inventory

Synteq ships all **1,503 Material Icons** from the
[Google Material Design Icons 4.0.0 archive](https://github.com/google/material-design-icons/releases/tag/4.0.0)
(Apache-2.0) plus 189 legacy Synteq/Lucide aliases so old slot names keep
working. Everything is local - **no CDN or network request at runtime**.
Provenance, categories, keywords and aliases live in `icons/synteq-icons.json`;
`icons/synteq-icons.js` is the generated browser module.

```html
<!-- 1. Static Material icon (no JS needed) -->
<span class="sq-icon sq-icon--16" aria-hidden="true">terminal</span>

<!-- 2. Hydrated slot (needs icons/synteq-icons.js before js/synteq-ui.js) -->
<span data-sq-icon="terminal" data-sq-size="16" data-sq-tint="brand" aria-hidden="true"></span>
<span data-sq-icon="arrow-left" data-sq-size="14" aria-hidden="true"></span> <!-- legacy alias -->
```

```js
// Icon markup for JS-rendered templates
SynteqUI.icon('search', { size: 16, tint: 'mute' });
SynteqUI.icon('material:search', { label: 'Search' }); // role="img" + aria-label

// Inventory metadata / source
SynteqUI.icons.list();          // [{ name, id: 'material:search', category, keywords }]
SynteqUI.icons.get('terminal'); // full entry incl. ligature
SynteqUI.icons.source();        // provider, releaseTag 4.0.0, Apache-2.0, font path
SynteqUI.icons.aliases();       // { 'arrow-left': 'arrow_back', ... }

// After injecting new [data-sq-icon] slots
SynteqUI.initIcons('#dynamic-panel');
```

Every icon resolves by Material name (`search`), prefixed id (`material:search`),
or legacy alias (`arrow-left`, `x`, `layout-dashboard`).
`SynteqUI.registerIconInventory(data)` accepts custom inventory data at runtime
(inline SVG bodies are still supported for custom sets; unsafe markup is
stripped). Regenerate from the official zip:

```bash
node scripts/sync-icons.mjs --zip path/to/material-design-icons-4.0.0.zip
node scripts/sync-icons.mjs --check   # verify JSON/JS sync + Material provenance
```

Browse the inventory at `explorer/icons.html` (search, category filter, size/tint
previews, copy markup / slot / Material name, deep link `?icon=search`). The
inventory page is also the attribution surface for the Apache-2.0 license.

---

## Responsive Breakpoints

| Breakpoint | Behavior |
|---|---|
| `>= 1440px` (wide) | Content stays at 1200px unless `.sq-content--wide` opts into 1440px; `.sq-grid--auto-fit` caps at 4 columns |
| `1081-1439px` (expanded) | Centred content column, all dock destinations visible; desktop-app pointer targets stay compact |
| `721-1079px` (medium) | Content padding tightens; max 2 grid columns; dock items narrow; drag-to-scroll + `More` drop-up activate |
| `<= 720px` (compact) | Mobile layout: brand/footer collapse away, dock becomes a full-width tab bar with single-word labels (4 tabs above 380px, 3 at `<=380px`) + `Menu` drop-up; topbar becomes title + actions (breadcrumb, badge, search text, kbd hidden); dialogs become safe-area-aware bottom sheets; toolbar filter expands from a search icon and refresh is icon-only; data tables with `data-sq-table-cards` become preview + expandable cards with icon action footer; grids collapse to one column; mobile reading scale (rem) |
| `<= 380px` (compact-s) | Content/topbar/dock padding tightens to 12px; topbar stays 52px; dock items compress; text-scale tab count drops |
| `landscape height <= 480px` | Dock compresses to 52px, items become horizontal rows, sections stop forcing full-screen height |

---

## Design Evolution

| | Legacy | Current |
|---|---|---|
| Surface hierarchy | 5-tier tonal elevation (canvas -> raised -> strong -> muted -> hover) | Flat - single canvas surface |
| Visual separation | Tonal background shift on cards | `1px` hairline separators only |
| Navigation | Fixed left sidebar | Sticky bottom dock with hide/show toggle |
| Page scroll | `min-height: 100%` | `height: 100dvh; overflow: hidden` - zero page scroll |
| Gauge | 86-tick discrete bar | Continuous smooth fill bar |
| Network chart | 48-bar stacked histogram (112px tall) | 2 chart modules - dual-segment bars (72px) plus axis-labelled line/area and stacked columns |
| Tables | Static table | Sortable, selectable, filterable, paginated |
| Motion | Transition-only | Custom motion presets (CSS + WAAPI) + scroll reveal + stagger + shimmer + IntersectionObserver |


---

## Accessibility

- All interactive elements support `:focus-visible`; each control paints **one** ring only (2px brand for fields/checkboxes, 2px `--sq-text-strong` for everything else)
- Gauge tracks carry `role="progressbar"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`
- Icon-only buttons require explicit `aria-label`; decorative SVG uses `aria-hidden="true"`
- Status dots are decorative (`aria-hidden`) when adjacent text names the state, or `role="img"` with `aria-label` when standalone
- App-shell pages start with `.sq-skip-link` pointing at the scrollable main region (`tabindex="-1"`), and `:focus-visible` uses `Highlight` in forced-colors mode
- Tabs use `role="tablist"` on `.sq-tabs__list` (tabs only); panels stay outside the tablist with `role="tabpanel"` + `aria-labelledby`
- Switches are native checkboxes with `role="switch"`; the checked state comes from the input, so do not duplicate it with a stale `aria-checked`
- Touch targets are at least 44x44 px on coarse pointers and phones, with 8px spacing; form fields use 16px text on mobile to avoid iOS focus zoom; `viewport-fit=cover` + safe-area insets keep notch/home-indicator content clear
- `prefers-reduced-motion` is honored globally; ambient motion is removed while essential loading indicators stay slowly animated, and `SynteqUI.animate()` / `replayAnimation()` degrade to an opacity-only response instead of doing nothing
- Print styles (`css/print.css`) release the viewport lock and hide navigation/overlays so every view prints; browser Back works in `.sq-content--views` mode via history push/popstate; `data-sq-autosave` forms restore drafts after calls or reloads
- Color tokens maintain >= 4.5:1 contrast ratio (WCAG 2.2 AA) in both themes - tonal status surfaces (buttons, badges, tags, log levels) use explicit per-theme `*-ink` tokens verified by `scripts/audit-contrast.mjs`
- Form controls expose a >= 3:1 `--sq-border-control` boundary; floating layers use `--sq-overlay` plus the light-only `--sq-shadow-overlay`
- `[hidden] { display: none !important; }` is part of the reset, so runtime filters really hide elements
- `SynteqUI.init()` is idempotent: repeated calls do not duplicate theme toggles, scroll listeners, command-palette shortcuts or production-control handlers

### Automated audit commands

```bash
node scripts/audit-contrast.mjs         # WCAG token contrast checks (262 assertions)
node scripts/audit-framework.mjs        # static audit: ASCII, JS syntax, CSS vars, HTML a11y/mobile, Material inventory, version/docs drift
node scripts/sync-icons.mjs --check     # verify JSON/JS sync + Material 4.0.0 provenance
node scripts/visual-check.mjs           # optional headless layout check (requires playwright)
node scripts/build-css.mjs              # optional single minified CSS bundle (zero dependencies)
node scripts/build-utilities.mjs        # JIT-scan used utility classes -> minified CSS
node scripts/build-utilities.mjs --check # verify generated utilities are in sync
```

Axe-core is run manually in headless Chrome against `index.html`, all
`explorer/*.html` and `templates/*.html`; the framework targets zero WCAG 2.2
A/AA + best-practice violations.

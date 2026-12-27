# Changelog

## 3.3.0

- Added a zero-dependency Tailwind-style utility compiler
  (`scripts/build-utilities.mjs`). It scans `index.html`, `explorer/` and
  `templates/` and emits only the utility classes actually used to the
  minified `css/synteq-utilities.min.css` (no full utility dump).
- Utility fundamentals supported: spacing, sizing, flex/grid, typography,
  token-backed colors with `/opacity`, borders/radius, positioning, overflow,
  states (`hover:`, `focus:`, `focus-visible:`, `active:`, `disabled:`),
  responsive variants (`sm:`, `md:`, `lg:`, `xl:`) and bracket arbitrary values.
- Added `templates/dashboard.html` - a working mock-data operations dashboard
  built with Synteq components plus the utility layer (charts, gauges, tables
  with mobile cards, log stream, settings form, dialogs and toasts).
- Moved the dashboard out of `explorer/`: `explorer/dashboard.*` was removed.
  The homepage (`index.html`) and component explorer (`explorer/components.html`)
  remain dedicated, separate surfaces and now link to `templates/dashboard.html`.
- Icon integrity rule: `scripts/audit-framework.mjs` now fails on any missing
  static `.sq-icon` ligature, `data-sq-icon` slot or `icon:` data value. Fixed
  the template dashboard to use canonical Material names (`launch`, `insights`,
  `sync`) so every glyph renders instead of raw text.
- Navbar corners: `.sq-aside__brand` and `.sq-aside__footer` now hug their
  content plus inline padding (`width: auto`, no fixed width / hidden labels at
  tablet widths) and centre icon + label/name/email vertically against the dock
  row; `.sq-user*` styles moved into the framework stylesheet.
- Dock toggle: the collapsed `.sq-dock-toggle` handle is now a square with
  `--sq-radius-control` (never a circle/pill); docs and agent rules updated.
- Rebuilt all three surfaces on the new rules: homepage (`index.html`) now
  uses the utility layer plus minified `css/home.css` (tokens only, aligned
  380/720 breakpoints, 44px brand target); component explorer wraps every view
  body in `.sq-panel-scroll.cx-view-scroll` (no `.sq-section--scroll` anywhere,
  main screen fixed, 19 views verified); icon explorer scrolls only its grid
  component with the intro compacted on phones; template dashboard re-verified
  with component scroll panels. Audit now rejects `.sq-section--scroll` /
  `.sq-data-scroll` / `<main class="sq-scroll">` on every page with views.
- Breakpoint symmetry + mobile audit: medium CSS now uses `max-width: 1079px`
  so it no longer overlaps the `lg:` utility at 1080px; mobile dock tab count
  uses `<=380px` consistently with CSS and docs; homepage `420px` breakpoint
  aligned to compact-s `380px`; forms touch sizing applies at coarse pointer or
  `<=720px`; command palette rows and explorer copy button reach 44px on mobile.
- Closed `<dialog>` elements are now forced `display: none` even when component
  classes like `.sq-command` set flex (the command palette previously rendered
  off-screen while closed); skip link, homepage brand and icon-explorer home
  link meet the 44px mobile target. `audit-framework.mjs` rejects asymmetric
  breakpoints and missing closed-dialog hiding.
- Renamed `examples/` to `explorer/` and updated every link, script, build
  scan root, audit path and doc reference.
- UI/UX spacing audit: widened section gap/padding (20/24px desktop, 16/20px
  mobile; view padding 20px desktop / 16px mobile), form field gap 8px,
  compact table rows 6px vertical, mobile card field padding 12px, log row
  padding 8px, panel scroll end padding 8px + stable gutter, explorer block
  gaps 16px, icon grid gap 8px, and wrapping `.sq-legend` so narrow columns no
  longer overflow.
- Fixed duplicate `class` attributes in explorer previews (tabs, tree, stepper,
  loader, reveal, stagger) that silently dropped classes; `audit-framework.mjs`
  now fails duplicate `class` attributes. Dashboard overview hides the
  secondary CPU-trend chart on phones, gives Recent activity a wider column,
  truncates meta lines cleanly and uses 12 network bar columns on mobile.
- Navbar brand/footer hairlines are now painted with `::after`/`::before`
  instead of `border-right`/`border-left`, so the 1px border no longer shifts
  the centred icon+label / user block (measured `dx: 0`, `dy: 0` at 1920,
  1366 and 1024 widths); wrapper width stays content + padding.
- Navbar corner rules now also apply in the component explorer: removed its
  inline `.sq-user*` override so `explorer/components.html` and
  `templates/dashboard.html` both inherit the auto-width, centred brand/footer
  and square-radius dock toggle from `css/components/sidebar.css`;
  `audit-framework.mjs` rejects page-level redefinitions of those classes.
- Component-level scrolling rule: app main screens never scroll. Added
  `.sq-panel-scroll` (bounded by `--sq-panel-h`) for specific overflowing blocks;
  `scripts/audit-framework.mjs` rejects `.sq-data-scroll` / `.sq-section--scroll`
  wrapping a template view. `templates/dashboard` Overview now keeps the screen
  fixed and scrolls only its Recent activity component (same for telemetry log
  and settings form).

## 3.2.3

### Audit fixes (SYNTEQ-UI-AUDIT-TODO)

- Toasts use a manual popover top-layer live region with separate polite/assertive
  stacks, and are hosted inside the active modal dialog so they stay visible,
  clickable and announced above dialogs.
- Mobile topbar title keeps priority over actions/badges; badges are nowrap and
  hidden at compact widths; `kbd` hides on coarse pointers and compact widths.
- 200% text zoom: topbar/dock rows grow with content, dock tabs shrink in count
  at large text scales, and labels stay inside their columns.
- Install History table now opts into mobile cards with preview columns; status
  and actions are reachable without horizontal scroll (documented as mandatory).
- Topbar, dock and content share the same `--sq-content-max` + `--sq-content-pad`
  alignment; dock edge overflow gets a fade + More affordance; tabs wrap instead
  of clipping labels.
- Examples: duplicate screen titles removed (sr-only h2 retained), section titles
  are real `h2` headings, Settings blocks use `h3`, example boxes replaced with
  hairlines, affix show/copy controls carry icons + hidden/shown state, logout
  asks for confirmation, and Billing uses one consistent name.
- Touch targets: range, table checkboxes, tag dismiss, breadcrumb, input-group
  affix, nav landscape rows and icon buttons meet 44px on coarse pointers.
- Minimum text size raised to 11px; z-index tokens added; component px values
  tokenized (`--sq-size-*`) with documented 1px/2px exceptions; breakpoints
  consolidated to 380/720/1080/1440; inline styles removed from examples.
- Docs synced for K-2..K-7 (dock toggle location, topbar height, rem/mobile type
  scale, 4px base/8px rhythm, canonical `--brand`/`--ok` with aliases, px policy).
- Optional zero-dependency CSS build (`scripts/build-css.mjs`) emits one
  minified stylesheet; visual-check script now checks clipping, overflow, edge
  alignment, 44px targets and toast-over-dialog.

- Mobile expanded card data now renders strictly one field per row: preview
  fields use a single-column row list (label left, value right on the same line)
  instead of a multi-column grid of stacked label/value blocks. Detail fields
  already follow the same one-row-per-field rhythm; separators flow consistently
  between preview rows and detail rows.

## 3.2.2

- Mobile table card footer actions now live inside `.sq-table-card__details`, so
  they hide when the card is collapsed and reveal with the expanded detail.
- Expanded card data tidied: `data-sq-card-preview` fields render in a responsive
  preview grid, remaining columns use a semantic `<dl class="sq-table-card__fields">`
  with clean separators. The status cell already represented by the header badge
  is skipped, eliminating duplicate values (e.g. Running appearing twice).
- Collapsed state is header-only (title + status badge + chevron); all preview
  data, extra fields and actions stay hidden.

## 3.2.1

- Mobile table cards: `data-sq-card-preview` fields (Region / CPU / Memory etc.)
  are now rendered inside the expandable details instead of always-visible preview
  text. Collapsed cards show only title + status badge + chevron and the icon
  action footer; expanding shows a tidy two-column preview grid followed by the
  remaining labelled fields. No stray preview text when collapsed.

## 3.2.0

Clear desktop/mobile split, dock toggle redesign, drop-up nav menu, table card
preview/action footer, and simplified mobile toolbar.

### Added

- Explicit responsive rules: desktop keeps full nav labels, toolbar filter field
  and action text; mobile uses single-word nav labels (`sq-nav__short`), `Menu`
  drop-up, icon-only refresh and a search icon that expands into the filter field.
- `.sq-desktop-only` / `.sq-mobile-only` utilities for clear markup-level split.
- Modern dock show/hide handle `.sq-dock-toggle` (`data-sq-dock-toggle`) integrated
  at the dock's right edge; collapsed state floats as a pill. Topbar hamburger
  removed across components, demo dashboard, docs and CSS/JS.
- Mobile nav shows a handful (3-4; active included) of single-word tabs plus a
  `Menu` drop-up listing **all** destinations with full labels. Desktop overflow
  `More` drop-up now lists all destinations too. Removed `< >` movers entirely.
- Mobile table card redesign:
  - `th[data-sq-card-preview]` marks important fields shown in the card preview.
  - Expanded details show the full labelled field list neatly; first field has no
    extra top separator.
  - `.sq-table__actions` columns become an icon-only action footer (edit/report/
    delete/QRIS/Pay etc. with `aria-label`, 44px targets) via control forwarding.
  - Card list never renders a table header on mobile, and does not add a top
    separator when the toolbar above already supplies one.
- Component explorer table now demonstrates preview fields + icon action column.
- Docs updated for all rules (`SKILL.md`, `DESIGN.md`, `README.md`).

### Changed

- Desktop/mobile styles are explicit in CSS + markup: full text/fields on desktop,
  simplified icons/single-word labels on mobile.
- Table toolbar filter/refresh alignment: mobile 44x44 icon controls; filter
  expands on tap/focus and stays expanded while it has a value.
- Version `3.2.0`.

### Fixed

- Mobile card action controls now stay icon-only with proper accessible names.
- Active destination always swaps into the visible mobile tab set (also when a
  host app updates active classes without `sq:navchange`; class MutationObserver).
- Sort/tree icon rotation selectors updated from `svg` to `.sq-icon` after the
  Material Icons migration.
- Removed stale hamburger selector/CSS/JS from controls, motion and docs.

## 3.1.0

Mobile usability pass from the second reference set (Ava Patel mobile UI
principles + Marek Panti front-end rules) and targeted component fixes.

### Added

- Dedicated mobile tab-bar paging: phone layouts show 3-4 destinations per page
  (3 below 380px, 4 above) with clean `<` `>` mover buttons; desktop overflow
  gets the same movers plus the `More` drop-up. No truncated labels, no overlap.
- `data-sq-table-cards` mobile table renderer: the current page renders as an
  expandable card list (`aria-expanded`, hidden details region, status badge in
  the summary, checkbox/action forwarding) while reusing the same pagination and
  filter controls. Applied to the component explorer table and dashboard
  Transactions table.
- `sq-section--scroll` view modifier for `sq-content--views`: each menu item can
  be its own scrollable dedicated screen (component explorer now uses 1 menu =
  1 screen with 19 views, hash history and Back/Forward support).
- `sq-nav__mover` buttons + overflow handling for clean dock navigation.
- Design-rule checklist documented in SKILL/DESIGN/README: handful tabs,
  progressive disclosure, explicit labels/icons, familiar components, 8pt
  spacing rhythm, max two font families (text + Material icon font), visual
  hierarchy, rem type scale, shared component CSS, no inline styles for new UI.
- Component explorer `sq:viewchange` redraw for charts/sparklines that were
  measured while hidden.
- `README`/`SKILL`/`DESIGN` updated for all new contracts.

### Fixed

- Sidebar toggle close icon missing after opening navigation on the component
  explorer (stray inline `display:none` removed).
- Toast icon, text and dismiss button now share a centered cross-axis on desktop
  and mobile; mobile close button keeps a 44px target without inflating the row.
- Dismissible tag/chip left padding balanced (12px start padding, compact dismiss
  affordance) on desktop and mobile.
- Navbar separators and label truncation: dock items size to content, no
  ellipsis clipping, brand/footer separators clean, mobile tabs use real labels
  instead of clipped text.
- Dashboard Transactions table now uses the advanced table runtime with card
  mode and pagination.
- Type tokens moved to `rem` with `html { font-size: 100% }`; mobile type scale
  follows rem as well.
- Mobile dock height raised to 64px with wrapping labels and 3-column paging on
  narrow phones; no horizontal overflow at 320-390px.

## 3.0.0

Desktop-app and mobile-app readiness: Google Material Icons, safe areas, 44px
touch targets, mobile tab bar/bottom sheets, form draft recovery and print support.

### Added

- Self-hosted Google Material Icons 4.0.0 fonts: `fonts/MaterialIcons-Regular.ttf`
  (default filled) and `fonts/MaterialIconsOutlined-Regular.otf` (`.sq-icon--outlined`),
  Apache-2.0 license in `icons/MATERIAL_ICONS_LICENSE.txt`
- Full offline inventory of 1,503 Material Icons in `icons/synteq-icons.json` +
  `icons/synteq-icons.js`, generated from the official `4.0.0.zip` archive, plus
  189 legacy Synteq/Lucide aliases (`arrow-left`, `x`, `layout-dashboard`, ...)
  so existing slots and `SynteqUI.icon()` calls keep resolving
- Safe-area token set (`--sq-safe-top/right/bottom/left`) consumed by the shell,
  topbar, dock and content; every page uses `viewport-fit=cover`
- Mobile navigation mode at `<= 720px`: dock brand/footer collapse away and
  `.sq-nav` becomes a full-width tab bar with icon-over-label items
- Mobile bottom-sheet dialogs at `<= 600px` (safe-area aware, stacked full-width
  actions) and full-width toasts above the dock
- 44px touch targets + 8px spacing on coarse pointers and phones, 16px mobile
  form text (prevents iOS focus zoom), mobile reading type scale, `touch-action:
  manipulation` and tap-highlight suppression
- `css/print.css`: print stylesheet releases the viewport lock, hides chrome and
  overlays, and expands scroll regions / all views
- `SynteqUI.initFormDrafts(scope?)` + `SynteqUI.clearFormDraft(form)` for
  `form[data-sq-autosave]`: sessionStorage draft restore/save, skips password/file
  fields, clears on submit, emits `sq:draftsave` / `sq:draftrestore`
- View-mode history support: nav clicks push history (`showView(id, { push: true })`),
  `initViews()` handles `popstate` + `hashchange`, so Back/Forward returns to the
  previous view; repeated same-view calls are no-ops
- `SynteqUI.icons.aliases()` API and `outlined` option on `SynteqUI.icon()`
- Mobile toolbar stacking, wider table controls, stacked alert dismiss, and
  mobile `.sq-stat-strip`/grid refinements
- Selection colour, `text-size-adjust: 100%`, `100vh` fallback for `100dvh`, and
  reduced-motion-safe scrolling preserved

### Changed

- **Breaking icon markup:** icons are now Material ligature spans
  (`<span class="sq-icon sq-icon--16" aria-hidden="true">home</span>`), replacing
  inline Lucide SVGs across all examples, runtime toast/More icons and the icon
  explorer. `SynteqUI.icon()` returns Material span markup by default; custom
  registered inventories may still supply inline SVG bodies.
- Icon explorer now documents and browses Material Icons (Apache-2.0), copies
  markup / slot / Material name, and links to Google Material Icons
- `scripts/sync-icons.mjs` now regenerates the inventory from the official
  Material zip (`--zip path`) and `--check` verifies JSON/JS sync + provenance
- `scripts/audit-framework.mjs` checks Material inventory shape, viewport-fit,
  pinch-zoom, no inline `sq-icon` SVG, new required files and docs
- SKILL/DESIGN/README document the mobile/desktop behaviors, Material Icons
  migration and new APIs

## 2.8.1

Titleless section head modifier.

### Added

- `.sq-section__head--end` keeps meta text and action controls pinned to the
  trailing edge when `.sq-section__title` is omitted because the topbar/screen
  context already names the view. Same trailing position, no empty title slot.

### Changed

- SKILL documents the titleless section head pattern.

## 2.8.0

One-view-per-screen navigation and scrollable data tables with sticky headers.

### Added

- `.sq-content.sq-content--views` one-view-per-screen mode: direct `.sq-section`
  / `.sq-view` children fill the screen; only the active view is visible; the
  content column clips instead of scrolling
- `.sq-data-scroll`: generic scrollable data region for tall non-table content
  inside a view (forms, logs, overview bodies), with contained overscroll and
  the framework thin scrollbar
- `.sq-table-wrap.sq-table-wrap--scroll`: table-owned scroll region (flex fill
  or capped `max-height`) with vertical + horizontal scrolling; pair with
  `.sq-table--sticky` so `thead th` stays pinned at the top edge, below any
  fixed filter/toolbar placed above the wrapper
- `--sq-table-head-top` custom property (default `0px`) for sticky header offset
- `SynteqUI.showView(id, opts)` and `SynteqUI.initViews()`: nav clicks and
  `#hash` deep links switch views with the built-in transition; sync nav active
  state, update the hash, reset incoming scroll regions, and emit
  `sq:viewchange` (`{from,to,item}`) + `sq:navchange`
- Rapid nav clicks cancel the in-flight transition and swap immediately so two
  views never remain visible

### Changed

- `SynteqUI.scrollToSection(id)` delegates to `showView(id)` inside
  `.sq-content--views`; scroll-spy is skipped in view mode
- Sticky table headers use separate borders inside scroll wraps so the pinned
  header keeps its hairline rule; sticky cells use `--sq-canvas` with
  `background-clip: padding-box`
- SKILL documents the view-mode contract, scroll regions, sticky table header
  and new JS API rows

## 2.7.0

Icon inventory integration from Icones/Iconify + framework frontend best-practice audit.

### Added

- Offline icon inventory curated from the
  [Icones](https://icones.js.org/collection/lucide) Lucide collection (Iconify):
  `icons/synteq-icons.json` + `icons/synteq-icons.js` (189 icons, 6 categories,
  provenance, ISC license metadata, normalized SVG bodies with no runtime
  network/CDN dependency)
- `scripts/sync-icons.mjs` regenerates the inventory from Icones and supports
  `--check` for drift detection
- Runtime icon APIs: `SynteqUI.icon(name, opts)`, `SynteqUI.icons.list/get/source/collections`,
  `SynteqUI.initIcons(scope)`, `SynteqUI.registerIconInventory(data)` and
  `[data-sq-icon]` slot hydration (decorative/labeled modes, size/tint tokens,
  sanitized registration)
- `explorer/icons.html` + `explorer/icons.css` + `explorer/icons.js`: searchable
  icon inventory with category filter, size/tint previews, inline SVG / slot /
  Iconify-ID copy actions, deep links (`?icon=name`), Icones bag link and
  source/license attribution
- WOFF2 font subsets (`fonts/*.woff2`, ~14 KB each vs ~98 KB TTF) with TTF
  fallback and `unicode-range`
- `.sq-skip-link` utility, skip links on all app-shell examples, `:focus-visible`
  Highlight styling in forced-colors mode
- `scripts/audit-framework.mjs` static audit (ASCII, JS syntax, CSS tokens/vars,
  HTML landmarks/IDs/labels/headings/ARIA, external assets, inventory safety,
  version/docs drift)

### Fixed

- Accessibility (axe-core now 0 violations across all examples): moved
  `role="tablist"` from `.sq-tabs` to `.sq-tabs__list`, added accessible names
  to progressbars, valid role on status dot, removed stale ARIA on native
  checkbox switches, added sr-only `<h1>`/meta description to components
  explorer, promoted dashboard page title to `<h1>` and settings titles to
  `<h2>`, removed prohibited `aria-label` on visible status text
- `SynteqUI.init()` idempotency: guarded duplicate listeners in theme toggles,
  scroll shadow, production controls (toast/dialog/search/command/shortcut),
  gauges and stepper
- `index.html` version badge/footer updated to `2.7.0`; added Icon Inventory
  link and skip link

### Changed

- README/DESIGN/SKILL document icon inventory APIs, Icones provenance/license
  workflow, skip links, switch semantics, tablist structure and audit commands

## 2.6.0

Custom transform page-transition effect + ReInst dashboard sample with mock backend.

### Added

- `SynteqUI.transitionView(fromEl, toEl, opts)` directional page transition:
  outgoing view exits with fade + `translate3d` + `scale`, incoming view enters
  from the opposite side. Supports `forward`/`left`, `back`/`right`, `up`,
  `down`, duration/easing/distance/scale overrides, `force`, rapid-call
  superseding, and `sq:viewleave` / `sq:viewenter` events. Reduced motion swaps
  instantly.
- Page transition tokens `--sq-motion-page-distance` and
  `--sq-motion-page-scale`; `getMotionTokens()` exposes `pageDistance` and
  `pageScale`.
- New `explorer/dashboard.html` with `dashboard.css`, `dashboard.js` and
  `favicon.svg`: ReInst Windows deployment dashboard ported to Synteq 2.6 with
  standalone mock data, mock SSE install stream, page transitions on sidebar /
  `[data-goto]` / install submission, topbar accent sweep, animated recent
  rows, install target pop, checkpoint/reveal motion, table pagination/filter,
  QR/pay/buy dialogs, settings and API-key flows.

### Changed

- Table runtime: `initTables()` clears cached rows before re-scanning dynamic
  tables; `sortTable()` emits `sq:sort` (`detail.column`, `detail.direction`).
- `explorer/dashboard.html` replaces the old VPS detail dashboard with the
  ReInst sample updated to latest tokens (`--sq-text-subtle`, `--sq-canvas`,
  `--sq-font-mono`, status color tokens).

## 2.5.0

Interactive motion layer across every component + visible 5x slow-mo previews.

### Added

- Interaction tokens: `--sq-motion-lift-sm`, `--sq-motion-press-y`,
  `--sq-motion-press-scale`, `--sq-motion-press-scale-sm`,
  `--sq-motion-icon-scale`, `--sq-motion-rotate`, `--sq-motion-rotate-sm`
- Controls/dock/nav: hover lift, icon scale, active press, increased ripple
  coverage (nav/menu items, pagination, code copy, dialog/toast/alert/tag
  dismiss), copy success pop, active dock icon `sq-nav-pop`, brand tilt, More
  icon rotate, theme icon `sq-theme-icon` spin
- Forms: checkbox check-in, radio dot-in, switch spring knob, checkbox/radio
  press scale, field hover borders, invalid error fade-down, label hover color
- Overlays: tab underline scaleX + panel enter, accordion content enter, menu
  item press, dismiss icon hover rotation, token-driven entrance keyframes
- Data viz: sparkline path draw, line chart draw/area/dot fade, bar and stacked
  column grow-in with staggered delays, gauge/progress color transitions
- Tables/tree/stepper/code: table row enter stagger, pagination active pop,
  tree group enter, active stepper marker pop, code copy pop
- `SynteqUI.getMotionTokens()` returns resolved motion tokens
- Explorer motion previews run at **5x slow-mo** with explicit reveal/stagger
  replay buttons that pass `force: true` so previews stay visible under reduced
  motion

### Changed

- Reduced motion zeroes table row/bar/chart column delays, neutralises
  hover/active transforms and hover icon transforms, and skips chart draw loops
- `explorer/components.html` motion section explains reduced-motion previews;
  dashboard and explorer pick up new automatic chart/table/control motion

## 2.4.0

Custom motion layer across core CSS/JS and both examples.

### Added

- Motion primitives in `tokens.css`: `--sq-ease-out`, `--sq-ease-in`,
  `--sq-ease-spring`, `--sq-dur-slower`, `--sq-stagger-step`,
  `--sq-motion-distance`, `--sq-motion-distance-sm`, `--sq-motion-lift`,
  `--sq-motion-scale`, `--sq-motion-scale-lg`, `--sq-motion-blur`
- Entrance utilities `.sq-fade-up/down/left/right/in`, `.sq-zoom-in/out`,
  `.sq-blur-in`; attention cues `.sq-pop`, `.sq-shake`; `.sq-hover-lift`
- Scroll reveal `[data-sq-reveal="<preset>"]` + `data-sq-reveal-delay`,
  `.sq-motion-ready` / `.is-revealed` states, and preset-aware
  `data-sq-stagger="<preset>"` with `--sq-stagger-step`
- Motion engine: `SynteqUI.animate()`, `animateAll()`, `stagger()`,
  `registerMotion()`, `reveal()`, `initReveal()`, `sq:motionend` and
  `sq:reveal` events; `replayAnimation()` is now an alias for `animate()`
- Examples: preset gallery + runtime-registered `tilt-in` preset + reveal
  samples in `explorer/components.html`; reveal/stagger presets in
  `explorer/dashboard.html`

### Changed

- Stagger delays are computed from `--sq-stagger-step`; preset classes can be
  retimed per element with `--sq-motion-duration` / `--sq-motion-ease`
- Reduced motion zeroes reveal/stagger delays and hover transforms while
  user-requested replays keep a short opacity-only response

## 2.3.0

Light theme re-derived (accents C>=0.115, new surfaces); explicit ink tokens replace
`--sq-status-ink-mix`; `--sq-border-control`, `--sq-overlay`, `--sq-scrim`,
`--sq-shadow-overlay`, `--sq-skeleton-a/b` added - **custom themes must define them**;
focus ring restored on `[tabindex]` elements; `setTheme('system')`, `registerTheme`,
`getThemeMode`, `sq:themechange`; no stored value while following system; pre-paint
boot script.

### Added

- `--sq-brand-ink`, `--sq-status-{info,running,warning,error}-ink`
- `--sq-overlay`, `--sq-border-control`, `--sq-scrim`, `--sq-shadow-overlay`
- `--sq-skeleton-a`, `--sq-skeleton-b`
- Pre-paint theme boot script in all pages and shell templates
- `SynteqUI.getThemeMode()`, `SynteqUI.registerTheme()`, `sq:themechange`

### Changed

- Light theme surfaces and accent chroma re-tuned for WCAG 2.2 AA and hue separation
- Floating layers use `--sq-overlay` and the light-only `--sq-shadow-overlay`
- Form controls use the `--sq-border-control` boundary; focus rings straddle it
- `[readonly]` is no longer styled as disabled
- Theme mode `system` follows the OS live and is not persisted
- Source, styles, examples and docs are ASCII-only

### Fixed

- Flash of dark theme on first paint
- `[tabindex]` elements losing the keyboard focus ring
- Unknown theme names no longer silently coerce to dark
- Skeleton shimmer, empty-state icons, sort carets and token-driven chevrons

### Removed

- `--sq-status-ink-mix` (replaced by explicit per-theme ink tokens)
- `--sq-aside-w` (legacy, unused)
- `--sq-space-9` (unused)
- `.sq-dot--stopped` (use `.sq-dot--err`)
- `.sq-badge .sq-dot` legacy shrink shim


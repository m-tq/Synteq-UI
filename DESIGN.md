# Synteq UI - Design System Reference

> **Audience:** Humans and AI agents building with or extending the framework.
> This document is the authoritative reference for architecture, tokens, components, and rules.

---

## 1. Mission

Synteq UI is a **viewport-locked, offline-first, text-first** dashboard UI framework. It is purpose-built for operator dashboards - dense information displays where every pixel matters and page loading patterns must never interrupt the operator's view.

### Six Hard Rules

| # | Rule | Rationale |
|---|------|-----------|
| 1 | **No body scroll** | The shell matches the screen exactly. Only designated in-content regions scroll. |
| 2 | **Responsive on any screen** | Fluid type scale (`clamp`), adaptive content grid, and a sticky hideable bottom dock work from phone to ultra-wide. |
| 3 | **Simple & lightweight** | Minimal token set, flat surfaces, zero external runtime dependencies. |
| 4 | **No cards** | Visual separation comes from `1px` hairline separators only - never from background color shifts or box shadows that create card-like wrappers. Exception (2.3.0): floating layers - menu, popover, dialog, toast, tooltip, dock drop-up - may use `--sq-shadow-overlay`, which is `none` in dark. In-flow content never carries a shadow. |
| 5 | **Lightweight motion** | Press + ripple feedback, custom motion presets (CSS + WAAPI), scroll reveal, stagger, header line loading, smooth gauge fills, pulse indicators. Ambient motion is auto-disabled via `prefers-reduced-motion`; essential loading indicators keep moving. |
| 6 | **Material icons** | Every button and button-style link carries a mini Google Material Icons glyph from the self-hosted 4.0.0 font (`fonts/MaterialIcons-Regular.ttf`, Apache-2.0). Ghost buttons tint both the icon and the label by intent: danger/error, warning, info, brand, or success. No external icon CDNs. |

---

## 2. Architecture

### Flat Surface Model

Synteq UI uses a single flat canvas instead of a multi-tier tonal elevation model. There is a **single canvas surface** (`--sq-canvas`). Nothing sits "above" or "below" it in a tonal sense.

**Visual hierarchy is expressed through:**
- Typography weight (`--sq-fw-regular` -> `--sq-fw-semibold`) and size (`--sq-text-xs` -> `--sq-text-3xl`)
- Hairline `1px` separators (`--sq-line`, `--sq-line-strong`, `--sq-line-accent`)
- Subtle hover/inset surface states (`--sq-hover`, `--sq-inset`) for interactive affordance only - never as permanent background shifts to imply depth

**Never expressed through:**
- Card-style `background` blocks
- `box-shadow` elevation layers in flow (exception: floating layers use `--sq-shadow-overlay`, `none` in dark)
- Tonal surface tiers (raised / strong / muted hierarchy)

### Design Evolution

| | Legacy | Current |
|---|---|---|
| Surface hierarchy | 5-tier tonal elevation | Single flat canvas |
| Visual separation | Tonal card backgrounds | `1px` hairline separators only |
| Navigation | Fixed left sidebar | Sticky bottom dock with icon labels and hide/show motion |
| Page scroll | `min-height: 100%` | `height: 100dvh; overflow: hidden` - only `.sq-content` scrolls |
| Gauge | 86-tick discrete bar | Continuous smooth fill bar |
| Network chart | 48-bar histogram (112px) | Dual-segment bars (72px) + axis-labelled line/area and stacked columns |
| Tables | Static markup | Sortable, selectable, filterable, paginated module |
| Motion | Transition-only | Press + ripple, custom motion presets (CSS + WAAPI), scroll reveal + stagger + shimmer + IntersectionObserver |


---

## 3. Token Reference

### 3.1 Typography

| Token | Value | Notes |
|-------|-------|-------|
| `--sq-font-sans` | `'Google Sans Code', 'DM Sans', system-ui, -apple-system, sans-serif` | Primary UI font - self-hosted |
| `--sq-font-mono` | `'Google Sans Code', 'JetBrains Mono', ui-monospace, monospace` | Used for numeric values, hostnames, kbd pills |

#### Type Scale

Values are rem tokens (`html { font-size: 100% }`) so user font preferences scale
the UI. Phone widths (`<=720px`) bump the reading scale one step. Minimum is 11px.

| Token | Desktop | `<=720px` | Usage |
|-------|---------|-----------|-------|
| `--sq-text-xs` | `0.6875rem` (11px) | `0.75rem` (12px) | Section titles, labels, badges, legend |
| `--sq-text-sm` | `0.75rem` (12px) | `0.8125rem` (13px) | Secondary metadata, button text, kbd |
| `--sq-text-md` | `0.8125rem` (13px) | `0.875rem` (14px) | Body text, nav items, KV rows (base size) |
| `--sq-text-lg` | `0.9375rem` (15px) | `1rem` (16px) | Screen title `h1`, sidebar brand name |
| `--sq-text-xl` | `1.125rem` (18px) | `1.25rem` (20px) | Mid-emphasis values; stat fallback at `<=720px` |
| `--sq-text-2xl` | `clamp(1.375rem, 2.4vw, 1.75rem)` | same | Stat block primary values |
| `--sq-text-3xl` | `clamp(1.625rem, 3.2vw, 2.125rem)` | same | Hero metrics, large stat displays |

#### Font Weights & Line Heights

| Token | Value | Usage |
|-------|-------|-------|
| `--sq-fw-regular` | `400` | Body text, subtle labels |
| `--sq-fw-medium` | `500` | Stat values, button text, active menu items |
| `--sq-fw-semibold` | `600` | Section titles, brand name |
| `--sq-leading-tight` | `1.2` | Large type (`2xl`, `3xl`) |
| `--sq-leading-base` | `1.5` | Body text |

---

### 3.2 Spacing

4px base grid. Eight steps.

| Token | Value |
|-------|-------|
| `--sq-space-1` | `4px` |
| `--sq-space-2` | `8px` |
| `--sq-space-3` | `12px` |
| `--sq-space-4` | `16px` |
| `--sq-space-5` | `20px` |
| `--sq-space-6` | `24px` |
| `--sq-space-7` | `32px` |
| `--sq-space-8` | `40px` |

---

### 3.3 Radius

Three tiers only - Synteq UI favors near-flat surfaces.

| Token | Value | Applied To |
|-------|-------|-----------|
| `--sq-radius-micro` | `2px` | Badges, status dots, chart bar caps, avatar, kbd pills |
| `--sq-radius-control` | `5px` | Buttons, inputs, segmented bar, nav items, dock toggle |
| `--sq-radius-pill` | `999px` | Status dots, range track, switches, compact pills |

---

### 3.4 Motion

Custom motion primitives: easing curves, five duration steps, stagger step and
preset distances/scales/blur.

| Token | Value | Usage |
|-------|-------|-------|
| `--sq-ease` | `cubic-bezier(0.16, 1, 0.3, 1)` | Default transitions and entrance presets |
| `--sq-ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Decelerating exits and reveals |
| `--sq-ease-in` | `cubic-bezier(0.7, 0, 0.84, 0)` | Accelerating dismissals |
| `--sq-ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | `pop` attention preset and custom spring motions |
| `--sq-dur-instant` | `120ms` | Hover color/bg swaps, reduced-motion replays |
| `--sq-dur-fast` | `180ms` | Topbar border transition, icon swaps, scrim fade |
| `--sq-dur-normal` | `280ms` | Entrance presets, sidebar grid transition, theme switch |
| `--sq-dur-slow` | `420ms` | Gauge fill bar, shake, data-driving transitions |
| `--sq-dur-slower` | `720ms` | Pulse preset and slow ambient cues |
| `--sq-stagger-step` | `60ms` | Delay multiplier per staggered child |
| `--sq-motion-distance` | `8px` | Fade preset travel distance |
| `--sq-motion-distance-sm` | `4px` | Shake travel and micro offsets |
| `--sq-motion-lift` | `-2px` | `.sq-hover-lift` hover translate |
| `--sq-motion-lift-sm` | `-1px` | Control, nav item and pagination hover lift |
| `--sq-motion-press-y` | `1px` | Active press downward travel |
| `--sq-motion-press-scale` | `0.97` | Control press scale |
| `--sq-motion-press-scale-sm` | `0.92` | Small icon/control press scale and toast exit |
| `--sq-motion-icon-scale` | `1.08` | Icon glyph hover scale |
| `--sq-motion-rotate` | `90deg` | Dismiss icon hover rotation and More toggle |
| `--sq-motion-rotate-sm` | `16deg` | Theme toggle hover rotation |
| `--sq-motion-scale` | `0.96` | Zoom-in start scale |
| `--sq-motion-scale-lg` | `1.04` | Zoom-out start scale and pop peak |
| `--sq-motion-blur` | `6px` | Blur-in start blur |
| `--sq-motion-page-distance` | `28px` | Page/view transition travel distance |
| `--sq-motion-page-scale` | `0.985` | Page/view transition start/end scale |

---

### 3.5 Layout Shell

| Token | Value | Controls |
|-------|-------|---------|
| `--sq-topbar-h` | `52px` | Topbar row height; `56px` at `<=720px`, `52px` at `<=380px`, `48px` in short landscape |
| `--sq-bottomnav-h` | `60px` | Sticky bottom dock height; `64px` at `<=720px`, `52px` in short landscape |
| `--sq-content-max` | `1200px` | Max width of the centred content column (every `.sq-section`) |
| `--sq-content-wide` | `1440px` | Opt-in `.sq-content--wide` column width |
| `--sq-content-pad` | `clamp(16px, 4vw, 32px)` | Shared side padding for topbar, dock and content |
| `--sq-nav-item-w` | `80px` | Minimum dock item width - drives the drag/More overflow threshold |
| `--sq-line-h` | `1px` | Standard hairline separator weight |
| `--sq-line-h-strong` | `1px` | Emphasized separator (same physical weight, different color) |
| `--sq-z-sticky` | `10` | Sticky headers/loaders inside content |
| `--sq-z-dock` | `40` | Bottom dock and its integrated toggle |
| `--sq-z-dropdown` | `60` | Menus and drop-ups |
| `--sq-z-popover` | `70` | Popovers and fallback toast/tip layer |
| `--sq-z-skip` | `1000` | Skip link |

---

### 3.6 Color Tokens

Color tokens are defined in `theme-dark.css` (default) and `theme-light.css`. They are **never** in `tokens.css`.

Switch themes via `data-theme="dark"` or `data-theme="light"` on `<html>`.

#### Surface & Text

| Token | Dark | Light | Role |
|-------|------|-------|------|
| `--sq-canvas` | `#101115` | `#fafafc` | Main app background |
| `--sq-sidebar` | `#0c0d11` | `#ffffff` | Sidebar / nav background |
| `--sq-hover` | `#1a1c23` | `#e3e3eb` | Interactive hover / active surface state |
| `--sq-inset` | `#16171d` | `#ececf3` | Inset rows, text inputs, gauge track background |
| `--sq-overlay` | `#101115` | `#ffffff` | Floating layer surface (menu, popover, dialog, toast, tip) |
| `--sq-text` | `#e8e8ea` | `#34353d` | Body text, labels |
| `--sq-text-strong` | `#f5f5f8` | `#101115` | High-emphasis: values, hostnames, active state |
| `--sq-text-subtle` | `#9799a4` | `#5d5d69` | Metadata, units, timestamps, muted labels |
| `--sq-text-on-accent` | `#101115` | `#f7f7fa` | Text placed on brand/accent surfaces |
| `--sq-text-on-solid` | `#101115` | `#ffffff` | Ink for **solid** accent/status fills (tips, brand button, brand mark, checked controls) |

#### Line Separators

| Token | Dark | Light | Role |
|-------|------|-------|------|
| `--sq-line` | `#25262f` | `#dddde6` | Default hairline (section borders, KV rows, sidebar edge) |
| `--sq-line-strong` | `#353742` | `#c3c4d0` | Emphasized separator (`.sq-rule--strong`, scrollbar thumb) |
| `--sq-line-accent` | `#335749` | `#afd1c4` | Brand-tinted separator (accent-edge rules) |
| `--sq-border-control` | `#666672` | `#81818d` | Control boundary - WCAG 1.4.11 >= 3:1 on canvas/hover/inset |

#### Brand & Status

| Token | Dark | Light | Role |
|-------|------|-------|------|
| `--sq-brand` | `#77d9a8` | `#007143` | Primary accent - active icons, brand button, sparkline |
| `--sq-status-info` | `#89b4f8` | `#2760b7` | Informational / pending / neutral notice |
| `--sq-status-running` | `#77d9a8` | `#007143` | Running / healthy / delta up |
| `--sq-status-warning` | `#fcab76` | `#9a4d04` | Degraded / warning |
| `--sq-status-error` | `#ff8bca` | `#b2237d` | Error / stopped / delta down |
| `--sq-accent-purple` | `#c48afa` | `#8145b2` | Fifth chart series / soft violet accent |

#### Status Ink

Each theme owns explicit ink tokens for text on tonal surfaces. This replaces the
former theme-blind 60 % mix, so a hue stays recognisable while clearing AA.

| Token | Dark | Light | Role |
|-------|------|-------|------|
| `--sq-brand-ink` | `#a9e4c8` | `#00491e` | Label on brand tint |
| `--sq-status-info-ink` | `#b4cef8` | `#00398d` | Label on info tint |
| `--sq-status-running-ink` | `#a9e4c8` | `#00491e` | Label on success/running tint |
| `--sq-status-warning-ink` | `#f9c9aa` | `#702600` | Label on warning tint |
| `--sq-status-error-ink` | `#fbb5dc` | `#79004d` | Label on error tint |

Tonal backgrounds stay at `10-26 %` of the status colour; ink tokens are verified
at every used percentage over canvas, hover and overlay by `scripts/audit-contrast.mjs`.

#### Floating Layers & Skeleton

| Token | Dark | Light | Role |
|-------|------|-------|------|
| `--sq-scrim` | `rgb(16 17 21 / 0.75)` | `rgb(16 17 21 / 0.42)` | Dialog backdrop |
| `--sq-shadow-overlay` | `none` | `0 1px 2px rgb(16 17 21 / 0.06), 0 8px 24px rgb(16 17 21 / 0.12)` | Floating layers only |
| `--sq-skeleton-a` | `#16171d` | `#e3e3eb` | Skeleton shimmer start/end |
| `--sq-skeleton-b` | `#1a1c23` | `#f4f4f8` | Skeleton shimmer midpoint |
#### Telemetry & Chart

| Token | Dark | Light | Role |
|-------|------|-------|------|
| `--sq-tel-in` | `#77d9a8` | `#335749` | Inbound traffic / receive series |
| `--sq-tel-out` | `#ff8bca` | `#623c55` | Outbound traffic / transmit series |
| `--sq-track` | `#1b1c23` | `#e6e5ec` | Gauge empty track background |
| `--sq-glyph` | `#9a9ca6` | `#676875` | Theme-toggle icon color |

---

## 3.7 Utility Layer (Tailwind Fundamentals)

`scripts/build-utilities.mjs` is a zero-dependency, JIT-style compiler. It scans
`index.html`, `explorer/` and `templates/` (HTML `class` attributes plus JS
class-bearing contexts: `class="..."`, `classList.add/remove/toggle(...)`,
`className = ...`, `setAttribute('class', ...)`) and writes **only used
utilities** to `css/synteq-utilities.min.css` (single minified line). Build with
`node scripts/build-utilities.mjs`; verify drift with `--check`.

- **Token-backed values:** spacing (`p-4` -> `--sq-space-4`), type scale
  (`text-sm` -> `--sq-text-sm`), palette (`bg-canvas`, `text-strong`, `border-line`),
  brand/status colors with `/opacity` (`bg-brand/16`), radii (`rounded-control`).
- **Families:** display/flex/grid/alignment/gap, sizing/inset/z-index/overflow,
  spacing and negative margins, typography, backgrounds, borders, opacity,
  transitions, state and responsive variants.
- **Variants:** `hover:`, `focus:`, `focus-visible:`, `active:`, `disabled:`
  and mobile-first `sm:` (480px), `md:` (721px), `lg:` (1080px), `xl:` (1280px).
- **Arbitrary values:** bracket syntax with `_` as space, e.g.
  `grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]`.
- **No base dump:** only utilities found in scanned sources are emitted;
  unused utilities cost zero bytes. Generated CSS is never hand-edited and is
  always minified.
- The utility layer is optional - load `css/synteq-utilities.min.css` after
  `css/synteq-ui.css` (or `synteq-ui.min.css`) when a page uses utility classes.
- **Icon integrity:** every static `.sq-icon` ligature name and `icon:` data
  value must be a canonical Material name in `icons/synteq-icons.json`
  (`launch`, `insights`, `sync`, ...). Legacy aliases are only valid in
  runtime-resolved slots (`data-sq-icon`, `SynteqUI.icon(...)`).
  `scripts/audit-framework.mjs` fails on missing names so every glyph renders.
- **Dock corners:** `.sq-aside__brand` / `.sq-aside__footer` hug content + inline
  padding (no fixed width) and centre their icon/text vertically; the collapsed
  dock toggle is a square with `--sq-radius-control` (never a circle/pill).
- **Component-level scrolling:** main screens never scroll. `.sq-content--views`
  clips; put overflow on the specific block that needs it (`.sq-panel-scroll`,
  `.sq-log--scroll`, `.sq-table-wrap--scroll`). Never wrap a whole app view in
  `.sq-data-scroll` or `.sq-section--scroll`; every page with `.sq-content--views` is checked by `scripts/audit-framework.mjs`.
- **Breathing room:** sections use a 20px gap and 24px block padding on desktop
  (16px gap / 20px padding on mobile); view sections use 20px desktop / 16px
  mobile padding. Form fields use an 8px gap, compact table rows 6px vertical
  padding, mobile table-card preview/field rows 12px vertical padding, and
  `.sq-panel-scroll` 8px end padding with a stable gutter. One tag may carry only
  one `class` attribute - duplicates silently drop classes and are rejected by
  `scripts/audit-framework.mjs`.

---

## 4. File Map

```
synteq-ui/
|-- css/
|   |-- fonts.css                 - @font-face declarations for self-hosted Google Sans Code + Material Icons
|   |-- print.css                 - print stylesheet (releases viewport lock, hides chrome/overlays)
|   |-- tokens.css                - all structural tokens: type, spacing, radius, motion, layout shell, safe areas, touch
|   |-- theme-dark.css            - dark palette color tokens (default theme)
|   |-- theme-light.css           - light palette color tokens
|   |-- base.css                  - viewport lock, scroll reset, focus ring, element reset, typography utils
|   |-- synteq-ui.css             - master @import bundle (single <link> for consumers)
|   |-- home.css                  - minified homepage-only glue (tokens + aligned breakpoints)
|   `-- components/
|       |-- icons.css             - Material Icons glyph sizing (.sq-icon, 12-32px), outlined modifier, tint modifiers, `data-sq-icon` slot
|       |-- shell.css             - viewport-locked grid (.sq-app), safe-area padding, dock collapse, content scroll region
|       |-- sidebar.css           - sticky bottom dock / mobile tab bar, Menu/More drop-up, integrated dock toggle, brand/account controls
|       |-- topbar.css            - topbar layout, breadcrumb, search, icon buttons, loading line
|       |-- content.css           - section separators, section head, layout grids (.sq-grid), stat strip, .sq-content--views + component .sq-panel-scroll
|       |-- data.css              - stat blocks, KV rows, slim gauges, sparklines, bar chart, legend, status dots
|       |-- controls.css          - buttons (all variants incl. info/warn), segmented bar, badges, kbd pill, avatar
|       |-- forms.css             - field wrapper, inputs, textarea, select, checkbox, radio, switch, range
|       |-- overlays.css          - tabs, accordion, menu, popover, dialog (centred desktop / bottom sheet mobile), command palette, toast
|       |-- feedback.css          - alert, progress, spinner, breadcrumb, empty state, skeleton, tag
|       |-- tables.css            - toolbar, sortable headers, row selection, pagination, scrollable wrap + sticky head + mobile card list
|       |-- charts.css            - line/area chart, stacked bars, hover tooltip, chart legend
|       |-- tree.css              - expand/collapse hierarchy (three levels)
|       |-- stepper.css           - vertical progress indicator / timeline
|       |-- code.css              - syntax-free code surface with gutter and copy button
|       |-- framework.css         - density control, forced-colors, 44px touch targets, mobile 16px form text
|       `-- motion.css            - custom motion presets, ripple, scroll reveal, stagger, attention cues, hover lift
|-- js/
|   `-- synteq-ui.js              - zero-dependency runtime: theme, dock, views + history, scroll-spy, toast, command palette,
|                                   tables, tree, stepper, code blocks, form drafts, motion, icon APIs, data helpers
|-- icons/
|   |-- synteq-icons.json         - canonical inventory manifest (Google Material Design Icons 4.0.0, Apache-2.0, aliases)
|   |-- synteq-icons.js           - generated offline browser module (load before synteq-ui.js)
|   `-- MATERIAL_ICONS_LICENSE.txt - Apache-2.0 license from the Material Icons archive
|-- fonts/
|   |-- GoogleSansCode-*.woff2    - subset WOFF2 (weights 400/500/600, ~14 KB each, SIL OFL)
|   |-- GoogleSansCode-*.ttf      - full TTF fallback (SIL OFL)
|   |-- MaterialIcons-Regular.ttf - Material Icons filled ligature font (Apache-2.0)
|   `-- MaterialIconsOutlined-Regular.otf - Material Icons outlined face (Apache-2.0)
|   |-- synteq-utilities.min.css - generated Tailwind-style utilities (used classes only, minified)
|-- scripts/
|   |-- audit-contrast.mjs        - token contrast verifier
|   |-- audit-framework.mjs       - static best-practice + mobile audit
|   |-- build-css.mjs             - optional zero-dependency minified CSS bundle
|   |-- build-utilities.mjs       - JIT utility scanner/compiler -> minified CSS
|   |-- sync-icons.mjs            - Material Design Icons 4.0.0 inventory sync + --check
|   `-- visual-check.mjs          - optional layout/screenshot check
|-- explorer/
|   |-- icons.html                - searchable Material Icons inventory explorer (Material Icons)
|   |-- icons.css                 - icon inventory page styles
|   |-- icons.js                  - inventory filter/dialog/copy logic
|   |-- favicon.svg               - demo favicon
|   `-- components.html           - dedicated component explorer (single source of truth)
`-- templates/
    |-- dashboard.html            - working mock-data operations dashboard template
    |-- dashboard.css             - tiny minified template-specific glue
    `-- dashboard.js              - mock data, charts, tables, stream, dialogs and toasts
```

`index.html` is the dedicated homepage, `explorer/components.html` the dedicated
component explorer, and `templates/dashboard.html` the separate dashboard
template.

---

## 5. Component Anatomy

### 5.1 App Shell

The shell is a CSS Grid that locks to the viewport. It never allows body scroll.

```
.sq-app
|-- .sq-aside          <- grid-area: aside
|-- .sq-topbar         <- grid-area: topbar
`-- .sq-main           <- grid-area: main
    `-- .sq-content    <- the only scrollable surface
```

| Class | Purpose |
|-------|---------|
| `.sq-app` | Root grid container. `height: 100dvh; overflow: hidden`. Dock and content occupy dedicated grid rows. |
| `.sq-app.nav-collapsed` | Sets dock row to zero and slides navigation away with a CSS grid transition. |
| `.sq-aside` | Sticky bottom dock. `min-width: 0`, `overflow: visible` so the More drop-up can escape upward. |
| `.sq-topbar` | Header row. Hairline `border-bottom`. `.is-scrolled` strengthens the border colour after 4px of content scroll. |
| `.sq-main` | Remaining canvas. `overflow: hidden`, `display: flex`. Never scrolls itself. |
| `.sq-content` | **The only default vertical scroll region**. Padded, flex column with `gap: --sq-space-7` between sections. |

---

### 5.2 Sidebar Nav

| Class | Purpose |
|-------|---------|
| `.sq-aside__brand` | Brand block at the dock's left corner. `width: auto` (hugs icon + name + inline padding, no fixed width); icon and label are centred vertically and horizontally against the dock row. |
| `.sq-aside__brand-mark` | 20x20 brand icon square (brand color background, `--sq-radius-micro`). |
| `.sq-aside__footer` | Account block at the dock's right corner. `width: auto` (hugs avatar + name/email + inline padding, no fixed width); content is centred vertically and horizontally. |
| `.sq-user` / `__info` / `__name` / `__email` | Account cluster inside `.sq-aside__footer`; icon + text stack stay vertically centred against the wrapper. |
| `.sq-nav` | Horizontal dock navigation. `flex: 1`, safe-centred while items fit, drag-scrollable / wheel-scrollable once they overflow. |
| `.sq-nav__group-label` | **Not rendered in the dock** (`display: none`). Use icon + label items only. |
| `.sq-nav__item` | Navigation link. `min-width: var(--sq-nav-item-w)`, min height 44px. `border-radius: --sq-radius-control`. |
| `.sq-nav__item--active` | Active page state. Colour-only treatment: `--sq-brand` text and icon, `--sq-fw-semibold`, no pill, underline or inset bar. |
| `.sq-nav__badge` | Absolute counter badge in the item's top-right corner, tabular nums, `--sq-text-subtle`. |
| `.sq-nav__more` | Injected by the runtime when items overflow. Opens the drop-up. Hidden (and removed from the tab order) otherwise. |
| `.sq-nav__menu` | Drop-up panel anchored above the dock, listing every off-screen destination. `.sq-nav__menu-item` mirrors the item styling. |
| `.sq-aside__footer` | Trailing user row. `border-left: 1px solid --sq-line`. Contains `.sq-avatar`, username, status dot. |

---

### 5.3 Topbar

| Class | Purpose |
|-------|---------|
| `.sq-dock-toggle` | **The one dock show/hide handle** - sits at the bottom dock's right edge, not in the topbar. Wire with `data-sq-dock-toggle`. Open: edge handle with chevron-down; collapsed: floating square with slight radius (`--sq-radius-control`, never a circle/pill) and chevron-up. |
| `.sq-topbar__left` | Left cluster: breadcrumb + page title. `flex: 1`, `min-width: 0`. |
| `.sq-topbar__crumb` | Breadcrumb link. `--sq-text-sm`, `--sq-text-subtle`. Hidden at `<=380px`. |
| `.sq-topbar__sep` | Breadcrumb separator glyph (e.g. `/`). `opacity: 0.35`. Hidden at `<=380px`. |
| `.sq-topbar__title` | Current page name. `--sq-text-md`, `--sq-fw-medium`, `--sq-text-strong`. Ellipsis overflow. |
| `.sq-topbar__right` | Right cluster: search trigger, icon buttons. `flex-shrink: 0`. |
| `.sq-search` | Command palette / search trigger button. `--sq-inset` background, `--sq-radius-control`, `height: 32px`. |
| `.sq-iconbtn` | Generic icon-only button (32x32). `--sq-radius-control`. **Always requires `aria-label`**. |
| `.sq-theme-toggle` | Theme toggle variant of `.sq-iconbtn`. Wire with `data-sq-toggle-theme`. CSS swaps `.sq-icon--sun` and `.sq-icon--moon` by `data-theme` attribute. |

---

### 5.4 Sections & Separators

The **only** structural separator in Synteq UI is the `border-top` on `.sq-section`.

| Class | Purpose |
|-------|---------|
| `.sq-section` | Content block. `border-top: 1px solid --sq-line`. `padding-top: --sq-space-6`. |
| `.sq-section:first-child` | Removes `border-top` and `padding-top` - no separator before the first block. |
| `.sq-section__head` | Flex row: section title (left) + meta/action (right). **No `border-bottom`** - intentional. |
| `.sq-section__title` | Section heading (`<h2>`), label text. `--sq-text-xs`, `--sq-fw-semibold`, uppercase, `--sq-text-subtle`. |
| `.sq-section__meta` | Trailing info (e.g. "updated 5s ago"). `--sq-text-xs`, `--sq-text-subtle`, tabular nums. |
| `.sq-rule` | Explicit opt-in `<hr>` separator. Not auto-applied anywhere. |
| `.sq-rule--strong` | `.sq-rule` with `--sq-line-strong` color. |
| `.sq-rule--dashed` | `.sq-rule` with `border-top-style: dashed`. |

Layout helpers inside sections:

| Class | Columns |
|-------|---------|
| `.sq-grid` | Base grid with `gap: --sq-space-5` |
| `.sq-grid--2` | `repeat(2, 1fr)` -> collapses to `1fr` at `<=720px` |
| `.sq-grid--3` | `repeat(3, 1fr)` -> 2 columns at `<=1079px`, collapses to `1fr` at `<=720px` |
| `.sq-grid--auto` | `1.4fr 1fr` (content + sidebar panel) -> collapses at `<=720px` |
| `.sq-stat-strip` | Flex-wrap row of stat blocks. Gap only - no vertical dividers. |

---

### 5.5 Data Visualization

All data components are text-first. No canvas, no third-party charting library.

#### Stat Block

| Class | Purpose |
|-------|---------|
| `.sq-stat` | Flex column wrapper. `gap: --sq-space-1`. |
| `.sq-stat__label` | Metric name. `--sq-text-xs`, uppercase, `--sq-text-subtle`. |
| `.sq-stat__value` | Primary number. `--sq-text-2xl`, `--sq-fw-medium`, `--sq-text-strong`, tabular nums. |
| `.sq-unit` | Unit suffix inside `.sq-stat__value`. `--sq-text-md`, `--sq-text-subtle`, `--sq-fw-regular`. |
| `.sq-stat__delta` | Change indicator. `.sq-stat__delta--up` -> green. `.sq-stat__delta--down` -> pink. |

#### Key-Value Rows

| Class | Purpose |
|-------|---------|
| `.sq-kv` | Flex column container. No outer border. |
| `.sq-kv__row` | One property row. `border-top: 1px solid --sq-line`. First child gets no border. |
| `.sq-kv__label` | Property name. `--sq-text-subtle`. |
| `.sq-kv__value` | Property value. `--sq-text-strong`, tabular nums, right-aligned. |

#### Slim Gauge

| Class | Purpose |
|-------|---------|
| `.sq-gauge` | Flex column container. Pair with `data-sq-gauge="0-100"` for auto-init. Add `role="progressbar"` with ARIA attrs. |
| `.sq-gauge__track` | `6px` tall track bar. Background: `--sq-track`. `overflow: hidden`. |
| `.sq-gauge__fill` | Absolute fill bar. Width driven by JS (`SynteqUI.renderGauge`). Transitions via `--sq-dur-slow`. |
| `.sq-gauge__fill--ok` | Green fill (`< 75%`, auto-applied by JS). |
| `.sq-gauge__fill--warn` | Brown fill (`75-89%`). |
| `.sq-gauge__fill--err` | Pink fill (`>= 90%`). |
| `.sq-gauge__fill--brand` | Brand-color fill - request it explicitly: `renderGauge(fill, 100, { kind: 'brand' })`. |
| `.sq-gauge__fill` + `{ kind: 'neutral' }` | No state colour (inherits `--sq-text-strong`). |

#### Bar Chart

| Class | Purpose |
|-------|---------|
| `.sq-bars` | Grid container. Column count driven by `--sq-bars-cols` CSS var. Height 72px. |
| `.sq-bars__col` | One time-sample column. `flex-direction: column-reverse`, top radius, clipped so both series touch seamlessly. |
| `.sq-bars__seg` | One data segment within a column. No radius of its own, so series join without a seam. |
| `.sq-bars__seg--in` | Inbound segment. Color: `--sq-tel-in`. |
| `.sq-bars__seg--out` | Outbound segment. Color: `--sq-tel-out`, `opacity: 0.55` (full on hover). |
| `.sq-bars__col--pad` | Empty leading column injected by `renderBars({ minCols })`; holds the geometry, carries no data. |
| `.sq-bars[data-sq-bars-empty]` | Set when the series is empty (styled at 35 % opacity) so the caller can show a hint. |

#### Sparkline

| Class | Purpose |
|-------|---------|
| `.sq-spark` | SVG element wrapper. `display: block`, `height: 40px`. |
| `.sq-spark__line` | `<polyline>` path. `stroke: --sq-brand`, `stroke-width: 1.5`. |
| `.sq-spark__area` | `<polygon>` fill. `fill: --sq-brand`, `opacity: 0.12`. |
| `.sq-spark__dot` | `<circle>` at latest data point. |
| `.sq-spark--tall` | `--sq-spark-h: 56px` (default 40px). Override the height on any instance with `style="--sq-spark-h:64px"`. |
| `.sq-spark[data-sq-spark-empty]` | Set by `renderSparkline()` when fewer than 2 samples exist; the path is cleared so stale data never lingers. |
| `.sq-spark--out` | Modifier: switches all colors to `--sq-tel-out` palette. |

#### Status Dot

| Class | Colour | Use for |
|---|---|---|
| `.sq-dot` | `--sq-status-running` (default) | online / healthy |
| `.sq-dot--ok` | `--sq-status-running` | explicit healthy alias |
| `.sq-dot--warn` | `--sq-status-warning` | degraded, syncing |
| `.sq-dot--err` | `--sq-status-error` | down, failing |
| `.sq-dot--idle` | `--sq-text-subtle` | unknown, connecting |
| `.sq-dot--reboot` | `--sq-status-warning` + pulse | restarting |

**One signal per state - dot + text OR badge + text, never both.** A state is
rendered either as a dot with a label (`.sq-status` = `.sq-dot*` + text) or as a
coloured badge with the label (`.sq-badge--ok|warn|err`). Do not nest a `.sq-dot`
inside a `.sq-badge`: the dot and the badge tint say the same thing twice.

#### Data Table

| Class | Purpose |
|---|---|
| `.sq-table-wrap` | Horizontal scroll wrapper with a thin scrollbar. Use it whenever rows can exceed the content width. |
| `.sq-table` | `border-collapse`, `--sq-text-sm`, tabular numbers. `th` = uppercase micro label with a bottom hairline; `td` = hairline top border; rows hover with `--sq-hover`. |
| `.sq-table__num` | Right-aligned mono cell (counts, epochs, byte values). |
| `.sq-table__mono` | Mono cell, default alignment (addresses, hashes). |
| `.sq-table__mute` | Quiet metadata cell. |
| `.sq-table tr.is-stale` / `td.is-stale` | Dim a cached/stale row without hiding it. |
| `.sq-table--fixed` | `table-layout: fixed` for equal-width columns. |

Tables are text-first: no zebra striping, no header background, no outer border -
only the hairlines the framework already uses.

#### Log Viewer

| Class | Purpose |
|---|---|
| `.sq-log` | Flex column, mono 11 px / 1.55. |
| `.sq-log--scroll` | `max-height: var(--sq-log-h, 420px)`, thin scrollbar, `overscroll-behavior: contain`. |
| `.sq-log--bordered` | Hairline top and bottom separators. |
| `.sq-log__row` | One line: timestamp - level - component - message, with a 2 px transparent left rail. |
| `.sq-log__row--warn` / `--error` | Brown / pink left rail; the error row also tints the background. |
| `.sq-log__ts` | Mono timestamp, `--sq-text-subtle`, tabular nums. |
| `.sq-log__level` + `--warn` / `--error` / `--fatal` | Fixed-width level label; colour follows severity. |
| `.sq-log__comp` | Brand-coloured component tag, truncated with ellipsis. |
| `.sq-log__msg` | Message body, `overflow-wrap: anywhere` so long frames never overflow. |
| `.sq-log__empty` | Centered "waiting for stream" placeholder (sans-serif, `--sq-text-xs`). |

Responsive: component tag hidden at `<=720px`, timestamp hidden at `<=380px`.

---

### 5.6 Form Controls

Synteq UI restyles native HTML form elements to match the flat-surface model. All controls use `--sq-inset` background, `--sq-radius-control` (or `--sq-radius-micro` for checkboxes), and `--sq-border-control` boundaries that turn brand-colored on focus.

#### Field Wrapper

| Class | Purpose |
|-------|---------|
| `.sq-field` | Flex column container. `gap: var(--sq-field-gap)`. Groups label + input + hint/error. |
| `.sq-field__label` | Label text. `--sq-text-sm`, `--sq-fw-medium`, `--sq-text-strong`. |
| `.sq-field__label--required` | Adds pink asterisk via `::after`. |
| `.sq-field__hint` | Helper text below input. `--sq-text-xs`, `--sq-text-subtle`. Always visible unless field is invalid. |
| `.sq-field__error` | Error message. `--sq-text-xs`, `--sq-status-error`. Hidden by default, shown when `.sq-field--invalid` applied. |
| `.sq-field--invalid` | State class. Shows error, adds pink border to input. Wire with `[aria-invalid="true"]` on the input. |

#### Text Inputs

| Class | Element | Notes |
|-------|---------|-------|
| `.sq-input` | `<input type="text|email|password|number|tel|url">` | Height `--sq-input-h` (32px). Visible `--sq-border-control` boundary -> brand on focus. Pink border when `[aria-invalid="true"]`. |
| `.sq-textarea` | `<textarea>` | Min-height 2.5x input height. Vertical resize allowed. Same focus/invalid states as input. |
| `.sq-select` | `<select>` | Native dropdown with custom SVG arrow (data-uri). Arrow color switches per theme. Same states as input. |

#### Checkbox & Radio

| Class | Element | Notes |
|-------|---------|-------|
| `.sq-checkbox` | `<input type="checkbox">` | 16x16 px (20x20 on touch). `appearance: none`, custom checkmark via `::after` when `:checked`. Background -> brand when checked. |
| `.sq-checkbox-label` | `<label>` wrapper | Flex row, gap, cursor pointer. Dims when checkbox disabled. |
| `.sq-radio` | `<input type="radio">` | Circular variant. 6x6 px inner dot via `::after` when `:checked`. |
| `.sq-radio-label` | `<label>` wrapper | Same pattern as checkbox-label. |
| `.sq-radio-group` | Container for radio set | Flex column, gap. Add `role="radiogroup"` + `aria-label`. |

#### Switch

| Class | Element | Notes |
|-------|---------|-------|
| `.sq-switch` | `<input type="checkbox">` styled as toggle | 36x20 px track (44x24 on touch). Sliding dot via `::after`, translateX(16px) when checked. Brand bg when checked. Add `role="switch"`; checked state comes from the native checkbox (do not add stale `aria-checked`). |
| `.sq-switch-label` | `<label>` wrapper | Flex row, gap, pointer. |

#### Input Group

| Class | Purpose |
|-------|---------|
| `.sq-input-group` | Flex row wrapper. Single outer border + `--sq-inset` background. Focus-within -> brand border. |
| `.sq-input-group .sq-input` | Input inside group. No border, transparent bg, flex:1. |
| `.sq-input-group__affix` | Prefix or suffix text/icon. Hairline separator between segments. First-child gets right border, others get left border. |

#### Range Slider

| Class | Purpose |
|-------|---------|
| `.sq-range` | `<input type="range">`. Track height 6px, `--sq-track` bg, pill radius. Custom thumb: 16x16 circle, `--sq-brand`, hover scale 1.15x. Vendor prefixes for `::-webkit-slider-thumb` and `::-moz-range-thumb`. |
| `.sq-range-label` | Wrapper with label + value display above slider. |
| `.sq-range-label__head` | Flex row, space-between. Label left, value right. |
| `.sq-range-label__value` | Tabular nums, `--sq-text-strong`, medium weight. |

**States (all controls):**
- `:disabled` -> 40-50% opacity, `cursor: not-allowed`
- `:focus-visible` -> **one** indicator only:
  - text input / textarea / select -> `2px solid var(--sq-brand)` outline, `outline-offset: -1px`; the 1px `--sq-border-control` border turns brand
  - checkbox / radio / switch -> `2px solid var(--sq-brand)` outline, `outline-offset: 2px` (the border keeps carrying checked / invalid state)
  - input group -> the group border turns brand via `:focus-within`; the inner input draws no ring
- `[aria-invalid="true"]` -> `--sq-status-error` border; when focused, the ring turns error-pink instead of adding a second pink border
- `[readonly]` -> transparent fill, default cursor, full-contrast text

**Touch targets:** `@media (pointer: coarse)` increases checkbox/radio to 20x20, switch to 44x24 to meet WCAG 2.2 AA minimum (44x44 effective tap area with label).

---

### 5.7 Buttons

#### Buttons

| Class | Appearance |
|-------|-----------|
| `.sq-btn` | Base: `--sq-inset` background, `--sq-text`, `height: 32px`, `--sq-radius-control`. |
| `.sq-btn--ghost` | Transparent background, `--sq-text-subtle`. |
| `.sq-btn--brand` | `--sq-brand` background, `--sq-text-on-solid` ink. Canonical high-emphasis action. |
| `.sq-btn--primary` | Alias of `.sq-btn--brand`. |
| `.sq-btn--ok` (alias `.sq-btn--success`) | Tonal success background (`16%`), `--sq-status-running-ink` label. Positive action. |
| `.sq-btn--info` | Tonal blue background (`16%`), `--sq-status-info-ink` label. Informational action. |
| `.sq-btn--warn` (alias `.sq-btn--warning`) | Tonal brown background (`16%`), `--sq-status-warning-ink` label. "Proceed with care". |
| `.sq-btn--danger` | Tonal pink background (`16%`), `--sq-status-error-ink` label. Destructive action. |
| `.sq-btn--icon` | Square variant: `width: 32px`, `padding: 0`. **Requires `aria-label`**. |
| `.sq-btn--block` | `width: 100%`. Use inside `.sq-btn__stack` for a vertical action group. |
| `.sq-copy--ok` | Clipboard confirmation state added by the runtime for 1.8 s (green tint). |
| `.sq-tip` | Transient anchored label (`SynteqUI.tip(el, msg)`): inverted surface, `--sq-radius-micro`, `--sq-text-xs`, `pointer-events: none`, `z-index: 60`. |
| `.sq-tip--info` / `--ok` / `--warn` / `--err` | Tinted variants of the tip (solid status fill + `--sq-text-on-solid` ink). |
| `.sq-tip.is-out` | Fade-out state applied before the runtime removes the node. |

#### Segmented Bar

| Class | Purpose |
|-------|---------|
| `.sq-seg` | Flex container. `--sq-inset` background, `--sq-radius-control`. Add `role="group"` + `aria-label`. |
| `.sq-seg__btn` | One segment. Hairline right border between siblings. |
| `.sq-seg__btn--active` | Active segment. `--sq-hover` background, `--sq-fw-medium`. |
| `.sq-seg__btn--icon` | Icon-only segment variant: narrower padding. |

#### Other Controls

| Class | Purpose |
|-------|---------|
| `.sq-input` | Text input. `--sq-inset` background, `--sq-radius-control`, `height: 32px`. |
| `.sq-badge` | Status chip. `--sq-radius-micro`. Modifiers: `--brand`, `--info`, `--ok`, `--warn`, `--err`. |
| `.sq-kbd` | Keyboard shortcut pill. Mono font, `--sq-radius-micro`, `height: 18px`. |
| `.sq-avatar` | User monogram square. `26x26px`, `--sq-radius-micro`, brand tint background. |

---

### 5.8 Animated UI

Ambient animations use `--sq-ease`; spinners use `linear` and indeterminate progress uses a standard cubic curve. Ambient motion is suppressed by `prefers-reduced-motion` in `base.css`; spinners, the header loading line, and indeterminate progress stay animated at a slower rate because they are essential state indicators.

| Class / Attribute | Behavior |
|-------------------|---------|
| `.sq-ripple` | Runtime-injected `currentColor` ripple on pointer/keyboard activation of buttons, nav/menu items, pagination, code copy, dialog/toast dismiss, alert/tag dismiss and copy triggers. Removed on `animationend`. |
| `.sq-topbar__loader` | Two-pixel indeterminate line on the header baseline. Shows when the topbar has `.is-loading` or `aria-busy="true"`. |
| `SynteqUI.setLoading(active, target?)` | Toggles the header loader and `aria-busy`; targets the first `.sq-topbar` by default. |
| `.sq-fade-up`, `.sq-fade-down`, `.sq-fade-left`, `.sq-fade-right`, `.sq-fade-in` | Directional entrance presets. Travel uses `--sq-motion-distance`; duration/easing can be overridden per element with `--sq-motion-duration` / `--sq-motion-ease`. |
| `.sq-zoom-in`, `.sq-zoom-out` | Scale entrance presets using `--sq-motion-scale` / `--sq-motion-scale-lg`. |
| `.sq-blur-in` | Blur + fade entrance using `--sq-motion-blur`. |
| `.sq-pop`, `.sq-shake` | One-shot attention cues (`--sq-ease-spring` / linear). Replay with `SynteqUI.animate()`. |
| `.sq-stagger` | Parent: children animate in sequence using `--sq-stagger-step` and `--sq-stagger-i` (delays cap at child 9+). |
| `data-sq-stagger="<preset>"` | Triggers `.sq-stagger` via IntersectionObserver when element enters the viewport (JS-managed); optional preset value `fade-up` (default), `fade-down`, `fade-left`, `fade-right`, `zoom-in`. |
| `data-sq-reveal="<preset>"` | Scroll-reveal a single element when it enters the viewport. Default `fade-up`; presets mirror the entrance classes plus `fade-in`, `zoom-out`, `blur-in`. |
| `data-sq-reveal-delay` | Optional reveal delay in ms (applied as `--sq-reveal-delay`). |
| `.sq-motion-ready` | Root class added by the runtime once reveal observation starts; without JS, `[data-sq-reveal]` content stays visible. |
| `.sq-live` | Soft pulse (opacity `1->0.5->1`) on a `2s` loop. Used for live data indicators. |
| `.sq-skeleton` | Shimmer placeholder for async content. Linear gradient sweep animation. |
| `.sq-row-hover` | Row hover utility. Transitions `background-color` at `--sq-dur-fast`. |
| `.sq-hover-lift` | Hover translate using `--sq-motion-lift` and `--sq-dur-fast`; disabled under reduced motion. |
| `SynteqUI.animate(el, presetOrOpts)` | WAAPI preset animation; presets: `fade-up`, `fade-down`, `fade-left`, `fade-right`, `fade-in` (alias `fade`), `zoom-in`, `zoom-out`, `blur-in`, `pop`, `shake`, `pulse`. Options: `preset`, `duration`, `delay`, `easing`, `iterations`, `direction`, `fill`, `force`. Cancels running animations first and emits `sq:motionend`. |
| `SynteqUI.animateAll(targets, opts)` | Animates a list/NodeList/selector with automatic `stagger` delay (default from `--sq-stagger-step`). |
| `SynteqUI.stagger(container, opts)` | Animates direct children of a container in sequence. |
| `SynteqUI.registerMotion(name, def)` | Registers a custom WAAPI preset: `frames` array or `function(tokens)`, optional `kind`, `duration`, `easing`, `iterations`. |
| `SynteqUI.initReveal(scope?)` | Wires `[data-sq-reveal]` inside `scope` (document by default). Idempotent per element; call after injecting new content. |
| `SynteqUI.reveal(target)` | Marks one element, list or selector as `.is-revealed` immediately. |
| `SynteqUI.replayAnimation(el, opts)` | Backwards-compatible alias for `animate()` (defaults to `fade-up`). |
| `SynteqUI.getMotionTokens()` | Returns resolved motion tokens (`instant`, `fast`, `normal`, `slow`, `slower`, `stagger`, `distance`, `distanceSm`, `lift`, `liftSm`, `pressScale`, `pressScaleSm`, `iconScale`, `scale`, `scaleLg`, `blur`, `pageDistance`, `pageScale`, `ease`, `easeOut`, `easeIn`, `easeSpring`). |
| `SynteqUI.transitionView(fromEl, toEl, opts)` | Directional page transition using WAAPI transforms. `opts.direction`: `forward`/`left` (out left, in from right), `back`/`right`, `up`, `down`. Options: `distance`, `scale`, `outDuration`, `inDuration`, `easeOut`, `easeIn`, `force`. Returns `Promise<boolean>`; rapid calls supersede older transitions. Dispatches `sq:viewleave` on the outgoing view and `sq:viewenter` on the incoming view after reveal. Reduced motion swaps instantly. |

**Page transition effect.** `transitionView()` reads `--sq-motion-page-distance`
and `--sq-motion-page-scale`, animates the outgoing view with
`translate3d(...) scale(...)` + fade using `--sq-ease-in` and `--sq-dur-fast`,
hides it, then reveals the incoming view from the opposite sign with
`--sq-ease-out` and `--sq-dur-normal`. This is the custom click-to-page
transition used by `templates/dashboard.html`. Rapid clicks cancel stale
animations and only the latest navigation owns visibility.

**Table events.** Row selection emits `sq:rowselection`, sorting emits
`sq:sort` (`detail.column`, `detail.direction`), and paging emits
`sq:pagechange`. `initTables()` clears the cached row list before re-scanning so
dynamically re-rendered tables are picked up.

**Component micro-interactions.** Every interactive component shares the motion
primitives instead of hard-coded timings:

| Area | Motion |
|------|--------|
| Controls / dock | Hover lift + inline icon scale, active press (`--sq-motion-press-y`, `--sq-motion-press-scale`), ripple, copy success `sq-pop` + `sq-icon-pop`. Dock items lift, active icons play `sq-nav-pop`, brand mark tilts, More icon rotates when expanded. |
| Topbar | Theme icon spins in with `sq-theme-icon` on theme change/load and tilts on hover; breadcrumbs press; dock toggle and search use shared hover/active feedback. |
| Forms | Checkbox `sq-check-in`, radio `sq-radio-in`, switch knob spring easing, checkbox/radio active scale, field hover borders, invalid error `sq-fade-down`. |
| Overlays | Tab underline `scaleX` transition + `sq-tab-panel-in`, accordion content `sq-accordion-in`, menu items press, dialog/toast dismiss icons rotate, entrances use motion tokens. |
| Data viz | Sparkline path draw (`animateSparklineLine`), line chart path draw + area/dot fade (`animateChartIn`), `.sq-bars__col` and `.sq-chart__col` grow-in with staggered delays, gauge/progress color + width transitions. |
| Tables / tree / stepper / code | Table row `sq-row-in` with staggered inline delays from `applyTable`, pagination current-page `sq-pop`, tree group `sq-tree-in`, active stepper marker `sq-pop`, copy success `sq-pop` + `sq-icon-pop`. |

**Explorer previews.** `explorer/components.html` runs the preset gallery at
**5x slow-mo** and adds explicit reveal/stagger replay buttons. Those demo
controls pass `force: true` so an explicit click remains visible even when the
OS reports reduced motion; framework ambient motion still follows the user
preference.

**Reduced motion and replays.** `base.css` shortens every CSS animation to
`0.001ms` under `prefers-reduced-motion: reduce` and `motion.css` zeroes reveal,
stagger, bar/column and table row delays, neutralises hover/active transforms,
and removes hover icon transforms under the same query. `transitionView()`
swaps views instantly with no transform animation in reduced mode. A class-toggle "replay"
then produces no visible effect, which reads as a broken demo. `animate()` /
`replayAnimation()` therefore keep the *response*: entrance presets drop motion
and play a 120ms opacity-only cross-fade, attention presets play a brief opacity
flicker, because a replay is explicitly requested by the user. Ambient motion
stays suppressed; `initReveal()` and `initStagger()` reveal content immediately
when reduced motion is active, and chart draw loops are skipped. The explorer's
explicit 5x replay controls pass `force: true` for that one preview only.

---

### 5.8b Applied UI Rules

The component language follows two rule sets: mobile UI principles (Ava Patel)
and front-end fundamentals (Marek Panti). Future components must keep these invariants:

- **One menu = one dedicated screen:** `.sq-content--views` shows one direct
`.sq-section` / `.sq-view` at a time. Main screens never scroll; overflow is
handled by a specific component (`.sq-panel-scroll`, `.sq-log--scroll`,
`.sq-table-wrap--scroll`). `.sq-section--scroll` / `.sq-data-scroll` are legacy
and deprecated; the component explorer's 19 dedicated views scroll their body
inside `.sq-panel-scroll` so the main screen stays fixed too.
- **Explicit desktop/mobile split:** desktop shows full nav labels, full filter
  fields and full action text; mobile shows single-word `.sq-nav__short` labels,
  collapses the table filter to an expanding search icon, hides refresh text and
  hides desktop-only elements (`.sq-desktop-only` / `.sq-mobile-only`).
- **Handful of tabs + drop-up:** mobile tab bar renders 3-4 destinations (active
  always included) with single-word labels plus a `Menu` drop-up listing all
  destinations with full labels. Desktop overflow uses a `More` drop-up listing
  all destinations. No `<` `>` movers; labels never clip or overlap.
- **Table cards:** collapsed cards show only the header (title + status badge +
  chevron) - preview fields, detail fields and action footer are hidden. Expanding
  reveals a single-column, one-field-per-row list of `data-sq-card-preview`
  important fields plus a clean `<dl>` of the remaining columns; the status-badge
  cell is skipped (no duplicate data). `.sq-table__actions` moves to the icon-only footer inside the
  expanded detail; no table header row on mobile; no double top separator when a
  toolbar already supplies the line.
- **Actions in context + progressive disclosure:** primary action stays with the
  content or in a bottom-sheet footer; secondary detail hides behind expandable
  cards, dialogs, pagination, More or load-more.
- **Explicit labels + icons:** every navigation item and action has a concise label
  plus a familiar Material glyph; icons are never the only cue unless the control
  has a clear accessible name.
- **Visual hierarchy:** importance comes from size, weight, spacing and contrast;
  brand colour is an accent, status colours are semantic only.
- **Spacing + typography:** 4px base grid with the primary rhythm in 8px steps
  (`--sq-space-1..8`); text scale uses rem tokens with `html { font-size: 100% }`;
  at most two families - Google Sans Code for text and the self-hosted Material
  Icons glyph font.
- **CSS discipline:** shared component CSS lives in `css/components/*`; avoid
  inline styles and `!important` for new UI; use tokens so themes/forced-colors
  keep working. Contrast is verified by `scripts/audit-contrast.mjs`.

### 5.9 Icons

Icons are **self-hosted Google Material Icons** (4.0.0, Apache-2.0) rendered from
the ligature font `fonts/MaterialIcons-Regular.ttf`; `MaterialIconsOutlined-Regular.otf`
provides the `.sq-icon--outlined` face. There is no icon CDN and no `<img>`.
Decorative icons use `aria-hidden="true"` (the parent button/label provides the
accessible name). Standalone information icons use `role="img"` + `aria-label`
on the icon or its wrapper (`SynteqUI.icon(name, { label })` or a labeled
`data-sq-icon` slot).

```html
<span class="sq-icon sq-icon--16" aria-hidden="true">home</span>
<span class="sq-icon sq-icon--outlined sq-icon--16" aria-hidden="true">home</span>
```

#### Size Modifiers

| Class | Size |
|-------|------|
| `.sq-icon--12` | `12 x 12px` |
| `.sq-icon--14` | `14 x 14px` |
| `.sq-icon--16` | `16 x 16px` |
| `.sq-icon--18` | `18 x 18px` |
| `.sq-icon--20` | `20 x 20px` |
| `.sq-icon--24` | `24 x 24px` |
| `.sq-icon--32` | `32 x 32px` |

#### Icon Inventory (Material Icons integration)

The framework ships the complete offline inventory from
[Google Material Design Icons 4.0.0](https://github.com/google/material-design-icons/releases/tag/4.0.0)
(Apache-2.0) plus 189 legacy aliases so existing Synteq/Lucide names keep
working. `icons/synteq-icons.json` is the canonical manifest (provider, release
tag, license, categories, keywords, aliases, ligatures); `icons/synteq-icons.js`
is the generated browser module loaded before `js/synteq-ui.js`.

| Surface | Contract |
|---------|----------|
| Static markup | `<span class="sq-icon sq-icon--16" aria-hidden="true">home</span>` (Material ligature name as text) |
| Hydrated slot | `<span data-sq-icon="search" data-sq-size="16" data-sq-tint="brand" aria-hidden="true"></span>`; optional `data-sq-label` / `aria-label` for labeled icons |
| JS template | `SynteqUI.icon('search', { size, tint, label, className, outlined })`; accepts Material name, `material:search`, or legacy alias |
| Inventory metadata | `SynteqUI.icons.list()` / `.get(name)` / `.source()` / `.collections()` / `.aliases()` |
| Custom data | `SynteqUI.registerIconInventory(data)` sanitizes unsafe tags/handlers/styles; inline SVG bodies still supported for custom sets |
| Dynamic content | `SynteqUI.initIcons(scope)` re-hydrates slots; core `init()` also runs it |

No runtime network requests: the font and manifest are local. Regenerate or
verify drift with `node scripts/sync-icons.mjs --zip <4.0.0.zip>` / `--check`;
browse/search at `explorer/icons.html` (deep link `?icon=name`,
search/category filters, copy markup / slot / Material name). The explorer is
the attribution surface for the Apache-2.0 license (`icons/MATERIAL_ICONS_LICENSE.txt`).

#### Tint Modifiers

| Class | Color Token |
|-------|------------|
| `.sq-icon--mute` | `--sq-text-subtle` |
| `.sq-icon--brand` | `--sq-brand` |
| `.sq-icon--info` | `--sq-status-info` |
| `.sq-icon--ok` | `--sq-status-running` |
| `.sq-icon--warn` | `--sq-status-warning` |
| `.sq-icon--err` | `--sq-status-error` |

All icons inherit `stroke: currentColor` - tint is set by parent element color or a modifier class. `.sq-ico-label` is a flex wrapper for icon + text pairs.

**Every button and button-style link needs a mini-icon.** For `.sq-btn--ghost`,
tint both the icon and the label by intent instead of inheriting the muted text:

| Intent | Icon class | Example |
|--------|-----------|---------|
| Destructive / logout / delete | `.sq-icon--err` | Logout, Delete, Destroy |
| Caution / restart | `.sq-icon--warn` | Restart, Drain node |
| Neutral / navigation | `.sq-icon--info` | Cancel, Previous, Jump to |
| Positive / refresh | `.sq-icon--brand` | Refresh, Replay, Switch plan |
| Success / confirm | `.sq-icon--ok` | Confirm, Complete |

`.sq-btn--ghost` reads the icon tint through `--sq-ghost-ink`, so a labelled
ghost action colours both icon and label - and keeps that colour on hover.

---

### 5.10 Advanced Table

The table module is behaviour, not chrome: `tables.css` adds hairline-separated
toolbar and pagination rails around the existing `.sq-table`, never a frame.

```
.sq-table-toolbar
 |-- .sq-table-toolbar__start -> __title + __meta[data-sq-table-count]
 `-- .sq-table-toolbar__end   -> __filter + actions
.sq-table-wrap
 `-- table.sq-table.sq-table--sticky
      |-- thead th[aria-sort] > button.sq-table__sort
      |-- th.sq-table__check > [data-sq-select-all]
      `-- tbody tr.is-selected
           `-- td.sq-table__check > [data-sq-row-select]
nav.sq-pagination
 |-- .sq-pagination__info
 `-- .sq-pagination__pages > button.sq-pagination__btn[aria-current]
```

| Concern | Rule |
|---|---|
| Sorting | Header cells carry `aria-sort`; the caret rotates 180deg on `descending`. Only one column is sorted at a time. |
| Selection | `tr.is-selected` tints the row with `color-mix(brand 7%)`; the select-all checkbox uses the native `indeterminate` state. |
| Pagination | Page buttons are windowed to 5 with `...` gaps; the current page uses a brand border, never a filled background. |
| Filtering | Case-insensitive substring match over the row text; an empty result renders one generated row with `.sq-table__empty`. |
| Separation | Toolbar `border-bottom` + pagination `border-top`, both `--sq-line`. No shadows, no tonal fills. |
| Density | `--compact` trims vertical padding, `--dense` also drops the type one step. |
| Mobile cards | `data-sq-table-cards` renders the current page as cards. Collapsed: header (title + status badge + chevron) only. Expanded: single-column per-row `data-sq-card-preview` list + `<dl>` remaining fields (status cell skipped, no duplicates) + icon-only `.sq-table__actions` footer; no table header and no redundant top line; controls forward to original rows. Desktop keeps the table. |

### 5.11 Chart Extensions

Two modules share one frame (`.sq-chart`) and one tooltip (`.sq-chart__tip`).

| Layer | Element | Notes |
|---|---|---|
| Frame | `.sq-chart` -> `__head`, `__body`, `__legend` | Column flex; head uses `--sq-text-md` title + `--sq-text-xs` meta |
| Line/area | `svg.sq-chart__svg` | `viewBox` equals the element's pixel box, so 1 unit = 1 px and tick text never scales |
| Grid | `.sq-chart__grid` (lines), `__axis` (value axis), `__tick` (labels) | Grid uses `--sq-line`, axis `--sq-line-strong` |
| Series | `.sq-chart__area`, `__line`, `__dot` + `__s1...s5` | Tints: brand -> tel-out -> warning -> info -> purple |
| Hover | `.sq-chart__cursor` + `.sq-chart__tip` | Crosshair is a dashed 1px line; the tooltip is `canvas` + `--sq-line-strong` border |
| Stacked | `.sq-chart__cols` -> `.sq-chart__col` -> `.sq-chart__seg` | `column-reverse` keeps series 1 on the baseline; the grid template comes from `--sq-chart-cols` |

Height is a single variable (`--sq-chart-h`, `168px`; `--sq-chart-h-sm`, `128px`
below 720px) so a chart and a stacked column block line up on the same row.

### 5.12 Tree

```
.sq-tree
 `-- .sq-tree__item
      |-- .sq-tree__row  -> .sq-tree__toggle | __spacer + __label + __meta
      `-- .sq-tree__group (nested .sq-tree__item ...)
```

- Indentation comes from nesting; each `.sq-tree__group` owns a `border-left` rail
  (`--sq-line`, `--sq-line-strong` from the second level down) plus
  `margin-left: --sq-space-5`.
- The caret is a 14px chevron rotated 90deg while `aria-expanded="true"`; leaf rows
  reuse the same slot with `.sq-tree__spacer` to keep labels aligned.
- Third-level labels drop to `--sq-text-sm` / `--sq-text-subtle`. Three levels is
  the supported maximum; `initTree()` warns beyond that.
- `.sq-tree__meta` is pushed right with `margin-left: auto` and hides below 720px.

### 5.13 Stepper / Timeline

```
.sq-stepper[data-sq-step]
 `-- .sq-stepper__item (grid: 24px marker column + body)
      |-- .sq-stepper__marker        -> number, check glyph or icon
      |-- ::after                    -> connecting rail (hidden on last item)
      `-- .sq-stepper__body -> __title, __desc, __meta
```

| State | Marker | Rail |
|---|---|---|
| `is-complete` | `--sq-status-running` border + glyph | green (`--sq-status-running`) |
| `is-active` | 2px `--sq-brand` border, `aria-current="step"` | `--sq-line` |
| `is-pending` | dashed `--sq-line-strong` border | `--sq-line` |
| `is-error` | `--sq-status-error` border | neutral |

`.sq-stepper--horizontal` turns the items into equal-width columns with a
horizontal rail between markers, and folds back to the vertical layout below
720px - the rail is repositioned, not duplicated.

### 5.14 Code Block

```
.sq-code[data-sq-code]
 |-- .sq-code__head -> __title + __actions > button.sq-code__copy
 `-- .sq-code__body
      |-- .sq-code__lines   (generated, aria-hidden)
      `-- pre.sq-code__pre > code
```

- Gutter and code share `font-family`, `font-size` and `line-height`
  (`--sq-code-leading`, default `1.65`), which is what keeps numbers aligned.
  Both use the same vertical padding.
- `white-space: pre` on the `<pre>` guarantees one text line per number; the
  block scrolls horizontally instead of wrapping.
- The gutter sits on `--sq-inset` with a trailing hairline and is hidden below
  720px, where width is more valuable than numbering.
- `.sq-code--plain` swaps the surface to `--sq-canvas`; `.sq-code--scroll` bounds
  the height through `--sq-code-h` (default `320px`).

---

## 6. Responsive Breakpoints

| Breakpoint | What changes |
|------------|-------------|
| `>= 1440px` (wide) | Content stays at `--sq-content-max` (1200px) unless `.sq-content--wide` opts into 1440px; `.sq-grid--auto-fit` caps at 4 columns. |
| `1081-1439px` (expanded) | Centred content column (max 1200px), sticky bottom dock, 2-3 grid columns. |
| `721-1079px` (medium) | Content padding tightens to 16px; dock items narrow; max 2 grid columns; overflow activates drag-scroll + the `More` drop-up. |
| `<= 720px` (compact) | **Mobile app layout:** brand/footer collapse away; `.sq-nav` becomes a full-width tab bar showing 3-4 single-word destinations (4 above 380px, 3 at `<=380px`, active included) + a `Menu` drop-up; toolbar filter collapses to an expanding search icon and refresh becomes icon-only (aligned 44x44); `data-sq-table-cards` tables render preview + expandable cards with icon-only action footer; topbar becomes title + actions (breadcrumb, badge, search text and kbd hidden); dialogs become safe-area-aware bottom sheets with stacked actions; 44px touch targets and 16px form text activate; mobile reading scale increases type; grids collapse to one column; `.sq-stat-strip` becomes a 2-column grid. |
| `<= 380px` (compact-s) | Content/topbar/dock padding tightens to 12px; `--sq-topbar-h` stays 52px; dock items compress; text-scale tab count drops further. |
| `height <= 480px` + landscape | `--sq-topbar-h`/`--sq-bottomnav-h` compress to `48px`/`52px`, dock items become horizontal rows, brand/footer hide, and sections stop forcing a full-screen height. |
| `print` | `print.css` releases the viewport lock, hides topbar/dock/overlays, expands scroll regions, and prints all views in order. |

**Safe areas + touch.** `viewport-fit=cover` plus `--sq-safe-top/right/bottom/left`
(`env(safe-area-inset-*)`) keep the topbar, dock and content clear of notches and
home indicators. On coarse pointers and phone widths, controls get a 44x44 px
minimum hit area (`.sq-dialog__close`, toast/alert dismiss, pagination, tabs,
menus, tree toggles) and form fields use 16px text so iOS does not zoom on focus.
Interactive elements set `touch-action: manipulation` and remove the tap flash.

---

## 7. Navigation Dock Toggle Behavior

There is **one toggle handle** in the entire UI: `.sq-dock-toggle`, integrated at
the bottom dock's right edge (never a topbar hamburger). It controls the bottom
dock and updates `aria-expanded` / `aria-label`.

Wire it with the attribute `data-sq-dock-toggle`. The JS runtime attaches the
click handler automatically on `DOMContentLoaded`.

### All Viewports - Hide/Show Mode

- Toggling sets/removes `.nav-collapsed` on `.sq-app` and updates `aria-expanded`.
- The bottom dock row transitions to zero; the dock slides down with opacity transition.
- State is persisted under `sq-sidebar` (`"open"` / `"closed"`) and restored on load.
- Navigation anchors smooth-scroll inside `.sq-content`; scroll-spy keeps `aria-current` and active state synchronized.
- When the dock overflows on desktop, the strip is drag-scrollable and a `More` drop-up lists all destinations. On mobile, a `Menu` drop-up lists all destinations. `Escape` closes the drop-up (it does not hide the dock).

### Handle States

```html
<button class="sq-dock-toggle" type="button" data-sq-dock-toggle
        aria-controls="sidebar" aria-expanded="true" aria-label="Hide navigation">
  <span class="sq-icon sq-icon--18 sq-dock-toggle__icon" aria-hidden="true">expand_more</span>
</button>
```

Open: full-height edge handle with chevron-down at the dock's right edge (desktop
and mobile). Collapsed: `.nav-collapsed` hides the dock and the handle floats as a
square with a slight radius (`--sq-radius-control`, never a circle/pill) with
the chevron rotated up; `aria-label` becomes "Show navigation".

---

## 8. Theme Extension Guide

Synteq UI ships with two themes: dark (default) and light. Both are defined entirely through CSS custom properties (`--sq-*` tokens). You can extend or override these themes without modifying framework files.

### Overriding Theme Tokens

Create a custom stylesheet **after** `synteq-ui.css`:

```html
<link rel="stylesheet" href="css/synteq-ui.css" />
<link rel="stylesheet" href="custom-theme.css" />
```

In `custom-theme.css`, override tokens at the `:root` level or scope them to `[data-theme]`:

```css
/* Override for all themes */
:root {
  --sq-brand: #89b4f8;       /* Change brand color globally */
  --sq-radius-control: 8px;  /* Increase border radius */
}

/* Dark theme overrides */
[data-theme="dark"] {
  --sq-canvas: #101115;
  --sq-text-strong: #f5f5f8;
}

/* Light theme overrides */
[data-theme="light"] {
  --sq-brand: #007143;
  --sq-canvas: #fafafc;
}
```

### Creating a Third Theme

Add a new `[data-theme="mytheme"]` block:

```css
[data-theme="mytheme"] {
  /* Surface + text */
  --sq-canvas: #101115;
  --sq-sidebar: #0c0d11;
  --sq-hover: #1a1c23;
  --sq-inset: #16171d;
  --sq-overlay: #101115;
  --sq-text-strong: #f5f5f8;
  --sq-text: #e8e8ea;
  --sq-text-subtle: #9799a4;
  --sq-text-on-accent: #101115;
  --sq-text-on-solid: #101115;

  /* Lines */
  --sq-line: #25262f;
  --sq-line-strong: #353742;
  --sq-line-accent: #4d3b63;
  --sq-border-control: #666672;

  /* Accents */
  --sq-brand: #c48afa;
  --sq-status-info: #89b4f8;
  --sq-status-running: #77d9a8;
  --sq-status-warning: #fcab76;
  --sq-status-error: #ff8bca;
  --sq-tel-in: #77d9a8;
  --sq-tel-out: #ff8bca;
  --sq-accent-purple: #c48afa;

  /* Ink on tonal surfaces */
  --sq-brand-ink: #e3c9ff;
  --sq-status-info-ink: #b4cef8;
  --sq-status-running-ink: #a9e4c8;
  --sq-status-warning-ink: #f9c9aa;
  --sq-status-error-ink: #fbb5dc;

  /* Track, glyph, floating layers, skeleton */
  --sq-track: #1b1c23;
  --sq-glyph: #9a9ca6;
  --sq-scrim: rgb(16 17 21 / 0.75);
  --sq-shadow-overlay: none;
  --sq-skeleton-a: #16171d;
  --sq-skeleton-b: #1a1c23;
}
```

Register the theme before selecting it:

```js
SynteqUI.registerTheme('mytheme', 'dark');
SynteqUI.setTheme('mytheme');
```

Or set `data-theme="mytheme"` on `<html>` in your markup.

`SynteqUI.getThemeMode()` returns `'system'` or the explicit selection;
`sq:themechange` fires after every applied change. Following `system` never
writes to `localStorage`.

**Theme contract:** every accent must reach >= 4.5:1 on canvas/sidebar/inset/hover;
every `*-ink` must reach >= 4.5:1 on its own 10-26 % tint; `--sq-border-control`
must reach >= 3:1 on canvas/hover/inset. Run `node scripts/audit-contrast.mjs`
after changing a theme.

### Extending with New Tokens

Add domain-specific tokens in your custom stylesheet:

```css
:root {
  --app-header-h: 64px;
  --app-sidebar-collapsed: 48px;
  --app-accent-blue: #89b4f8;
}
```

Reference them in component styles:

```css
.app-custom-panel {
  height: var(--app-header-h);
  background: var(--sq-canvas);
  border-left: 3px solid var(--app-accent-blue);
}
```

### Token Groups Reference

Core token groups you can override:

| Group | Example Tokens | Notes |
|-------|---------------|-------|
| **Typography** | `--sq-font-sans`, `--sq-text-md`, `--sq-fw-medium` | Type scale, weights, line heights |
| **Spacing** | `--sq-space-4`, `--sq-space-8` | 4px base grid, 8 steps |
| **Radius** | `--sq-radius-micro`, `--sq-radius-control`, `--sq-radius-pill` | 3 border radius values |
| **Color (Surface)** | `--sq-canvas`, `--sq-sidebar`, `--sq-hover`, `--sq-inset` | Background surfaces |
| **Color (Text)** | `--sq-text-strong`, `--sq-text`, `--sq-text-subtle` | Text hierarchy |
| **Color (Line)** | `--sq-line`, `--sq-line-strong` | Borders and separators |
| **Color (Status)** | `--sq-status-running`, `--sq-status-warning`, `--sq-status-error` | Semantic colors |
| **Motion** | `--sq-ease`, `--sq-ease-spring`, `--sq-dur-normal`, `--sq-stagger-step`, `--sq-motion-distance` | Timing, easing, stagger and preset distances |

### Forced Colors Mode (High Contrast)

The framework includes automatic support for Windows High Contrast Mode via `@media (forced-colors: active)`. System colors are applied to interactive elements. No override needed unless you have specific forced-colors requirements.

### Best Practices

1. **Never modify framework files directly.** Use a separate custom stylesheet that loads after `synteq-ui.css`.
2. **Test both themes.** If you override a token, verify it works in dark and light mode.
3. **Maintain contrast ratios.** Keep text-to-background contrast at >= 4.5:1 (WCAG AA). Use a contrast checker.
4. **Scope overrides to themes.** Use `[data-theme="dark"]` / `[data-theme="light"]` instead of global `:root` overrides when colors differ between themes.
5. **Document custom tokens.** If you add new tokens, document them in your project's style guide.

---

## 9. Dos and Don'ts

| | Rule |
|---|------|
| [OK] DO | Use `--sq-*` tokens for every color, size, spacing, and timing value. Never write raw hex, `px`, or `ms` values directly in component styles. |
| [OK] DO | Use `.sq-section` `border-top` as the only separator between content blocks. One rule, one place. |
| [OK] DO | Apply `sq-scroll` and `overflow-y: auto` exclusively on `.sq-content` (or other explicitly designated scroll regions). Never on `body`, `html`, `.sq-main`, or `.sq-app`. |
| [OK] DO | Add `aria-label` to every icon-only button (`.sq-iconbtn`, `.sq-btn--icon`, `.sq-dock-toggle`). |
| [OK] DO | Use the self-hosted Material Icons inventory (`icons/synteq-icons.js` + `SynteqUI.icon` / `data-sq-icon` + `<span class="sq-icon">name</span>`); never introduce an external icon CDN. |
| [OK] DO | Load fonts from `fonts/` only - they are self-hosted WOFF2-first (with TTF fallback) via `fonts.css`. |
| [OK] DO | Add `role="progressbar"` with `aria-valuenow`, `aria-valuemin`, and `aria-valuemax` on every `.sq-gauge` track element. |
| [OK] DO | Use `data-sq-stagger` on containers whose children should animate in on scroll entry, and `data-sq-reveal` on single elements. Let JS handle the IntersectionObserver - do not manually add `.sq-stagger` or `.is-revealed` in HTML. |
| [OK] DO | Set `data-theme` on `<html>` - not on `<body>` or inner elements - to apply theme tokens to the full document. |
| [X] DO NOT | Add a second dock toggle button inside `.sq-aside` or a hamburger in the topbar. There is exactly one toggle: `.sq-dock-toggle` at the dock's right edge. |
| [X] DO NOT | Add `border`, `box-shadow`, or a distinct `background-color` to create card-like wrappers around content. Use `.sq-section` separators instead. The only shadow exception is `--sq-shadow-overlay` on floating layers. |
| [X] DO NOT | Add `border-bottom` to `.sq-section__head`. The separator above the section is sufficient - a second rule directly below the header creates a double-line artifact. |
| [X] DO NOT | Use external font CDNs (Google Fonts, Bunny Fonts, etc.). The Google Sans Code files are included under SIL OFL in `fonts/`. |
| [X] DO NOT | Directly set `body.style.overflow = 'hidden'` in your own JS except through the sidebar API - the base CSS already locks `overflow: hidden` on `html` and `body`. The sidebar runtime does set this transiently on mobile to prevent scroll bleed during drawer-open; do not fight it. |

---

## 10. Accessibility

Synteq UI targets **WCAG 2.2 Level AA**. Full validation requires manual testing with assistive technologies.

### Focus Management

- `:focus-visible` is applied globally in `base.css` with a `2px solid --sq-text-strong` outline and `outline-offset: 2px`.
- `:focus` (mouse click) is suppressed - outline only appears on keyboard navigation.
- The element reset no longer sets `outline: none` on `[tabindex]`; explicit tab stops (tabs, composite widgets) keep the global focus ring.
- **Form controls replace that global ring with their own**, so a field never shows two coloured edges: `2px solid --sq-brand` (offset `-1px` for fields/selects, `2px` for checkbox/radio/switch). An input group uses `:focus-within` on the wrapper and its inner input suppresses the ring. Invalid + focused fields turn the ring pink instead of stacking a pink border under a brand ring.
- Modal centring relies on `margin: auto` on `.sq-dialog`; the reset zeroes the UA value, and `margin: 0` would pin dialogs to the top-left corner.

### Color Contrast

All ratios below are enforced by `node scripts/audit-contrast.mjs` (262 checks;
exit code 1 on any hard failure). Text, non-text, OKLCH chroma and hue-distance
guards are all included.

| Pair | Theme | Measured / target |
|------|-------|-------------------|
| `--sq-text` on `--sq-canvas` | Both | >= 7:1 |
| `--sq-text-strong` on `--sq-canvas` | Both | >= 7:1 (AAA) |
| `--sq-text-subtle` on `--sq-canvas` | Both | dark `6.66:1`, light `6.23:1`; light on hover `5.09:1` |
| `--sq-brand` on `--sq-canvas` | Dark | `11.03:1` |
| `--sq-brand` on `--sq-canvas` | Light | `5.85:1` canvas, `4.78:1` hover |
| `--sq-border-control` on canvas / hover | Light | `3.69:1` / `3.01:1` (WCAG 1.4.11) |
| `--sq-border-control` on canvas / hover | Dark | `3.33:1` / `3.00:1` (WCAG 1.4.11) |
| Tonal ink on its own 10-26 % tint | Both | worst case >= `5.7:1` |
| `--sq-text-on-solid` on status fills | Both | `6.10-6.12:1` |
| Accent chroma (OKLCH C) | Light | `0.115-0.195` (guard floor `0.09`) |
| Accent-to-accent dE x100 | Both | >= `12` (light range `13.0-31.1`) |
| Brand-to-body-text dE x100 | Both | >= `12` (light `19.5`) |

### Interactive Element Roles

- Gauge track elements: `role="progressbar"`, `aria-valuenow`, `aria-valuemin="0"`, `aria-valuemax="100"`. The JS `renderGauge()` function updates `aria-valuenow` automatically on each call.
- Bar chart containers: `role="img"`, `aria-label="[chart description]"`.
- Sparkline SVGs: `role="img"`, `aria-label="[metric] trend"`.
- Line/area chart SVGs and stacked-column containers: `role="img"` with an `aria-label` that names the series and the window they cover.
- Sortable table headers: `aria-sort="ascending|descending"` is written by `sortTable()`; only one header carries it at a time.
- Row selection: `aria-label="Select <row name>"` on every `[data-sq-row-select]` checkbox, plus an `aria-label` on the select-all box. Shift-click selects a range and fires `sq:rowselection`.
- Tree toggles: `aria-expanded` is the single source of truth; every toggle needs an `aria-label` ("Collapse us-east-1"). Leaf rows use an `aria-hidden` spacer instead of an inert button.
- Stepper: the current item receives `aria-current="step"`; markers hold a glyph or number and are `aria-hidden` because the title carries the meaning.
- Code block gutter: `.sq-code__lines` is `aria-hidden="true"` so the copy reads as plain text.
- Segmented bars: `role="group"`, `aria-label="[group name]"` on the `.sq-seg` wrapper.
- All icon-only interactive elements (`.sq-iconbtn`, `.sq-btn--icon`, `.sq-dock-toggle`): explicit `aria-label`.
- Decorative icons: `aria-hidden="true"` on every `.sq-icon` span; standalone status dots use `role="img"` + `aria-label`.
- App-shell pages include a `.sq-skip-link` as the first focusable element; its target (`#main-content` / `#icons-main`) has `tabindex="-1"`.
- Tabs: `role="tablist"` belongs on `.sq-tabs__list` only, never on `.sq-tabs` (panels are not tabs). Panels stay outside the list with `role="tabpanel"`.
- Progress bars: `role="progressbar"` needs an accessible name (`aria-label` or `aria-labelledby`).
- Switches: native `<input type="checkbox" role="switch">`; rely on the native checked state, not duplicated `aria-checked`.
- Forced colors: `:focus-visible` maps to `Highlight`; `.sq-skip-link` border uses `Highlight`.
- Static audit: `node scripts/audit-framework.mjs` (plus axe-core and `scripts/audit-contrast.mjs`) guards these contracts and version/docs drift.

### Reduced Motion

`base.css` contains a global `@media (prefers-reduced-motion: reduce)` rule that forces:

```css
animation-duration: 0.001ms !important;
animation-iteration-count: 1 !important;
transition-duration: 0.001ms !important;
scroll-behavior: auto !important;
```

This applies to all elements, including gauge fills, sparklines, skeleton shimmers, and stagger animations. Essential loading indicators are exempt: `.sq-spinner`, `.sq-progress__fill--indeterminate`, and `.sq-topbar__loader` keep an `infinite` animation at a slower duration, because a frozen loading state communicates a broken interface rather than calm.

The JS runtime also checks `prefersReduced()` before attaching the IntersectionObserver for `[data-sq-stagger]` - if reduced motion is active, the observer is never created and no mount animations fire. `initReveal()` reveals `[data-sq-reveal]` elements immediately in the same state, `transitionView()` swaps views instantly, sparkline/line-chart draw loops are skipped, and `motion.css` zeroes reveal/stagger/bar/column/row delays and neutralises hover/active transforms under reduced motion.

**Exception - explicit replays.** Because that rule also shortens a
*user-requested* replay to `0.001ms` (it looks like the button is broken),
`SynteqUI.animate()` (and its alias `replayAnimation()`) drives the effect
through the Web Animations API and swaps movement for a `120ms` opacity-only
response while reduced motion is active. Ambient motion stays fully suppressed;
only an action the user just asked for still produces a visible response.

### Screen Reader Utilities

`.sq-sr-only` provides a standards-compliant visually-hidden class for supplemental screen-reader text:

```html
<button class="sq-btn sq-btn--icon" aria-label="Copy IP">
  <span class="sq-icon sq-icon--16" aria-hidden="true">content_copy</span>
</button>
```

Use `aria-label` on the button directly (preferred) or `.sq-sr-only` text inside it as an alternative.

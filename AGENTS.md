# Synteq UI - Agent Rules

Read `SKILL.md` and `DESIGN.md` before changing UI code. This file is the
short execution contract for agents.

## Mandatory workflow

1. Reuse Synteq components (`.sq-*`) and tokens (`--sq-*`) first.
2. For Tailwind-style utilities, write literal classes in HTML `class="..."`
   attributes or JS class contexts (`class="..."` in markup strings,
   `classList.add/remove/toggle(...)`, `className = ...`,
   `setAttribute('class', ...)`). Never concatenate utility class names
   dynamically.
3. After any markup/JS utility change, run:
   - `node scripts/build-utilities.mjs`
   - `node scripts/build-utilities.mjs --check`
4. Before finishing, run:
   - `node scripts/audit-framework.mjs`
   - `node scripts/audit-contrast.mjs`
   - `node scripts/sync-icons.mjs --check`
5. Never hand-edit `css/synteq-utilities.min.css` or any minified CSS artifact.
   Generated and shipped CSS must stay minified. Edit the source/generator,
   then rebuild.

## Utility layer rules

- `scripts/build-utilities.mjs` scans `index.html`, `explorer/` and `templates/`
  and emits ONLY used utilities to `css/synteq-utilities.min.css`. Never copy a
  full utility base into a page.
- Link `css/synteq-utilities.min.css` after `css/synteq-ui.css` or
  `css/synteq-ui.min.css`.
- Prefer token-backed utilities (`p-4`, `gap-3`, `text-sm`, `bg-canvas`,
  `text-strong`, `border-line`, `bg-brand/16`, `rounded-control`). Bracket
  arbitrary values are a fallback only.
- Responsive variants are mobile-first: `sm:` 480px, `md:` 721px, `lg:` 1080px,
  `xl:` 1280px. States: `hover:`, `focus:`, `focus-visible:`, `active:`,
  `disabled:`.
- Do not invent raw hex/px/rem values where a `--sq-*` token exists.

## Framework rule patches

- **Icons:** every static `.sq-icon` ligature name and `icon:` data value must
  exist in `icons/synteq-icons.json` as a canonical Material name. Legacy aliases
  only work in runtime-resolved contexts (`data-sq-icon`, `SynteqUI.icon(...)`).
  `node scripts/audit-framework.mjs` fails on missing icons - no glyph may render
  as raw text.
- **Navbar corners:** `.sq-aside__brand` and `.sq-aside__footer` use
  `width: auto` + inline padding (never a fixed width/min-width or `font-size: 0`
  hiding at tablet widths). Icon + label/name/email stay centred vertically
  against the wrapper; wrapper width follows the text/data length + padding.
  Do not override `.sq-user*`, `.sq-aside__brand`, `.sq-aside__footer` or
  `.sq-dock-toggle` in page inline CSS; keep them in `css/components/sidebar.css`
  so templates and the component explorer inherit the same behaviour.
- **Dock toggle:** the single `.sq-dock-toggle` handle is a square with slight
  radius (`--sq-radius-control`) when collapsed, never a circle/pill.
- **No main-screen scrollbar:** app views in `.sq-content--views` must fit the
  screen (no `.sq-data-scroll` / `.sq-section--scroll` wrapping the whole view).
  Scrollbars belong only to the specific component that needs them
  (`.sq-panel-scroll`, `.sq-log--scroll`, `.sq-table-wrap--scroll`).
  `scripts/audit-framework.mjs` fails templates that reintroduce whole-view
  scrolling.
- **Spacing & markup hygiene:** keep separators breathable - section gap/padding
  20/24px desktop, 16/20px mobile; views padding 20px desktop / 16px mobile;
  form field gap 8px; compact table rows 6px vertical; mobile card fields 12px
  vertical; panel scroll end padding 8px. Never put duplicate `class` attributes
  on one tag (the second is ignored by browsers); `audit-framework.mjs` fails
  that too. Use `--sq-*` tokens instead of raw px/hex in page CSS.

## Surface ownership

- `index.html` - dedicated homepage.
- `explorer/components.html` - dedicated component explorer.
- `explorer/icons.html` - dedicated Material icon explorer.
- `templates/dashboard.html` (+ `dashboard.js`, minified `dashboard.css`) -
  working mock-data dashboard template.

Do not add dashboard projects under `explorer/`. New full-page templates belong
under `templates/`.

## Core framework invariants

Honor the nine non-negotiable rules in `SKILL.md`: viewport-locked shell (no
body or main-screen scroll), self-hosted fonts only, token-only component CSS,
hairline separators (no cards/in-flow shadows), one square-with-radius dock
toggle at the dock edge, `aria-label` on icon-only controls, one menu = one
dedicated screen, active dock item in `--sq-brand`, and a valid Material icon on
every button/button-style link.

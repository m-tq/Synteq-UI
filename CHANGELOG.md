# Changelog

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
- `examples/components.html` motion section explains reduced-motion previews;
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
  samples in `examples/components.html`; reveal/stagger presets in
  `examples/dashboard.html`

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


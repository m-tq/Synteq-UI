# Changelog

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


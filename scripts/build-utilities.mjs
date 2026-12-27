#!/usr/bin/env node
// Synteq UI utility compiler - Tailwind-style, zero dependencies, JIT scan.
// Scans index.html, explorer/ and templates/ for utility class names and writes
// only the utilities actually used to css/synteq-utilities.min.css (minified).
// Usage:
//   node scripts/build-utilities.mjs          # build
//   node scripts/build-utilities.mjs --check  # verify generated file is in sync
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outFile = join(root, 'css/synteq-utilities.min.css');
const scanRoots = ['index.html', 'explorer', 'templates'];
const readOnly = process.argv.includes('--check');

const colors = {
  transparent: 'transparent',
  current: 'currentColor',
  canvas: 'var(--sq-canvas)',
  sidebar: 'var(--sq-sidebar)',
  hover: 'var(--sq-hover)',
  inset: 'var(--sq-inset)',
  overlay: 'var(--sq-overlay)',
  text: 'var(--sq-text)',
  strong: 'var(--sq-text-strong)',
  subtle: 'var(--sq-text-subtle)',
  'on-accent': 'var(--sq-text-on-accent)',
  'on-solid': 'var(--sq-text-on-solid)',
  brand: 'var(--sq-brand)',
  'brand-ink': 'var(--sq-brand-ink)',
  line: 'var(--sq-line)',
  'line-strong': 'var(--sq-line-strong)',
  'line-accent': 'var(--sq-line-accent)',
  control: 'var(--sq-border-control)',
  info: 'var(--sq-status-info)',
  'info-ink': 'var(--sq-status-info-ink)',
  running: 'var(--sq-status-running)',
  ok: 'var(--sq-status-running)',
  'ok-ink': 'var(--sq-status-running-ink)',
  warn: 'var(--sq-status-warning)',
  'warn-ink': 'var(--sq-status-warning-ink)',
  err: 'var(--sq-status-error)',
  'err-ink': 'var(--sq-status-error-ink)',
  purple: 'var(--sq-accent-purple)',
  'tel-in': 'var(--sq-tel-in)',
  'tel-out': 'var(--sq-tel-out)',
  track: 'var(--sq-track)',
  scrim: 'var(--sq-scrim)',
};

const textSizes = ['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'];
const radii = {
  none: '0',
  sm: 'var(--sq-radius-micro)',
  micro: 'var(--sq-radius-micro)',
  DEFAULT: 'var(--sq-radius-control)',
  md: 'var(--sq-radius-control)',
  control: 'var(--sq-radius-control)',
  lg: 'var(--sq-radius-control)',
  xl: 'var(--sq-radius-control)',
  '2xl': 'var(--sq-radius-control)',
  full: 'var(--sq-radius-pill)',
  pill: 'var(--sq-radius-pill)',
};
const breakpoints = { sm: 480, md: 721, lg: 1080, xl: 1280 };
const stateRank = { hover: 1, focus: 2, 'focus-visible': 3, active: 4, disabled: 5 };
const stateSelector = {
  hover: ':hover',
  focus: ':focus',
  'focus-visible': ':focus-visible',
  active: ':active',
  disabled: ':disabled',
};

function esc(cls) {
  return cls.replace(/[^a-zA-Z0-9_-]/g, (ch) => '\\' + ch);
}

function splitTopLevel(token, sep) {
  const parts = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < token.length; i++) {
    const ch = token[i];
    if (ch === '[' || ch === '(') depth++;
    else if (ch === ']' || ch === ')') depth--;
    else if (ch === sep && depth === 0) {
      parts.push(token.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(token.slice(start));
  return parts;
}

function arbitrary(inner) {
  if (!inner || /[;{}<>\\]/.test(inner)) return null;
  const value = inner.replace(/_/g, ' ').trim();
  if (!value || /url\s*\(/i.test(value)) return null;
  return value;
}

function unwrapBracket(value) {
  if (!value || value[0] !== '[' || value[value.length - 1] !== ']') return null;
  return arbitrary(value.slice(1, -1));
}

function scaleValue(key, allowAuto) {
  if (key === 'auto' && allowAuto) return 'auto';
  if (key === '0') return '0';
  if (key === 'px') return '1px';
  if (/^[1-8]$/.test(key)) return `var(--sq-space-${key})`;
  const arb = unwrapBracket(key);
  if (arb != null) return arb;
  return null;
}

function negate(value) {
  if (!value || value === '0') return value;
  if (/^var\(--sq-space-/.test(value)) return `calc(${value} * -1)`;
  if (/^-/.test(value)) return value.slice(1);
  return `calc(${value} * -1)`;
}

function valueFor(prop, key) {
  if (key === 'full') return prop === 'width' ? '100%' : prop === 'height' ? '100%' : '100%';
  if (key === 'auto' || key === 'min' || key === 'max' || key === 'fit') return key === 'auto' ? 'auto' : key;
  if (key === 'screen') return prop === 'height' || prop === 'min-height' || prop === 'max-height' ? '100vh' : '100vw';
  if (key === 'dvh' || key === 'svh' || key === 'lvh') return `100${key}`;
  if (key === 'content') return 'var(--sq-content-max)';
  if (key === 'wide') return 'var(--sq-content-wide)';
  if (key === 'prose') return '65ch';
  const sp = scaleValue(key, prop === 'width' || prop === 'height' || prop === 'min-width' || prop === 'max-width');
  if (sp != null) return sp;
  const frac = key.match(/^(\d+)\/(\d+)$/);
  if (frac) return `${((Number(frac[1]) / Number(frac[2])) * 100).toFixed(4).replace(/\.?0+$/, '')}%`;
  return null;
}

function colorValue(key) {
  let base = key;
  let alpha = null;
  const slash = key.lastIndexOf('/');
  if (slash > 0) {
    const maybeAlpha = key.slice(slash + 1);
    if (/^\d{1,3}$/.test(maybeAlpha) && Number(maybeAlpha) <= 100) {
      base = key.slice(0, slash);
      alpha = Number(maybeAlpha);
    }
  }
  let value = colors[base];
  if (!value) {
    const arb = unwrapBracket(base);
    if (arb != null) value = arb;
  }
  if (!value) return null;
  if (alpha != null) {
    if (base === 'transparent') return 'transparent';
    return `color-mix(in srgb,${value} ${alpha}%,transparent)`;
  }
  return value;
}

function resolveUtility(name) {
  const exact = {
    block: [['display', 'block']],
    'inline-block': [['display', 'inline-block']],
    inline: [['display', 'inline']],
    flex: [['display', 'flex']],
    'inline-flex': [['display', 'inline-flex']],
    grid: [['display', 'grid']],
    'inline-grid': [['display', 'inline-grid']],
    hidden: [['display', 'none']],
    contents: [['display', 'contents']],
    table: [['display', 'table']],
    static: [['position', 'static']],
    relative: [['position', 'relative']],
    absolute: [['position', 'absolute']],
    fixed: [['position', 'fixed']],
    sticky: [['position', 'sticky']],
    visible: [['visibility', 'visible']],
    invisible: [['visibility', 'hidden']],
    'sr-only': [
      ['position', 'absolute'], ['width', '1px'], ['height', '1px'], ['padding', '0'], ['margin', '-1px'],
      ['overflow', 'hidden'], ['clip-path', 'inset(50%)'], ['white-space', 'nowrap'], ['border-width', '0'],
    ],
    'not-sr-only': [
      ['position', 'static'], ['width', 'auto'], ['height', 'auto'], ['padding', '0'], ['margin', '0'],
      ['overflow', 'visible'], ['clip-path', 'none'], ['white-space', 'normal'],
    ],
    'overflow-hidden': [['overflow', 'hidden']],
    'overflow-auto': [['overflow', 'auto']],
    'overflow-clip': [['overflow', 'clip']],
    'overflow-visible': [['overflow', 'visible']],
    'overflow-x-hidden': [['overflow-x', 'hidden']],
    'overflow-x-auto': [['overflow-x', 'auto']],
    'overflow-y-hidden': [['overflow-y', 'hidden']],
    'overflow-y-auto': [['overflow-y', 'auto']],
    'flex-row': [['flex-direction', 'row']],
    'flex-row-reverse': [['flex-direction', 'row-reverse']],
    'flex-col': [['flex-direction', 'column']],
    'flex-col-reverse': [['flex-direction', 'column-reverse']],
    'flex-wrap': [['flex-wrap', 'wrap']],
    'flex-wrap-reverse': [['flex-wrap', 'wrap-reverse']],
    'flex-nowrap': [['flex-wrap', 'nowrap']],
    'flex-1': [['flex', '1 1 0%']],
    'flex-auto': [['flex', '1 1 auto']],
    'flex-initial': [['flex', '0 1 auto']],
    'flex-none': [['flex', 'none']],
    grow: [['flex-grow', '1']],
    'grow-0': [['flex-grow', '0']],
    shrink: [['flex-shrink', '1']],
    'shrink-0': [['flex-shrink', '0']],
    'grid-cols-none': [['grid-template-columns', 'none']],
    'grid-cols-subgrid': [['grid-template-columns', 'subgrid']],
    'col-auto': [['grid-column', 'auto']],
    'col-span-full': [['grid-column', '1 / -1']],
    'row-auto': [['grid-row', 'auto']],
    'row-span-full': [['grid-row', '1 / -1']],
    'place-items-center': [['place-items', 'center']],
    'place-items-start': [['place-items', 'start']],
    'place-items-end': [['place-items', 'end']],
    'place-items-stretch': [['place-items', 'stretch']],
    'place-content-center': [['place-content', 'center']],
    'place-content-start': [['place-content', 'start']],
    'place-content-end': [['place-content', 'end']],
    'place-content-between': [['place-content', 'space-between']],
    'text-left': [['text-align', 'left']],
    'text-center': [['text-align', 'center']],
    'text-right': [['text-align', 'right']],
    'text-justify': [['text-align', 'justify']],
    uppercase: [['text-transform', 'uppercase']],
    lowercase: [['text-transform', 'lowercase']],
    capitalize: [['text-transform', 'capitalize']],
    'normal-case': [['text-transform', 'none']],
    italic: [['font-style', 'italic']],
    'not-italic': [['font-style', 'normal']],
    underline: [['text-decoration-line', 'underline']],
    'no-underline': [['text-decoration-line', 'none']],
    truncate: [['overflow', 'hidden'], ['text-overflow', 'ellipsis'], ['white-space', 'nowrap']],
    'text-ellipsis': [['text-overflow', 'ellipsis']],
    'text-clip': [['text-overflow', 'clip']],
    'whitespace-nowrap': [['white-space', 'nowrap']],
    'whitespace-normal': [['white-space', 'normal']],
    'whitespace-pre': [['white-space', 'pre']],
    'whitespace-pre-wrap': [['white-space', 'pre-wrap']],
    'whitespace-pre-line': [['white-space', 'pre-line']],
    'break-normal': [['overflow-wrap', 'normal'], ['word-break', 'normal']],
    'break-words': [['overflow-wrap', 'break-word']],
    'break-all': [['word-break', 'break-all']],
    'break-anywhere': [['overflow-wrap', 'anywhere']],
    'tabular-nums': [['font-variant-numeric', 'tabular-nums']],
    'proportional-nums': [['font-variant-numeric', 'proportional-nums']],
    'list-none': [['list-style-type', 'none']],
    'list-disc': [['list-style-type', 'disc']],
    'list-decimal': [['list-style-type', 'decimal']],
    'pointer-events-none': [['pointer-events', 'none']],
    'pointer-events-auto': [['pointer-events', 'auto']],
    'select-none': [['user-select', 'none']],
    'select-text': [['user-select', 'text']],
    'select-all': [['user-select', 'all']],
    'select-auto': [['user-select', 'auto']],
    'cursor-pointer': [['cursor', 'pointer']],
    'cursor-default': [['cursor', 'default']],
    'cursor-not-allowed': [['cursor', 'not-allowed']],
    'cursor-text': [['cursor', 'text']],
    'resize-none': [['resize', 'none']],
    'resize-y': [['resize', 'vertical']],
    'resize-x': [['resize', 'horizontal']],
    'appearance-none': [['appearance', 'none']],
    'aspect-square': [['aspect-ratio', '1 / 1']],
    'aspect-video': [['aspect-ratio', '16 / 9']],
    'min-h-screen': [['min-height', '100vh']],
    'min-h-dvh': [['min-height', '100dvh']],
    'min-w-full': [['min-width', '100%']],
    'max-w-full': [['max-width', '100%']],
    'max-w-none': [['max-width', 'none']],
    mono: [['font-family', 'var(--sq-font-mono)'], ['font-variant-numeric', 'tabular-nums']],
    sans: [['font-family', 'var(--sq-font-sans)']],
    'w-auto': [['width', 'auto']],
    'h-auto': [['height', 'auto']],
    border: [['border', 'var(--sq-line-h) solid var(--sq-line)']],
    'border-0': [['border-width', '0']],
    'border-2': [['border-width', '2px']],
    'border-4': [['border-width', '4px']],
    'border-solid': [['border-style', 'solid']],
    'border-dashed': [['border-style', 'dashed']],
    'border-none': [['border-style', 'none']],
    'border-t': [['border-top', 'var(--sq-line-h) solid var(--sq-line)']],
    'border-r': [['border-right', 'var(--sq-line-h) solid var(--sq-line)']],
    'border-b': [['border-bottom', 'var(--sq-line-h) solid var(--sq-line)']],
    'border-l': [['border-left', 'var(--sq-line-h) solid var(--sq-line)']],
    'border-x': [['border-left', 'var(--sq-line-h) solid var(--sq-line)'], ['border-right', 'var(--sq-line-h) solid var(--sq-line)']],
    'border-y': [['border-top', 'var(--sq-line-h) solid var(--sq-line)'], ['border-bottom', 'var(--sq-line-h) solid var(--sq-line)']],
    'border-t-0': [['border-top-width', '0']],
    'border-r-0': [['border-right-width', '0']],
    'border-b-0': [['border-bottom-width', '0']],
    'border-l-0': [['border-left-width', '0']],
    'border-t-2': [['border-top-width', '2px']],
    'border-r-2': [['border-right-width', '2px']],
    'border-b-2': [['border-bottom-width', '2px']],
    'border-l-2': [['border-left-width', '2px']],
    rounded: [['border-radius', radii.DEFAULT]],
    'transition-colors': [
      ['transition-property', 'background-color,color,border-color,opacity,transform'],
      ['transition-duration', 'var(--sq-dur-instant)'],
      ['transition-timing-function', 'var(--sq-ease)'],
    ],
    transition: [
      ['transition-property', 'color,background-color,border-color,opacity,box-shadow,transform'],
      ['transition-duration', 'var(--sq-dur-fast)'],
      ['transition-timing-function', 'var(--sq-ease)'],
    ],
    'outline-none': [['outline', 'none']],
  };

  if (exact[name]) return { props: exact[name], suffix: '' };

  // Spacing: padding / margin (with negative margin prefix: -mt-2)
  const spacing = name.match(/^(-)?(p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me)-(.+)$/);
  if (spacing) {
    const negative = spacing[1] === '-';
    const prefix = spacing[2];
    const key = spacing[3];
    if (negative && !prefix.startsWith('m')) return null;
    const isMargin = prefix.startsWith('m');
    const value = scaleValue(key, isMargin && !negative);
    if (value == null) return null;
    const finalValue = negative ? negate(value) : value;
    const map = {
      p: ['padding'],
      px: ['padding-left', 'padding-right'],
      py: ['padding-top', 'padding-bottom'],
      pt: ['padding-top'],
      pr: ['padding-right'],
      pb: ['padding-bottom'],
      pl: ['padding-left'],
      ps: ['padding-inline-start'],
      pe: ['padding-inline-end'],
      m: ['margin'],
      mx: ['margin-left', 'margin-right'],
      my: ['margin-top', 'margin-bottom'],
      mt: ['margin-top'],
      mr: ['margin-right'],
      mb: ['margin-bottom'],
      ml: ['margin-left'],
      ms: ['margin-inline-start'],
      me: ['margin-inline-end'],
    };
    return { props: map[prefix].map((prop) => [prop, finalValue]), suffix: '' };
  }
  // Gap
  const gap = name.match(/^gap(?:-(x|y))?-([^-]+)$/);
  if (gap) {
    const value = scaleValue(gap[2], false);
    if (value == null) return null;
    const prop = gap[1] === 'x' ? 'column-gap' : gap[1] === 'y' ? 'row-gap' : 'gap';
    return { props: [[prop, value]], suffix: '' };
  }

  // Stack spacing
  const space = name.match(/^space-(x|y)-(.+)$/);
  if (space) {
    const value = scaleValue(space[2], false);
    if (value == null) return null;
    const prop = space[1] === 'x' ? 'margin-left' : 'margin-top';
    return { props: [[prop, value]], suffix: '>:not([hidden])~:not([hidden])' };
  }

  // Size utilities
  const size = name.match(/^(min-w|min-h|max-w|max-h|w|h|size)-(.+)$/);
  if (size) {
    const [, prefix, key] = size;
    const propMap = { w: 'width', h: 'height', 'min-w': 'min-width', 'min-h': 'min-height', 'max-w': 'max-width', 'max-h': 'max-height' };
    if (prefix === 'size') {
      const val = valueFor('width', key);
      if (val == null) return null;
      return { props: [['width', val], ['height', val]], suffix: '' };
    }
    const value = valueFor(propMap[prefix], key);
    if (value == null) return null;
    return { props: [[propMap[prefix], value]], suffix: '' };
  }

  // Inset / position
  const inset = name.match(/^(inset|inset-x|inset-y|top|right|bottom|left)-(.+)$/);
  if (inset) {
    const [, prefix, keyRaw] = inset;
    let key = keyRaw;
    let negative = false;
    if (key.startsWith('-')) {
      negative = true;
      key = key.slice(1);
    }
    let value;
    if (key === 'full') value = '100%';
    else if (key === 'auto') value = 'auto';
    else value = scaleValue(key, false);
    if (value == null) return null;
    if (negative) value = negate(value);
    const map = {
      inset: ['top', 'right', 'bottom', 'left'],
      'inset-x': ['left', 'right'],
      'inset-y': ['top', 'bottom'],
      top: ['top'],
      right: ['right'],
      bottom: ['bottom'],
      left: ['left'],
    };
    return { props: map[prefix].map((prop) => [prop, value]), suffix: '' };
  }

  // Align / justify / self
  const items = name.match(/^items-(start|center|end|baseline|stretch)$/);
  if (items) return { props: [['align-items', items[1] === 'start' ? 'flex-start' : items[1] === 'end' ? 'flex-end' : items[1]]], suffix: '' };
  const justify = name.match(/^justify-(start|center|end|between|around|evenly|stretch)$/);
  if (justify) {
    const map = { start: 'flex-start', end: 'flex-end', between: 'space-between', around: 'space-around', evenly: 'space-evenly' };
    return { props: [['justify-content', map[justify[1]] || justify[1]]], suffix: '' };
  }
  const self = name.match(/^self-(auto|start|center|end|stretch|baseline)$/);
  if (self) {
    const map = { start: 'flex-start', end: 'flex-end' };
    return { props: [['align-self', map[self[1]] || self[1]]], suffix: '' };
  }

  // Grid columns / spans / rows
  const gridCols = name.match(/^grid-cols-(.+)$/);
  if (gridCols) {
    const key = gridCols[1];
    if (/^([1-9]|1[0-2])$/.test(key)) return { props: [['grid-template-columns', `repeat(${key},minmax(0,1fr))`]], suffix: '' };
    const arb = unwrapBracket(key);
    if (arb != null) return { props: [['grid-template-columns', arb]], suffix: '' };
    return null;
  }
  const gridRows = name.match(/^grid-rows-(.+)$/);
  if (gridRows) {
    const key = gridRows[1];
    if (/^([1-6])$/.test(key)) return { props: [['grid-template-rows', `repeat(${key},minmax(0,1fr))`]], suffix: '' };
    const arb = unwrapBracket(key);
    if (arb != null) return { props: [['grid-template-rows', arb]], suffix: '' };
    return null;
  }
  const colSpan = name.match(/^col-span-(.+)$/);
  if (colSpan) {
    if (/^([1-9]|1[0-2])$/.test(colSpan[1])) return { props: [['grid-column', `span ${colSpan[1]}/span ${colSpan[1]}`]], suffix: '' };
    return null;
  }
  const rowSpan = name.match(/^row-span-(.+)$/);
  if (rowSpan) {
    if (/^([1-9]|1[0-2])$/.test(rowSpan[1])) return { props: [['grid-row', `span ${rowSpan[1]}/span ${rowSpan[1]}`]], suffix: '' };
    return null;
  }

  // Font weight / family / leading / tracking
  const font = name.match(/^font-(normal|medium|semibold|bold|sans|mono)$/);
  if (font) {
    if (font[1] === 'sans') return { props: [['font-family', 'var(--sq-font-sans)']], suffix: '' };
    if (font[1] === 'mono') return { props: [['font-family', 'var(--sq-font-mono)']], suffix: '' };
    const weights = { normal: 'regular', medium: 'medium', semibold: 'semibold', bold: 'bold' };
    return { props: [['font-weight', `var(--sq-fw-${weights[font[1]]})`]], suffix: '' };
  }
  const leading = name.match(/^leading-(none|tight|normal|base)$/);
  if (leading) {
    const values = { none: '1', tight: 'var(--sq-leading-tight)', normal: 'var(--sq-leading-base)', base: 'var(--sq-leading-base)' };
    return { props: [['line-height', values[leading[1]]]], suffix: '' };
  }
  const tracking = name.match(/^tracking-(tighter|tight|normal|wide|wider|widest)$/);
  if (tracking) {
    const values = { tighter: '-0.05em', tight: '-0.025em', normal: '0', wide: '0.025em', wider: '0.05em', widest: '0.1em' };
    return { props: [['letter-spacing', values[tracking[1]]]], suffix: '' };
  }

  // Text size / color
  const text = name.match(/^text-(.+)$/);
  if (text) {
    const key = text[1];
    if (textSizes.includes(key)) {
      const props = [['font-size', `var(--sq-text-${key})`]];
      if (key === '2xl' || key === '3xl') props.push(['line-height', 'var(--sq-leading-tight)']);
      return { props, suffix: '' };
    }
    const arb = unwrapBracket(key);
    if (arb != null && !/^(#|rgb|hsl|var\(--sq-(?:canvas|sidebar|hover|inset|overlay|text|brand|status|accent|tel|track|line|scrim))/i.test(arb)) {
      return { props: [['font-size', arb]], suffix: '' };
    }
    const color = colorValue(key);
    if (color != null) return { props: [['color', color]], suffix: '' };
    if (arb != null) return { props: [['color', arb]], suffix: '' };
    return null;
  }

  // Background color
  const bg = name.match(/^bg-(.+)$/);
  if (bg) {
    if (bg[1] === 'none') return { props: [['background-image', 'none']], suffix: '' };
    const color = colorValue(bg[1]);
    if (color != null) return { props: [['background-color', color]], suffix: '' };
    const arb = unwrapBracket(bg[1]);
    if (arb != null) return { props: [['background-color', arb]], suffix: '' };
    return null;
  }

  // Border colors / side colors
  const borderColor = name.match(/^border-(t|r|b|l|x|y)-(.+)$/);
  if (borderColor) {
    const key = borderColor[2];
    if (/^\d+$/.test(key)) {
      const map = { t: 'border-top-width', r: 'border-right-width', b: 'border-bottom-width', l: 'border-left-width' };
      if (map[borderColor[1]]) return { props: [[map[borderColor[1]], `${key}px`]], suffix: '' };
    }
    const color = colorValue(key);
    if (color != null) {
      const map = { t: ['border-top-color'], r: ['border-right-color'], b: ['border-bottom-color'], l: ['border-left-color'], x: ['border-left-color', 'border-right-color'], y: ['border-top-color', 'border-bottom-color'] };
      return { props: map[borderColor[1]].map((prop) => [prop, color]), suffix: '' };
    }
    return null;
  }
  const borderAny = name.match(/^border-(.+)$/);
  if (borderAny) {
    const key = borderAny[1];
    if (/^\d+$/.test(key)) return { props: [['border-width', `${key}px`]], suffix: '' };
    const color = colorValue(key);
    if (color != null) return { props: [['border-color', color]], suffix: '' };
    return null;
  }

  // Radius
  const rounded = name.match(/^rounded(?:-(.+))?$/);
  if (rounded) {
    const key = rounded[1] || 'DEFAULT';
    const map = { t: ['border-top-left-radius', 'border-top-right-radius'], r: ['border-top-right-radius', 'border-bottom-right-radius'], b: ['border-bottom-right-radius', 'border-bottom-left-radius'], l: ['border-top-left-radius', 'border-bottom-left-radius'], x: ['border-top-left-radius', 'border-bottom-left-radius'], y: ['border-top-right-radius', 'border-bottom-right-radius'] };
    if (map[key]) return { props: map[key].map((prop) => [prop, radii.DEFAULT]), suffix: '' };
    if (radii[key]) return { props: [['border-radius', radii[key]]], suffix: '' };
    const side = key.match(/^([trblxy])-(.+)$/);
    if (side && radii[side[2]]) return { props: map[side[1]].map((prop) => [prop, radii[side[2]]]), suffix: '' };
    return null;
  }

  // Opacity / z-index / duration
  const opacity = name.match(/^opacity-(.+)$/);
  if (opacity) {
    const key = opacity[1];
    if (key === '0') return { props: [['opacity', '0']], suffix: '' };
    if (key === '100') return { props: [['opacity', '1']], suffix: '' };
    if (/^\d{1,3}$/.test(key) && Number(key) <= 100) return { props: [['opacity', String(Number(key) / 100)]], suffix: '' };
    const arb = unwrapBracket(key);
    if (arb != null) return { props: [['opacity', arb]], suffix: '' };
    return null;
  }
  const z = name.match(/^z-(.+)$/);
  if (z) {
    const keys = { sticky: 'var(--sq-z-sticky)', dock: 'var(--sq-z-dock)', dropdown: 'var(--sq-z-dropdown)', popover: 'var(--sq-z-popover)', skip: 'var(--sq-z-skip)' };
    if (keys[z[1]]) return { props: [['z-index', keys[z[1]]]], suffix: '' };
    if (/^\d{1,3}$/.test(z[1])) return { props: [['z-index', z[1]]], suffix: '' };
    const arb = unwrapBracket(z[1]);
    if (arb != null) return { props: [['z-index', arb]], suffix: '' };
    return null;
  }
  const duration = name.match(/^duration-(instant|fast|normal|slow|slower)$/);
  if (duration) return { props: [['transition-duration', `var(--sq-dur-${duration[1]})`]], suffix: '' };

  // Flex basis
  const basis = name.match(/^basis-(.+)$/);
  if (basis) {
    const value = valueFor('width', basis[1]);
    if (value != null) return { props: [['flex-basis', value]], suffix: '' };
  }

  return null;
}

function compileClass(token) {
  if (!token || token.startsWith('.') || token.includes('${')) return null;
  const parts = splitTopLevel(token, ':');
  const base = parts.pop();
  const variants = parts;
  if (!base || variants.some((v) => v.includes('[') || v.includes(']'))) return null;

  let stateList = [];
  let responsive = null;
  for (const variant of variants) {
    if (Object.prototype.hasOwnProperty.call(stateSelector, variant)) stateList.push(variant);
    else if (Object.prototype.hasOwnProperty.call(breakpoints, variant)) {
      const width = breakpoints[variant];
      responsive = Math.max(responsive || 0, width);
    } else return null;
  }

  const resolved = resolveUtility(base);
  if (!resolved) return null;
  const pseudo = stateList.map((s) => stateSelector[s]).join('');
  const selector = '.' + esc(token) + pseudo + resolved.suffix;
  const decl = resolved.props.map(([prop, value]) => `${prop}:${value}`).join(';');
  const stateOrder = stateList.length ? Math.max(...stateList.map((s) => stateRank[s])) : 0;
  const responsiveIndex = responsive == null ? 0 : Object.keys(breakpoints).indexOf(Object.keys(breakpoints).find((k) => breakpoints[k] === responsive)) + 1;
  return {
    selector,
    decl,
    media: responsive == null ? '' : `(min-width:${responsive}px)`,
    sort: [responsiveIndex, stateOrder, token],
  };
}

function collectFiles() {
  const files = [];
  const skip = new Set(['.git', 'node_modules', '.kilo', 'fonts', 'icons', 'css', 'scripts']);
  const walk = (entry) => {
    const abs = join(root, entry);
    if (!existsSync(abs)) return;
    const st = statSync(abs);
    if (st.isFile()) {
      if (/\.(html|js)$/i.test(abs) && !/synteq-ui\.js$/i.test(abs)) files.push(abs);
      return;
    }
    for (const name of readdirSync(abs)) {
      if (skip.has(name)) continue;
      walk(join(entry, name));
    }
  };
  for (const entry of scanRoots) walk(entry);
  return files;
}

function extractTokens() {
  const tokens = new Set();
  for (const file of collectFiles()) {
    const text = readFileSync(file, 'utf8');
    if (file.endsWith('.html')) {
      for (const m of text.matchAll(/\bclass\s*=\s*("([^"]*)"|'([^']*)')/gi)) {
        const value = m[2] != null ? m[2] : m[3];
        for (const token of value.split(/\s+/)) if (token) tokens.add(token);
      }
    } else {
      // JS: only class-bearing contexts (markup strings, classList, className).
      const addClasses = (value) => {
        for (const token of value.split(/\s+/)) if (token) tokens.add(token);
      };
      for (const m of text.matchAll(/\bclass\s*=\s*("([^"]*)"|'([^']*)')/gi)) {
        addClasses(m[2] != null ? m[2] : m[3]);
      }
      for (const m of text.matchAll(/classList\.(?:add|remove|toggle)\(\s*(['"])([^'"]+)\1/g)) addClasses(m[2]);
      for (const m of text.matchAll(/\bclassName\s*=\s*(['"])([^'"]+)\1/g)) addClasses(m[2]);
      for (const m of text.matchAll(/setAttribute\(\s*(['"])class\1\s*,\s*(['"])([^'"]+)\2/g)) addClasses(m[3]);
    }
  }
  return tokens;
}

function minify(css) {
  return css
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>~])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim() + '\n';
}

const tokens = extractTokens();
const compiled = new Map();
for (const token of tokens) {
  const rule = compileClass(token);
  if (rule && !compiled.has(token)) compiled.set(token, rule);
}
const rules = [...compiled.values()].sort((a, b) => {
  for (let i = 0; i < 3; i++) {
    if (a.sort[i] < b.sort[i]) return -1;
    if (a.sort[i] > b.sort[i]) return 1;
  }
  return 0;
});

let css = '';
let currentMedia = null;
for (const rule of rules) {
  const block = `${rule.selector}{${rule.decl}}`;
  if (rule.media !== currentMedia) {
    if (currentMedia) css += '}';
    if (rule.media) css += `@media${rule.media}{`;
    currentMedia = rule.media;
  }
  css += block;
}
if (currentMedia) css += '}';
const output = minify(css);

if (readOnly) {
  const existing = existsSync(outFile) ? readFileSync(outFile, 'utf8') : '';
  if (existing !== output) {
    console.error(`Utilities out of date: run node scripts/build-utilities.mjs (${compiled.size} used utilities)`);
    process.exit(1);
  }
  console.log(`Utilities in sync (${compiled.size} used utilities, ${(Buffer.byteLength(output) / 1024).toFixed(2)} KB).`);
} else {
  writeFileSync(outFile, output);
  console.log(`built ${relative(root, outFile)} (${compiled.size} used utilities, ${(Buffer.byteLength(output) / 1024).toFixed(2)} KB minified, scanned ${collectFiles().length} files)`);
}

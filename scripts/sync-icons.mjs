#!/usr/bin/env node
// Synteq UI icon inventory sync - zero dependencies.
// Source of truth: Google Material Design Icons 4.0.0 archive
// (https://github.com/google/material-design-icons/releases/tag/4.0.0).
// Usage:
//   node scripts/sync-icons.mjs --zip path/to/4.0.0.zip
//       -> regenerate icons/synteq-icons.json + icons/synteq-icons.js
//   node scripts/sync-icons.mjs --check
//       -> verify the generated JS module matches the JSON manifest
//          and that Material source metadata is intact.
//   node scripts/sync-icons.mjs --check --zip path/to/4.0.0.zip
//       -> additionally verify the manifest matches the archive.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'icons');
const jsonPath = join(outDir, 'synteq-icons.json');
const jsPath = join(outDir, 'synteq-icons.js');
const args = process.argv.slice(2);
const CHECK = args.includes('--check');
const zipArg = args.indexOf('--zip');
const ZIP = zipArg !== -1 ? args[zipArg + 1] : process.env.MATERIAL_ICONS_ZIP;

const SOURCE_COLLECTION = 'material';
const SOURCE_META = {
  provider: 'Google Material Design Icons',
  collection: SOURCE_COLLECTION,
  collectionUrl: 'https://fonts.google.com/icons',
  repository: 'https://github.com/google/material-design-icons',
  releaseTag: '4.0.0',
  archive: 'https://github.com/google/material-design-icons/archive/refs/tags/4.0.0.zip',
  font: 'fonts/MaterialIcons-Regular.ttf',
  fontOutlined: 'fonts/MaterialIconsOutlined-Regular.otf',
  name: 'Material Icons',
  author: 'Google LLC',
  license: 'Apache-2.0',
  licenseId: 'Apache-2.0',
  licenseUrl: 'https://www.apache.org/licenses/LICENSE-2.0',
  licenseFile: 'icons/MATERIAL_ICONS_LICENSE.txt',
  totalInCollection: 1503,
};

// Legacy Synteq / Lucide names kept as aliases so existing data-sq-icon slots
// and SynteqUI.icon() calls keep working after the Material Icons migration.
const ALIASES = {
  home: 'home',
  'layout-dashboard': 'dashboard',
  search: 'search',
  menu: 'menu',
  x: 'close',
  'panel-left': 'view_sidebar',
  'panel-left-close': 'keyboard_tab',
  'panel-left-open': 'menu_open',
  'chevron-left': 'chevron_left',
  'chevron-right': 'chevron_right',
  'chevron-up': 'expand_less',
  'chevron-down': 'expand_more',
  'chevrons-left': 'first_page',
  'chevrons-right': 'last_page',
  'arrow-left': 'arrow_back',
  'arrow-right': 'arrow_forward',
  'arrow-up': 'arrow_upward',
  'arrow-down': 'arrow_downward',
  'arrow-up-down': 'swap_vert',
  'more-horizontal': 'more_horiz',
  'more-vertical': 'more_vert',
  'external-link': 'open_in_new',
  link: 'link',
  unlink: 'link_off',
  compass: 'explore',
  'map-pin': 'place',
  globe: 'public',
  command: 'keyboard',
  'corner-down-left': 'keyboard_return',
  'corner-up-right': 'subdirectory_arrow_right',
  plus: 'add',
  minus: 'remove',
  check: 'check',
  copy: 'content_copy',
  clipboard: 'content_paste',
  'clipboard-check': 'assignment_turned_in',
  'clipboard-list': 'assignment',
  download: 'file_download',
  upload: 'file_upload',
  'trash-2': 'delete',
  pencil: 'edit',
  save: 'save',
  send: 'send',
  'share-2': 'share',
  filter: 'filter_list',
  eye: 'visibility',
  'eye-off': 'visibility_off',
  lock: 'lock',
  unlock: 'lock_open',
  key: 'vpn_key',
  play: 'play_arrow',
  pause: 'pause',
  power: 'power_settings_new',
  'log-out': 'logout',
  settings: 'settings',
  'sliders-horizontal': 'tune',
  bell: 'notifications',
  'bell-off': 'notifications_off',
  bookmark: 'bookmark',
  flag: 'flag',
  pin: 'push_pin',
  printer: 'print',
  wrench: 'build',
  repeat: 'repeat',
  'undo-2': 'undo',
  'redo-2': 'redo',
  scan: 'qr_code_scanner',
  'qr-code': 'qr_code',
  'refresh-cw': 'refresh',
  'rotate-ccw': 'replay',
  'rotate-cw': 'rotate_right',
  expand: 'open_in_full',
  shrink: 'close_fullscreen',
  'maximize-2': 'fullscreen',
  'minimize-2': 'fullscreen_exit',
  'shopping-cart': 'shopping_cart',
  'credit-card': 'credit_card',
  receipt: 'receipt',
  'circle-check': 'check_circle',
  'circle-x': 'cancel',
  'triangle-alert': 'warning',
  'circle-alert': 'error',
  info: 'info',
  'circle-help': 'help',
  clock: 'schedule',
  timer: 'timer',
  history: 'history',
  activity: 'insights',
  gauge: 'speed',
  shield: 'shield',
  'shield-check': 'verified_user',
  'shield-alert': 'security',
  'loader-circle': 'autorenew',
  'badge-check': 'verified',
  'circle-dot': 'lens',
  wifi: 'wifi',
  'wifi-off': 'wifi_off',
  signal: 'signal_cellular_alt',
  battery: 'battery_full',
  'battery-charging': 'battery_charging_full',
  zap: 'bolt',
  flame: 'whatshot',
  star: 'star',
  heart: 'favorite',
  award: 'emoji_events',
  target: 'gps_fixed',
  'chart-column': 'bar_chart',
  'chart-line': 'show_chart',
  'chart-pie': 'pie_chart',
  'chart-area': 'multiline_chart',
  'trending-up': 'trending_up',
  'trending-down': 'trending_down',
  table: 'table_chart',
  list: 'list',
  'list-checks': 'playlist_add_check',
  'layout-grid': 'grid_view',
  'layout-list': 'view_list',
  database: 'storage',
  server: 'dns',
  'hard-drive': 'storage',
  cpu: 'memory',
  'memory-stick': 'memory',
  network: 'settings_ethernet',
  cloud: 'cloud',
  'cloud-upload': 'cloud_upload',
  'cloud-download': 'cloud_download',
  terminal: 'keyboard',
  'square-terminal': 'keyboard',
  code: 'code',
  braces: 'code',
  file: 'insert_drive_file',
  'file-text': 'description',
  'file-code': 'code',
  folder: 'folder',
  'folder-open': 'folder_open',
  layers: 'layers',
  box: 'inventory',
  package: 'inventory',
  archive: 'archive',
  'git-branch': 'call_split',
  'git-commit': 'radio_button_checked',
  'git-merge': 'merge_type',
  workflow: 'account_tree',
  container: 'view_in_ar',
  cable: 'settings_input_component',
  plug: 'power',
  router: 'router',
  user: 'person',
  users: 'group',
  'user-plus': 'person_add',
  'user-x': 'person_remove',
  'user-check': 'how_to_reg',
  mail: 'mail',
  'message-square': 'chat',
  phone: 'phone',
  'at-sign': 'alternate_email',
  'id-card': 'badge',
  contact: 'contact_page',
  'building-2': 'business',
  briefcase: 'work',
  sun: 'wb_sunny',
  moon: 'brightness_2',
  monitor: 'desktop_windows',
  smartphone: 'smartphone',
  laptop: 'laptop',
  tablet: 'tablet',
  languages: 'translate',
  tag: 'label',
  tags: 'label',
  'book-open': 'menu_book',
  'life-buoy': 'help',
  rocket: 'launch',
  sparkles: 'auto_awesome',
  puzzle: 'extension',
  component: 'widgets',
  blocks: 'widgets',
  palette: 'palette',
  image: 'image',
  camera: 'photo_camera',
  video: 'videocam',
  mic: 'mic',
  'volume-2': 'volume_up',
  'volume-x': 'volume_off',
  calendar: 'calendar_today',
  'calendar-days': 'date_range',
  shapes: 'category',
  'wand-sparkles': 'auto_fix_high',
  'thumbs-up': 'thumb_up',
  'thumbs-down': 'thumb_down',
};

const CATEGORY_ORDER = [
  'action', 'alert', 'av', 'communication', 'content', 'device', 'editor',
  'file', 'hardware', 'home', 'image', 'maps', 'navigation', 'notification',
  'places', 'social', 'toggle',
];

function readZipEntryNames(zipPath) {
  const buf = readFileSync(zipPath);
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('Invalid zip: EOCD record not found');
  let total = buf.readUInt16LE(eocd + 10);
  let offset = buf.readUInt32LE(eocd + 16);
  if (total === 0xffff || offset === 0xffffffff) {
    const loc = eocd - 20;
    if (loc < 0 || buf.readUInt32LE(loc) !== 0x07064b50) throw new Error('Invalid zip: ZIP64 locator not found');
    const z64 = Number(buf.readBigUInt64LE(loc + 8));
    if (buf.readUInt32LE(z64) !== 0x06064b50) throw new Error('Invalid zip: ZIP64 EOCD not found');
    total = Number(buf.readBigUInt64LE(z64 + 32));
    offset = Number(buf.readBigUInt64LE(z64 + 48));
  }
  const names = [];
  for (let n = 0; n < total; n++) {
    if (buf.readUInt32LE(offset) !== 0x02014b50) throw new Error('Invalid zip: bad central directory header');
    const nameLen = buf.readUInt16LE(offset + 28);
    const extraLen = buf.readUInt16LE(offset + 30);
    const commentLen = buf.readUInt16LE(offset + 32);
    names.push(buf.toString('utf8', offset + 46, offset + 46 + nameLen));
    offset += 46 + nameLen + extraLen + commentLen;
  }
  return names;
}

function keywordsFor(name, category, aliasNames) {
  const words = name.split('_').filter(Boolean);
  const base = new Set([...words, category, ...aliasNames]);
  aliasNames.forEach(alias => String(alias).split(/[-_]/).filter(Boolean).forEach(w => base.add(w)));
  return Array.from(base).filter(Boolean).sort();
}

function generateInventory(zipPath) {
  const names = readZipEntryNames(zipPath);
  const pattern = /^material-design-icons-4\.0\.0\/src\/([^/]+)\/([^/]+)\/materialicons\/24px\.svg$/;
  const icons = {};
  const reverseAliases = {};
  Object.entries(ALIASES).forEach(([alias, target]) => {
    (reverseAliases[target] = reverseAliases[target] || []).push(alias);
  });
  const missingAliases = [];
  for (const entry of names) {
    const m = entry.match(pattern);
    if (!m) continue;
    const category = m[1];
    const name = m[2];
    if (icons[name]) continue;
    icons[name] = {
      id: `${SOURCE_COLLECTION}:${name}`,
      ligature: name,
      category,
      keywords: keywordsFor(name, category, reverseAliases[name] || []),
    };
  }
  const iconNames = Object.keys(icons);
  if (iconNames.length < 1000) throw new Error(`Unexpectedly small Material set (${iconNames.length})`);
  const aliases = {};
  for (const [alias, target] of Object.entries(ALIASES)) {
    if (!icons[target]) { missingAliases.push(`${alias} -> ${target}`); continue; }
    aliases[alias] = target;
  }
  const categories = CATEGORY_ORDER.filter(c => iconNames.some(n => icons[n].category === c));
  for (const name of iconNames) {
    if (!categories.includes(icons[name].category)) categories.push(icons[name].category);
  }
  return {
    inventory: {
      schema: 2,
      name: 'Synteq UI Material Icon Inventory',
      source: { ...SOURCE_META, totalInCollection: iconNames.length },
      width: 24,
      height: 24,
      categories,
      aliases,
      icons,
    },
    missingAliases,
  };
}

function jsText(inventory) {
  return '/* Generated by scripts/sync-icons.mjs from Google Material Design Icons 4.0.0. Do not edit by hand. */\n' +
    '(function (global) {\n' +
    "  'use strict';\n" +
    '  global.SynteqIconInventory = ' + JSON.stringify(inventory) + ';\n' +
    "})(typeof window !== 'undefined' ? window : globalThis);\n";
}

function checkInventory(manifest, fromZip) {
  let stale = false;
  for (const key of ['provider', 'collection', 'repository', 'releaseTag', 'license', 'licenseId']) {
    if (!manifest.source || manifest.source[key] !== SOURCE_META[key]) stale = true;
  }
  const iconNames = Object.keys(manifest.icons || {});
  if (iconNames.length < 1000) stale = true;
  if (!manifest.aliases || typeof manifest.aliases !== 'object') stale = true;
  const expectedJs = jsText(manifest);
  try {
    if (readFileSync(jsPath, 'utf8') !== expectedJs) stale = true;
  } catch { stale = true; }
  if (fromZip) {
    const { inventory } = fromZip;
    try {
      if (readFileSync(jsonPath, 'utf8') !== JSON.stringify(inventory, null, 2) + '\n') stale = true;
    } catch { stale = true; }
  }
  return stale;
}

async function main() {
  if (CHECK) {
    let oldJson;
    try { oldJson = readFileSync(jsonPath, 'utf8'); } catch { oldJson = ''; }
    let manifest = null;
    try { manifest = JSON.parse(oldJson); } catch { manifest = null; }
    if (!manifest) { console.error('Icon manifest missing or invalid. Run with --zip.'); process.exit(1); }
    const fromZip = ZIP ? generateInventory(ZIP) : null;
    if (fromZip && fromZip.missingAliases.length) {
      console.warn('Alias targets missing from archive:', fromZip.missingAliases.join(', '));
    }
    if (checkInventory(manifest, fromZip)) {
      console.error('Icon inventory is stale. Run: node scripts/sync-icons.mjs --zip <material-design-icons-4.0.0.zip>');
      process.exit(1);
    }
    console.log(`Icon inventory up to date (${Object.keys(manifest.icons).length} Material icons, ${Object.keys(manifest.aliases || {}).length} aliases).`);
    return;
  }

  if (!ZIP || !existsSync(ZIP)) {
    console.error('Missing archive. Run: node scripts/sync-icons.mjs --zip <material-design-icons-4.0.0.zip>');
    process.exit(1);
  }
  const { inventory, missingAliases } = generateInventory(ZIP);
  if (missingAliases.length) console.warn('Alias targets missing from archive:', missingAliases.join(', '));
  mkdirSync(outDir, { recursive: true });
  writeFileSync(jsonPath, JSON.stringify(inventory, null, 2) + '\n');
  writeFileSync(jsPath, jsText(inventory));
  console.log(`Wrote ${Object.keys(inventory.icons).length} Material icons (${Object.keys(inventory.aliases).length} aliases) to icons/synteq-icons.json + .js`);
}

main().catch(err => { console.error(err); process.exit(1); });

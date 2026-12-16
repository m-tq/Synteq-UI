#!/usr/bin/env node
// Synteq UI icon inventory sync - zero dependencies.
// Source of truth: Icones (https://icones.js.org) / Iconify JSON for Lucide.
// Usage:
//   node scripts/sync-icons.mjs          -> regenerate icons/synteq-icons.json + .js
//   node scripts/sync-icons.mjs --check  -> fail if generated files are stale
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'icons');
const CHECK = process.argv.includes('--check');

const SOURCE_COLLECTION = 'lucide';
const SOURCE_JSON = `https://icones.js.org/collections/${SOURCE_COLLECTION}.json`;
const COLLECTIONS_INDEX = 'https://icones.js.org/collections.json';

// Curated inventory for operator/dashboard interfaces. Names are Iconify ids
// inside the Lucide collection (prefix lucide:). Categories drive the explorer.
const CURATION = {
  navigation: [
    'home', 'layout-dashboard', 'search', 'menu', 'x', 'panel-left', 'panel-left-close', 'panel-left-open',
    'chevron-left', 'chevron-right', 'chevron-up', 'chevron-down', 'chevrons-left', 'chevrons-right',
    'arrow-left', 'arrow-right', 'arrow-up', 'arrow-down', 'arrow-up-down', 'more-horizontal', 'more-vertical',
    'external-link', 'link', 'unlink', 'compass', 'map-pin', 'globe', 'command', 'corner-down-left', 'corner-up-right',
  ],
  action: [
    'plus', 'minus', 'check', 'copy', 'clipboard', 'clipboard-check', 'clipboard-list', 'download', 'upload',
    'trash-2', 'pencil', 'save', 'send', 'share-2', 'filter', 'eye', 'eye-off', 'lock', 'unlock', 'key',
    'play', 'pause', 'power', 'log-out', 'settings', 'sliders-horizontal', 'bell', 'bell-off', 'bookmark', 'flag',
    'pin', 'printer', 'wrench', 'repeat', 'undo-2', 'redo-2', 'scan', 'qr-code', 'refresh-cw', 'rotate-ccw',
    'rotate-cw', 'expand', 'shrink', 'maximize-2', 'minimize-2', 'shopping-cart', 'credit-card', 'receipt',
  ],
  status: [
    'circle-check', 'circle-x', 'triangle-alert', 'circle-alert', 'info', 'circle-help', 'clock', 'timer', 'history',
    'activity', 'gauge', 'shield', 'shield-check', 'shield-alert', 'loader-circle', 'badge-check', 'circle-dot',
    'wifi', 'wifi-off', 'signal', 'battery', 'battery-charging', 'zap', 'flame', 'star', 'heart', 'award', 'target',
  ],
  data: [
    'chart-column', 'chart-line', 'chart-pie', 'chart-area', 'trending-up', 'trending-down', 'table', 'list',
    'list-checks', 'layout-grid', 'layout-list', 'database', 'server', 'hard-drive', 'cpu', 'memory-stick',
    'network', 'cloud', 'cloud-upload', 'cloud-download', 'terminal', 'square-terminal', 'code', 'braces',
    'file', 'file-text', 'file-code', 'folder', 'folder-open', 'layers', 'box', 'package', 'archive',
    'git-branch', 'git-commit', 'git-merge', 'workflow', 'container', 'cable', 'plug', 'router',
  ],
  users: [
    'user', 'users', 'user-plus', 'user-x', 'user-check', 'mail', 'message-square', 'phone', 'at-sign',
    'id-card', 'contact', 'building-2', 'briefcase',
  ],
  misc: [
    'sun', 'moon', 'monitor', 'smartphone', 'laptop', 'tablet', 'languages', 'tag', 'tags', 'book-open',
    'life-buoy', 'rocket', 'sparkles', 'puzzle', 'component', 'blocks', 'palette', 'image', 'camera', 'video',
    'mic', 'volume-2', 'volume-x', 'calendar', 'calendar-days', 'shapes', 'wand-sparkles', 'thumbs-up', 'thumbs-down',
  ],
};

// Extra search terms beyond the name tokens. Keep compact and human-friendly.
const KEYWORDS = {
  home: ['house', 'start', 'dashboard'],
  'layout-dashboard': ['overview', 'dashboard', 'grid'],
  search: ['find', 'magnify', 'lookup'],
  menu: ['hamburger', 'navigation'],
  x: ['close', 'dismiss', 'delete'],
  'panel-left': ['sidebar', 'dock', 'navigation'],
  'external-link': ['open', 'new tab'],
  link: ['url', 'chain'],
  unlink: ['disconnect', 'remove link'],
  globe: ['world', 'language', 'network'],
  command: ['shortcut', 'terminal', 'palette'],
  plus: ['add', 'create', 'new'],
  minus: ['remove', 'subtract'],
  check: ['done', 'confirm', 'ok'],
  copy: ['duplicate', 'clipboard'],
  download: ['save', 'export'],
  upload: ['import', 'send'],
  'trash-2': ['delete', 'remove', 'destroy'],
  pencil: ['edit', 'rename', 'write'],
  save: ['store', 'persist'],
  send: ['submit', 'deliver'],
  filter: ['funnel', 'narrow'],
  eye: ['view', 'show', 'preview', 'reveal'],
  'eye-off': ['hide', 'conceal', 'mask'],
  lock: ['secure', 'private', 'closed'],
  unlock: ['open', 'public'],
  key: ['secret', 'token', 'api key', 'password'],
  play: ['start', 'run', 'resume'],
  pause: ['stop', 'hold'],
  power: ['shutdown', 'boot', 'on'],
  'log-out': ['sign out', 'logout', 'exit'],
  settings: ['gear', 'config', 'preferences'],
  bell: ['notification', 'alert'],
  flag: ['report', 'mark', 'milestone'],
  wrench: ['tool', 'fix', 'maintenance'],
  'refresh-cw': ['reload', 'sync', 'retry'],
  'rotate-ccw': ['undo', 'restore', 'reset'],
  'qr-code': ['qris', 'scan', 'payment'],
  'shopping-cart': ['buy', 'purchase', 'order'],
  'credit-card': ['payment', 'pay', 'billing'],
  'circle-check': ['success', 'ok', 'done', 'completed'],
  'circle-x': ['error', 'fail', 'failed', 'delete'],
  'triangle-alert': ['warning', 'warn', 'caution'],
  'circle-alert': ['warning', 'warn', 'error'],
  info: ['information', 'help', 'about'],
  'circle-help': ['help', 'question', 'faq'],
  clock: ['time', 'schedule', 'pending'],
  timer: ['duration', 'eta', 'countdown'],
  history: ['recent', 'activity', 'log'],
  activity: ['pulse', 'pulse rate', 'metrics'],
  gauge: ['speed', 'usage', 'cpu', 'memory'],
  shield: ['security', 'protect', 'safe'],
  'loader-circle': ['loading', 'spinner', 'wait'],
  wifi: ['network', 'wireless', 'online'],
  'wifi-off': ['offline', 'disconnected'],
  zap: ['power', 'fast', 'energy', 'lightning'],
  flame: ['hot', 'fire', 'popular'],
  star: ['favorite', 'bookmark', 'rating'],
  target: ['goal', 'aim', 'focus'],
  'chart-column': ['bar chart', 'analytics', 'stats'],
  'chart-line': ['line chart', 'graph', 'trend'],
  'chart-pie': ['pie chart', 'analytics'],
  'trending-up': ['growth', 'increase', 'up'],
  'trending-down': ['decrease', 'down', 'drop'],
  table: ['rows', 'data', 'grid'],
  database: ['db', 'sql', 'storage'],
  server: ['vps', 'host', 'instance', 'node'],
  'hard-drive': ['disk', 'storage', 'ssd'],
  cpu: ['processor', 'core', 'usage'],
  memory: ['ram', 'memory'],
  network: ['net', 'bandwidth', 'io'],
  cloud: ['cloud', 'remote', 'hosted'],
  terminal: ['shell', 'console', 'cli', 'command'],
  code: ['source', 'developer', 'snippet'],
  file: ['document', 'page'],
  'file-text': ['document', 'log', 'report'],
  folder: ['directory', 'files'],
  layers: ['stack', 'levels'],
  box: ['package', 'archive', 'container'],
  package: ['bundle', 'install', 'deploy'],
  'git-branch': ['branch', 'version', 'repo'],
  workflow: ['pipeline', 'flow', 'automation'],
  container: ['docker', 'container', 'vps'],
  user: ['account', 'profile', 'person'],
  users: ['team', 'accounts', 'people'],
  mail: ['email', 'inbox', 'message'],
  'message-square': ['chat', 'comment', 'support'],
  phone: ['call', 'support'],
  'id-card': ['identity', 'account', 'profile'],
  sun: ['light', 'theme', 'day'],
  moon: ['dark', 'theme', 'night'],
  monitor: ['screen', 'desktop', 'display'],
  smartphone: ['mobile', 'phone'],
  laptop: ['computer', 'device'],
  languages: ['i18n', 'translate', 'locale'],
  tag: ['label', 'tag', 'metadata'],
  rocket: ['launch', 'deploy', 'fast'],
  sparkles: ['magic', 'ai', 'new'],
  image: ['picture', 'photo', 'media'],
  calendar: ['date', 'schedule'],
  'thumbs-up': ['like', 'approve', 'ok'],
  'thumbs-down': ['dislike', 'reject'],
  palette: ['theme', 'color', 'design'],
  'life-buoy': ['help', 'support', 'rescue'],
};

function normalizeBody(body) {
  return String(body || '')
    .replace(/\s+fill="none"/g, '')
    .replace(/\s+stroke="currentColor"/g, '')
    .replace(/\s+stroke-width="[^"]*"/g, '')
    .replace(/\s+stroke-linecap="[^"]*"/g, '')
    .replace(/\s+stroke-linejoin="[^"]*"/g, '')
    .replace(/\s+stroke-miterlimit="[^"]*"/g, '')
    .trim();
}

function keywordsFor(name, category) {
  const words = name.split('-').filter(Boolean);
  const base = new Set([...words, category]);
  (KEYWORDS[name] || []).forEach(k => base.add(k));
  return Array.from(base).sort();
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { accept: 'application/json', 'user-agent': 'SynteqUI-icon-sync/1.0' } });
  if (!res.ok) throw new Error(`Fetch failed ${res.status} for ${url}`);
  return res.json();
}

const jsonPath = join(outDir, 'synteq-icons.json');
const jsPath = join(outDir, 'synteq-icons.js');

async function main() {
  const [collection, index] = await Promise.all([
    fetchJson(SOURCE_JSON),
    fetchJson(COLLECTIONS_INDEX).catch(() => []),
  ]);
  const meta = Array.isArray(index) ? index.find(c => c.id === SOURCE_COLLECTION) : null;
  const icons = {};
  const missing = [];
  const categories = Object.keys(CURATION);
  const seen = new Set();

  for (const category of categories) {
    for (const name of CURATION[category]) {
      if (seen.has(name)) continue;
      seen.add(name);
      let entry = collection.icons && collection.icons[name];
      if (!entry && collection.aliases && collection.aliases[name]) {
        const parent = collection.aliases[name].parent;
        entry = collection.icons && collection.icons[parent];
      }
      if (!entry || !entry.body) {
        missing.push(name);
        continue;
      }
      icons[name] = {
        id: `${SOURCE_COLLECTION}:${name}`,
        category,
        keywords: keywordsFor(name, category),
        body: normalizeBody(entry.body),
      };
    }
  }

  const inventory = {
    schema: 1,
    name: 'Synteq UI Icon Inventory',
    sourceLastModified: collection.lastModified || null,
    source: {
      explorer: 'https://icones.js.org/',
      repository: 'https://github.com/made-in-common/icones',
      provider: 'Iconify',
      collection: SOURCE_COLLECTION,
      collectionUrl: `https://icones.js.org/collection/${SOURCE_COLLECTION}`,
      api: `https://api.iconify.design/${SOURCE_COLLECTION}/{name}.svg`,
      name: meta ? meta.name : 'Lucide',
      author: meta ? meta.author : 'Lucide Contributors',
      license: meta ? meta.license : 'ISC',
      licenseId: meta ? meta.licenseId : 'ISC',
      licenseUrl: meta ? meta.licenseUrl : 'https://github.com/lucide-icons/lucide/blob/main/LICENSE',
      totalInCollection: meta ? meta.total : null,
    },
    width: collection.width || 24,
    height: collection.height || 24,
    categories,
    icons,
  };

  const jsonText = JSON.stringify(inventory, null, 2) + '\n';
  const jsText =
    '/* Generated by scripts/sync-icons.mjs from Icones (https://icones.js.org) Lucide collection. Do not edit by hand. */\n' +
    '(function (global) {\n' +
    "  'use strict';\n" +
    '  global.SynteqIconInventory = ' + JSON.stringify(inventory) + ';\n' +
    "})(typeof window !== 'undefined' ? window : globalThis);\n";

  if (CHECK) {
    let stale = false;
    try {
      const oldJson = readFileSync(jsonPath, 'utf8');
      if (oldJson !== jsonText) stale = true;
    } catch { stale = true; }
    try {
      const oldJs = readFileSync(jsPath, 'utf8');
      if (oldJs !== jsText) stale = true;
    } catch { stale = true; }
    if (stale) {
      console.error('Icon inventory is stale. Run: node scripts/sync-icons.mjs');
      process.exit(1);
    }
    console.log(`Icon inventory up to date (${Object.keys(icons).length} icons).`);
    if (missing.length) console.warn('Skipped unknown icons:', missing.join(', '));
    return;
  }

  mkdirSync(outDir, { recursive: true });
  // Keep the generated date out of --check equality: normalize on each run.
  writeFileSync(jsonPath, jsonText);
  writeFileSync(jsPath, jsText);
  console.log(`Wrote ${Object.keys(icons).length} icons to icons/synteq-icons.json + .js`);
  if (missing.length) console.warn('Skipped unknown icons:', missing.join(', '));
}

main().catch(err => { console.error(err); process.exit(1); });

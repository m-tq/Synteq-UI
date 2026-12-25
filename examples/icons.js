/* Synteq UI - Icon Inventory example logic */
(function () {
  'use strict';

  var grid = document.getElementById('icon-grid');
  if (!grid || !window.SynteqUI) return;

  var searchInput = document.getElementById('icon-search');
  var clearBtn = document.getElementById('icon-clear');
  var categorySelect = document.getElementById('icon-category');
  var countEl = document.getElementById('icon-count');
  var emptyEl = document.getElementById('icon-empty');
  var metaEl = document.getElementById('inventory-meta');
  var licenseEl = document.getElementById('icon-license');
  var copyBagBtn = document.getElementById('copy-bag');
  var dialog = document.getElementById('icon-dialog');
  var dialogPreview = document.getElementById('icon-dialog-preview');
  var dialogTitle = document.getElementById('icon-dialog-title');
  var dialogId = document.getElementById('icon-dialog-id');
  var dialogSizes = document.getElementById('icon-dialog-sizes');
  var dialogTints = document.getElementById('icon-dialog-tints');
  var dialogCode = document.getElementById('icon-dialog-code');
  var dialogCodeTitle = document.getElementById('icon-dialog-code-title');
  var dialogNote = document.getElementById('icon-dialog-note');
  var dialogClose = document.getElementById('icon-dialog-close');
  var copySvgBtn = document.getElementById('icon-copy-svg');
  var copySlotBtn = document.getElementById('icon-copy-slot');
  var copyIdBtn = document.getElementById('icon-copy-id');
  var openIconesLink = document.getElementById('icon-open-icones');
  var loadMoreBtn = document.getElementById('icon-load-more');

  var allIcons = SynteqUI.icons.list();
  var source = SynteqUI.icons.source() || {};
  var PAGE_SIZE = 120;
  var state = { query: '', category: '', filtered: allIcons.slice(), limit: PAGE_SIZE };
  var activeEntry = null;
  var lastTrigger = null;

  function copyText(value, okMessage) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = value;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      ta.remove();
    }
    function done() {
      if (okMessage && SynteqUI.toast) SynteqUI.toast(okMessage, { kind: 'ok' });
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(done).catch(function () {
        fallback();
        done();
      });
    } else {
      fallback();
      done();
    }
  }

  function humanCategory(category) {
    return String(category || 'misc')
      .split('-')
      .map(function (part) { return part.charAt(0).toUpperCase() + part.slice(1); })
      .join(' ');
  }

  function normalizeText(value) {
    return String(value || '').toLowerCase();
  }

  function matches(entry, terms) {
    if (!terms.length) return true;
    var haystack = [entry.name, entry.id, entry.category].concat(entry.keywords || []).join(' ').toLowerCase();
    return terms.every(function (term) { return haystack.indexOf(term) !== -1; });
  }

  function applyFilters() {
    var terms = normalizeText(state.query).split(/\s+/).filter(Boolean);
    state.filtered = allIcons.filter(function (entry) {
      if (state.category && entry.category !== state.category) return false;
      return matches(entry, terms);
    });
    state.limit = PAGE_SIZE;
    render();
  }

  function render() {
    var frag = document.createDocumentFragment();
    var visible = state.filtered.slice(0, state.limit);
    visible.forEach(function (entry) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'inventory-tile';
      btn.setAttribute('data-icon', entry.name);
      btn.setAttribute('aria-label', 'Inspect ' + entry.name + ' icon');
      btn.title = entry.id;

      var preview = document.createElement('span');
      preview.className = 'inventory-tile__preview';
      preview.setAttribute('aria-hidden', 'true');
      preview.innerHTML = SynteqUI.icon(entry.name, { size: 24 });

      var label = document.createElement('span');
      label.className = 'inventory-tile__name';
      label.textContent = entry.name;

      btn.appendChild(preview);
      btn.appendChild(label);
      frag.appendChild(btn);
    });
    grid.textContent = '';
    grid.appendChild(frag);

    var hasIcons = state.filtered.length > 0;
    emptyEl.hidden = hasIcons;
    if (state.filtered.length > visible.length) {
      countEl.textContent = 'Showing ' + visible.length + ' of ' + state.filtered.length + ' icons';
    } else {
      countEl.textContent = state.filtered.length === allIcons.length
        ? allIcons.length + ' icons'
        : state.filtered.length + ' of ' + allIcons.length + ' icons';
    }
    if (loadMoreBtn) {
      loadMoreBtn.hidden = state.filtered.length <= visible.length;
      loadMoreBtn.textContent = 'Load more icons (' + Math.max(0, state.filtered.length - visible.length) + ' remaining)';
    }
    clearBtn.hidden = !state.query;
    searchInput.setAttribute('aria-busy', 'false');
  }

  function populateCategories() {
    var seen = {};
    var order = ['action', 'alert', 'av', 'communication', 'content', 'device', 'editor', 'file', 'hardware', 'home', 'image', 'maps', 'navigation', 'notification', 'places', 'social', 'toggle'];
    allIcons.forEach(function (entry) { seen[entry.category] = true; });
    var categories = order.filter(function (c) { return seen[c]; }).concat(
      Object.keys(seen).filter(function (c) { return order.indexOf(c) === -1; }).sort()
    );
    categories.forEach(function (category) {
      var opt = document.createElement('option');
      opt.value = category;
      opt.textContent = humanCategory(category);
      categorySelect.appendChild(opt);
    });
  }

  function populateProvenance() {
    if (!allIcons.length) {
      metaEl.textContent = 'Icon inventory not loaded';
      licenseEl.textContent = 'Include icons/synteq-icons.js before synteq-ui.js';
      countEl.textContent = '0 icons';
      emptyEl.hidden = false;
      emptyEl.querySelector('.sq-empty__title').textContent = 'Icon inventory module missing';
      emptyEl.querySelector('.sq-empty__hint').textContent = 'Load icons/synteq-icons.js before js/synteq-ui.js.';
      return;
    }
    var name = source.name || 'Material Icons';
    var license = source.license || 'Apache-2.0';
    metaEl.textContent = name + ' collection - ' + allIcons.length + ' curated icons';
    licenseEl.textContent = '';
    licenseEl.appendChild(document.createTextNode(name + ' - ' + license + ' License'));
    if (source.licenseUrl) {
      licenseEl.appendChild(document.createTextNode(' - '));
      var licenseLink = document.createElement('a');
      licenseLink.href = source.licenseUrl;
      licenseLink.target = '_blank';
      licenseLink.rel = 'noopener noreferrer';
      licenseLink.textContent = 'license';
      licenseEl.appendChild(licenseLink);
      licenseEl.appendChild(document.createTextNode(' - Google Material Design Icons ' + (source.releaseTag || '4.0.0')));
    }
    searchInput.placeholder = 'Search ' + allIcons.length + ' icons (name, keyword, category)...';
  }

  function openDialog(name, trigger) {
    var entry = SynteqUI.icons.get(name);
    if (!entry) return;
    activeEntry = entry;
    lastTrigger = trigger || null;

    dialogTitle.textContent = entry.name;
    dialogId.textContent = entry.id;
    dialogPreview.innerHTML = SynteqUI.icon(entry.name, { size: 32 });
    dialogCode.textContent = SynteqUI.icon(entry.name, { size: 24 });
    dialogCodeTitle.textContent = entry.name + ' markup';

    dialogSizes.textContent = '';
    [12, 14, 16, 18, 20, 24, 32].forEach(function (size) {
      var item = document.createElement('span');
      item.className = 'inventory-size';
      var mark = document.createElement('span');
      mark.innerHTML = SynteqUI.icon(entry.name, { size: size });
      var text = document.createElement('span');
      text.textContent = size + 'px';
      item.appendChild(mark);
      item.appendChild(text);
      dialogSizes.appendChild(item);
    });

    dialogTints.textContent = '';
    [['default', ''], ['mute', 'mute'], ['brand', 'brand'], ['info', 'info'], ['ok', 'ok'], ['warn', 'warn'], ['err', 'err']].forEach(function (pair) {
      var item = document.createElement('span');
      item.className = 'inventory-tint';
      var mark = document.createElement('span');
      mark.innerHTML = SynteqUI.icon(entry.name, { size: 16, tint: pair[1] });
      var text = document.createElement('span');
      text.textContent = pair[0];
      item.appendChild(mark);
      item.appendChild(text);
      dialogTints.appendChild(item);
    });

    openIconesLink.href = source.collectionUrl || 'https://fonts.google.com/icons';
    var details = [humanCategory(entry.category)];
    if (entry.keywords && entry.keywords.length) details.push('keywords: ' + entry.keywords.join(', '));
    dialogNote.textContent = details.join(' - ');

    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute('open', '');
    dialogClose.focus();

    try { history.replaceState(null, '', '?icon=' + encodeURIComponent(entry.name)); } catch (e) {}
  }

  function closeDialog() {
    if (!dialog.open) return;
    if (dialog.close) dialog.close();
    else dialog.removeAttribute('open');
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
  }

  function init() {
    SynteqUI.initIcons();
    populateProvenance();
    populateCategories();
    render();

    grid.addEventListener('click', function (event) {
      var tile = event.target.closest && event.target.closest('.inventory-tile');
      if (!tile) return;
      openDialog(tile.getAttribute('data-icon'), tile);
    });

    searchInput.addEventListener('input', function () {
      state.query = searchInput.value;
      applyFilters();
    });

    searchInput.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && searchInput.value) {
        searchInput.value = '';
        state.query = '';
        applyFilters();
        event.stopPropagation();
      }
    });

    clearBtn.addEventListener('click', function () {
      searchInput.value = '';
      state.query = '';
      applyFilters();
      searchInput.focus();
    });

    categorySelect.addEventListener('change', function () {
      state.category = categorySelect.value;
      applyFilters();
    });

    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', function () {
        state.limit += PAGE_SIZE * 2;
        render();
        var tiles = grid.querySelectorAll('.inventory-tile');
        var next = tiles[Math.max(0, tiles.length - PAGE_SIZE * 2)];
        if (next) next.focus({ preventScroll: true });
      });
    }

    copyBagBtn.addEventListener('click', function () {
      var names = state.filtered.map(function (entry) { return entry.name; });
      if (!names.length) return;
      copyText(names.join(', '), 'Material icon names copied (' + names.length + ' icons)');
    });

    dialogClose.addEventListener('click', closeDialog);
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) closeDialog();
    });
    dialog.addEventListener('close', function () {
      if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
      try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
      lastTrigger = null;
    });

    copySvgBtn.addEventListener('click', function () {
      if (!activeEntry) return;
      copyText(SynteqUI.icon(activeEntry.name, { size: 24 }), 'Icon markup copied');
      copySvgBtn.classList.add('is-copied');
      setTimeout(function () { copySvgBtn.classList.remove('is-copied'); }, 1600);
    });

    copySlotBtn.addEventListener('click', function () {
      if (!activeEntry) return;
      copyText('<span data-sq-icon="' + activeEntry.name + '" data-sq-size="16" aria-hidden="true"></span>', 'data-sq-icon slot copied');
    });

    copyIdBtn.addEventListener('click', function () {
      if (!activeEntry) return;
      copyText(activeEntry.ligature || activeEntry.name, 'Material name copied');
    });

    document.addEventListener('keydown', function (event) {
      var tag = (event.target && event.target.tagName || '').toLowerCase();
      var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || (event.target && event.target.isContentEditable);
      if (event.key === '/' && !typing && !dialog.open) {
        event.preventDefault();
        searchInput.focus();
      }
    });

    // Deep link: icons.html?icon=search opens the detail dialog.
    var params = new URLSearchParams(location.search);
    var requested = params.get('icon');
    if (requested) {
      var match = state.filtered.find(function (entry) { return entry.name === requested; });
      if (match) {
        var trigger = Array.prototype.find.call(grid.querySelectorAll('.inventory-tile'), function (tile) {
          return tile.getAttribute('data-icon') === match.name;
        });
        openDialog(match.name, trigger || null);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

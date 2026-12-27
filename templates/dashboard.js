/* Synteq Ops - dashboard template runtime. Mock data only; no network requests. */
(function () {
  'use strict';

  var deployments = [
    { id: 'svc-01', service: 'edge-router', region: 'us-east-1', status: 'running', version: 'v3.8.2', cpu: 42, updated: '2m ago', instances: 6, owner: 'network' },
    { id: 'svc-02', service: 'payments-api', region: 'us-east-1', status: 'running', version: 'v2.4.0', cpu: 67, updated: '5m ago', instances: 8, owner: 'commerce' },
    { id: 'svc-03', service: 'identity-gateway', region: 'eu-west-1', status: 'degraded', version: 'v1.9.6', cpu: 84, updated: '11m ago', instances: 4, owner: 'platform' },
    { id: 'svc-04', service: 'orders-worker', region: 'ap-southeast-1', status: 'running', version: 'v4.1.3', cpu: 55, updated: '18m ago', instances: 5, owner: 'commerce' },
    { id: 'svc-05', service: 'search-indexer', region: 'us-east-1', status: 'deploying', version: 'v2.0.1', cpu: 29, updated: 'just now', instances: 3, owner: 'data' },
    { id: 'svc-06', service: 'billing-ledger', region: 'eu-west-1', status: 'failed', version: 'v1.7.0', cpu: 12, updated: '24m ago', instances: 2, owner: 'finance' },
    { id: 'svc-07', service: 'notification-hub', region: 'us-east-1', status: 'running', version: 'v3.2.5', cpu: 38, updated: '31m ago', instances: 4, owner: 'platform' },
    { id: 'svc-08', service: 'media-transcoder', region: 'ap-southeast-1', status: 'running', version: 'v5.6.0', cpu: 73, updated: '42m ago', instances: 9, owner: 'media' },
    { id: 'svc-09', service: 'inventory-sync', region: 'us-east-1', status: 'running', version: 'v2.8.1', cpu: 48, updated: '1h ago', instances: 3, owner: 'commerce' },
    { id: 'svc-10', service: 'audit-collector', region: 'eu-west-1', status: 'degraded', version: 'v1.4.9', cpu: 91, updated: '1h ago', instances: 2, owner: 'security' },
    { id: 'svc-11', service: 'recommendation-api', region: 'us-east-1', status: 'running', version: 'v6.3.2', cpu: 61, updated: '2h ago', instances: 7, owner: 'growth' },
    { id: 'svc-12', service: 'report-scheduler', region: 'ap-southeast-1', status: 'running', version: 'v1.2.4', cpu: 22, updated: '2h ago', instances: 2, owner: 'data' },
    { id: 'svc-13', service: 'webhook-relay', region: 'us-east-1', status: 'running', version: 'v2.6.7', cpu: 35, updated: '3h ago', instances: 3, owner: 'platform' },
    { id: 'svc-14', service: 'session-store', region: 'eu-west-1', status: 'failed', version: 'v3.0.0', cpu: 8, updated: '3h ago', instances: 2, owner: 'platform' },
    { id: 'svc-15', service: 'fraud-scorer', region: 'us-east-1', status: 'running', version: 'v4.4.1', cpu: 58, updated: '4h ago', instances: 4, owner: 'risk' },
    { id: 'svc-16', service: 'docs-preview', region: 'ap-southeast-1', status: 'deploying', version: 'v0.9.8', cpu: 18, updated: '4h ago', instances: 1, owner: 'docs' }
  ];

  var activities = [
    { icon: 'launch', tint: 'sq-icon--brand', title: 'payments-api deployed v2.4.0', meta: '2 minutes ago - us-east-1', badge: 'ok', label: 'OK' },
    { icon: 'warning', tint: 'sq-icon--warn', title: 'identity-gateway CPU above 80%', meta: '11 minutes ago - eu-west-1', badge: 'warn', label: 'Warn' },
    { icon: 'autorenew', tint: 'sq-icon--info', title: 'search-indexer rollout in progress', meta: 'just now - us-east-1', badge: 'info', label: 'Rollout' },
    { icon: 'error', tint: 'sq-icon--err', title: 'billing-ledger health check failed', meta: '24 minutes ago - eu-west-1', badge: 'err', label: 'Failed' },
    { icon: 'check_circle', tint: 'sq-icon--ok', title: 'nightly backup verified', meta: '1 hour ago - all regions', badge: 'ok', label: 'Done' }
  ];

  var logTemplates = [
    { level: 'INFO', comp: 'router', msg: 'GET /v1/orders 200 14ms region=us-east-1' },
    { level: 'INFO', comp: 'payments', msg: 'authorize amount=129.00 currency=USD status=approved' },
    { level: 'WARN', comp: 'identity', msg: 'token refresh retry attempt=2 latency=812ms' },
    { level: 'INFO', comp: 'worker', msg: 'job processed queue=orders duration=96ms' },
    { level: 'ERROR', comp: 'ledger', msg: 'write timeout shard=eu-2 retrying=false' },
    { level: 'INFO', comp: 'search', msg: 'index batch committed docs=420 size=1.8MB' },
    { level: 'INFO', comp: 'media', msg: 'transcode complete asset=clip-8821 profile=720p' },
    { level: 'WARN', comp: 'collector', msg: 'audit buffer high depth=1840 limit=2000' }
  ];

  var state = {
    lineSeries: {
      requests: [182, 210, 196, 248, 272, 260, 298, 314, 302, 338, 355, 372],
      errors: [4, 6, 3, 8, 7, 5, 9, 6, 4, 7, 5, 6]
    },
    stacked: {
      labels: ['09:00', '09:05', '09:10', '09:15', '09:20', '09:25', '09:30', '09:35'],
      read: [42, 48, 51, 44, 58, 62, 57, 66],
      write: [18, 22, 19, 26, 24, 31, 28, 34],
      admin: [6, 4, 8, 5, 7, 6, 9, 5]
    },
    bars: [[12, 4], [18, 6], [24, 8], [35, 10], [44, 12], [52, 16], [48, 14], [41, 12], [38, 10], [44, 13], [50, 15], [46, 14]],
    spark: [42, 46, 51, 48, 55, 58, 54, 61, 64, 60, 63, 64],
    logs: [],
    logSeq: 0,
    streamTimer: null,
    detailId: null
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function statusMeta(status) {
    var map = {
      running: { kind: 'ok', label: 'Running' },
      degraded: { kind: 'warn', label: 'Degraded' },
      failed: { kind: 'err', label: 'Failed' },
      deploying: { kind: 'info', label: 'Deploying' }
    };
    return map[status] || { kind: 'info', label: status };
  }

  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function jitter(base, spread) { return clamp(Math.round(base + (Math.random() * 2 - 1) * spread), 0, 100); }
  function pad2(n) { return n < 10 ? '0' + n : String(n); }
  function clock() {
    var d = new Date();
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds());
  }

  function renderLineChart() {
    var svg = $('#ops-line-chart');
    if (!svg || !window.SynteqUI) return;
    window.SynteqUI.renderLineChart(svg, [
      { name: 'Requests', values: state.lineSeries.requests },
      { name: 'Errors', values: state.lineSeries.errors }
    ], {
      labels: ['T-11', 'T-10', 'T-9', 'T-8', 'T-7', 'T-6', 'T-5', 'T-4', 'T-3', 'T-2', 'T-1', 'now'],
      yTicks: 4,
      area: true
    });
  }

  function renderStacked() {
    var el = $('#traffic-stacked');
    if (!el || !window.SynteqUI) return;
    window.SynteqUI.renderStackedBars(el, [
      { name: 'Read', values: state.stacked.read },
      { name: 'Write', values: state.stacked.write },
      { name: 'Admin', values: state.stacked.admin }
    ], { labels: state.stacked.labels, unit: ' req/s' });
  }

  function renderBars() {
    var el = $('#ops-bars');
    if (!el || !window.SynteqUI) return;
    window.SynteqUI.renderBars(el, state.bars, { minCols: 12, stepSec: 5 });
  }

  function renderSpark() {
    var el = $('#ops-spark');
    if (!el || !window.SynteqUI) return;
    window.SynteqUI.renderSparkline(el, state.spark);
    var meta = $('#spark-meta');
    if (meta) meta.textContent = state.spark[state.spark.length - 1] + '% now';
  }

  function setGauge(id, valueId, pct) {
    var gauge = $('#' + id);
    var value = $('#' + valueId);
    if (!gauge) return;
    var fill = $('.sq-gauge__fill', gauge);
    if (fill && window.SynteqUI) window.SynteqUI.renderGauge(fill, pct);
    gauge.setAttribute('aria-valuenow', String(Math.round(pct)));
    if (value) value.innerHTML = Math.round(pct) + '<span class="sq-gauge__max"> / 100%</span>';
  }

  function renderGauges(cpu, memory, disk) {
    setGauge('gauge-cpu', 'gauge-cpu-value', cpu);
    setGauge('gauge-memory', 'gauge-memory-value', memory);
    setGauge('gauge-disk', 'gauge-disk-value', disk);
  }

  function renderStats() {
    var running = deployments.filter(function (d) { return d.status === 'running'; }).length;
    var failed = deployments.filter(function (d) { return d.status === 'failed'; }).length;
    var services = $('#stat-services');
    if (services) services.textContent = String(running);
    var incidents = $('#stat-incidents');
    if (incidents) incidents.textContent = String(failed + 1);
    var meta = $('#overview-meta');
    if (meta) meta.textContent = 'Mock stream - synced ' + clock();
  }

  function renderActivity() {
    var host = $('#activity-list');
    if (!host) return;
    host.innerHTML = activities.map(function (item, index) {
      var last = index === activities.length - 1 ? ' dash-feed__row--last' : '';
      return `<div class="dash-feed__row flex items-center gap-3 py-3 border-b border-line min-w-0 ${last}">
        <span class="sq-icon sq-icon--16 ${item.tint}" aria-hidden="true">${item.icon}</span>
        <span class="flex flex-col gap-1 min-w-0 flex-1">
          <span class="text-sm text-text truncate">${escapeHtml(item.title)}</span>
          <span class="text-xs text-subtle truncate">${escapeHtml(item.meta)}</span>
        </span>
        <span class="sq-badge sq-badge--${item.badge}">${item.label}</span>
      </div>`;
    }).join('');
  }

  function deploymentRow(d) {
    var meta = statusMeta(d.status);
    return '<tr data-id="' + escapeHtml(d.id) + '">' +
      '<td class="sq-table__mono">' + escapeHtml(d.service) + '</td>' +
      '<td class="sq-table__mute">' + escapeHtml(d.region) + '</td>' +
      '<td><span class="sq-badge sq-badge--' + meta.kind + '">' + meta.label + '</span></td>' +
      '<td class="sq-table__mute">' + escapeHtml(d.version) + '</td>' +
      '<td class="sq-table__num">' + escapeHtml(d.cpu) + '</td>' +
      '<td class="sq-table__mute">' + escapeHtml(d.updated) + '</td>' +
      '<td class="sq-table__actions">' +
        '<button class="sq-btn sq-btn--ghost sq-btn--sm" type="button" data-deploy-action="inspect" data-id="' + escapeHtml(d.id) + '" aria-label="Inspect ' + escapeHtml(d.service) + '">' +
          '<span class="sq-icon sq-icon--14 sq-icon--info" aria-hidden="true">visibility</span>' +
        '</button>' +
        '<button class="sq-btn sq-btn--ghost sq-btn--sm" type="button" data-deploy-action="restart" data-id="' + escapeHtml(d.id) + '" aria-label="Restart ' + escapeHtml(d.service) + '">' +
          '<span class="sq-icon sq-icon--14 sq-icon--warn" aria-hidden="true">sync</span>' +
        '</button>' +
      '</td>' +
    '</tr>';
  }

  function renderDeployments() {
    var tbody = $('#deployments-body');
    if (!tbody) return;
    tbody.innerHTML = deployments.map(deploymentRow).join('');
    var meta = $('#deployments-meta');
    if (meta) meta.textContent = deployments.length + ' services';
    if (window.SynteqUI) window.SynteqUI.initTables();
  }

  function renderDetail(id) {
    var item = deployments.filter(function (d) { return d.id === id; })[0];
    if (!item) return;
    state.detailId = id;
    var meta = statusMeta(item.status);
    var body = $('#detail-body');
    var title = $('#detail-dialog-title');
    if (title) title.textContent = item.service;
    if (!body) return;
    body.innerHTML =
      '<div class="flex items-center gap-3 flex-wrap">' +
        '<span class="sq-badge sq-badge--' + meta.kind + '">' + meta.label + '</span>' +
        '<span class="text-xs text-subtle mono">' + escapeHtml(item.id) + '</span>' +
      '</div>' +
      '<div class="sq-kv">' +
        '<div class="sq-kv__row"><span class="sq-kv__label">Region</span><span class="sq-kv__value">' + escapeHtml(item.region) + '</span></div>' +
        '<div class="sq-kv__row"><span class="sq-kv__label">Version</span><span class="sq-kv__value sq-mono">' + escapeHtml(item.version) + '</span></div>' +
        '<div class="sq-kv__row"><span class="sq-kv__label">CPU</span><span class="sq-kv__value sq-mono">' + escapeHtml(item.cpu) + '%</span></div>' +
        '<div class="sq-kv__row"><span class="sq-kv__label">Instances</span><span class="sq-kv__value sq-mono">' + escapeHtml(item.instances) + '</span></div>' +
        '<div class="sq-kv__row"><span class="sq-kv__label">Owner</span><span class="sq-kv__value">' + escapeHtml(item.owner) + '</span></div>' +
        '<div class="sq-kv__row"><span class="sq-kv__label">Updated</span><span class="sq-kv__value">' + escapeHtml(item.updated) + '</span></div>' +
      '</div>' +
      '<div class="sq-alert sq-alert--info" role="note">' +
        '<span class="sq-icon sq-icon--16 sq-alert__icon" aria-hidden="true">info</span>' +
        '<div class="sq-alert__content"><div class="sq-alert__message">Mock detail view. Actions update local state only.</div></div>' +
      '</div>';
  }

  function restartDeployment(id) {
    var item = deployments.filter(function (d) { return d.id === id; })[0];
    if (!item || !window.SynteqUI) return;
    item.status = 'running';
    item.cpu = jitter(40, 18);
    item.updated = 'just now';
    renderDeployments();
    renderStats();
    window.SynteqUI.toast(item.service + ' restarted (mock)', { kind: 'ok', duration: 2500 });
    if (state.detailId === id) renderDetail(id);
  }

  function logRow(entry) {
    var row = document.createElement('div');
    row.className = 'sq-log__row' + (entry.level === 'WARN' ? ' sq-log__row--warn' : entry.level === 'ERROR' ? ' sq-log__row--error' : '');
    var ts = document.createElement('span');
    ts.className = 'sq-log__ts';
    ts.textContent = entry.ts;
    var level = document.createElement('span');
    level.className = 'sq-log__level' + (entry.level === 'WARN' ? ' sq-log__level--warn' : entry.level === 'ERROR' ? ' sq-log__level--error' : '');
    level.textContent = entry.level;
    var comp = document.createElement('span');
    comp.className = 'sq-log__comp';
    comp.textContent = entry.comp;
    var msg = document.createElement('span');
    msg.className = 'sq-log__msg';
    msg.textContent = entry.msg;
    row.appendChild(ts);
    row.appendChild(level);
    row.appendChild(comp);
    row.appendChild(msg);
    return row;
  }

  function appendLog(entry, prepend) {
    var host = $('#telemetry-log');
    if (!host) return;
    var row = logRow(entry);
    if (prepend && host.firstChild) host.insertBefore(row, host.firstChild);
    else host.appendChild(row);
    while (host.children.length > 80) host.removeChild(host.lastChild);
    var count = $('#log-count');
    if (count) count.textContent = host.children.length + ' lines';
  }

  function seedLogs() {
    var host = $('#telemetry-log');
    if (!host) return;
    host.innerHTML = '';
    for (var i = 0; i < 10; i++) {
      var t = logTemplates[i % logTemplates.length];
      appendLog({ ts: clock(), level: t.level, comp: t.comp, msg: t.msg });
    }
  }

  function nextLog() {
    var t = logTemplates[state.logSeq % logTemplates.length];
    state.logSeq++;
    appendLog({ ts: clock(), level: t.level, comp: t.comp, msg: t.msg });
  }

  function setStream(active) {
    var meta = $('#telemetry-meta');
    var label = $('#stream-toggle-label');
    var icon = $('#stream-toggle .sq-icon');
    if (state.streamTimer) {
      clearInterval(state.streamTimer);
      state.streamTimer = null;
    }
    if (active) {
      state.streamTimer = setInterval(nextLog, 2200);
      if (meta) meta.textContent = 'Mock stream live';
      if (label) label.textContent = 'Pause stream';
      if (icon) icon.textContent = 'pause';
    } else {
      if (meta) meta.textContent = 'Mock stream paused';
      if (label) label.textContent = 'Resume stream';
      if (icon) icon.textContent = 'play_arrow';
    }
  }

  function refreshMock() {
    if (!window.SynteqUI) return;
    state.lineSeries.requests = state.lineSeries.requests.map(function (v) { return Math.max(80, Math.round(v + (Math.random() * 2 - 1) * 28)); });
    state.lineSeries.errors = state.lineSeries.errors.map(function (v) { return Math.max(1, Math.round(v + (Math.random() * 2 - 1) * 4)); });
    state.spark = state.spark.slice(1).concat([jitter(state.spark[state.spark.length - 1], 8)]);
    state.bars = state.bars.slice(1).concat([[jitter(46, 18), jitter(14, 6)]]);
    renderLineChart();
    renderSpark();
    renderBars();
    var cpu = jitter(64, 12);
    var memory = jitter(71, 10);
    var disk = jitter(38, 14);
    renderGauges(cpu, memory, disk);
    var latency = 150 + Math.round(Math.random() * 70);
    var success = (98.6 + Math.random() * 1.3).toFixed(1);
    var latEl = $('#stat-latency');
    if (latEl) latEl.innerHTML = latency + ' <span class="sq-unit">ms</span>';
    var rateEl = $('#stat-success');
    if (rateEl) rateEl.innerHTML = success + ' <span class="sq-unit">%</span>';
    var badge = $('#cluster-badge');
    if (badge) {
      var worst = Math.max(cpu, memory, disk);
      badge.className = 'sq-badge sq-badge--' + (worst >= 90 ? 'err' : worst >= 75 ? 'warn' : 'ok');
      badge.textContent = worst >= 90 ? 'Critical' : worst >= 75 ? 'Watch' : 'Healthy';
    }
    renderStats();
    window.SynteqUI.toast('Mock telemetry refreshed', { kind: 'info', duration: 2200 });
  }

  function init() {
    renderLineChart();
    renderStacked();
    renderBars();
    renderSpark();
    renderGauges(64, 71, 38);
    renderActivity();
    renderDeployments();
    renderStats();
    seedLogs();

    var pageTitles = { overview: 'Overview', deployments: 'Deployments', telemetry: 'Telemetry', settings: 'Settings' };
    document.addEventListener('sq:viewchange', function (event) {
      var id = event.detail && event.detail.to;
      var title = pageTitles[id] || 'Overview';
      var el = $('#page-title');
      if (el) el.textContent = title;
      document.title = title + ' - Synteq Ops';
    });
    var hash = (window.location.hash || '').replace('#', '');
    if (pageTitles[hash]) {
      var heading = $('#page-title');
      if (heading) heading.textContent = pageTitles[hash];
      document.title = pageTitles[hash] + ' - Synteq Ops';
    }

    document.addEventListener('click', function (event) {
      var target = event.target;
      if (!target || !target.closest) return;
      var close = target.closest('[data-close-dialog]');
      if (close) {
        var dlg = close.closest('dialog');
        if (dlg) dlg.close();
        return;
      }
      var goto = target.closest('[data-goto]');
      if (goto && window.SynteqUI) {
        window.SynteqUI.showView(goto.getAttribute('data-goto'));
        return;
      }
      var cmd = target.closest('[data-sq-command]');
      if (cmd && window.SynteqUI) {
        var id = (cmd.getAttribute('data-sq-command') || '').replace('#', '');
        var dialog = cmd.closest('dialog');
        if (dialog) dialog.close();
        if (id) window.SynteqUI.showView(id);
        return;
      }
      var action = target.closest('[data-deploy-action]');
      if (action) {
        var deployId = action.getAttribute('data-id');
        if (action.getAttribute('data-deploy-action') === 'inspect') {
          renderDetail(deployId);
          var detailDialog = $('#detail-dialog');
          if (detailDialog && !detailDialog.open) detailDialog.showModal();
        } else {
          restartDeployment(deployId);
        }
      }
    });

    var openDeploy = $('#open-deploy');
    var quickDeploy = $('#quick-deploy');
    var deployDialog = $('#deploy-dialog');
    var deployForm = $('#deploy-form');
    if (openDeploy) openDeploy.addEventListener('click', function () { if (deployDialog) deployDialog.showModal(); });
    if (quickDeploy) quickDeploy.addEventListener('click', function () { if (deployDialog) deployDialog.showModal(); });
    if (deployForm) {
      deployForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var name = ($('#deploy-name') || {}).value || '';
        name = name.trim().toLowerCase();
        if (!name) return;
        var region = ($('#deploy-region') || {}).value || 'us-east-1';
        var version = (($('#deploy-version') || {}).value || 'v1.0.0').trim();
        var seq = deployments.length + 1;
        deployments.unshift({
          id: 'svc-' + pad2(seq),
          service: name,
          region: region,
          status: 'deploying',
          version: version,
          cpu: 15,
          updated: 'just now',
          instances: 1,
          owner: 'you'
        });
        renderDeployments();
        renderStats();
        if (deployDialog) deployDialog.close();
        deployForm.reset();
        if (window.SynteqUI) window.SynteqUI.toast('Deployment queued for ' + name, { kind: 'ok', duration: 3000 });
      });
    }

    var detailRestart = $('#detail-restart');
    if (detailRestart) {
      detailRestart.addEventListener('click', function () {
        if (!state.detailId) return;
        restartDeployment(state.detailId);
        var detailDialog = $('#detail-dialog');
        if (detailDialog) detailDialog.close();
      });
    }

    var topRefresh = $('#top-refresh');
    if (topRefresh) topRefresh.addEventListener('click', refreshMock);
    var deploymentsRefresh = $('#deployments-refresh');
    if (deploymentsRefresh) {
      deploymentsRefresh.addEventListener('click', function () {
        renderDeployments();
        refreshMock();
      });
    }

    var streamToggle = $('#stream-toggle');
    if (streamToggle) {
      streamToggle.addEventListener('click', function () {
        setStream(!state.streamTimer);
      });
    }

    var settingsForm = $('#settings-form');
    if (settingsForm) {
      settingsForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var stamp = $('#settings-saved');
        if (stamp) stamp.textContent = 'Saved locally at ' + clock() + ' (mock)';
        if (window.SynteqUI) window.SynteqUI.toast('Settings saved (mock)', { kind: 'ok', duration: 2500 });
      });
      settingsForm.addEventListener('reset', function () {
        setTimeout(function () {
          if (window.SynteqUI) window.SynteqUI.clearFormDraft(settingsForm);
          var stamp = $('#settings-saved');
          if (stamp) stamp.textContent = 'Draft cleared - defaults restored.';
        }, 0);
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

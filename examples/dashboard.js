/* ReInst - dashboard application logic (vanilla JS, no build step). */
(function () {
  "use strict";

  const API = {
    me: "/api/auth/me",
    logout: "/api/auth/logout",
    versions: "/api/windows-versions",
    summary: "/api/dashboard/summary",
    installs: "/api/install",
    active: "/api/install/active",
    install: (id) => "/api/install/" + id,
    logs: (id) => "/api/install/" + id + "/logs",
    progress: (id) => "/api/install/" + id + "/progress",
    stream: (id) => "/api/install/" + id + "/stream",
    transactions: "/api/transactions",
    plans: "/api/plans",
    pay: (id) => "/api/transactions/" + id + "/pay",
    adminUsers: "/api/admin/users",
    adminInstalls: "/api/admin/installs",
    adminTx: "/api/admin/transactions",
    adminQuota: (id) => "/api/admin/users/" + id + "/quota",
    adminPlan: (id) => "/api/admin/users/" + id + "/plan",
    adminPay: (id) => "/api/admin/transactions/" + id + "/pay",
    settings: "/api/settings",
    apiKey: "/api/settings/api-key",
  };

  // =========================================================
  // Mock backend - standalone demo data for every interaction.
  // =========================================================
  const wait = function (ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); };
  const clone = function (v) { return JSON.parse(JSON.stringify(v)); };
  const nowStamp = function () { return new Date().toISOString().slice(0, 19).replace("T", " "); };
  const minsAgo = function (m) { return new Date(Date.now() - m * 60000).toISOString().slice(0, 19).replace("T", " "); };
  const futureDate = function (days) { return new Date(Date.now() + days * 86400000).toISOString().slice(0, 19).replace("T", " "); };

  const TOTAL_IMAGE_BYTES = 4509715660; // 4.2 GB Windows image

  const MOCK = {
    user: {
      id: 1,
      username: "operator",
      email: "operator@reinst.local",
      plan: "unlimited",
      plan_expires_at: futureDate(26),
      quota: 18,
    },
    versions: [
      { slug: "win2012r2", name: "Windows Server 2012 R2" },
      { slug: "win2016", name: "Windows Server 2016" },
      { slug: "win2019", name: "Windows Server 2019" },
      { slug: "win2022", name: "Windows Server 2022" },
      { slug: "win10-ltsc", name: "Windows 10 LTSC" },
      { slug: "win11-ltsc", name: "Windows 11 LTSC" },
      { slug: "win7", name: "Windows 7 SP1" },
    ],
    plans: [
      { id: "quota", kind: "quota", name: "Quota install", price: 15000 },
      { id: "unlimited", kind: "unlimited", name: "Unlimited monthly", price: 100000 },
    ],
    paymentMethods: [
      { code: "QRIS2", name: "QRIS (all Indonesian e-wallets & banks)" },
      { code: "TRIPAY_QR", name: "QRIS via Tripay" },
      { code: "MANUAL", name: "Manual bank transfer" },
    ],
    settings: { notify_email: true, notify_telegram: false, telegram_chat_id: "" },
    apiKey: {
      api_key: "xme_live_7d3a9f2c1b6e4a8d9c0f2e5b7a1d3c6e",
      api_key_prefix: "xme_live",
    },
    nextInstallId: 1051,
    nextTxId: 9006,
    installs: [
      { id: 1050, ip: "203.0.113.41", win_ver: "win2022", status: "completed", stage: "completed", duration_seconds: 312, created_at: minsAgo(360) },
      { id: 1049, ip: "185.219.44.17", win_ver: "win2019", status: "completed", stage: "completed", duration_seconds: 268, created_at: minsAgo(780) },
      { id: 1048, ip: "45.132.88.203", win_ver: "win2016", status: "failed", stage: "postdd_config", duration_seconds: 189, created_at: minsAgo(1400) },
      { id: 1047, ip: "103.156.18.9", win_ver: "win2022", status: "completed", stage: "completed", duration_seconds: 340, created_at: minsAgo(2100) },
      { id: 1046, ip: "203.0.113.88", win_ver: "win11-ltsc", status: "manual_review", stage: "setup_preconfig", duration_seconds: 221, created_at: minsAgo(2880) },
      { id: 1045, ip: "185.219.44.102", win_ver: "win2019", status: "completed", stage: "completed", duration_seconds: 255, created_at: minsAgo(3600) },
      { id: 1044, ip: "45.132.88.77", win_ver: "win2012r2", status: "completed", stage: "completed", duration_seconds: 298, created_at: minsAgo(4320) },
      { id: 1043, ip: "103.156.18.55", win_ver: "win2022", status: "running", stage: "writer_main", duration_seconds: 0, created_at: minsAgo(2) },
      { id: 1042, ip: "203.0.113.10", win_ver: "win2022", status: "failed", stage: "ssh_connect", duration_seconds: 12, created_at: minsAgo(5000) },
      { id: 1041, ip: "185.219.44.63", win_ver: "win10-ltsc", status: "completed", stage: "completed", duration_seconds: 318, created_at: minsAgo(5800) },
      { id: 1040, ip: "45.132.88.190", win_ver: "win2019", status: "preparing", stage: "ssh_connect", duration_seconds: 0, created_at: minsAgo(1) },
      { id: 1039, ip: "103.156.18.120", win_ver: "win2022", status: "completed", stage: "completed", duration_seconds: 275, created_at: minsAgo(6800) },
      { id: 1038, ip: "203.0.113.65", win_ver: "win2016", status: "completed", stage: "completed", duration_seconds: 260, created_at: minsAgo(7600) },
      { id: 1037, ip: "185.219.44.28", win_ver: "win2019", status: "completed", stage: "completed", duration_seconds: 301, created_at: minsAgo(8300) },
    ],
    transactions: [
      { id: 9005, merchant_ref: "RIN-2026-9005", plan_name: "Quota install", quantity: 10, gateway_amount: 142500, total_amount: 150000, payment_method: "QRIS", status: "PAID", gateway: "tripay", created_at: minsAgo(420) },
      { id: 9004, merchant_ref: "RIN-2026-9004", plan_name: "Unlimited monthly", quantity: 1, gateway_amount: 100000, total_amount: 100000, payment_method: "QRIS", status: "PAID", gateway: "tripay", created_at: minsAgo(1500) },
      { id: 9003, merchant_ref: "RIN-2026-9003", plan_name: "Quota install", quantity: 5, gateway_amount: 75000, total_amount: 75000, payment_method: "QRIS", status: "UNPAID", gateway: "tripay", created_at: minsAgo(20), qr_string: "00020101021226670014ID.CO.QRIS.WWW0215ID10200202600303UMI51440014ID.CO.QRIS.WWW0126RIN-2026-90035204581253033605802ID5913ReInst Mock6304A1B2" },
      { id: 9002, merchant_ref: "RIN-2026-9002", plan_name: "Quota install", quantity: 1, gateway_amount: 15000, total_amount: 15000, payment_method: "QRIS", status: "UNPAID", gateway: "tripay", created_at: minsAgo(60), payment_url: "https://pay.mock.local/checkout/RIN-2026-9002" },
      { id: 9001, merchant_ref: "RIN-2026-9001", plan_name: "Quota install", quantity: 3, gateway_amount: 45000, total_amount: 45000, payment_method: "MANUAL", status: "UNPAID", gateway: "manual", created_at: minsAgo(90) },
      { id: 9000, merchant_ref: "RIN-2026-9000", plan_name: "Quota install", quantity: 2, gateway_amount: 30000, total_amount: 30000, payment_method: "QRIS", status: "EXPIRED", gateway: "manual", created_at: minsAgo(3000) },
    ],
  };

  function mockPrice(quantity) {
    const qty = Math.max(1, parseInt(quantity, 10) || 1);
    const unit = 15000;
    const subtotal = qty * unit;
    const pct = qty >= 100 ? 15 : qty >= 50 ? 10 : qty >= 10 ? 5 : 0;
    const discount = Math.round(subtotal * pct / 100);
    return {
      quantity: qty,
      unit_price: unit,
      discount_percentage: pct,
      discount_amount: discount,
      total_amount: subtotal - discount,
    };
  }

  function mockSummary() {
    const installs = MOCK.installs || [];
    const completed = installs.filter(function (x) { return x.status === "completed"; }).length;
    const failed = installs.filter(function (x) { return x.status === "failed"; }).length;
    const active = installs.filter(function (x) {
      return x.status === "running" || x.status === "preparing" || x.status === "queued" || x.status === "pending";
    }).length;
    const rated = completed + failed;
    const recent = installs.slice().sort(function (a, b) {
      return String(b.created_at).localeCompare(String(a.created_at));
    }).slice(0, 5).map(function (it) {
      return { id: it.id, ip: it.ip, status: it.status, win_ver: it.win_ver, created_at: it.created_at };
    });
    return {
      total_installs: installs.length,
      completed: completed,
      failed: failed,
      active: active,
      success_rate: rated ? Number(((completed / rated) * 100).toFixed(1)) : 100,
      quota: MOCK.user.quota,
      recent_actions: recent,
    };
  }

  function mockLogsFor(it) {
    if (!it) return [];
    const ts = it.created_at || nowStamp();
    const base = [
      { timestamp: ts, level: "INFO", stage: "queued", step: "queued", message: "Deployment #" + it.id + " queued for " + it.ip, status: "preparing" },
      { timestamp: ts, level: "INFO", stage: "ssh_connect", step: "ssh_connect", message: "SSH connection established with " + it.ip },
      { timestamp: ts, level: "INFO", stage: "os_check", step: "os_check", message: "Detected Debian 12 KVM guest" },
      { timestamp: ts, level: "INFO", stage: "parsing_disk", step: "parsing_disk", message: "Disk layout parsed: /dev/sda (40 GB)" },
      { timestamp: ts, level: "INFO", stage: "parsing_network", step: "parsing_network", message: "Network interface eth0 ready" },
      { timestamp: ts, level: "INFO", stage: "worker_launch", step: "worker_launch", message: "Installer worker launched on VPS" },
      { timestamp: ts, level: "INFO", stage: "downloading_boot_files", step: "downloading_boot_files", message: "Boot files staged" },
      { timestamp: ts, level: "INFO", stage: "verify_signature", step: "verify_signature", message: "Image signature verified" },
      { timestamp: ts, level: "INFO", stage: "downloading_windows_files", step: "downloading_windows_files", message: "Downloading Windows image (4.2 GB)" },
      { timestamp: ts, level: "INFO", stage: "writer_start", step: "writer_start", message: "Writing image to /dev/sda" },
    ];
    if (it.status === "completed") {
      return base.concat([
        { timestamp: ts, level: "INFO", stage: "dd_progress", step: "dd_progress", message: "Write progress 100%" },
        { timestamp: ts, level: "INFO", stage: "setup_preconfig", step: "setup_preconfig", message: "Configuring Windows RDP and network" },
        { timestamp: ts, level: "INFO", stage: "booting_to_windows", step: "booting_to_windows", message: "Rebooting VPS into Windows" },
        { timestamp: ts, level: "INFO", stage: "completed", step: "completed", message: "Windows RDP deployment completed", status: "completed" },
      ]);
    }
    if (it.status === "failed") {
      const message = it.stage === "ssh_connect"
        ? "SSH authentication failed: permission denied"
        : "Post-install configuration failed: RDP service did not start";
      return base.slice(0, it.stage === "ssh_connect" ? 2 : 10).concat([
        { timestamp: ts, level: "ERROR", stage: it.stage || "postdd_config", step: it.stage || "postdd_config", message: message, status: "failed" },
      ]);
    }
    if (it.status === "manual_review") {
      return base.slice(0, 10).concat([
        { timestamp: ts, level: "WARN", stage: "setup_preconfig", step: "setup_preconfig", message: "RDP reachable but firewall state needs review", status: "manual_review" },
      ]);
    }
    if (it.status === "running") {
      return base.slice(0, 10).concat([
        { timestamp: ts, level: "INFO", stage: "writer_main", step: "writer_main", message: "Writing Windows image 63%", status: "running" },
      ]);
    }
    return base.slice(0, 2);
  }

  function mockProgressFor(it) {
    if (!it) return null;
    if (it.status === "running") {
      const bytes = Math.round(TOTAL_IMAGE_BYTES * 0.63);
      return {
        bytes: bytes, total_bytes: TOTAL_IMAGE_BYTES, speed_bps: 18400000, eta_seconds: 96,
        percent: 63, message: "Writing Windows image", user_message: "Writing Windows image to /dev/sda",
      };
    }
    if (it.status === "completed") {
      return {
        bytes: TOTAL_IMAGE_BYTES, total_bytes: TOTAL_IMAGE_BYTES, speed_bps: 0, eta_seconds: 0,
        percent: 100, message: "Write completed", user_message: "Write completed",
      };
    }
    if (it.status === "failed" || it.status === "manual_review") {
      return { bytes: TOTAL_IMAGE_BYTES, total_bytes: TOTAL_IMAGE_BYTES, percent: 100, message: "Write completed" };
    }
    return { bytes: 0, total_bytes: TOTAL_IMAGE_BYTES, percent: 0, message: "Preparing installer" };
  }

  function generateApiKey() {
    let hex = "";
    try {
      const arr = new Uint8Array(16);
      crypto.getRandomValues(arr);
      hex = Array.prototype.map.call(arr, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
    } catch (e) {
      for (let i = 0; i < 32; i++) hex += Math.floor(Math.random() * 16).toString(16);
    }
    return "xme_live_" + hex;
  }

  async function mockFetch(path, opts) {
    opts = opts || {};
    await wait(90 + Math.random() * 130);
    const method = String(opts.method || "GET").toUpperCase();
    const body = opts.body ? JSON.parse(opts.body) : null;
    const url = new URL(path, "https://mock.reinst.local");
    const p = url.pathname;
    const q = url.searchParams;
    const ok = function (data) { return { status: 200, ok: true, json: async function () { return { data: data }; } }; };
    const fail = function (status, message) { return { status: status, ok: false, json: async function () { return { message: message }; } }; };

    if (p === "/api/auth/me" && method === "GET") return ok(clone(MOCK.user));
    if (p === "/api/auth/logout" && method === "POST") return ok(null);
    if (p === "/api/windows-versions" && method === "GET") return ok(clone(MOCK.versions));
    if (p === "/api/dashboard/summary" && method === "GET") return ok(mockSummary());
    if (p === "/api/plans" && method === "GET") return ok(clone(MOCK.plans));
    if (p === "/api/public/payment-methods" && method === "GET") return ok(clone(MOCK.paymentMethods));
    if (p === "/api/public/price" && method === "GET") return ok(mockPrice(q.get("quantity")));

    if (p === "/api/install" && method === "GET") return ok(clone(MOCK.installs));
    if (p === "/api/install" && method === "POST") {
      const id = MOCK.nextInstallId++;
      MOCK.installs.unshift({
        id: id, ip: body.ip, win_ver: body.win_ver, status: "preparing", stage: "queued",
        duration_seconds: 0, created_at: nowStamp(),
      });
      if (MOCK.user.quota > 0) MOCK.user.quota -= 1;
      return ok({ install_id: id });
    }
    if (p === "/api/install/active" && method === "GET") return ok([]);
    let m = p.match(/^\/api\/install\/(\d+)\/logs$/);
    if (m && method === "GET") {
      const it = MOCK.installs.find(function (x) { return String(x.id) === m[1]; });
      if (!it) return fail(404, "Install not found");
      return ok({ logs: mockLogsFor(it), progress: mockProgressFor(it) });
    }
    m = p.match(/^\/api\/install\/(\d+)\/progress$/);
    if (m && method === "GET") {
      const it = MOCK.installs.find(function (x) { return String(x.id) === m[1]; });
      if (!it) return fail(404, "Install not found");
      return ok({ progress: mockProgressFor(it) });
    }

    if (p === "/api/transactions" && method === "GET") return ok(clone(MOCK.transactions));
    if (p === "/api/transactions" && method === "POST") {
      const id = MOCK.nextTxId++;
      const unlimited = body && body.subscription_type === "unlimited";
      const qty = unlimited ? 1 : Math.max(1, parseInt(body && body.quantity, 10) || 1);
      const total = unlimited ? 100000 : mockPrice(qty).total_amount;
      const ref = "RIN-2026-" + id;
      const tx = {
        id: id,
        merchant_ref: ref,
        plan_name: unlimited ? "Unlimited monthly" : "Quota install",
        quantity: qty,
        gateway_amount: total,
        total_amount: total,
        payment_method: body && body.payment_method || "QRIS2",
        status: "UNPAID",
        gateway: "tripay",
        created_at: nowStamp(),
        qr_string: "00020101021226670014ID.CO.QRIS.WWW0215ID10200202600303UMI51440014ID.CO.QRIS.WWW0126" + ref + "5204581253033605802ID5913ReInst Mock6304A1B2",
      };
      MOCK.transactions.unshift(tx);
      return ok(clone(tx));
    }
    m = p.match(/^\/api\/(?:admin\/)?transactions\/(\d+)\/pay$/);
    if (m && method === "POST") {
      const tx = MOCK.transactions.find(function (x) { return String(x.id) === m[1]; });
      if (!tx) return fail(404, "Transaction not found");
      tx.status = "PAID";
      if (tx.plan_name === "Unlimited monthly") {
        MOCK.user.plan = "unlimited";
        MOCK.user.plan_expires_at = futureDate(30);
      } else {
        MOCK.user.quota += Number(tx.quantity || 1);
      }
      return ok({ paid: true, transaction: clone(tx) });
    }

    if (p === "/api/settings" && method === "GET") return ok(clone(MOCK.settings));
    if (p === "/api/settings" && method === "PUT") {
      MOCK.settings = Object.assign({}, MOCK.settings, body || {});
      return ok(clone(MOCK.settings));
    }
    if (p === "/api/settings/api-key" && method === "GET") return ok(clone(MOCK.apiKey));
    if (p === "/api/settings/api-key" && method === "POST") {
      MOCK.apiKey = { api_key: generateApiKey(), api_key_prefix: "xme_live" };
      return ok(clone(MOCK.apiKey));
    }
    if (p === "/api/admin/users" && method === "GET") return ok([]);
    if (p === "/api/admin/installs" && method === "GET") return ok(clone(MOCK.installs));
    if (p === "/api/admin/transactions" && method === "GET") return ok(clone(MOCK.transactions));

    return fail(404, "Unknown mock endpoint: " + method + " " + p);
  }

  // Mock SSE stream for a newly submitted install: emits progress/log/status
  // events over ~8 seconds so checkpoints, progress bar and toasts are testable.
  function createMockStream(id) {
    const handlers = {};
    const timers = [];
    let closed = false;
    const stream = {
      readyState: 0,
      addEventListener: function (type, fn) {
        (handlers[type] = handlers[type] || []).push(fn);
      },
      close: function () {
        closed = true;
        stream.readyState = 2;
        timers.forEach(clearTimeout);
      },
      onerror: null,
    };
    function emit(type, data) {
      if (closed) return;
      (handlers[type] || []).forEach(function (fn) { fn({ data: JSON.stringify(data) }); });
    }
    function emitLog(step, message, extra) {
      emit("log", Object.assign({
        timestamp: nowStamp(), level: "INFO", stage: step, step: step,
        message: message, status: "running",
      }, extra || {}));
    }
    function emitProgress(pct, message) {
      const bytes = Math.round(TOTAL_IMAGE_BYTES * pct / 100);
      emit("progress", {
        bytes: bytes, total_bytes: TOTAL_IMAGE_BYTES,
        speed_bps: pct > 0 && pct < 100 ? 18400000 : 0,
        eta_seconds: pct > 0 && pct < 100 ? Math.max(10, Math.round((100 - pct) * 1.9)) : 0,
        percent: pct, message: message, user_message: message,
      });
    }
    const it = MOCK.installs.find(function (x) { return String(x.id) === String(id); });
    const sequence = [
      [260, function () { emitLog("queued", "Deployment #" + id + " queued", { status: "preparing" }); }],
      [900, function () { emitLog("ssh_connect", "SSH connection established with " + (it ? it.ip : "VPS")); }],
      [1500, function () { emitLog("parsing_disk", "Disk layout parsed: /dev/sda (40 GB)"); }],
      [2100, function () { emitLog("worker_launch", "Installer worker launched on VPS"); }],
      [2700, function () { emitLog("downloading_windows_files", "Downloading Windows image (4.2 GB)"); emitProgress(14, "Downloading Windows files"); }],
      [3500, function () { emitProgress(38, "Downloading Windows files"); }],
      [4100, function () { emitLog("dd_progress", "Writing image 38% to /dev/sda"); }],
      [4800, function () { emitProgress(72, "Writing Windows image to /dev/sda"); }],
      [5600, function () { emitProgress(100, "Write completed"); emitLog("writer_main", "Write completed - verifying image"); }],
      [6300, function () { emitLog("setup_preconfig", "Configuring Windows RDP and network"); }],
      [7000, function () { emitLog("booting_to_windows", "Rebooting VPS into Windows"); }],
      [7900, function () {
        emitLog("completed", "Windows RDP deployment completed", { status: "completed" });
        if (it) { it.status = "completed"; it.stage = "completed"; it.duration_seconds = 24; }
        emit("status", { status: "completed" });
      }],
    ];
    timers.push(setTimeout(function () { stream.readyState = 1; }, 50));
    sequence.forEach(function (item) { timers.push(setTimeout(item[1], item[0])); });
    return stream;
  }

  // Mini icons for dynamic buttons (Synteq rule: button = mini-icon + colored label)
  const IC = {
    logs: '<span class="sq-icon sq-icon--14" aria-hidden="true">list</span>',
    pay: '<span class="sq-icon sq-icon--14" aria-hidden="true">credit_card</span>',
    quota: '<span class="sq-icon sq-icon--14" aria-hidden="true">add</span>',
    star: '<span class="sq-icon sq-icon--14" aria-hidden="true">star</span>',
    check: '<span class="sq-icon sq-icon--14" aria-hidden="true">check</span>',
    link: '<span class="sq-icon sq-icon--14" aria-hidden="true">link</span>',
    flag: '<span class="sq-icon sq-icon--14" aria-hidden="true">flag</span>',
    chevron: '<span class="sq-icon sq-icon--14" aria-hidden="true">expand_more</span>'
  };
  const state = {
    user: null,
    activeInstallId: null,
    openHistoryId: null,
    rdpPasswords: {},
    selectedRdp: null,
    progressById: {},
    lastLogKey: "",
    eventSource: null,
    versions: [],
    plans: null,
    transactions: [],
  };

  // ---------- small utilities ----------

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function toast(message, kind) {
    if (window.SynteqUI && SynteqUI.toast) {
      SynteqUI.toast(message, { kind: kind || "info", duration: 4500, dismissible: true });
    }
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  const idrFormat = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
  function fmtIDR(v) { return idrFormat.format(Number(v || 0)); }

  function confirmDialog(opts) {
    const el = $("#confirm-dialog");
    if (!el) return Promise.resolve(false);
    $("#confirm-title").textContent = opts.title || "Confirm";
    $("#confirm-body").textContent = opts.message || "";
    const ok = $("#confirm-ok");
    ok.className = "sq-btn " + (opts.danger ? "sq-btn--danger" : "sq-btn--brand");
    ok.innerHTML = IC.check + " " + esc(opts.confirmLabel || "Confirm");
    el.showModal();
    return new Promise(function (resolve) {
      function finish(value) {
        el.removeEventListener("close", onClose);
        ok.removeEventListener("click", onOk);
        $all("[data-confirm-close]", el).forEach(function (b) { b.removeEventListener("click", onCancel); });
        if (el.open) el.close();
        resolve(value);
      }
      function onOk() { finish(true); }
      function onCancel() { finish(false); }
      function onClose() { finish(false); }
      ok.addEventListener("click", onOk);
      $all("[data-confirm-close]", el).forEach(function (b) { b.addEventListener("click", onCancel); });
      el.addEventListener("close", onClose);
    });
  }

  async function api(path, opts) {
    opts = opts || {};
    const res = await mockFetch(path, {
      method: opts.method || "GET",
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    let json = null;
    try { json = await res.json(); } catch (e) { json = null; }
    if (!res.ok) {
      const msg = (json && json.message) || "Request failed (" + res.status + ")";
      throw new Error(msg);
    }
    return json;
  }

  function fmtTime(s) {
    if (!s) return "-";
    const d = new Date(s.replace(" ", "T") + (s.indexOf("Z") === -1 && s.indexOf("+") === -1 ? "Z" : ""));
    if (isNaN(d.getTime())) return s;
    return d.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  function statusBadge(status) {
    const map = {
      completed: ["sq-badge--ok", "Completed"],
      failed: ["sq-badge--err", "Failed"],
      running: ["sq-badge--info", "Running"],
      preparing: ["sq-badge--warn", "Preparing"],
      pending: ["sq-badge", "Pending"],
      manual_review: ["sq-badge--warn", "Review"],
    };
    const m = map[status] || ["sq-badge", status || "-"];
    return '<span class="sq-badge ' + m[0] + '">' + esc(m[1]) + "</span>";
  }

  // ---------- navigation ----------

  const TITLES = {
    overview: "Dashboard",
    install: "Install Windows",
    history: "Install History",
    transactions: "Billing",
    settings: "Settings",
  };

  const VIEW_ORDER = ["overview", "install", "history", "transactions", "settings"];

  function navigate(view, opts) {
    opts = opts || {};
    if (!TITLES[view]) view = "overview";
    const target = $("#view-" + view);
    if (!target) return Promise.resolve(false);

    const currentEl = $all(".view").filter(function (v) { return !v.hidden; })[0] || null;
    const previousView = state.currentView || null;
    const sameView = previousView === view && currentEl === target;

    if (sameView && !opts.force) {
      if (view === "overview") return Promise.resolve(loadSummary());
      if (view === "history") return Promise.resolve(loadHistory());
      if (view === "transactions") return loadTransactions();
      if (view === "settings") return Promise.resolve(loadSettings());
      if (view === "install") return Promise.resolve(loadVersions());
      return Promise.resolve(true);
    }

    const direction = previousView &&
      VIEW_ORDER.indexOf(view) < VIEW_ORDER.indexOf(previousView) ? "back" : "forward";
    state.currentView = view;

    $all("[data-nav]").forEach(function (a) {
      const active = a.getAttribute("data-nav") === view;
      a.classList.toggle("sq-nav__item--active", active);
      if (active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    const title = $("#page-title");
    if (title) title.textContent = TITLES[view];
    const content = $("#main-content");
    if (content) content.scrollTop = 0;

    // Kick off data loaders immediately so the incoming view enters populated.
    let loader = Promise.resolve();
    if (view === "overview") loader = Promise.resolve(loadSummary());
    if (view === "history") loader = Promise.resolve(loadHistory());
    if (view === "transactions") loader = Promise.resolve(loadTransactions());
    if (view === "settings") loader = Promise.resolve(loadSettings());
    if (view === "install") loader = Promise.resolve(loadVersions());

    try { localStorage.setItem("xme-view", view); } catch (e) {}
    if (history.replaceState) history.replaceState({}, "", "#" + view);

    const reduced = window.SynteqUI && SynteqUI.prefersReducedMotion && SynteqUI.prefersReducedMotion();
    const shouldTransition = !opts.initial && currentEl && currentEl !== target;
    let transition = Promise.resolve(true);

    if (opts.initial) {
      $all(".view").forEach(function (v) { v.hidden = v.id !== "view-" + view; });
    } else if (shouldTransition) {
      const topbar = $(".sq-topbar");
      if (topbar && !reduced) {
        topbar.classList.remove("is-page-transitioning");
        void topbar.offsetWidth;
        topbar.classList.add("is-page-transitioning");
        setTimeout(function () { topbar.classList.remove("is-page-transitioning"); }, 520);
      }
      if (window.SynteqUI && SynteqUI.transitionView) {
        transition = SynteqUI.transitionView(currentEl, target, { direction: direction });
      } else {
        currentEl.hidden = true;
        target.hidden = false;
      }
    } else if (!currentEl) {
      $all(".view").forEach(function (v) { v.hidden = v.id !== "view-" + view; });
    }

    return Promise.all([transition, loader]).then(function (results) { return results[0]; });
  }

  document.addEventListener("click", function (e) {
    const nav = e.target.closest("[data-nav]");
    if (nav) { e.preventDefault(); navigate(nav.getAttribute("data-nav")); return; }
    const goto = e.target.closest("[data-goto]");
    if (goto) { e.preventDefault(); navigate(goto.getAttribute("data-goto")); }
  });

  window.addEventListener("hashchange", function () {
    const v = (location.hash || "").replace("#", "");
    if (v && TITLES[v]) navigate(v);
  });

  // ---------- auth / header ----------

  async function boot() {
    try {
      const res = await api(API.me);
      state.user = res.data;
      renderUser(state.user);
      updateQuota(state.user.quota);
    } catch (err) {
      return;
    }
    const startView = (location.hash || "").replace("#", "") || localStorage.getItem("xme-view") || "overview";
    navigate(startView, { initial: true });
    loadActiveOnBoot();
  }

  function renderUser(user) {
    let name = user.username || "";
    if (!name || name.indexOf("@") >= 0 || name === user.email) { name = user.email ? user.email.split("@")[0] : "operator"; }
    const initials = name.slice(0, 2).toUpperCase();
    const av = $("#user-avatar"); if (av) av.textContent = initials;
    const em = $("#user-email"); if (em) em.textContent = user.email || "";
    const chip = $("#user-chip"); if (chip) chip.setAttribute("aria-label", "Account: " + (user.email || name));
  }

  function updateQuota(q) {
    const badge = $("#quota-badge");
    if (badge) badge.textContent = "Quota " + (q == null ? "-" : q);
    const stat = $("#stat-account");
    if (stat) {
      const u = state.user || {};
      stat.textContent = (u.plan === "unlimited") ? "Subscription" : "Quota (no expiration)";
    }
    const badgePlan = $("#plan-badge");
    if (badgePlan && state.user && state.user.plan !== "unlimited") badgePlan.hidden = true;
    updatePlanBadge();
  }

  function updatePlanBadge() {
    const badge = $("#plan-badge");
    if (!badge) return;
    const u = state.user || {};
    if (u.plan === "unlimited" && u.plan_expires_at) {
      const dt = new Date(String(u.plan_expires_at).replace(" ", "T") + "Z");
      if (!isNaN(dt.getTime()) && dt.getTime() > Date.now()) {
        badge.hidden = false;
        badge.textContent = "Unlimited - " + dt.toLocaleDateString();
        return;
      }
    }
    badge.hidden = true;
  }

  async function refreshUser() {
    try {
      const res = await api(API.me);
      state.user = res.data;
      renderUser(state.user);
      updateQuota(state.user.quota);
    } catch (e) {}
  }

  $("#logout-btn") && $("#logout-btn").addEventListener("click", async function () {
    const ok = await confirmDialog({
      title: "Sign out",
      message: "Sign out of this mock session?",
      confirmLabel: "Sign out",
      danger: true
    });
    if (!ok) return;
    try { await api(API.logout, { method: "POST" }); } catch (e) {}
    toast("Signed out of mock session - demo stays open", "info");
    navigate("overview");
  });

  // ---------- overview ----------

  async function loadSummary() {
    let sum;
    try {
      const res = await api(API.summary);
      sum = res.data;
    } catch (err) {
      toast(err.message, "err");
      return;
    }
    state.summary = sum;
    updateQuota(sum.quota);

    $("#stat-total").textContent = sum.total_installs;
    $("#stat-rate").innerHTML = sum.success_rate + ' <span class="sq-unit">%</span>';
    $("#stat-active").textContent = sum.active;
    $("#ov-meta").textContent = "updated " + new Date().toLocaleTimeString();

    if (!state.versions.length) await loadVersions();
    renderRecent(sum.recent_actions || []);
  }

  function renderStatusChart(sum) {
    const svg = $("#chart-status");
    if (!svg || !window.SynteqUI) return;
    const okCount = sum.completed;
    const failCount = sum.failed;
    const other = Math.max(0, sum.total_installs - okCount - failCount);
    SynteqUI.renderLineChart(svg, [
      { name: "Completed", values: [okCount] },
      { name: "Failed", values: [failCount] },
      { name: "Other", values: [other] },
    ], {
      labels: ["deployments"],
      yTicks: 4,
      area: true,
    });
  }

  function renderRecent(items) {
    const box = $("#recent-list");
    if (!box) return;
    if (!items.length) {
      box.innerHTML = '<div class="sq-empty sq-empty--compact"><div class="sq-empty__title">No deployments yet</div><div class="sq-empty__message">Start your first Windows install from the Install tab.</div></div>';
      return;
    }
    box.innerHTML = items.map(function (it) {
      return '<div class="ov-recent__row">' +
        '<span class="ov-recent__ip">' + esc(it.ip) + "</span>" +
        "<span>" + statusBadge(it.status) + ' <span class="ov-recent__meta">' + esc(versionName(it.win_ver)) + "</span></span>" +
        '<span class="ov-recent__meta">' + fmtTime(it.created_at) + "</span>" +
        "</div>";
    }).join("");
    if (window.SynteqUI && SynteqUI.stagger) {
      SynteqUI.stagger(box, { preset: "fade-up", stagger: 36, duration: 320, fill: "backwards" });
    }
  }

  // ---------- versions ----------

  async function loadVersions() {
    if (state.versions.length) return;
    try {
      const res = await api(API.versions);
      state.versions = res.data || [];
      const sel = $("#f-version");
      if (!sel) return;
      sel.innerHTML = '<option value="">Select a version...</option>' + state.versions.map(function (v) {
        return '<option value="' + esc(v.slug) + '">' + esc(v.name) + "</option>";
      }).join("");
    } catch (err) {
      toast(err.message, "err");
    }
  }

  // ---------- install ----------

  function versionName(slug) {
    const v = (state.versions || []).find(function (x) { return x.slug === slug; });
    return v ? v.name : (slug || "-");
  }

  const installForm = $("#install-form");

  function isPublicIPv4(value) {
    if (!/^(?:(?:25[0-5]|2[0-4]\d|[01]?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d?\d)$/.test(value)) return false;
    const p = value.split(".").map(Number);
    if (p[0] === 10 || p[0] === 127 || p[0] === 0) return false;
    if (p[0] === 169 && p[1] === 254) return false;
    if (p[0] === 172 && p[1] >= 16 && p[1] <= 31) return false;
    if (p[0] === 192 && p[1] === 168) return false;
    return true;
  }

  const ICON_CHECK = '<span class="sq-icon sq-icon--14" aria-hidden="true">check</span>';
  const ICON_ALERT = '<span class="sq-icon sq-icon--14" aria-hidden="true">error</span>';

  function setFieldCheck(name, ok, touched) {
    const el = $('[data-field-check="' + name + '"]');
    if (!el) return;
    el.classList.remove("is-ok", "is-bad");
    if (!touched) { el.innerHTML = ""; return; }
    el.classList.add(ok ? "is-ok" : "is-bad");
    el.innerHTML = ok ? ICON_CHECK : ICON_ALERT;
  }

  function updateValidation() {
    const ip = ($("#f-ip") && $("#f-ip").value.trim()) || "";
    const vpsPass = ($("#f-vpspass") && $("#f-vpspass").value) || "";
    const winVer = ($("#f-version") && $("#f-version").value) || "";
    const rdp = ($("#f-rdp") && $("#f-rdp").value) || "";
    const ipOk = isPublicIPv4(ip);
    const vpsOk = vpsPass.length > 0;
    const verOk = !!winVer;
    const rdpOk = /^[a-zA-Z0-9@/]+$/.test(rdp) && rdp.length > 3 && rdp[0] !== "/";
    setFieldCheck("ip", ipOk, !!ip);
    setFieldCheck("version", verOk, !!winVer);
    setFieldCheck("rdp", rdpOk, !!rdp);
    const target = $("#os-flow-target");
    if (target) {
      const nextName = winVer ? versionName(winVer) : "Select Windows";
      if (target.textContent !== nextName) {
        target.textContent = nextName;
        if (winVer && window.SynteqUI && SynteqUI.animate) {
          const node = target.closest(".os-flow__node");
          if (node) SynteqUI.animate(node, { preset: "pop", duration: 280 });
        }
      }
    }
    const btn = $("#install-submit");
    if (btn && !btn.dataset.locked) btn.disabled = !(ipOk && vpsOk && verOk && rdpOk);
    return ipOk && vpsOk && verOk && rdpOk;
  }

  ["#f-ip", "#f-vpspass", "#f-rdp"].forEach(function (sel) {
    const el = $(sel); if (el) el.addEventListener("input", updateValidation);
  });
  $("#f-version") && $("#f-version").addEventListener("change", updateValidation);

  installForm && installForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    const ip = $("#f-ip").value.trim();
    const vpsPass = $("#f-vpspass").value;
    const winVer = $("#f-version").value;
    const rdpPass = $("#f-rdp").value;
    if (!updateValidation()) {
      toast("Complete every preflight check before executing", "err");
      return;
    }

    const btn = $("#install-submit");
    btn.disabled = true;
    btn.dataset.locked = "1";
    const prev = btn.innerHTML;
    btn.innerHTML = '<span class="sq-spinner sq-spinner--sm" role="status" aria-label="Executing"></span> Executing...';

    try {
      const res = await api(API.installs, {
        method: "POST",
        body: { ip: ip, vps_pass: vpsPass, win_ver: winVer, rdp_pass: rdpPass },
      });
      const id = res.data.install_id;
      toast("Deployment queued - opening install history", "ok");
      state.rdpPasswords = state.rdpPasswords || {};
      state.rdpPasswords[id] = rdpPass;
      installForm.reset();
      btn.innerHTML = "Started";
      btn.disabled = true;
      updateValidation();
      startStream(id);
      loadSummary();
    } catch (err) {
      delete btn.dataset.locked;
      btn.disabled = false;
      btn.innerHTML = prev;
      toast(err.message, "err");
    }
  });

  // reveal password toggles
  function setRevealState(btn, shown) {
    const label = btn.querySelector(".sq-reveal__label");
    const icon = btn.querySelector(".sq-icon");
    if (label) label.textContent = shown ? "Hide" : "Show";
    if (icon) icon.textContent = shown ? "visibility_off" : "visibility";
    btn.setAttribute("aria-label", shown ? "Hide password" : "Show password");
    btn.setAttribute("aria-pressed", String(shown));
  }
  $all("[data-reveal]").forEach(function (b) {
    b.addEventListener("click", function () {
      const input = document.getElementById(b.getAttribute("data-reveal"));
      if (!input) return;
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      setRevealState(b, show);
    });
  });

  // ---------- live logs (SSE) ----------

  function formatBytes(n) {
    n = Number(n) || 0;
    if (n < 1024) return n + " B";
    const units = ["KB", "MB", "GB", "TB"];
    let v = n / 1024, i = 0;
    while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
    return (v >= 10 ? v.toFixed(1) : v.toFixed(2)) + " " + units[i];
  }

  function formatDuration(sec) {
    sec = Math.max(0, Math.round(Number(sec) || 0));
    if (sec < 60) return sec + "s";
    const m = Math.floor(sec / 60), s = sec % 60;
    if (m < 60) return m + "m " + (s ? s + "s" : "");
    const h = Math.floor(m / 60);
    return h + "h " + (m % 60) + "m";
  }

  function updateProgress(p) {
    const box = $(".history-detail.is-open .js-progress");
    if (!box || !p) return;
    const bytes = Number(p.bytes || p.progress_bytes || 0);
    const total = Number(p.total_bytes || 0);
    const speed = Number(p.speed_bps || 0);
    const eta = Number(p.eta_seconds || 0);
    const detail = box.closest(".history-detail");
    const pid = detail ? detail.getAttribute("data-detail") : "";
    state.progressById = state.progressById || {};
    const prev = state.progressById[pid] || { bytes: 0, pct: 0 };
    if (prev.bytes > 0 && !bytes && !total && !p.percent) return;
    if (!bytes && !total && !p.percent) { box.hidden = true; return; }
    box.hidden = false;
    const pct = Math.max(prev.pct || 0, total > 0 ? Math.min(100, (bytes * 100) / total) : (Number(p.percent) || 0));
    const shownBytes = Math.max(bytes, prev.bytes || 0);
    state.progressById[pid] = { bytes: shownBytes, pct: pct };
    const bar = $(".js-progress-fill", box);
    const wrap = $(".js-progress-wrap", box);
    const label = $(".js-progress-label", box);
    const stat = $(".js-progress-stat", box);
    const etaEl = $(".js-progress-eta", box);
    const done = pct >= 100;
    const pmsg = done ? "Write completed" : (p.user_message || p.message || "Downloading Windows files");
    if (label) label.textContent = pmsg;
    const cpCurrent = $(".history-detail.is-open .checkpoint-current");
    if (cpCurrent && pct > 0) {
      cpCurrent.innerHTML = "<strong>Write image</strong> - " + esc(done ? pmsg : (/[.?!]$/.test(pmsg) ? pmsg : pmsg + "..."));
    }
    if (bar) {
      if (pct > 0) {
        bar.classList.remove("is-indeterminate");
        bar.style.width = pct.toFixed(1) + "%";
      } else {
        bar.classList.add("is-indeterminate");
        bar.style.width = "";
      }
    }
    if (wrap) wrap.setAttribute("aria-valuenow", pct.toFixed(0));
    if (stat) {
      stat.textContent = total > 0
        ? formatBytes(shownBytes) + " / " + formatBytes(total) + " (" + pct.toFixed(0) + "%)"
        : formatBytes(shownBytes);
    }
    if (etaEl) {
      const parts = [];
      if (!done && speed > 0) parts.push(formatBytes(speed) + "/s");
      if (!done && eta > 0) parts.push("About " + formatDuration(eta) + " remaining");
      etaEl.textContent = parts.join(" - ");
    }
  }

  function hideProgress() {
    $all(".history-detail .js-progress").forEach(function (box) { box.hidden = true; });
  }

  async function loadProgress(id) {
    try {
      const res = await api(API.progress(id));
      if (res.data && res.data.progress) updateProgress(res.data.progress);
    } catch (e) {}
  }

  function logRow(entry) {
    const raw = entry.timestamp ? String(entry.timestamp).replace(" ", "T") : "";
    const t = raw ? new Date(raw + (raw.indexOf("Z") === -1 && raw.indexOf("+") === -1 ? "Z" : "")) : new Date();
    const ts = isNaN(t.getTime()) ? "" : t.toLocaleTimeString();
    const level = (entry.level || "INFO").toUpperCase();
    const levelClass = level === "ERROR" ? "sq-log__level--err" : level === "WARN" ? "sq-log__level--warn" : "";
    const rowClass = level === "ERROR" ? "sq-log__row--error" : level === "WARN" ? "sq-log__row--warn" : "";
    return '<div class="sq-log__row ' + rowClass + '">' +
      '<span class="sq-log__ts">' + esc(ts) + "</span>" +
      '<span class="sq-log__level ' + levelClass + '">' + esc(level) + "</span>" +
      '<span class="sq-log__comp">' + esc(entry.stage || "install") + "</span>" +
      '<span class="sq-log__msg">' + esc(entry.message) + "</span>" +
      "</div>";
  }

  function setHistoryRowStatus(id, status) {
    const row = $('.history-row[data-id="' + id + '"]');
    if (!row) return;
    const cells = row.children;
    if (cells[3]) cells[3].innerHTML = statusBadge(status);
    const it = (state.history || []).find(function (x) { return String(x.id) === String(id); });
    if (it) it.status = status;
  }

  function appendLog(entry) {
    const key = [entry.stage, entry.level, entry.message].join("|");
    if (key === state.lastLogKey) return;
    state.lastLogKey = key;
    const detail = $(".history-detail.is-open");
    const sid = detail ? detail.getAttribute("data-detail") : state.activeInstallId;
    if (sid && entry.step && entry.step !== "queued" && entry.status !== "completed" && entry.status !== "failed" && entry.status !== "manual_review") {
      setHistoryRowStatus(sid, "running");
    }
    applyCheckpoint(entry);
  }

  function setLogStatus(status) {
    const el = $(".history-detail.is-open .js-history-status");
    if (el) el.textContent = status ? status.charAt(0).toUpperCase() + status.slice(1) : "Idle";
    const dot = $(".history-detail.is-open .js-history-dot");
    if (dot) {
      const color = status === "completed" ? "var(--sq-status-running)"
        : status === "failed" ? "var(--sq-status-error)"
        : status ? "var(--sq-status-info)" : "var(--sq-text-subtle)";
      dot.style.background = color;
    }
  }

  function stopStream() {
    if (state.eventSource) {
      state.eventSource.close();
      state.eventSource = null;
    }
  }

  async function startStream(id) {
    stopStream();
    state.activeInstallId = id;
    state.openHistoryId = id;
    state.lastLogKey = "";
    state.checkpointMax = state.checkpointMax || {};
    state.checkpointMax[id] = 0;
    await navigate("history");
    ensureHistoryDetail(id);
    const log = $(".history-detail.is-open .js-history-log");
    if (log) log.innerHTML = "";
    hideProgress();
    loadProgress(id);
    setLogStatus("preparing");

    const es = createMockStream(id);
    state.eventSource = es;

    es.addEventListener("progress", function (ev) {
      try { updateProgress(JSON.parse(ev.data)); } catch (e) {}
    });

    es.addEventListener("log", function (ev) {
      try {
        const entry = JSON.parse(ev.data);
        appendLog(entry);
      } catch (e) {}
    });

    es.addEventListener("status", function (ev) {
      try {
        const data = JSON.parse(ev.data);
        setLogStatus(data.status);
        if (data.status === "completed" || data.status === "failed" || data.status === "manual_review") {
          setTimeout(stopStream, 1500);
          loadSummary();
          loadHistory();
          if (data.status === "completed") toast("Windows deployment completed successfully", "ok");
          if (data.status === "failed") toast("Deployment failed - see stage log", "err");
          if (data.status === "manual_review") toast("Deployment needs review", "warn");
        }
      } catch (e) {}
    });

    es.onerror = function () {
      setTimeout(function () {
        if (state.activeInstallId === id && es.readyState === 2) {
          setLogStatus("done");
        }
      }, 2000);
    };
  }

  async function loadActiveOnBoot() {
    try {
      const res = await api(API.active);
      const list = res.data || [];
      if (list.length) {
        const latest = list[0];
        startStream(latest.id);
        // Replay existing logs immediately (SSE also replays, harmless).
      }
    } catch (e) {}
  }

  // ---------- history ----------

  function stageIndex(it) {
    const stage = String(it.stage || "").toLowerCase();
    if (it.status === "completed") return 5;
    if (/postdd|configur|setup_preconfig/.test(stage)) return 3;
    if (/dd_progress|download|writer|predd|debug_wipe/.test(stage)) return 2;
    if (/reboot|grub|boot/.test(stage)) return 4;
    if (/fail|manual/.test(it.status || "")) return 4;
    if (/parsing|download|verify|decrypt|ssh|os_check|firmware|dependency/.test(stage)) return 1;
    return 0;
  }

  function stageStepper(it) {
    const idx = checkpointFor(it.stage, "", it.status);
    const failed = it.status === "failed" || it.status === "manual_review";
    let out = '<span class="stage-stepper" aria-hidden="true">';
    for (let i = 0; i < CHECKPOINTS.length; i++) {
      let cls = "";
      if (it.status === "completed") cls = "done";
      else if (failed && i === idx) cls = "error";
      else if (i < idx) cls = "done";
      else if (i === idx) cls = "active";
      const mark = cls === "done"
        ? '<span class="sq-icon sq-icon--12" aria-hidden="true">check</span>'
        : cls === "error"
          ? '<span class="sq-icon sq-icon--12" aria-hidden="true">close</span>'
          : "";
      out += '<i class="' + cls + '">' + mark + "</i>";
    }
    return out + "</span>";
  }

  const CHECKPOINTS = ["Queued", "Prepare server", "Prepare installer", "Write image", "Configure Windows", "Boot Windows", "Complete"];

  function checkpointFor(step, message, status) {
    const s = String(step || "").toLowerCase();
    const m = String(message || "").toLowerCase();
    if (s === "completed") return 6;
    if (/booting_to_windows|rebooting_di/.test(s)) return 5;
    if (/setup_preconfig|postdd/.test(s)) return 4;
    if (/writer_start|writer_main|predd_diag|debug_wipe|downloading_windows_files|dd_progress|download_completed|verify_retry/.test(s)) return 3;
    if (/worker_launch|executing_client|verify_signature|decrypt_config|downloading_boot_files|patching_grub|rebooting/.test(s)) return 2;
    if (/ssh_connect|os_check|firmware|checking_dependencies|parsing_disk|parsing_network/.test(s)) return 1;
    if (/queued/.test(s)) return 0;
    return 1;
  }

  function renderCheckpointFlow(idx, status, current) {
    const failed = status === "failed" || status === "manual_review";
    let out = '<div class="checkpoint-flow" role="list" aria-label="Installation checkpoints">';
    CHECKPOINTS.forEach(function (label, i) {
      let cls = "";
      if (status === "completed" || i < idx) cls = "is-done";
      else if (i === idx) cls = failed ? "is-error" : "is-active";
      const mark = cls === "is-done"
        ? '<span class="sq-icon sq-icon--14" aria-hidden="true">check</span>'
        : cls === "is-error"
          ? '<span class="sq-icon sq-icon--14" aria-hidden="true">close</span>'
          : cls === "is-active"
            ? '<span class="checkpoint-spinner" aria-hidden="true"></span>'
            : "";
      out += '<div class="checkpoint-step ' + cls + '" role="listitem"><span class="checkpoint-step__dot">' + mark + '</span><span class="checkpoint-step__label">' + esc(label) + "</span></div>";
    });
    out += "</div>";
    if (current) out += '<div class="checkpoint-current"><strong>' + esc(CHECKPOINTS[idx] || "Working") + '</strong> - ' + esc(current) + "</div>";
    return out;
  }

  function historyDetailHtml(it) {
    const idx = checkpointFor(it.stage, "", it.status);
    return '<tr class="history-detail" data-detail="' + it.id + '" data-status="' + esc(it.status) + '" hidden><td colspan="8">' +
      '<div class="history-detail__inner">' +
        '<div class="history-detail__head">' +
          '<div style="display:flex;align-items:center;gap:8px">' +
            '<span class="sq-dot js-history-dot" style="background:var(--sq-text-subtle)"></span>' +
            '<span class="history-detail__title">Checkpoints</span>' +
          '</div>' +
          '<button class="sq-btn sq-btn--ghost sq-btn--sm" data-stage-toggle="' + it.id + '">Hide</button>' +
        '</div>' +
        '<div class="js-checkpoint-current"></div><div class="js-checkpoint-flow">' + renderCheckpointFlow(idx, it.status, "") + '</div>' +
        '<div class="install-progress js-progress" hidden>' +
          '<div class="install-progress__meta"><span class="js-progress-label">Downloading Windows files</span><span class="js-progress-stat"></span></div>' +
          '<div class="install-progress__track js-progress-wrap" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="install-progress__fill js-progress-fill"></div></div>' +
          '<div class="install-progress__eta js-progress-eta"></div>' +
        '</div>' +
      '</div></td></tr>';
  }

  function applyCheckpoint(entry) {
    const detail = $(".history-detail.is-open");
    if (!detail) return;
    const id = detail.getAttribute("data-detail");
    const idx = checkpointFor(entry.step || entry.stage, entry.message, entry.status);
    if (!state.checkpointMax) state.checkpointMax = {};
    const prevMax = state.checkpointMax[id] || 0;
    if (idx < prevMax) return;
    state.checkpointMax[id] = Math.max(prevMax, idx);
    const flow = $(".js-checkpoint-flow", detail);
    if (flow) flow.innerHTML = renderCheckpointFlow(state.checkpointMax[id], entry.status, entry.message);
  }

  async function loadHistoryDetailLogs(id) {
    try {
      const res = await api(API.logs(id));
      const detail = $('[data-detail="' + id + '"]');
      if (!detail) return;
      const entries = (res.data && res.data.logs) || [];
      let idx = 0, current = "";
      entries.forEach(function (e) {
        const ei = checkpointFor(e.step || e.stage, e.message, e.status);
        if (ei >= idx) { idx = ei; current = e.message; }
      });
      state.checkpointMax = state.checkpointMax || {};
      state.checkpointMax[id] = idx;
      const flow = $(".js-checkpoint-flow", detail);
      if (flow) flow.innerHTML = renderCheckpointFlow(idx, detail.getAttribute("data-status") || "", current);
      if (res.data && res.data.progress) updateProgress(res.data.progress);
    } catch (e) {}
  }

  function closeHistoryDetails() {
    $all(".history-detail").forEach(function (d) { d.remove(); });
    state.openHistoryId = null;
  }

  function ensureHistoryDetail(id) {
    const it = (state.history || []).find(function (x) { return Number(x.id) === Number(id); });
    if (!it) return null;
    const row = $('.history-row[data-id="' + id + '"]');
    if (!row) return null;
    let detail = $('[data-detail="' + id + '"]');
    if (!detail) {
      row.insertAdjacentHTML("afterend", historyDetailHtml(it));
      detail = $('[data-detail="' + id + '"]');
      if (detail) {
        const hide = detail.querySelector("[data-stage-toggle]");
        if (hide) hide.addEventListener("click", function () { toggleHistoryDetail(id); });
      }
    }
    if (detail) {
      detail.hidden = false;
      detail.classList.add("is-open");
    }
    return detail;
  }

  function toggleHistoryDetail(id) {
    const existing = $('[data-detail="' + id + '"]');
    const open = !!(existing && !existing.hidden);
    closeHistoryDetails();
    if (open) return;
    const detail = ensureHistoryDetail(id);
    if (!detail) return;
    state.openHistoryId = id;
    const it = (state.history || []).find(function (x) { return Number(x.id) === Number(id); });
    if (it && (it.status === "preparing" || it.status === "running" || it.status === "queued")) {
      if (state.activeInstallId !== id) startStream(id);
    } else {
      loadHistoryDetailLogs(id);
    }
  }

  function connectInstall(id) {
    const it = (state.history || []).find(function (x) { return Number(x.id) === Number(id); });
    if (!it) return;
    state.selectedRdp = it;
    $("#rdp-server").textContent = it.ip + ":22";
    $("#rdp-version").textContent = versionName(it.win_ver);
    const pass = (state.rdpPasswords || {})[id] || "";
    $("#rdp-password").textContent = pass || "Set during installation";
    const dlg = $("#rdp-dialog");
    if (dlg) dlg.showModal();
  }

  function downloadRdpFile(it) {
    if (!it) return;
    const rdp = ["screen mode id:i:2", "use multimon:i:1", "desktopwidth:i:1920", "desktopheight:i:1080",
      "session bpp:i:32", "compression:i:1", "keyboardhook:i:2", "connection type:i:7",
      "networkautodetect:i:1", "displayconnectionbar:i:1", "autoreconnection enabled:i:1",
      "full address:s:" + it.ip + ":22", "username:s:Administrator", "prompt for credentials:i:0",
      "promptcredentialonce:i:0"].join("\r\n");
    const blob = new Blob([rdp], { type: "application/x-rdp" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = it.ip + "-rdp.rdp";
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1000);
    toast("RDP file downloaded", "ok");
  }

  function fallbackCopy(value) {
    const ta = document.createElement("textarea");
    ta.value = value;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    ta.remove();
  }

  function copyText(value, okMessage) {
    const done = function () { if (okMessage) toast(okMessage, "ok"); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(done).catch(function () {
        fallbackCopy(value);
        done();
      });
    } else {
      fallbackCopy(value);
      done();
    }
  }

  function copyRdpField(kind) {
    const it = state.selectedRdp || {};
    const map = {
      server: it.ip ? it.ip + ":22" : "",
      username: "Administrator",
      password: (state.rdpPasswords || {})[it.id] || "",
      port: "22"
    };
    const value = map[kind];
    if (!value) { toast("Password is only available in the session that created the install", "warn"); return; }
    copyText(value, kind + " copied");
  }

  function reportInstall(id) {
    const it = (state.history || []).find(function (x) { return Number(x.id) === Number(id); });
    if (!it) return;
    toast("Installation report #" + id + " queued for support (mock)", "info");
  }

  async function loadHistory() {
    let list;
    try {
      const res = await api(API.installs + "?limit=200");
      list = res.data || [];
    } catch (err) {
      toast(err.message, "err");
      return;
    }
    state.history = list;
    if (!state.versions.length) await loadVersions();
    const body = $("#history-body");
    const count = $("#hist-count");
    if (count) count.textContent = list.length + " total";
    if (!list.length) {
      body.innerHTML = '<tr><td colspan="8"><div class="sq-empty sq-empty--compact"><div class="sq-empty__title">No deployments yet</div></div></td></tr>';
      return;
    }
    body.innerHTML = list.map(function (it) {
      const action = it.status === "completed"
        ? '<button class="sq-btn sq-btn--ok sq-btn--sm" data-connect="' + it.id + '">' + IC.link + ' Connect</button>'
        : (it.status === "failed" || it.status === "manual_review")
          ? '<button class="sq-btn sq-btn--warn sq-btn--sm" data-report="' + it.id + '">' + IC.flag + ' Report</button>'
          : '<span class="sq-table__mute">In progress</span>';
      return '<tr class="history-row" data-id="' + it.id + '">' +
        '<td class="sq-table__num sq-table__mono">#' + it.id + "</td>" +
        '<td class="sq-table__mono">' + esc(it.ip) + "</td>" +
        "<td>" + esc(versionName(it.win_ver)) + "</td>" +
        "<td>" + statusBadge(it.status) + "</td>" +
        '<td><button type="button" class="stage-toggle" data-stage-toggle="' + it.id + '">' +
          '<span class="stage-toggle__label">' + IC.chevron + ' View stage</span></button></td>' +
        "<td>" + (it.duration_seconds > 0 ? formatDuration(it.duration_seconds) : "-") + "</td>" +
        "<td>" + fmtTime(it.created_at) + "</td>" +
        '<td class="sq-table__actions">' + action + "</td></tr>";
    }).join("");

    $all(".history-row [data-stage-toggle]").forEach(function (b) {
      b.addEventListener("click", function () { toggleHistoryDetail(parseInt(b.getAttribute("data-stage-toggle"), 10)); });
    });
    $all("[data-connect]").forEach(function (b) {
      b.addEventListener("click", function () { connectInstall(parseInt(b.getAttribute("data-connect"), 10)); });
    });
    $all("[data-report]").forEach(function (b) {
      b.addEventListener("click", function () { reportInstall(parseInt(b.getAttribute("data-report"), 10)); });
    });

    const table = $("#history-table");
    if (table) table.__sqPage = 1;
    if (table && !table.__sqDashBound) {
      table.__sqDashBound = true;
      table.addEventListener("sq:sort", closeHistoryDetails);
      table.addEventListener("sq:pagechange", closeHistoryDetails);
    }
    const historyFilter = $("[data-sq-table-filter]");
    if (historyFilter && !historyFilter.__sqDashBound) {
      historyFilter.__sqDashBound = true;
      historyFilter.addEventListener("input", closeHistoryDetails);
    }
    if (window.SynteqUI && SynteqUI.initTables) SynteqUI.initTables();

    if (state.openHistoryId) {
      const detail = ensureHistoryDetail(state.openHistoryId);
      if (detail && !state.eventSource) loadHistoryDetailLogs(state.openHistoryId);
    }
  }

  $("#history-refresh") && $("#history-refresh").addEventListener("click", loadHistory);

  // ---------- transactions ----------

  async function loadTransactions() {
    let list;
    try {
      const res = await api(API.transactions + "?page_size=100");
      list = res.data || [];
    } catch (err) {
      toast(err.message, "err");
      return;
    }
    state.transactions = list;
    const body = $("#tx-body");
    const count = $("#tx-count");
    if (count) count.textContent = list.length + " records";
    if (!list.length) {
      body.innerHTML = '<tr><td colspan="8"><div class="sq-empty sq-empty--compact"><div class="sq-empty__title">No billing records</div><div class="sq-empty__message">Quota and subscription purchases will appear here.</div></div></td></tr>';
      return;
    }
    body.innerHTML = list.map(function (t) {
      const paid = t.status === "PAID" || t.status === "paid";
      const st = paid ? "sq-badge--ok" : t.status === "UNPAID" || t.status === "unpaid" ? "sq-badge--warn" : "sq-badge--err";
      let action = '<span class="sq-table__mute">-</span>';
      if (!paid) {
        if (t.gateway === "tripay") {
          if (t.qr_url || t.qr_string) action = '<button class="sq-btn sq-btn--brand sq-btn--sm" data-qr="' + t.id + '">' + IC.pay + ' QRIS</button>';
          else if (t.payment_url) action = '<a class="sq-btn sq-btn--brand sq-btn--sm" href="' + esc(t.payment_url) + '" target="_blank" rel="noopener">' + IC.pay + ' Pay</a>';
          else action = '<span class="sq-table__mute">Pending</span>';
        } else {
          action = '<button class="sq-btn sq-btn--ok sq-btn--sm" data-pay="' + t.id + '">' + IC.pay + ' Pay</button>';
        }
      }
      return "<tr>" +
        '<td class="sq-table__mono sq-table__mute">' + esc(t.merchant_ref) + "</td>" +
        "<td>" + esc(t.plan_name || "Quota install") + "</td>" +
        '<td class="sq-table__num">' + esc(t.quantity || "-") + "</td>" +
        '<td class="sq-table__num">' + fmtIDR(t.gateway_amount != null ? t.gateway_amount : t.total_amount) + "</td>" +
        '<td class="sq-table__mute">' + esc(t.payment_method || "-") + "</td>" +
        '<td><span class="sq-badge ' + st + '">' + esc(t.status) + "</span></td>" +
        "<td>" + fmtTime(t.created_at) + "</td>" +
        '<td class="sq-table__num">' + action + "</td>" +
        "</tr>";
    }).join("");
    $all("[data-pay]").forEach(function (b) {
      b.addEventListener("click", function () { payTx(parseInt(b.getAttribute("data-pay"), 10)); });
    });
    $all("[data-qr]").forEach(function (b) {
      b.addEventListener("click", function () { showQR(parseInt(b.getAttribute("data-qr"), 10)); });
    });
    if (window.SynteqUI && SynteqUI.initTables) SynteqUI.initTables();
  }

  function showQRData(t) {
    const dialog = $("#qr-dialog");
    if (!dialog || !t) return;
    const img = $("#qr-image");
    const link = $("#qr-link");
    const str = $("#qr-string");
    const hint = $("#qr-hint");
    img.style.display = "none";
    link.style.display = "none";
    str.style.display = "none";
    if (t.qr_url) {
      img.src = t.qr_url;
      img.style.display = "block";
      hint.textContent = "Scan this QR with your banking app. " + (t.gateway_amount ? "Pay " + fmtIDR(t.gateway_amount) + ". " : "") + (t.merchant_ref ? "Ref: " + t.merchant_ref : "");
    } else if (t.qr_string) {
      str.textContent = t.qr_string;
      str.style.display = "block";
      hint.textContent = "Use this QR string in your banking app. " + (t.merchant_ref ? "Ref: " + t.merchant_ref : "");
    }
    if (t.payment_url) {
      link.href = t.payment_url;
      link.style.display = "inline-flex";
    }
    dialog.showModal();
  }

  function showQR(id) {
    const t = (state.transactions || []).find(function (x) { return Number(x.id) === Number(id); });
    if (t) showQRData(t);
  }

  async function payTx(id) {
    const ok = await confirmDialog({
      title: "Mark transaction paid",
      message: "Mark transaction #" + id + " as PAID and grant its quota?",
      confirmLabel: "Mark paid",
      danger: true
    });
    if (!ok) return;
    try {
      await api(API.pay(id), { method: "POST" });
      toast("Transaction paid", "ok");
      loadTransactions();
      loadSummary();
      refreshUser();
    } catch (err) {
      toast(err.message, "err");
    }
  }

  // ---------- settings ----------

  let settingsCache = null;
  let apiKeyVisible = false;

  async function loadSettings() {
    try {
      const [setRes, keyRes] = await Promise.all([api(API.settings), api(API.apiKey)]);
      settingsCache = setRes.data || {};
      $("#notify-email").checked = !!settingsCache.notify_email;
      $("#notify-telegram").checked = !!settingsCache.notify_telegram;
      $("#tg-chat").value = settingsCache.telegram_chat_id || "";
      toggleTelegramField();
      const keyData = keyRes.data || {};
      renderAPIKey(keyData.api_key || "", keyData.api_key_prefix || "");
    } catch (err) {
      toast(err.message, "err");
    }
  }

  function renderAPIKey(key, prefix) {
    const input = $("#api-key");
    if (!input) return;
    const has = !!key || !!prefix;
    const create = $("#api-create");
    const actions = $("#api-actions");
    if (create) create.hidden = has;
    if (actions) actions.hidden = !has;
    input.disabled = !has;
    if (!key) {
      input.value = prefix ? prefix + "..." : "";
      input.placeholder = prefix ? "Key hidden - rotate to generate a new one" : "No API key yet";
      delete input.dataset.full;
      return;
    }
    input.value = apiKeyVisible ? key : key.slice(0, 7) + "------------" + key.slice(-4);
    input.dataset.full = key;
    const toggle = $("#api-toggle-key");
    if (toggle) toggle.innerHTML = '<span class="sq-icon sq-icon--14" aria-hidden="true">' + (apiKeyVisible ? "visibility_off" : "visibility") + '</span> ' + (apiKeyVisible ? "Hide" : "Reveal");
  }

  function toggleTelegramField() {
    const on = $("#notify-telegram").checked;
    const field = $("#tg-field");
    if (field) field.style.display = on ? "" : "none";
  }

  $("#notify-telegram") && $("#notify-telegram").addEventListener("change", toggleTelegramField);

  $("#settings-save") && $("#settings-save").addEventListener("click", async function () {
    const body = {
      notify_email: $("#notify-email").checked,
      notify_telegram: $("#notify-telegram").checked,
      telegram_chat_id: $("#tg-chat").value.trim() || null,
    };
    try {
      await api(API.settings, { method: "PUT", body: body });
      toast("Notification settings saved", "ok");
    } catch (err) {
      toast(err.message, "err");
    }
  });

  $("#api-toggle-key") && $("#api-toggle-key").addEventListener("click", function () {
    const input = $("#api-key");
    if (!input.dataset.full) {
      toast("Full key is shown once. Rotate to generate a new one.", "warn");
      return;
    }
    apiKeyVisible = !apiKeyVisible;
    renderAPIKey(input.dataset.full || "");
  });

  $("#api-copy") && $("#api-copy").addEventListener("click", function () {
    const key = $("#api-key").dataset.full;
    if (!key) { toast("Full key is shown once. Rotate to generate a new one.", "warn"); return; }
    copyText(key, "API key copied");
    const btn = $("#api-copy");
    const label = btn.querySelector(".sq-reveal__label");
    const icon = btn.querySelector(".sq-icon");
    if (label) label.textContent = "Copied";
    if (icon) icon.textContent = "check";
    clearTimeout(btn._copyTimer);
    btn._copyTimer = setTimeout(function () {
      if (label) label.textContent = "Copy";
      if (icon) icon.textContent = "content_copy";
    }, 1600);
  });

  $("#api-create") && $("#api-create").addEventListener("click", async function () {
    try {
      const res = await api(API.apiKey, { method: "POST" });
      const key = res.data.api_key;
      apiKeyVisible = true;
      renderAPIKey(key);
      toast("API key created", "ok");
    } catch (err) {
      toast(err.message, "err");
    }
  });

  $("#api-rotate") && $("#api-rotate").addEventListener("click", async function () {
    const ok = await confirmDialog({
      title: "Rotate API key",
      message: "The previous API key will stop working immediately. Continue?",
      confirmLabel: "Rotate key",
      danger: true
    });
    if (!ok) return;
    try {
      const res = await api(API.apiKey, { method: "POST" });
      const key = res.data.api_key;
      apiKeyVisible = true;
      renderAPIKey(key);
      toast("New API key generated", "ok");
    } catch (err) {
      toast(err.message, "err");
    }
  });

  // ---------- transactions: buy quota or unlimited ----------
  const buyDialog = $("#buy-dialog");
  const buyForm = $("#buy-form");
  const buyQty = $("#buy-qty");
  let currentQuote = null;
  let buyType = "standard";
  let unlimitedPlan = null;
  let unlimitedQuote = null;

  async function ensurePlans() {
    if (state.plans) return;
    const res = await api(API.plans);
    state.plans = res.data || [];
  }

  async function ensureVersions() {
    if (state.versions.length) return;
    const res = await api(API.versions);
    state.versions = res.data || [];
  }

  async function refreshQuote() {
    if (buyType !== "standard") return;
    const qty = parseInt(buyQty.value, 10);
    if (!qty || qty < 1) {
      currentQuote = null;
      $("#buy-total").textContent = "-";
      $("#buy-breakdown").textContent = "Enter a quantity to calculate the price.";
      return;
    }
    try {
      const res = await api("/api/public/price?quantity=" + qty);
      const q = res.data;
      currentQuote = q;
      $("#buy-total").textContent = fmtIDR(q.total_amount);
      const parts = [qty + (qty === 1 ? " install x " : " installs x ") + fmtIDR(q.unit_price)];
      if (q.discount_percentage > 0) parts.push("discount " + q.discount_percentage + "% (-" + fmtIDR(q.discount_amount) + ")");
      else parts.push("no discount");
      parts.push("quota never expires");
      $("#buy-breakdown").textContent = parts.join(" - ");
    } catch (err) {
      currentQuote = null;
      $("#buy-total").textContent = "-";
      $("#buy-breakdown").textContent = err.message;
    }
  }

  function selectedVersions() {
    return $all("#buy-versions input:checked").map(function (i) { return i.value; });
  }

  function updateUnlimitedSummary() {
    const selected = selectedVersions();
    $("#buy-versions-hint").textContent = selected.length + "/4 selected. Choose exactly 4.";
    if (unlimitedQuote && selected.length === 4) {
      $("#buy-total").textContent = fmtIDR(unlimitedQuote.total_amount);
      $("#buy-breakdown").textContent = "1 month - unlimited installs - 4 Windows versions";
    } else {
      $("#buy-total").textContent = "-";
      $("#buy-breakdown").textContent = "Select exactly 4 Windows versions.";
    }
  }

  async function renderUnlimited() {
    await ensurePlans();
    await ensureVersions();
    unlimitedPlan = (state.plans || []).find(function (p) { return p.kind === "unlimited"; }) || null;
    if (!unlimitedPlan) {
      $("#buy-unlimited-price").textContent = "Unlimited monthly unavailable";
      $("#buy-versions").innerHTML = "";
      unlimitedQuote = null;
      updateUnlimitedSummary();
      return;
    }
    unlimitedQuote = { total_amount: unlimitedPlan.price };
    $("#buy-unlimited-price").textContent = fmtIDR(unlimitedPlan.price) + " / month";
    $("#buy-versions").innerHTML = (state.versions || []).map(function (v) {
      return '<label class="sq-checkbox-label"><input class="sq-checkbox" type="checkbox" value="' + esc(v.slug) + '"> ' + esc(v.name) + "</label>";
    }).join("");
    $all("#buy-versions input").forEach(function (input) {
      input.addEventListener("change", function () {
        if (selectedVersions().length > 4) {
          input.checked = false;
          toast("Choose exactly 4 Windows versions", "warn");
        }
        updateUnlimitedSummary();
      });
    });
    updateUnlimitedSummary();
  }

  function setBuyType(type) {
    buyType = type === "unlimited" ? "unlimited" : "standard";
    $all("[data-buy-type]").forEach(function (b) {
      b.setAttribute("aria-selected", b.getAttribute("data-buy-type") === buyType ? "true" : "false");
    });
    $("#buy-quota-fields").hidden = buyType !== "standard";
    $("#buy-unlimited-fields").hidden = buyType !== "unlimited";
    $("#buy-submit").innerHTML = IC.check + " " + (buyType === "unlimited" ? "Create subscription" : "Create transaction");
    if (buyType === "unlimited") {
      renderUnlimited().catch(function (e) { toast(e.message, "err"); });
    } else {
      refreshQuote();
    }
  }

  async function loadBuyMethods() {
    try {
      const res = await api("/api/public/payment-methods");
      const methods = res.data || [];
      const sel = $("#buy-method");
      if (!sel || !methods.length) return;
      sel.innerHTML = methods.map(function (m) {
        return '<option value="' + esc(m.code) + '">' + esc(m.name) + "</option>";
      }).join("");
    } catch (e) {}
  }

  function openBuy() {
    if (!buyDialog) return;
    buyForm.reset();
    buyQty.value = "1";
    currentQuote = null;
    buyDialog.showModal();
    setBuyType("standard");
    loadBuyMethods();
    buyQty.focus();
  }

  $("#tx-buy-btn") && $("#tx-buy-btn").addEventListener("click", openBuy);
  $("#quick-buy") && $("#quick-buy").addEventListener("click", openBuy);
  $all("[data-rdp-close]").forEach(function (b) {
    b.addEventListener("click", function () { const d = $("#rdp-dialog"); if (d && d.open) d.close(); });
  });
  $("#rdp-download") && $("#rdp-download").addEventListener("click", function () { downloadRdpFile(state.selectedRdp); });
  $all("[data-copy-rdp]").forEach(function (b) {
    b.addEventListener("click", function () { copyRdpField(b.getAttribute("data-copy-rdp")); });
  });
  $all("[data-buy-close]").forEach(function (b) {
    b.addEventListener("click", function () { if (buyDialog && buyDialog.open) buyDialog.close(); });
  });
  $all("[data-qr-close]").forEach(function (b) {
    b.addEventListener("click", function () { const d = $("#qr-dialog"); if (d && d.open) d.close(); });
  });
  $all("[data-buy-type]").forEach(function (b) {
    b.addEventListener("click", function () { setBuyType(b.getAttribute("data-buy-type")); });
  });
  buyQty && buyQty.addEventListener("input", function () {
    clearTimeout(buyQty._qTimer);
    buyQty._qTimer = setTimeout(refreshQuote, 220);
  });
  buyForm && buyForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    const method = $("#buy-method").value || "manual";
    const btn = $("#buy-submit");
    btn.disabled = true;
    try {
      let res;
      if (buyType === "unlimited") {
        const versions = selectedVersions();
        if (versions.length !== 4) { toast("Choose exactly 4 Windows versions", "warn"); return; }
        res = await api(API.transactions, { method: "POST", body: { subscription_type: "unlimited", windows_versions: versions, payment_method: method } });
        buyDialog.close();
        toast("Unlimited monthly transaction created", "ok");
      } else {
        const qty = parseInt(buyQty.value, 10);
        if (!qty || qty < 1) { toast("Quantity must be at least 1", "warn"); return; }
        if (!currentQuote || currentQuote.quantity !== qty) await refreshQuote();
        if (!currentQuote) { toast("Price is not available", "err"); return; }
        res = await api(API.transactions, { method: "POST", body: { quantity: qty, payment_method: method } });
        buyDialog.close();
        toast("Transaction created: " + qty + (qty === 1 ? " install - " : " installs - ") + fmtIDR(currentQuote.total_amount), "ok");
      }
      if (res && res.data && (res.data.qr_url || res.data.qr_string || res.data.payment_url)) {
        showQRData(res.data);
      }
      loadTransactions();
      loadSummary();
      refreshUser();
    } catch (err) {
      toast(err.message, "err");
    } finally {
      btn.disabled = false;
    }
  });

  // ---------- go ----------

  boot();
})();

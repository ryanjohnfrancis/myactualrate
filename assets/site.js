/* My Actual Rate v3.0 — shared UI, storage, SVG charts, URL hash sharing & Canvas card export.
 * Zero external requests. Zero innerHTML with dynamic data. */

(function (global) {
  'use strict';

  var Calc = global.MARCalc;
  var CURRENCY_KEY = 'mar.v3.currency';
  var PROFILE_KEY = 'mar.v3.profile';
  var THEME_KEY = 'mar.v3.theme';
  var current = 'GBP';

  function readStorage(key) {
    try { return global.localStorage && global.localStorage.getItem(key); }
    catch (e) { return null; }
  }

  function writeStorage(key, val) {
    try { if (global.localStorage) { global.localStorage.setItem(key, val); } }
    catch (e) { /* storage blocked */ }
  }

  function detectInitialCurrency() {
    var hash = Calc.decodeHashState(global.location.hash);
    if (hash.c && Calc.hasRegion(hash.c)) { return hash.c; }
    var saved = readStorage(CURRENCY_KEY) || readStorage('mar.currency');
    if (saved && Calc.hasRegion(saved)) { return saved; }
    try {
      var lang = (global.navigator && global.navigator.language) || '';
      if (/en-US/i.test(lang)) { return 'USD'; }
      if (/en-CA|fr-CA/i.test(lang)) { return 'CAD'; }
      if (/en-AU/i.test(lang)) { return 'AUD'; }
      if (/en-NZ/i.test(lang)) { return 'NZD'; }
      if (/en-IN|hi/i.test(lang)) { return 'INR'; }
      if (/^(de|fr|es|it|nl|pt|fi|el|sk|sl|et|lv|lt|ga|mt|en-IE)/i.test(lang)) { return 'EUR'; }
    } catch (e) { /* ignore */ }
    return 'GBP';
  }

  current = detectInitialCurrency();

  function region() { return Calc.getRegion(current); }
  function money(v, forceDecimals) { return Calc.formatMoney(v, current, forceDecimals); }
  function signedMoney(v, forceDecimals) { return Calc.formatSignedMoney(v, current, forceDecimals); }
  function num(v, dp) { return Calc.formatNum(v, current, dp); }

  function val(id) {
    var el = document.getElementById(id);
    if (!el) { return NaN; }
    var raw = String(el.value).trim().replace(/,/g, '');
    if (raw === '') { return NaN; }
    var n = Number(raw);
    return isFinite(n) ? n : NaN;
  }

  /** Read an optional numeric field: returns fallback when blank; returns NaN for invalid non-numeric text so validation catches it. */
  function valOr(id, fallback) {
    var el = document.getElementById(id);
    if (!el) { return fallback; }
    var raw = String(el.value).trim().replace(/,/g, '');
    if (raw === '') { return fallback; }
    var n = Number(raw);
    return isFinite(n) ? n : NaN;
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) { el.textContent = text; }
  }

  function clearEl(el) {
    while (el && el.firstChild) { el.removeChild(el.firstChild); }
  }

  function createEl(tag, attrs, text) {
    var el = document.createElement(tag);
    if (attrs) {
      var keys = Object.keys(attrs);
      for (var i = 0; i < keys.length; i++) {
        el.setAttribute(keys[i], String(attrs[keys[i]]));
      }
    }
    if (text != null) { el.textContent = String(text); }
    return el;
  }

  function createSvgEl(tag, attrs) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      var keys = Object.keys(attrs);
      for (var i = 0; i < keys.length; i++) {
        el.setAttribute(keys[i], String(attrs[keys[i]]));
      }
    }
    return el;
  }

  /** Render a crisp inline SVG stacked horizontal bar + accessible legend. */
  function renderStackedBar(containerEl, legendEl, segments, totalLabel) {
    clearEl(containerEl);
    clearEl(legendEl);
    var total = 0;
    for (var i = 0; i < segments.length; i++) {
      if (segments[i].value > 0) { total += segments[i].value; }
    }
    if (total <= 0) { return; }

    var svg = createSvgEl('svg', {
      viewBox: '0 0 1000 22',
      preserveAspectRatio: 'none',
      class: 'svg-bar',
      role: 'img',
      'aria-label': totalLabel || 'Breakdown bar'
    });

    var x = 0;
    for (var j = 0; j < segments.length; j++) {
      var s = segments[j];
      if (!(s.value > 0)) { continue; }
      var w = (s.value / total) * 1000;
      svg.appendChild(createSvgEl('rect', {
        x: x.toFixed(2),
        y: '0',
        width: Math.max(w, 2).toFixed(2),
        height: '22',
        fill: s.color
      }));
      x += w;

      var item = createEl('span', { class: 'legend-item' });
      var dot = createSvgEl('svg', { viewBox: '0 0 10 10', width: '9', height: '9', class: 'dot', 'aria-hidden': 'true' });
      dot.appendChild(createSvgEl('rect', { x: '0', y: '0', width: '10', height: '10', rx: '2', fill: s.color }));
      item.appendChild(dot);
      item.appendChild(document.createTextNode(s.label + ': ' + s.display));
      legendEl.appendChild(item);
    }
    containerEl.appendChild(svg);
  }

  /** Render simple two-bar comparison SVG (e.g., Job A vs Job B, Cash vs Time). */
  function renderComparisonBars(containerEl, rows) {
    clearEl(containerEl);
    var maxVal = 0;
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].value > maxVal) { maxVal = rows[i].value; }
    }
    if (maxVal <= 0) { maxVal = 1; }

    for (var j = 0; j < rows.length; j++) {
      var r = rows[j];
      var pct = Math.max(0, Math.min(100, (r.value / maxVal) * 100));
      var wrap = createEl('div', { class: 'cmp-row' });
      var top = createEl('div', { class: 'cmp-top' });
      top.appendChild(createEl('span', { class: 'cmp-label' }, r.label));
      top.appendChild(createEl('span', { class: 'mono cmp-val' }, r.display));
      wrap.appendChild(top);

      var svg = createSvgEl('svg', {
        viewBox: '0 0 1000 14',
        preserveAspectRatio: 'none',
        class: 'cmp-svg'
      });
      svg.appendChild(createSvgEl('rect', { x: '0', y: '0', width: '1000', height: '14', fill: 'var(--bg-soft)' }));
      svg.appendChild(createSvgEl('rect', { x: '0', y: '0', width: (pct * 10).toFixed(1), height: '14', fill: r.color }));
      wrap.appendChild(svg);
      containerEl.appendChild(wrap);
    }
  }

  /** Save cross-calculator user profile WITH currency metadata. Clears old-currency fields on currency change. */
  function saveProfile(patch) {
    var existing = loadProfile();
    var next = { currency: current, updatedAt: Date.now() };
    if (existing && existing.currency === current) {
      var keys = Object.keys(existing);
      for (var i = 0; i < keys.length; i++) { next[keys[i]] = existing[keys[i]]; }
    }
    var pKeys = Object.keys(patch);
    for (var j = 0; j < pKeys.length; j++) { next[pKeys[j]] = patch[pKeys[j]]; }
    next.currency = current;
    writeStorage(PROFILE_KEY, JSON.stringify(next));
  }

  function loadProfile() {
    var raw = readStorage(PROFILE_KEY);
    if (!raw) { return null; }
    try {
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (e) { return null; }
  }

  /** Paint currency symbols and region-aware copy tokens across the page. */
  function paintCurrency() {
    var r = region();
    var i;
    var syms = document.querySelectorAll('[data-sym]');
    for (i = 0; i < syms.length; i++) { syms[i].textContent = r.symbol; }

    var codes = document.querySelectorAll('[data-code]');
    for (i = 0; i < codes.length; i++) { codes[i].textContent = current; }

    var commuteHints = document.querySelectorAll('[data-commute-hint]');
    for (i = 0; i < commuteHints.length; i++) {
      commuteHints[i].textContent = 'Typical round trip (' + r.regionLabel + '): ' + r.commuteSource + '.';
    }

    var taxLabels = document.querySelectorAll('[data-tax-label]');
    for (i = 0; i < taxLabels.length; i++) {
      taxLabels[i].textContent = r.taxLabel;
    }

    var holidayNotes = document.querySelectorAll('[data-holiday-note]');
    for (i = 0; i < holidayNotes.length; i++) {
      holidayNotes[i].textContent = r.holidayNote;
    }
  }

  function setCurrency(code, opts) {
    if (!Calc.hasRegion(code)) { return; }
    var prev = current;
    current = code;
    writeStorage(CURRENCY_KEY, code);
    var sel = document.getElementById('currency');
    if (sel && sel.value !== code) { sel.value = code; }
    paintCurrency();
    document.dispatchEvent(new CustomEvent('mar:currency', {
      detail: { code: code, prev: prev, silent: Boolean(opts && opts.silent) }
    }));
  }

  function initCurrency() {
    var sel = document.getElementById('currency');
    if (sel) {
      clearEl(sel);
      var codes = Object.keys(Calc.REGIONS);
      for (var i = 0; i < codes.length; i++) {
        var c = codes[i];
        var r = Calc.REGIONS[c];
        sel.appendChild(createEl('option', { value: c }, c + ' (' + r.symbol + ') — ' + r.regionLabel));
      }
      sel.value = current;
      sel.addEventListener('change', function () { setCurrency(sel.value); });
    }
    paintCurrency();
  }

  function initNav() {
    var here = global.location.pathname.replace(/index\.html$/, '');
    if (here.length > 1 && here.charAt(here.length - 1) !== '/') { here += '/'; }
    var links = document.querySelectorAll('.site-nav a, .nav-menu a');
    for (var i = 0; i < links.length; i++) {
      var path = links[i].getAttribute('href');
      if (path === here) { links[i].setAttribute('aria-current', 'page'); }
    }
    // Close the "More tools" dropdown when clicking outside or pressing Escape
    var more = document.querySelector('.nav-more');
    if (more) {
      document.addEventListener('click', function (ev) {
        if (more.open && !more.contains(ev.target)) { more.open = false; }
      });
      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && more.open) { more.open = false; }
      });
    }
  }

  function initTheme() {
    var root = document.documentElement;
    var btn = document.getElementById('theme-toggle');
    var saved = readStorage(THEME_KEY);

    function resolvedDark() {
      var attr = root.getAttribute('data-theme');
      if (attr === 'dark') { return true; }
      if (attr === 'light') { return false; }
      return global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches;
    }

    function syncBtn() {
      if (!btn) { return; }
      var isDark = resolvedDark();
      var iconEl = document.getElementById('theme-icon');
      var textEl = document.getElementById('theme-text');
      if (iconEl && textEl) {
        iconEl.textContent = isDark ? '☀' : '☾';
        textEl.textContent = isDark ? 'Light' : 'Dark';
      } else {
        btn.textContent = isDark ? 'Light mode' : 'Dark mode';
      }
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }

    if (saved === 'dark' || saved === 'light') {
      root.setAttribute('data-theme', saved);
    }
    syncBtn();

    if (btn) {
      btn.addEventListener('click', function () {
        var next = resolvedDark() ? 'light' : 'dark';
        root.setAttribute('data-theme', next);
        writeStorage(THEME_KEY, next);
        syncBtn();
      });
    }
  }

  /** Clear/set field validation state cleanly with aria-describedby & optional action disabling. */
  function setFieldError(errorEl, fieldId, msg, cardEl, actionBtns) {
    var prev = document.querySelectorAll('[aria-invalid="true"]');
    for (var i = 0; i < prev.length; i++) {
      prev[i].removeAttribute('aria-invalid');
      prev[i].removeAttribute('aria-describedby');
    }
    var isErr = Boolean(msg);
    if (cardEl) { cardEl.classList.toggle('is-stale', isErr); }
    if (actionBtns) {
      for (var j = 0; j < actionBtns.length; j++) {
        if (actionBtns[j]) { actionBtns[j].disabled = isErr; }
      }
    }
    if (!isErr) {
      if (errorEl) { errorEl.hidden = true; errorEl.textContent = ''; }
      return;
    }
    if (fieldId) {
      var f = document.getElementById(fieldId);
      if (f) {
        f.setAttribute('aria-invalid', 'true');
        if (errorEl && errorEl.id) { f.setAttribute('aria-describedby', errorEl.id); }
      }
    }
    if (errorEl) {
      errorEl.textContent = msg;
      errorEl.hidden = false;
    }
  }

  /** Copy text to clipboard with honest fallback feedback. */
  function copyText(text, toastEl, okMsg) {
    function notify(msg) {
      if (toastEl) {
        toastEl.textContent = msg;
        global.setTimeout(function () {
          if (toastEl.textContent === msg) { toastEl.textContent = ''; }
        }, 3800);
      }
    }
    var failMsg = 'Clipboard access was blocked — copy the link from your browser address bar.';
    if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
      global.navigator.clipboard.writeText(text).then(
        function () { notify(okMsg || 'Copied to clipboard.'); },
        function () { notify(fallbackCopy(text) ? (okMsg || 'Copied to clipboard.') : failMsg); }
      );
    } else {
      notify(fallbackCopy(text) ? (okMsg || 'Copied to clipboard.') : failMsg);
    }
  }

  function fallbackCopy(text) {
    var ta = createEl('textarea', { class: 'copy-helper' });
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = Boolean(document.execCommand('copy')); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  /** Update the URL #hash silently and copy the full client-side share link. */
  function shareHashState(stateObj, toastEl) {
    var hash = Calc.encodeHashState(stateObj);
    var url = global.location.origin + global.location.pathname + hash;
    try {
      global.history.replaceState(null, '', hash);
    } catch (e) { /* ignore */ }
    copyText(url, toastEl, 'Link copied — values stay in the #hash (not sent to our server, visible to anyone you share it with).');
  }

  /**
   * Generate a crisp 1200x630 "Honest Payslip" PNG card completely client-side via <canvas>.
   * Zero server requests, zero salary data leaves the browser.
   */
  function downloadPayslipCard(opts) {
    var canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 630;
    var ctx = canvas.getContext('2d');
    if (!ctx) { return; }

    // Background
    ctx.fillStyle = '#0e1318';
    ctx.fillRect(0, 0, 1200, 630);

    // Top accent bar
    ctx.fillStyle = '#f07a72';
    ctx.fillRect(0, 0, 1200, 10);

    // Header
    ctx.fillStyle = '#9aa8b8';
    ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText('MY ACTUAL RATE  ·  HONEST PAYSLIP', 64, 72);

    ctx.fillStyle = '#52bad0';
    ctx.textAlign = 'right';
    ctx.fillText('myactualrate.com', 1136, 72);
    ctx.textAlign = 'left';

    // Divider
    ctx.fillStyle = '#27323f';
    ctx.fillRect(64, 96, 1072, 2);

    // Headline number
    ctx.fillStyle = '#f07a72';
    ctx.font = '700 112px ui-monospace, Menlo, Consolas, monospace';
    ctx.fillText(opts.actualStr, 64, 232);

    ctx.fillStyle = '#edf1f5';
    ctx.font = '600 32px Georgia, serif';
    ctx.fillText(opts.headlineSub, 64, 286);

    ctx.fillStyle = '#9aa8b8';
    ctx.font = '500 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(opts.statedLine, 64, 328);

    // Stacked weekly bar
    if (opts.segments && opts.segments.length) {
      var barY = 376;
      var barW = 1072;
      var barH = 34;
      var total = 0;
      for (var i = 0; i < opts.segments.length; i++) { total += opts.segments[i].value; }
      var bx = 64;
      for (var j = 0; j < opts.segments.length; j++) {
        var seg = opts.segments[j];
        if (!(seg.value > 0) || total <= 0) { continue; }
        var sw = (seg.value / total) * barW;
        ctx.fillStyle = seg.hex;
        ctx.fillRect(bx, barY, Math.max(sw, 3), barH);
        bx += sw;
      }
      // Legend below bar
      var lx = 64;
      ctx.font = '500 19px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      for (var k = 0; k < opts.segments.length; k++) {
        var sg = opts.segments[k];
        if (!(sg.value > 0)) { continue; }
        ctx.fillStyle = sg.hex;
        ctx.fillRect(lx, barY + 50, 14, 14);
        ctx.fillStyle = '#cbd5e1';
        var txt = sg.label + ' ' + sg.display;
        ctx.fillText(txt, lx + 22, barY + 63);
        lx += ctx.measureText(txt).width + 48;
      }
    }

    // Bottom 3 stats
    var statsY = 510;
    ctx.fillStyle = '#151c24';
    ctx.fillRect(64, statsY - 28, 1072, 92);
    ctx.strokeStyle = '#27323f';
    ctx.lineWidth = 2;
    ctx.strokeRect(64, statsY - 28, 1072, 92);

    var cols = opts.stats || [];
    var colW = 1072 / Math.max(cols.length, 1);
    for (var m = 0; m < cols.length; m++) {
      var cx = 88 + m * colW;
      ctx.fillStyle = '#edf1f5';
      ctx.font = '700 30px ui-monospace, Menlo, Consolas, monospace';
      ctx.fillText(cols[m].v, cx, statsY + 14);
      ctx.fillStyle = '#9aa8b8';
      ctx.font = '500 17px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillText(cols[m].k, cx, statsY + 42);
    }

    var link = document.createElement('a');
    link.download = opts.filename || 'my-actual-rate.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  global.MAR = {
    get code() { return current; },
    region: region,
    money: money,
    signedMoney: signedMoney,
    num: num,
    val: val,
    valOr: valOr,
    setText: setText,
    clearEl: clearEl,
    createEl: createEl,
    renderStackedBar: renderStackedBar,
    renderComparisonBars: renderComparisonBars,
    saveProfile: saveProfile,
    loadProfile: loadProfile,
    setCurrency: setCurrency,
    setFieldError: setFieldError,
    copyText: copyText,
    shareHashState: shareHashState,
    downloadPayslipCard: downloadPayslipCard,
    readHash: function () { return Calc.decodeHashState(global.location.hash); }
  };

  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initCurrency();
    initNav();
  });
}(window));

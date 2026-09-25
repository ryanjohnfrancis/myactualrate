/* My Actual Rate - shared helpers. No external requests. */

(function (global) {
  'use strict';

  var CURRENCIES = {
    GBP: { symbol: '£', locale: 'en-GB', commute: 59, fuelUnit: 'litre', fuelPrice: 1.42, distance: 'miles' },
    USD: { symbol: '$', locale: 'en-US', commute: 54, fuelUnit: 'gallon', fuelPrice: 3.10, distance: 'miles' },
    EUR: { symbol: '€', locale: 'en-IE', commute: 51, fuelUnit: 'litre', fuelPrice: 1.68, distance: 'km' },
    CAD: { symbol: 'C$', locale: 'en-CA', commute: 52, fuelUnit: 'litre', fuelPrice: 1.55, distance: 'km' },
    AUD: { symbol: 'A$', locale: 'en-AU', commute: 66, fuelUnit: 'litre', fuelPrice: 1.85, distance: 'km' },
    NZD: { symbol: 'NZ$', locale: 'en-NZ', commute: 50, fuelUnit: 'litre', fuelPrice: 2.65, distance: 'km' },
    INR: { symbol: '₹', locale: 'en-IN', commute: 70, fuelUnit: 'litre', fuelPrice: 105, distance: 'km' }
  };

  var KEY = 'mar.currency';
  var current = 'GBP';

  try {
    var saved = global.localStorage && global.localStorage.getItem(KEY);
    if (saved && CURRENCIES[saved]) { current = saved; }
  } catch (e) { /* storage blocked; fall back to default */ }

  function meta() { return CURRENCIES[current]; }

  /** Format a money amount. Whole pounds by default, pence when the figure is small. */
  function money(value, forceDecimals) {
    if (!isFinite(value)) { return '—'; }
    var dp = forceDecimals || Math.abs(value) < 100 ? 2 : 0;
    return meta().symbol + Math.abs(value).toLocaleString(meta().locale, {
      minimumFractionDigits: dp,
      maximumFractionDigits: dp
    });
  }

  /** Format a plain number to a fixed number of decimal places, with thousands separators. */
  function num(value, dp) {
    if (!isFinite(value)) { return '—'; }
    dp = dp == null ? 1 : dp;
    return value.toLocaleString(meta().locale, {
      minimumFractionDigits: dp,
      maximumFractionDigits: dp
    });
  }

  /** Format a duration given in hours as "3h 20m" (or "45m" under an hour). */
  function hoursMins(totalHours) {
    if (!isFinite(totalHours) || totalHours < 0) { return '—'; }
    var mins = Math.round(totalHours * 60);
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    if (h === 0) { return m + 'm'; }
    if (m === 0) { return h + 'h'; }
    return h + 'h ' + m + 'm';
  }

  /** Read a numeric input by id. Returns NaN when empty or not a number. */
  function val(id) {
    var el = document.getElementById(id);
    if (!el) { return NaN; }
    var raw = String(el.value).trim().replace(/,/g, '');
    if (raw === '') { return NaN; }
    var n = Number(raw);
    return isFinite(n) ? n : NaN;
  }

  /** Read a numeric input, substituting a default when blank. */
  function valOr(id, fallback) {
    var n = val(id);
    return isNaN(n) ? fallback : n;
  }

  function pick(id) {
    var el = document.getElementById(id);
    return el ? el.value : '';
  }

  /** Repaint every currency-dependent bit of chrome on the page. */
  function paintCurrency() {
    var m = meta();
    var i;
    var syms = document.querySelectorAll('[data-sym]');
    for (i = 0; i < syms.length; i++) { syms[i].textContent = m.symbol; }

    var codes = document.querySelectorAll('[data-code]');
    for (i = 0; i < codes.length; i++) { codes[i].textContent = current; }

    var fuelUnits = document.querySelectorAll('[data-fuel-unit]');
    for (i = 0; i < fuelUnits.length; i++) { fuelUnits[i].textContent = m.fuelUnit; }

    var dists = document.querySelectorAll('[data-distance-unit]');
    for (i = 0; i < dists.length; i++) { dists[i].textContent = m.distance; }

    var hints = document.querySelectorAll('[data-commute-hint]');
    for (i = 0; i < hints.length; i++) {
      hints[i].textContent = 'Typical round trip where you are: about ' + m.commute + ' minutes.';
    }
  }

  function setCurrency(code) {
    if (!CURRENCIES[code]) { return; }
    current = code;
    try {
      if (global.localStorage) { global.localStorage.setItem(KEY, code); }
    } catch (e) { /* ignore */ }
    paintCurrency();
    document.dispatchEvent(new CustomEvent('mar:currency', { detail: { code: code } }));
  }

  /** Build the currency <select> options, select the stored one, and wire changes. */
  function initCurrency() {
    var sel = document.getElementById('currency');
    if (sel) {
      var html = '';
      for (var code in CURRENCIES) {
        if (Object.prototype.hasOwnProperty.call(CURRENCIES, code)) {
          html += '<option value="' + code + '">' + code + ' (' + CURRENCIES[code].symbol + ')</option>';
        }
      }
      sel.innerHTML = html;
      sel.value = current;
      sel.addEventListener('change', function () { setCurrency(sel.value); });
    }
    paintCurrency();
  }

  /** Mark the current page in the nav without duplicating markup per page. */
  function initNav() {
    var here = location.pathname.replace(/index\.html$/, '');
    if (here.length > 1 && here.charAt(here.length - 1) !== '/') { here += '/'; }
    var links = document.querySelectorAll('.site-nav a');
    for (var i = 0; i < links.length; i++) {
      var path = links[i].getAttribute('href');
      if (path === here) { links[i].setAttribute('aria-current', 'page'); }
    }
  }

  global.MAR = {
    currencies: CURRENCIES,
    get code() { return current; },
    meta: meta,
    money: money,
    num: num,
    hoursMins: hoursMins,
    val: val,
    valOr: valOr,
    pick: pick,
    setCurrency: setCurrency
  };

  document.addEventListener('DOMContentLoaded', function () {
    initCurrency();
    initNav();
  });
}(window));

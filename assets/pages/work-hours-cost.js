/* My Actual Rate v3.0 — Cost in Work Hours controller */
(function () {
  'use strict';
  var Calc = window.MARCalc;
  var MAR = window.MAR;

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('calc');
    var errorEl = document.getElementById('error');
    var toastEl = document.getElementById('share-toast');
    var freqEl = document.getElementById('frequency');
    var touched = {};

    function byId(id) { return document.getElementById(id); }

    function applyDefaults(force) {
      var r = MAR.region();
      var profile = MAR.loadProfile();
      var hasMatchingProfile = profile && profile.currency === MAR.code && isFinite(profile.actualRate) && profile.actualRate > 0;

      if (force || !touched.rate) {
        if (hasMatchingProfile) {
          byId('rate').value = Number(profile.actualRate).toFixed(r.code === 'INR' ? 0 : 2);
          MAR.setText('hint-rate', 'Carried over from your True Hourly Wage (' + MAR.code + ').');
        } else {
          byId('rate').value = r.defaultHourly.toFixed(r.code === 'INR' ? 0 : 2);
          MAR.setText('hint-rate', 'Use your actual take-home hourly rate for the truest answer.');
        }
      }
      if (force || !touched['hours-week']) {
        var hw = hasMatchingProfile && isFinite(profile.hoursPerWeek) ? profile.hoursPerWeek : r.standardHours;
        byId('hours-week').value = String(hw);
      }
      if (force || !touched['hours-day']) {
        var hd = hasMatchingProfile && isFinite(profile.hoursPerDay) ? Number(profile.hoursPerDay.toFixed(1)) : Number((r.standardHours / 5).toFixed(1));
        byId('hours-day').value = String(hd);
      }
      if (force || !touched.price) {
        byId('price').value = String(r.scalePrices[4]);
      }
    }

    function hydrateHash() {
      applyDefaults(true);
      var h = MAR.readHash();
      if (!h.v) { return; }
      if (h.r !== undefined) { byId('rate').value = h.r; touched.rate = true; }
      if (h.p !== undefined) { byId('price').value = h.p; touched.price = true; }
      if (h.f !== undefined) { freqEl.value = h.f; }
      if (h.hd !== undefined) { byId('hours-day').value = h.hd; touched['hours-day'] = true; }
      if (h.hw !== undefined) { byId('hours-week').value = h.hw; touched['hours-week'] = true; }
    }

    function compute() {
      var res = Calc.calcWorkHoursCost({
        rate: MAR.val('rate'),
        price: MAR.val('price'),
        frequency: freqEl.value,
        hoursDay: MAR.val('hours-day'),
        hoursWeek: MAR.val('hours-week')
      });

      var card = document.querySelector('.result-card');
      var shareBtn = byId('btn-share-link');

      if (!res.ok) {
        MAR.setFieldError(errorEl, res.field, res.error, card, [shareBtn]);
        return;
      }
      MAR.setFieldError(errorEl, null, '', card, [shareBtn]);

      MAR.setText('out-time', Calc.formatHoursMins(res.hours));
      var labelEl = byId('out-time-label');
      MAR.clearEl(labelEl);
      var suffix = res.frequency === 'monthly'
        ? ' a year (at ' + MAR.money(res.price, true) + '/month)'
        : (res.frequency === 'weekly' ? ' a year (at ' + MAR.money(res.price, true) + '/week)' : '');
      labelEl.appendChild(document.createTextNode('of work to pay for '));
      labelEl.appendChild(MAR.createEl('strong', null, MAR.money(res.effectivePrice, true)));
      if (suffix) { labelEl.appendChild(document.createTextNode(suffix)); }

      MAR.setText('out-hours', MAR.num(res.hours, 1) + 'h');
      MAR.setText('out-days', MAR.num(res.days, 1));
      MAR.setText('out-weeks', MAR.num(res.weeks, 2));
      MAR.setText('out-share', MAR.num(res.sharePct, 1) + '%');
      MAR.setText('out-share-label', res.shareLabel);

      // Scale table (safe DOM nodes, zero innerHTML)
      var scaleBody = byId('scale');
      MAR.clearEl(scaleBody);
      var prices = MAR.region().scalePrices;
      for (var i = 0; i < prices.length; i++) {
        var tr = MAR.createEl('tr');
        tr.appendChild(MAR.createEl('td', null, MAR.money(prices[i], prices[i] < 100)));
        tr.appendChild(MAR.createEl('td', null, Calc.formatHoursMins(prices[i] / res.rate)));
        scaleBody.appendChild(tr);
      }

      // Visual comparison against a full working week
      MAR.renderComparisonBars(byId('cost-bars'), [
        {
          label: 'This purchase' + (res.frequency !== 'once' ? ' (1 year)' : ''),
          value: res.hours,
          display: Calc.formatHoursMins(res.hours) + ' (' + MAR.num(res.days, 1) + ' days)',
          color: 'var(--bad)'
        },
        {
          label: 'One full working week',
          value: MAR.val('hours-week'),
          display: MAR.num(MAR.val('hours-week'), 1) + 'h',
          color: 'var(--seg-paid)'
        }
      ]);

      MAR.setText('out-summary',
        'At ' + MAR.money(res.rate, true) + ' an hour, ' + MAR.money(res.effectivePrice, true) +
        (res.frequency !== 'once' ? ' a year' : '') + ' costs ' + MAR.num(res.hours, 1) + ' hours — ' +
        MAR.num(res.days, 1) + ' working days, or ' + MAR.num(res.sharePct, 1) + '% ' +
        (res.frequency === 'once' ? 'of a month’s pay.' : 'of a year’s pay.'));
    }

    form.addEventListener('input', function (ev) {
      if (ev.target && ev.target.id) { touched[ev.target.id] = true; }
      compute();
    });
    form.addEventListener('change', compute);
    form.addEventListener('submit', function (ev) { ev.preventDefault(); compute(); });

    document.addEventListener('mar:currency', function () {
      applyDefaults(false);
      compute();
    });

    byId('btn-share-link').addEventListener('click', function () {
      MAR.shareHashState({
        c: MAR.code,
        r: byId('rate').value,
        p: byId('price').value,
        f: freqEl.value,
        hd: byId('hours-day').value,
        hw: byId('hours-week').value
      }, toastEl);
    });

    hydrateHash();
    compute();
  });
}());

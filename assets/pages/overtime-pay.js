/* My Actual Rate v3.0 — Overtime Pay controller (allows 0h OT, validates negatives, clean × format) */
(function () {
  'use strict';
  var Calc = window.MARCalc;
  var MAR = window.MAR;

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('calc');
    var errorEl = document.getElementById('error');
    var toastEl = document.getElementById('share-toast');
    var multSel = document.getElementById('ot-mult');
    var touched = {};

    function byId(id) { return document.getElementById(id); }

    function applyDefaults(force) {
      var r = MAR.region();
      if (force || !touched.rate) { byId('rate').value = r.defaultHourly.toFixed(r.code === 'INR' ? 0 : 2); }
      if (force || !touched['normal-hours']) { byId('normal-hours').value = String(r.standardHours); }
    }

    function toggleCustom() {
      byId('wrap-custom').hidden = multSel.value !== 'custom';
    }

    function hydrateHash() {
      applyDefaults(true);
      var h = MAR.readHash();
      if (!h.v) { return; }
      var map = { r: 'rate', nh: 'normal-hours', oh: 'ot-hours', m: 'ot-mult', cm: 'ot-custom', w: 'ot-weeks' };
      var keys = Object.keys(map);
      for (var i = 0; i < keys.length; i++) {
        if (h[keys[i]] !== undefined) {
          byId(map[keys[i]]).value = h[keys[i]];
          touched[map[keys[i]]] = true;
        }
      }
    }

    function compute() {
      toggleCustom();
      var mult = multSel.value === 'custom' ? MAR.val('ot-custom') : Number(multSel.value);
      var res = Calc.calcOvertime({
        rate: MAR.val('rate'),
        normalHours: MAR.valOr('normal-hours', 0),
        otHours: MAR.valOr('ot-hours', 0),
        mult: mult,
        weeks: MAR.valOr('ot-weeks', 0)
      });

      if (!res.ok) {
        MAR.setFieldError(errorEl, res.field, res.error);
        return;
      }
      MAR.setFieldError(errorEl, null, '');

      MAR.setText('out-total', MAR.money(res.totalPay, true));
      var lbl = byId('out-total-label');
      MAR.clearEl(lbl);
      lbl.appendChild(document.createTextNode('gross this week, including '));
      lbl.appendChild(MAR.createEl('strong', null, MAR.money(res.otPay, true)));
      lbl.appendChild(document.createTextNode(' of overtime'));

      MAR.setText('out-ot-rate', MAR.money(res.otRate, true));
      MAR.setText('out-ot-pay', MAR.money(res.otPay, true));
      MAR.setText('out-effective', MAR.money(res.effectiveRate, true));
      MAR.setText('out-annual', MAR.money(res.annualExtra));

      MAR.setText('r-nh', MAR.num(res.normalHours, 1) + 'h');
      MAR.setText('r-nr', MAR.money(res.rate, true));
      MAR.setText('r-np', MAR.money(res.basePay, true));
      MAR.setText('r-oh', MAR.num(res.otHours, 1) + 'h');
      MAR.setText('r-or', MAR.money(res.otRate, true));
      MAR.setText('r-op', MAR.money(res.otPay, true));
      MAR.setText('r-th', MAR.num(res.totalHours, 1) + 'h');
      MAR.setText('r-tr', MAR.money(res.effectiveRate, true));
      MAR.setText('r-tp', MAR.money(res.totalPay, true));

      MAR.renderStackedBar(
        byId('ot-bar'),
        byId('ot-legend'),
        [
          { label: 'Base pay', value: res.basePay, display: MAR.money(res.basePay, true), color: 'var(--seg-paid)' },
          { label: 'Overtime pay', value: res.otPay, display: MAR.money(res.otPay, true), color: 'var(--good)' }
        ],
        'Weekly pay split between base pay and overtime.'
      );

      MAR.setText('out-summary',
        MAR.num(res.otHours, 1) + ' overtime hours at ' + Calc.formatTrimmed(res.mult, 2) +
        '× pay ' + MAR.money(res.otPay, true) + '. Across ' + MAR.num(res.weeks, 0) +
        ' weeks a year that adds ' + MAR.money(res.annualExtra) +
        ' gross, bringing your blended rate across all ' + MAR.num(res.totalHours, 1) +
        ' hours to ' + MAR.money(res.effectiveRate, true) + '/hr.');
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
        nh: byId('normal-hours').value,
        oh: byId('ot-hours').value,
        m: multSel.value,
        cm: byId('ot-custom').value,
        w: byId('ot-weeks').value
      }, toastEl);
    });

    hydrateHash();
    compute();
  });
}());

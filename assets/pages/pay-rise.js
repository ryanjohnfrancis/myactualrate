/* My Actual Rate v3.0 — Pay Rise controller (fixes negative pay-cut signs & deflation/divide-by-zero guards) */
(function () {
  'use strict';
  var Calc = window.MARCalc;
  var MAR = window.MAR;

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('calc');
    var errorEl = document.getElementById('error');
    var toastEl = document.getElementById('share-toast');
    var basisEl = document.getElementById('basis');
    var touched = {};

    function byId(id) { return document.getElementById(id); }

    function applyDefaults(force) {
      var r = MAR.region();
      if (force || !touched['old-salary']) { byId('old-salary').value = String(r.defaultSalary); }
      if (force || !touched['new-salary']) { byId('new-salary').value = String(Math.round(r.defaultSalary * 1.04 / 100) * 100); }
      if (force || !touched.inflation) { byId('inflation').value = String(r.defaultInflation); }
    }

    function toggleBasis() {
      var byPct = basisEl.value === 'percent';
      byId('wrap-percent').hidden = !byPct;
      byId('wrap-new').hidden = byPct;
    }

    function hydrateHash() {
      applyDefaults(true);
      var h = MAR.readHash();
      if (!h.v) { return; }
      var map = { b: 'basis', o: 'old-salary', n: 'new-salary', p: 'percent', i: 'inflation' };
      var keys = Object.keys(map);
      for (var i = 0; i < keys.length; i++) {
        if (h[keys[i]] !== undefined) {
          byId(map[keys[i]]).value = h[keys[i]];
          touched[map[keys[i]]] = true;
        }
      }
    }

    function compute() {
      toggleBasis();
      var res = Calc.calcPayRise({
        basis: basisEl.value,
        oldSalary: MAR.val('old-salary'),
        newSalary: MAR.val('new-salary'),
        percent: MAR.val('percent'),
        inflation: MAR.valOr('inflation', 0)
      });

      if (!res.ok) {
        MAR.setFieldError(errorEl, res.field, res.error);
        return;
      }
      MAR.setFieldError(errorEl, null, '');

      var card = byId('result-card');
      card.classList.toggle('is-gain', res.realPct >= -0.05);
      card.classList.toggle('is-loss', res.realPct < -0.05);

      var head = byId('out-pct');
      head.textContent = (res.pct >= 0 ? '+' : '−') + MAR.num(Math.abs(res.pct), 2) + '%';
      head.className = 'big ' + (res.pct >= 0 ? 'good' : 'bad');

      var lbl = byId('out-pct-label');
      MAR.clearEl(lbl);
      lbl.appendChild(document.createTextNode('from '));
      lbl.appendChild(MAR.createEl('strong', null, MAR.money(res.oldSalary)));
      lbl.appendChild(document.createTextNode(' to '));
      lbl.appendChild(MAR.createEl('strong', null, MAR.money(res.newSalary)));

      var annTile = byId('out-annual');
      annTile.textContent = MAR.signedMoney(res.diff);
      annTile.className = 'v ' + (res.diff >= 0 ? 'good' : 'bad');

      var monTile = byId('out-monthly');
      monTile.textContent = MAR.signedMoney(res.monthlyDiff, true);
      monTile.className = 'v ' + (res.monthlyDiff >= 0 ? 'good' : 'bad');

      var realTile = byId('out-real-pct');
      realTile.textContent = (res.realPct >= 0 ? '+' : '−') + MAR.num(Math.abs(res.realPct), 2) + '%';
      realTile.className = 'v ' + (res.realPct >= -0.05 ? 'good' : 'bad');

      MAR.setText('out-real-value', MAR.money(res.realValue));

      MAR.setText('o-year', MAR.money(res.oldSalary));
      MAR.setText('n-year', MAR.money(res.newSalary));
      MAR.setText('d-year', MAR.signedMoney(res.diff));

      MAR.setText('o-month', MAR.money(res.monthlyOld, true));
      MAR.setText('n-month', MAR.money(res.monthlyNew, true));
      MAR.setText('d-month', MAR.signedMoney(res.monthlyDiff, true));

      MAR.setText('o-week', MAR.money(res.weeklyOld, true));
      MAR.setText('n-week', MAR.money(res.weeklyNew, true));
      MAR.setText('d-week', MAR.signedMoney(res.weeklyDiff, true));

      MAR.renderComparisonBars(byId('rise-bars'), [
        { label: 'Current salary', value: res.oldSalary, display: MAR.money(res.oldSalary), color: 'var(--seg-paid)' },
        { label: 'New salary (nominal)', value: res.newSalary, display: MAR.money(res.newSalary), color: res.diff >= 0 ? 'var(--good)' : 'var(--bad)' },
        { label: 'New salary (in today’s buying power)', value: res.realValue, display: MAR.money(res.realValue), color: res.realPct >= 0 ? 'var(--accent)' : 'var(--seg-commute)' }
      ]);

      var verdict;
      if (Math.abs(res.inflation) < 1e-9) {
        verdict = 'Inflation is set to 0%, so your real-terms change matches the headline ' +
          (res.pct >= 0 ? 'rise' : 'reduction') + '.';
      } else if (res.inflation < 0) {
        verdict = 'With deflation of ' + MAR.num(res.inflation, 1) + '%, your real purchasing power changes by ' +
          (res.realPct >= 0 ? '+' : '−') + MAR.num(Math.abs(res.realPct), 2) + '%.';
      } else if (res.realPct > 0.05) {
        verdict = 'Against ' + MAR.num(res.inflation, 1) + '% inflation, this is a genuine real-terms gain of +' +
          MAR.num(res.realPct, 2) + '% (' + MAR.signedMoney(res.realDiff) + ' a year in today’s buying power).';
      } else if (res.realPct < -0.05) {
        verdict = 'Against ' + MAR.num(res.inflation, 1) + '% inflation, this is a real-terms pay cut of ' +
          MAR.num(Math.abs(res.realPct), 2) + '% (' + MAR.signedMoney(res.realDiff) +
          ' a year in today’s buying power), even if the headline number goes up.';
      } else {
        verdict = 'Against ' + MAR.num(res.inflation, 1) + '% inflation, this stands essentially still — you keep pace with prices without gaining buying power.';
      }
      MAR.setText('out-verdict', verdict);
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
        b: basisEl.value,
        o: byId('old-salary').value,
        n: byId('new-salary').value,
        p: byId('percent').value,
        i: byId('inflation').value
      }, toastEl);
    });

    hydrateHash();
    compute();
  });
}());

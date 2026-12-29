/* My Actual Rate v3.0 — Job Offer & WFH Comparison controller */
(function () {
  'use strict';
  var Calc = window.MARCalc;
  var MAR = window.MAR;

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('calc');
    var errorEl = document.getElementById('error');
    var toastEl = document.getElementById('share-toast');
    var includeTax = document.getElementById('include-tax');
    var taxRange = document.getElementById('tax-rate');
    var taxOut = document.getElementById('tax-rate-out');
    var touched = false;

    function byId(id) { return document.getElementById(id); }

    function applyScenario(kind) {
      var r = MAR.region();
      var baseSal = r.defaultSalary;
      var hw = r.standardHours;
      var ww = r.workedWeeks;
      var cost = r.defaultCommuteCostDay;

      byId('a-hours').value = String(hw);
      byId('b-hours').value = String(hw);
      byId('worked-weeks').value = String(ww);
      byId('a-wdays').value = '5';
      byId('b-wdays').value = '5';
      byId('a-lunch').value = '30';
      byId('b-lunch').value = '30';
      taxRange.value = String(r.defaultTaxRate);
      taxOut.textContent = r.defaultTaxRate + '%';

      if (kind === 'wfh-cut') {
        byId('a-name').value = 'Office job (5 days)';
        byId('b-name').value = 'Remote job (−10% pay)';
        byId('a-salary').value = String(Math.round(baseSal * 1.15 / 500) * 500);
        byId('b-salary').value = String(Math.round(baseSal * 1.03 / 500) * 500);
        byId('a-cdays').value = '5';
        byId('b-cdays').value = '0';
        byId('a-commute').value = '80';
        byId('b-commute').value = '0';
        byId('a-prep').value = '25';
        byId('b-prep').value = '5';
        byId('a-cost').value = String(Math.round(cost * 1.4));
        byId('b-cost').value = '0';
      } else if (kind === 'hybrid') {
        byId('a-name').value = '5 days in office';
        byId('b-name').value = '2 days hybrid (same pay)';
        byId('a-salary').value = String(baseSal);
        byId('b-salary').value = String(baseSal);
        byId('a-cdays').value = '5';
        byId('b-cdays').value = '2';
        byId('a-commute').value = String(r.defaultCommuteMins);
        byId('b-commute').value = String(r.defaultCommuteMins);
        byId('a-prep').value = '20';
        byId('b-prep').value = '15';
        byId('a-cost').value = String(cost);
        byId('b-cost').value = String(cost);
      } else {
        // Higher salary, longer commute
        byId('a-name').value = 'Closer job (current)';
        byId('b-name').value = 'Higher-paying offer';
        byId('a-salary').value = String(baseSal);
        byId('b-salary').value = String(Math.round(baseSal * 1.12 / 500) * 500);
        byId('a-cdays').value = '3';
        byId('b-cdays').value = '5';
        byId('a-commute').value = '35';
        byId('b-commute').value = '95';
        byId('a-prep').value = '15';
        byId('b-prep').value = '25';
        byId('a-cost').value = String(Math.round(cost * 0.8));
        byId('b-cost').value = String(Math.round(cost * 1.7));
      }

      var chips = document.querySelectorAll('[data-scenario]');
      for (var i = 0; i < chips.length; i++) {
        chips[i].classList.toggle('active', chips[i].getAttribute('data-scenario') === kind);
      }
    }

    function readSide(prefix, ww) {
      return {
        payType: 'annual',
        annualSalary: MAR.val(prefix + '-salary'),
        paidHoursWeek: MAR.val(prefix + '-hours'),
        workDaysWeek: MAR.val(prefix + '-wdays'),
        commuteDaysWeek: MAR.val(prefix + '-cdays'),
        paidWeeksYear: 52,
        workedWeeksYear: ww,
        commuteMins: MAR.valOr(prefix + '-commute', 0),
        lunchMins: MAR.valOr(prefix + '-lunch', 0),
        prepMins: MAR.valOr(prefix + '-prep', 0),
        includeCosts: true,
        commuteCostPerDay: MAR.valOr(prefix + '-cost', 0),
        includeTax: includeTax.checked,
        taxRatePct: MAR.valOr('tax-rate', 0)
      };
    }

    function hydrateHash() {
      applyScenario('offer');
      var h = MAR.readHash();
      if (!h.v) { return; }
      var ids = [
        'a-name', 'a-salary', 'a-hours', 'a-wdays', 'a-cdays', 'a-commute', 'a-lunch', 'a-prep', 'a-cost',
        'b-name', 'b-salary', 'b-hours', 'b-wdays', 'b-cdays', 'b-commute', 'b-lunch', 'b-prep', 'b-cost',
        'worked-weeks', 'tax-rate'
      ];
      for (var i = 0; i < ids.length; i++) {
        if (h[ids[i]] !== undefined) {
          byId(ids[i]).value = h[ids[i]];
          touched = true;
        }
      }
      if (h.it === '1') { includeTax.checked = true; }
      taxOut.textContent = taxRange.value + '%';
    }

    function compute() {
      byId('panel-tax').hidden = !includeTax.checked;
      var ww = MAR.val('worked-weeks');
      var res = Calc.calcComparison(readSide('a', ww), readSide('b', ww));

      var banner = byId('verdict-banner');
      var shareBtn = byId('btn-share-link');

      if (!res.ok) {
        var fieldMap = {
          'annual-salary': 'salary', 'hours-week': 'hours', 'work-days': 'wdays',
          'commute-days': 'cdays', 'commute': 'commute', 'lunch': 'lunch',
          'prep': 'prep', 'commute-cost-day': 'cost'
        };
        var fid = res.field === 'worked-weeks' || res.field === 'tax-rate'
          ? res.field
          : (res.side && fieldMap[res.field] ? res.side.toLowerCase() + '-' + fieldMap[res.field] : null);
        MAR.setFieldError(errorEl, fid, res.error, banner, [shareBtn]);
        return;
      }
      MAR.setFieldError(errorEl, null, '', banner, [shareBtn]);

      var nameA = (byId('a-name').value || '').trim() || 'Option A';
      var nameB = (byId('b-name').value || '').trim() || 'Option B';

      byId('badge-a').textContent = res.winner === 'A' ? 'Higher actual rate' : 'Option A';
      byId('badge-a').classList.toggle('is-winner', res.winner === 'A');
      byId('badge-b').textContent = res.winner === 'B' ? 'Higher actual rate' : 'Option B';
      byId('badge-b').classList.toggle('is-winner', res.winner === 'B');

      banner.classList.toggle('is-winner', res.winner !== 'tie');

      var headline, detail;
      if (res.winner === 'tie') {
        headline = 'Both options land on essentially the same actual hourly rate (' + MAR.money(res.a.headlineRate, true) + '/hr).';
        detail = 'Choose based on flexibility, career upside, and how much you value the extra hours.';
      } else {
        var winName = res.winner === 'B' ? nameB : nameA;
        var loseName = res.winner === 'B' ? nameA : nameB;
        var diffAbs = Math.abs(res.rateDiff);
        headline = winName + ' pays ' + MAR.money(diffAbs, true) + '/hr more in actual terms.';

        var grossDiffForWinner = res.winner === 'B' ? res.annualGrossDiff : -res.annualGrossDiff;
        var hoursDiffForWinner = res.winner === 'B' ? res.totalHoursDiff : -res.totalHoursDiff;
        var costDiffForWinner = res.winner === 'B' ? res.cashCostDiff : -res.cashCostDiff;

        var reasons = [];
        if (grossDiffForWinner > 1) {
          reasons.push('pays ' + MAR.money(grossDiffForWinner) + '/yr more gross');
        } else if (grossDiffForWinner < -1) {
          reasons.push('looks ' + MAR.money(Math.abs(grossDiffForWinner)) + '/yr lower on paper');
        }
        if (hoursDiffForWinner < -0.5) {
          reasons.push('saves ' + MAR.num(Math.abs(hoursDiffForWinner), 0) + ' committed hours a year');
        } else if (hoursDiffForWinner > 0.5) {
          reasons.push('takes ' + MAR.num(hoursDiffForWinner, 0) + ' extra hours a year');
        }
        if (costDiffForWinner < -1) {
          reasons.push('cuts ' + MAR.money(Math.abs(costDiffForWinner)) + '/yr in direct travel cash');
        } else if (costDiffForWinner > 1) {
          reasons.push('adds ' + MAR.money(costDiffForWinner) + '/yr in travel cash');
        }
        detail = winName + ' vs ' + loseName + ': ' + (reasons.length ? reasons.join(', ') + '.' : 'higher actual pay per hour.');
      }

      MAR.setText('verdict-headline', headline);
      MAR.setText('verdict-detail', detail);

      MAR.renderComparisonBars(byId('compare-bars'), [
        {
          label: nameA + ' (actual)',
          value: Math.max(0, res.a.headlineRate),
          display: MAR.money(res.a.headlineRate, true) + '/hr' + (res.a.headlineRate < 0 ? ' (net loss)' : ''),
          color: res.a.headlineRate < 0 ? 'var(--bad)' : (res.winner === 'A' ? 'var(--good)' : 'var(--seg-paid)')
        },
        {
          label: nameB + ' (actual)',
          value: Math.max(0, res.b.headlineRate),
          display: MAR.money(res.b.headlineRate, true) + '/hr' + (res.b.headlineRate < 0 ? ' (net loss)' : ''),
          color: res.b.headlineRate < 0 ? 'var(--bad)' : (res.winner === 'B' ? 'var(--good)' : 'var(--seg-commute)')
        }
      ]);

      MAR.setText('th-a', nameA);
      MAR.setText('th-b', nameB);

      function row(id, va, vb, vd) {
        MAR.setText(id + '-a', va);
        MAR.setText(id + '-b', vb);
        MAR.setText(id + '-d', vd);
      }

      row('c-gross', MAR.money(res.a.annualGross), MAR.money(res.b.annualGross), MAR.signedMoney(res.annualGrossDiff));
      row('c-stated', MAR.money(res.a.statedHourly, true), MAR.money(res.b.statedHourly, true), MAR.signedMoney(res.b.statedHourly - res.a.statedHourly, true));
      row('c-unpaid', MAR.num(res.a.annualUnpaidHours, 0) + 'h', MAR.num(res.b.annualUnpaidHours, 0) + 'h', (res.annualHoursDiff > 0 ? '+' : '') + MAR.num(res.annualHoursDiff, 0) + 'h');
      row('c-cost', MAR.money(res.a.annualTotalCashCost), MAR.money(res.b.annualTotalCashCost), MAR.signedMoney(res.cashCostDiff));
      row('c-net', MAR.money(res.a.includeTax ? res.a.annualNetAfterCosts : (res.a.annualGross - res.a.annualTotalCashCost)),
                   MAR.money(res.b.includeTax ? res.b.annualNetAfterCosts : (res.b.annualGross - res.b.annualTotalCashCost)),
                   MAR.signedMoney(res.annualNetDiff));
      row('c-actual', MAR.money(res.a.headlineRate, true) + '/hr', MAR.money(res.b.headlineRate, true) + '/hr', MAR.signedMoney(res.rateDiff, true) + '/hr');
    }

    form.addEventListener('input', function (ev) {
      touched = true;
      if (ev.target && ev.target.id === 'tax-rate') { taxOut.textContent = taxRange.value + '%'; }
      compute();
    });
    form.addEventListener('change', compute);
    form.addEventListener('submit', function (ev) { ev.preventDefault(); compute(); });

    var scenarioBtns = document.querySelectorAll('[data-scenario]');
    for (var i = 0; i < scenarioBtns.length; i++) {
      scenarioBtns[i].addEventListener('click', function () {
        applyScenario(this.getAttribute('data-scenario'));
        compute();
      });
    }

    document.addEventListener('mar:currency', function () {
      if (!touched) { applyScenario('offer'); }
      compute();
    });

    byId('btn-share-link').addEventListener('click', function () {
      var payload = { c: MAR.code, it: includeTax.checked ? '1' : '0', 'worked-weeks': byId('worked-weeks').value, 'tax-rate': taxRange.value };
      var ids = [
        'a-name', 'a-salary', 'a-hours', 'a-wdays', 'a-cdays', 'a-commute', 'a-lunch', 'a-prep', 'a-cost',
        'b-name', 'b-salary', 'b-hours', 'b-wdays', 'b-cdays', 'b-commute', 'b-lunch', 'b-prep', 'b-cost'
      ];
      for (var k = 0; k < ids.length; k++) { payload[ids[k]] = byId(ids[k]).value; }
      MAR.shareHashState(payload, toastEl);
    });

    hydrateHash();
    compute();
  });
}());

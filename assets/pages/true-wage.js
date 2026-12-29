/* My Actual Rate v3.0 — True Hourly Wage page controller */
(function () {
  'use strict';
  var Calc = window.MARCalc;
  var MAR = window.MAR;

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('calc');
    var errorEl = document.getElementById('error');
    var toastEl = document.getElementById('share-toast');
    var payType = document.getElementById('pay-type');
    var includeCosts = document.getElementById('include-costs');
    var includeTax = document.getElementById('include-tax');
    var taxRange = document.getElementById('tax-rate');
    var taxReadout = document.getElementById('tax-rate-out');
    var touched = {};
    var lastResult = null;

    function byId(id) { return document.getElementById(id); }

    function applyRegionDefaults(force) {
      var r = MAR.region();
      if (force || !touched['hourly-rate']) { byId('hourly-rate').value = r.defaultHourly.toFixed(r.code === 'INR' ? 0 : 2); }
      if (force || !touched['annual-salary']) { byId('annual-salary').value = String(r.defaultSalary); }
      if (force || !touched['hours-week']) { byId('hours-week').value = String(r.standardHours); }
      if (force || !touched['worked-weeks']) { byId('worked-weeks').value = String(r.workedWeeks); }
      if (force || !touched['commute']) { byId('commute').value = String(r.defaultCommuteMins); }
      if (force || !touched['commute-cost-day']) { byId('commute-cost-day').value = String(r.defaultCommuteCostDay); }
      if (force || !touched['tax-rate']) {
        taxRange.value = String(r.defaultTaxRate);
        taxReadout.textContent = r.defaultTaxRate + '%';
      }
    }

    function togglePayInputs() {
      var annual = payType.value === 'annual';
      byId('wrap-annual').hidden = !annual;
      byId('wrap-hourly').hidden = annual;
    }

    function toggleOptionalPanels() {
      byId('panel-costs').hidden = !includeCosts.checked;
      byId('panel-tax').hidden = !includeTax.checked;
    }

    function syncPresetChips() {
      var cd = MAR.val('commute-days');
      var wd = MAR.val('work-days');
      var chips = document.querySelectorAll('[data-preset]');
      for (var i = 0; i < chips.length; i++) {
        var p = chips[i].getAttribute('data-preset');
        var match = (p === 'office' && cd === wd && wd === 5) ||
                    (p === 'hybrid' && cd === 2 && wd === 5) ||
                    (p === 'remote' && cd === 0);
        chips[i].classList.toggle('active', match);
      }
    }

    function hydrateFromProfileAndHash() {
      applyRegionDefaults(true);
      // Carry over commute daily cash cost if user came from /commute-cost/
      var profile = MAR.loadProfile();
      if (profile && profile.currency === MAR.code && isFinite(profile.commuteCostPerDay) && profile.commuteCostPerDay > 0) {
        byId('commute-cost-day').value = Number(profile.commuteCostPerDay).toFixed(2);
        touched['commute-cost-day'] = true;
      }

      var h = MAR.readHash();
      if (h.v) {
        var map = {
          m: 'pay-type', hr: 'hourly-rate', sal: 'annual-salary',
          hw: 'hours-week', wd: 'work-days', cd: 'commute-days',
          pw: 'paid-weeks', ww: 'worked-weeks',
          cm: 'commute', lm: 'lunch', pm: 'prep', ot: 'unpaid-ot',
          cc: 'commute-cost-day', oc: 'other-cost-year', tr: 'tax-rate'
        };
        var keys = Object.keys(map);
        for (var i = 0; i < keys.length; i++) {
          var hk = keys[i];
          if (h[hk] !== undefined) {
            var el = byId(map[hk]);
            if (el) { el.value = h[hk]; touched[map[hk]] = true; }
          }
        }
        if (h.ic === '1') { includeCosts.checked = true; }
        if (h.it === '1') { includeTax.checked = true; }
        taxReadout.textContent = taxRange.value + '%';
      }
    }

    function currentHashPayload() {
      function numStr(id) {
        var v = byId(id).value;
        return String(v).trim() === '' ? '0' : v;
      }
      return {
        c: MAR.code,
        m: payType.value,
        hr: payType.value === 'hourly' ? byId('hourly-rate').value : '',
        sal: payType.value === 'annual' ? byId('annual-salary').value : '',
        hw: byId('hours-week').value,
        wd: byId('work-days').value,
        cd: numStr('commute-days'),
        pw: byId('paid-weeks').value,
        ww: byId('worked-weeks').value,
        cm: numStr('commute'),
        lm: numStr('lunch'),
        pm: numStr('prep'),
        ot: numStr('unpaid-ot'),
        ic: includeCosts.checked ? '1' : '0',
        cc: includeCosts.checked ? numStr('commute-cost-day') : '0',
        oc: includeCosts.checked ? numStr('other-cost-year') : '0',
        it: includeTax.checked ? '1' : '0',
        tr: includeTax.checked ? taxRange.value : '0'
      };
    }

    function renderWaterfall(res) {
      var box = byId('waterfall');
      MAR.clearEl(box);

      function addRow(label, meta, valStr, cls, isFinal) {
        var row = MAR.createEl('div', { class: 'wf-row' + (isFinal ? ' is-final' : '') });
        var left = MAR.createEl('div');
        left.appendChild(document.createTextNode(label));
        if (meta) { left.appendChild(MAR.createEl('span', { class: 'wf-meta' }, meta)); }
        row.appendChild(left);
        row.appendChild(MAR.createEl('div', { class: 'wf-val' + (cls ? ' ' + cls : '') }, valStr));
        box.appendChild(row);
      }

      addRow('1. Contract rate', 'Gross pay ÷ contracted paid hours', MAR.money(res.statedHourly, true) + '/hr', '', false);

      var timeDrop = res.timeAdjustedRate - res.statedHourly;
      addRow(
        '2. After unpaid time',
        '+' + MAR.num(res.unpaidHoursWeek, 1) + ' unpaid hrs/working week (' + MAR.num(res.annualUnpaidHours, 0) + ' hrs/yr)',
        MAR.money(res.timeAdjustedRate, true) + '/hr' + (Math.abs(timeDrop) > 0.005 ? ' (' + MAR.signedMoney(timeDrop, true) + ')' : ''),
        timeDrop < -0.005 ? 'bad' : '',
        !res.includeCosts && !res.includeTax
      );

      if (res.includeCosts) {
        var costDrop = res.costAdjustedRate - res.timeAdjustedRate;
        addRow(
          '3. After direct work costs',
          '−' + MAR.money(res.annualTotalCashCost) + '/yr commuting & work expenses',
          MAR.money(res.costAdjustedRate, true) + '/hr' + (Math.abs(costDrop) > 0.005 ? ' (' + MAR.signedMoney(costDrop, true) + ')' : ''),
          costDrop < -0.005 ? 'bad' : '',
          !res.includeTax
        );
      }

      if (res.includeTax) {
        var stepNum = res.includeCosts ? '4.' : '3.';
        addRow(
          stepNum + ' Estimated take-home actual rate',
          'After ~' + MAR.num(res.taxRatePct, 0) + '% ' + MAR.region().taxLabel.toLowerCase(),
          MAR.money(res.takeHomeActualRate, true) + '/hr',
          'bad',
          true
        );
      }
    }

    function compute() {
      togglePayInputs();
      toggleOptionalPanels();
      syncPresetChips();

      var res = Calc.calcTrueWage({
        payType: payType.value,
        hourlyRate: MAR.val('hourly-rate'),
        annualSalary: MAR.val('annual-salary'),
        paidHoursWeek: MAR.val('hours-week'),
        workDaysWeek: MAR.val('work-days'),
        commuteDaysWeek: MAR.val('commute-days'),
        paidWeeksYear: MAR.val('paid-weeks'),
        workedWeeksYear: MAR.val('worked-weeks'),
        commuteMins: MAR.valOr('commute', 0),
        lunchMins: MAR.valOr('lunch', 0),
        prepMins: MAR.valOr('prep', 0),
        extraUnpaidHoursWeek: MAR.valOr('unpaid-ot', 0),
        includeCosts: includeCosts.checked,
        commuteCostPerDay: MAR.valOr('commute-cost-day', 0),
        otherWorkCostAnnual: MAR.valOr('other-cost-year', 0),
        includeTax: includeTax.checked,
        taxRatePct: MAR.valOr('tax-rate', 0)
      });

      var actionBtns = [byId('btn-download-card'), byId('btn-share-link'), byId('btn-copy-summary')];
      var card = byId('result-card');
      MAR.setText('weeks-summary', (byId('paid-weeks').value || '52') + ' paid / ' + (byId('worked-weeks').value || '46') + ' worked');

      if (!res.ok) {
        lastResult = null;
        MAR.setFieldError(errorEl, res.field, res.error, card, actionBtns);
        return;
      }

      MAR.setFieldError(errorEl, null, '', card, actionBtns);
      lastResult = res;

      var kicker = 'Your actual hourly rate (gross, time-adjusted)';
      if (res.includeTax) { kicker = 'Your estimated take-home actual hourly rate'; }
      else if (res.includeCosts && res.annualTotalCashCost > 0) { kicker = 'Your actual hourly rate (after time & work costs)'; }
      MAR.setText('result-kicker', kicker);

      var hasLoss = res.gapPct > 0.5;
      card.classList.toggle('is-loss', hasLoss);
      card.classList.toggle('is-gain', !hasLoss);

      var actualEl = byId('out-actual');
      actualEl.textContent = MAR.money(res.headlineRate, true);
      actualEl.className = 'big ' + (hasLoss ? 'bad' : 'good');
      var gapEl = byId('out-gap');
      gapEl.textContent = MAR.num(res.gapPct, 1) + '%';
      gapEl.className = 'v ' + (hasLoss ? 'bad' : 'good');
      MAR.setText('out-stated', MAR.money(res.statedHourly, true));
      MAR.setText('out-unpaid-week', MAR.num(res.unpaidHoursWeek, 1) + 'h');
      MAR.setText('out-unpaid-year', MAR.num(res.annualUnpaidHours, 0) + 'h');
      MAR.setText('out-extra-weeks', MAR.num(res.extraWorkingWeeks, 1) + ' wks');

      renderWaterfall(res);

      // Inline SVG stacked bar for an actual working week
      MAR.setText('chart-week-total', MAR.num(res.totalHoursWorkedWeek, 1) + 'h / week');
      MAR.renderStackedBar(
        byId('week-bar'),
        byId('week-legend'),
        [
          { label: 'Paid', value: res.paidHoursWeek, display: MAR.num(res.paidHoursWeek, 1) + 'h', color: 'var(--seg-paid)' },
          { label: 'Commute', value: res.commuteHoursWeek, display: MAR.num(res.commuteHoursWeek, 1) + 'h', color: 'var(--seg-commute)' },
          { label: 'Unpaid breaks', value: res.lunchHoursWeek, display: MAR.num(res.lunchHoursWeek, 1) + 'h', color: 'var(--seg-lunch)' },
          { label: 'Getting ready', value: res.prepHoursWeek, display: MAR.num(res.prepHoursWeek, 1) + 'h', color: 'var(--seg-prep)' },
          { label: 'Unpaid overtime', value: res.extraUnpaidHoursWeek, display: MAR.num(res.extraUnpaidHoursWeek, 1) + 'h', color: 'var(--seg-ot)' }
        ],
        'Working week breakdown: ' + MAR.num(res.paidHoursWeek, 1) + ' paid hours and ' + MAR.num(res.unpaidHoursWeek, 1) + ' unpaid hours.'
      );

      // Breakdown table
      function setRow(id, wk, yr) {
        MAR.setText(id + '-w', MAR.num(wk, 1) + 'h');
        MAR.setText(id + '-y', MAR.num(yr, 0) + 'h');
      }
      setRow('t-paid', res.paidHoursWeek, res.annualPaidWorkedHours);
      setRow('t-com', res.commuteHoursWeek, res.annualCommuteHours);
      setRow('t-lun', res.lunchHoursWeek, res.annualLunchHours);
      setRow('t-prep', res.prepHoursWeek, res.annualPrepHours);
      setRow('t-ot', res.extraUnpaidHoursWeek, res.annualExtraUnpaidHours);
      setRow('t-tot', res.totalHoursWorkedWeek, res.annualPaidWorkedHours + res.annualUnpaidHours);

      var summary = 'On a normal working week you commit ' + MAR.num(res.totalHoursWorkedWeek, 1) +
        ' hours for ' + MAR.num(res.paidHoursWeek, 1) + ' paid hours. Across ' +
        MAR.num(res.workedWeeksYear, 0) + ' worked weeks that is ' + MAR.num(res.annualUnpaidHours, 0) +
        ' unpaid hours — equal to ' + MAR.num(res.extraWorkingWeeks, 1) +
        ' extra working weeks a year (worth ' + MAR.money(res.valueOfUnpaidTime) + ' at your contract rate).';
      if (res.includeCosts && res.annualTotalCashCost > 0) {
        summary += ' Direct work and travel expenses remove another ' + MAR.money(res.annualTotalCashCost) + ' a year.';
      }
      MAR.setText('out-summary', summary);

      MAR.saveProfile({
        actualRate: res.headlineRate,
        timeAdjustedRate: res.timeAdjustedRate,
        statedRate: res.statedHourly,
        hoursPerWeek: res.paidHoursWeek,
        hoursPerDay: res.paidHoursWeek / res.workDaysWeek,
        workedWeeks: res.workedWeeksYear
      });
    }

    // Track user edits so changing currency doesn't clobber custom values
    form.addEventListener('input', function (ev) {
      if (ev.target && ev.target.id) {
        touched[ev.target.id] = true;
        if (ev.target.id === 'tax-rate') { taxReadout.textContent = taxRange.value + '%'; }
      }
      compute();
    });
    form.addEventListener('change', function (ev) {
      if (ev.target && ev.target.id && ev.target.id !== 'currency') {
        touched[ev.target.id] = true;
      }
      compute();
    });
    form.addEventListener('submit', function (ev) { ev.preventDefault(); compute(); });

    // Work-pattern quick presets
    var presetBtns = document.querySelectorAll('[data-preset]');
    for (var i = 0; i < presetBtns.length; i++) {
      presetBtns[i].addEventListener('click', function () {
        var p = this.getAttribute('data-preset');
        byId('work-days').value = '5';
        if (p === 'office') { byId('commute-days').value = '5'; }
        else if (p === 'hybrid') { byId('commute-days').value = '2'; }
        else if (p === 'remote') { byId('commute-days').value = '0'; }
        touched['work-days'] = true;
        touched['commute-days'] = true;
        compute();
      });
    }

    document.addEventListener('mar:currency', function () {
      applyRegionDefaults(false);
      compute();
    });

    byId('btn-share-link').addEventListener('click', function () {
      if (!lastResult) { return; }
      MAR.shareHashState(currentHashPayload(), toastEl);
    });

    byId('btn-copy-summary').addEventListener('click', function () {
      if (!lastResult) { return; }
      var txt = 'My Actual Rate (' + MAR.code + '): ' + MAR.money(lastResult.headlineRate, true) +
        '/hr actual vs ' + MAR.money(lastResult.statedHourly, true) + '/hr on paper (' +
        MAR.num(lastResult.gapPct, 1) + '% lower). ' +
        MAR.num(lastResult.unpaidHoursWeek, 1) + ' unpaid hrs/week (' +
        MAR.num(lastResult.annualUnpaidHours, 0) + ' hrs/year = ' +
        MAR.num(lastResult.extraWorkingWeeks, 1) + ' extra working weeks). — myactualrate.com';
      MAR.copyText(txt, toastEl, 'Plain-text summary copied.');
    });

    byId('btn-download-card').addEventListener('click', function () {
      if (!lastResult) { return; }
      MAR.downloadPayslipCard({
        actualStr: MAR.money(lastResult.headlineRate, true) + '/hr',
        headlineSub: lastResult.includeTax
          ? 'estimated take-home per real hour'
          : 'actual gross pay per real hour',
        statedLine: 'Contract rate: ' + MAR.money(lastResult.statedHourly, true) + '/hr  ·  ' +
          MAR.num(lastResult.gapPct, 1) + '% below stated rate',
        segments: [
          { label: 'Paid', value: lastResult.paidHoursWeek, display: MAR.num(lastResult.paidHoursWeek, 1) + 'h', hex: '#44adc4' },
          { label: 'Commute', value: lastResult.commuteHoursWeek, display: MAR.num(lastResult.commuteHoursWeek, 1) + 'h', hex: '#e86f5c' },
          { label: 'Breaks', value: lastResult.lunchHoursWeek, display: MAR.num(lastResult.lunchHoursWeek, 1) + 'h', hex: '#e7a44a' },
          { label: 'Prep', value: lastResult.prepHoursWeek, display: MAR.num(lastResult.prepHoursWeek, 1) + 'h', hex: '#9e8fd4' },
          { label: 'Unpaid OT', value: lastResult.extraUnpaidHoursWeek, display: MAR.num(lastResult.extraUnpaidHoursWeek, 1) + 'h', hex: '#d96b96' }
        ],
        stats: [
          { v: MAR.num(lastResult.unpaidHoursWeek, 1) + ' hrs', k: 'Unpaid hours / week' },
          { v: MAR.num(lastResult.annualUnpaidHours, 0) + ' hrs', k: 'Unpaid hours / year' },
          { v: MAR.num(lastResult.extraWorkingWeeks, 1) + ' weeks', k: 'Extra free weeks / year' }
        ],
        filename: 'my-actual-rate-payslip.png'
      });
      toastEl.textContent = 'Honest Payslip PNG downloaded (generated locally in your browser).';
    });

    hydrateFromProfileAndHash();
    compute();
  });
}());

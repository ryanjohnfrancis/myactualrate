/* My Actual Rate v3.0 — Pro Rata Salary & Holiday controller */
(function () {
  'use strict';
  var Calc = window.MARCalc;
  var MAR = window.MAR;

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('calc');
    var errorEl = document.getElementById('error');
    var toastEl = document.getElementById('share-toast');
    var capCheck = document.getElementById('uk-cap');
    var touched = {};

    function byId(id) { return document.getElementById(id); }

    function applyDefaults(force) {
      var r = MAR.region();
      if (force || !touched['fte-salary']) { byId('fte-salary').value = String(r.defaultSalary); }
      if (force || !touched['fte-hours']) { byId('fte-hours').value = String(r.standardHours); }
      if (force || !touched['my-hours']) { byId('my-hours').value = String(Number((r.standardHours * 0.6).toFixed(1))); }
      if (force || !touched['holiday-weeks']) { byId('holiday-weeks').value = String(r.defaultHolidayWeeks); }
      if (force || !touched['uk-cap']) { capCheck.checked = r.holidayCapDays != null; }
    }

    function hydrateHash() {
      applyDefaults(true);
      var h = MAR.readHash();
      if (!h.v) { return; }
      var map = { fs: 'fte-salary', fh: 'fte-hours', mh: 'my-hours', md: 'my-days', mw: 'my-weeks', hw: 'holiday-weeks' };
      var keys = Object.keys(map);
      for (var i = 0; i < keys.length; i++) {
        if (h[keys[i]] !== undefined) {
          byId(map[keys[i]]).value = h[keys[i]];
          touched[map[keys[i]]] = true;
        }
      }
      if (h.cap !== undefined) { capCheck.checked = h.cap === '1'; touched['uk-cap'] = true; }
    }

    function compute() {
      var res = Calc.calcProRata({
        fteSalary: MAR.val('fte-salary'),
        fteHours: MAR.val('fte-hours'),
        myHours: MAR.val('my-hours'),
        myDays: MAR.val('my-days'),
        myWeeks: MAR.val('my-weeks'),
        holidayWeeks: MAR.valOr('holiday-weeks', 0),
        capAt28: capCheck.checked
      });

      if (!res.ok) {
        MAR.setFieldError(errorEl, res.field, res.error);
        return;
      }
      MAR.setFieldError(errorEl, null, '');

      MAR.setText('out-salary', MAR.money(res.mySalary));
      var lbl = byId('out-salary-label');
      MAR.clearEl(lbl);
      lbl.appendChild(document.createTextNode('a year gross, from a full-time post at '));
      lbl.appendChild(MAR.createEl('strong', null, MAR.money(res.fteSalary)));

      MAR.setText('out-fraction', MAR.num(res.fraction * 100, 1) + '%');
      MAR.setText('out-monthly', MAR.money(res.myMonthly));
      MAR.setText('out-hourly', MAR.money(res.hourly, true));
      MAR.setText('out-holiday', MAR.num(res.holidayDays, 1) + ' days');

      MAR.setText('f-year', MAR.money(res.fteSalary));
      MAR.setText('m-year', MAR.money(res.mySalary));
      MAR.setText('f-month', MAR.money(res.fteMonthly));
      MAR.setText('m-month', MAR.money(res.myMonthly));
      MAR.setText('f-week', MAR.money(res.fteWeekly, true));
      MAR.setText('m-week', MAR.money(res.myWeekly, true));
      MAR.setText('f-hour', MAR.money(res.hourly, true));
      MAR.setText('m-hour', MAR.money(res.hourly, true));

      MAR.renderComparisonBars(byId('prorata-bars'), [
        { label: 'Full-time equivalent', value: res.fteSalary, display: MAR.money(res.fteSalary), color: 'var(--seg-paid)' },
        { label: 'Your pro rata pay (' + MAR.num(res.fraction * 100, 1) + '%)', value: res.mySalary, display: MAR.money(res.mySalary), color: 'var(--good)' }
      ]);

      var note = 'On ' + MAR.num(res.myDays, 1) + ' days a week at ' + MAR.num(res.holidayWeeks, 1) +
        ' weeks allowance, your pro rata paid leave is ' + MAR.num(res.holidayDays, 1) +
        ' days a year (' + MAR.num(res.holidayHours, 1) + ' hours).';
      if (res.wasCapped) {
        note += ' The uncapped formula gives ' + MAR.num(res.rawHolidayDays, 1) +
          ' days, capped at 28 days under UK statutory rules.';
      }
      if (res.myWeeks < 52) {
        note += ' A part-year factor of ' + MAR.num(res.weeksFraction * 100, 1) +
          '% (' + MAR.num(res.myWeeks, 0) + '/52 weeks) is applied on top of your hours ratio.';
      }
      MAR.setText('out-holiday-note', note);
    }

    form.addEventListener('input', function (ev) {
      if (ev.target && ev.target.id) { touched[ev.target.id] = true; }
      compute();
    });
    form.addEventListener('change', function (ev) {
      if (ev.target && ev.target.id && ev.target.id !== 'currency') { touched[ev.target.id] = true; }
      compute();
    });
    form.addEventListener('submit', function (ev) { ev.preventDefault(); compute(); });

    document.addEventListener('mar:currency', function () {
      applyDefaults(false);
      compute();
    });

    byId('btn-share-link').addEventListener('click', function () {
      MAR.shareHashState({
        c: MAR.code,
        fs: byId('fte-salary').value,
        fh: byId('fte-hours').value,
        mh: byId('my-hours').value,
        md: byId('my-days').value,
        mw: byId('my-weeks').value,
        hw: byId('holiday-weeks').value,
        cap: capCheck.checked ? '1' : '0'
      }, toastEl);
    });

    hydrateHash();
    compute();
  });
}());

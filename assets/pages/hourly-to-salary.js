/* My Actual Rate v3.0 — Hourly <-> Salary controller */
(function () {
  'use strict';
  var Calc = window.MARCalc;
  var MAR = window.MAR;

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('calc');
    var errorEl = document.getElementById('error');
    var toastEl = document.getElementById('share-toast');
    var dirEl = document.getElementById('direction');
    var touched = {};

    function byId(id) { return document.getElementById(id); }

    function applyDefaults(force) {
      var r = MAR.region();
      if (force || !touched['hourly-rate']) { byId('hourly-rate').value = r.defaultHourly.toFixed(r.code === 'INR' ? 0 : 2); }
      if (force || !touched['annual-salary']) { byId('annual-salary').value = String(r.defaultSalary); }
      if (force || !touched['hours-week']) { byId('hours-week').value = String(r.standardHours); }
    }

    function toggleDir() {
      var annual = dirEl.value === 'annual';
      byId('wrap-annual').hidden = !annual;
      byId('wrap-hourly').hidden = annual;
    }

    function hydrateHash() {
      applyDefaults(true);
      var h = MAR.readHash();
      if (!h.v) { return; }
      var map = { d: 'direction', hr: 'hourly-rate', sal: 'annual-salary', hw: 'hours-week', dw: 'days-week', wy: 'weeks-year' };
      var keys = Object.keys(map);
      for (var i = 0; i < keys.length; i++) {
        if (h[keys[i]] !== undefined) {
          byId(map[keys[i]]).value = h[keys[i]];
          touched[map[keys[i]]] = true;
        }
      }
    }

    function compute() {
      toggleDir();
      var res = Calc.calcHourlySalary({
        direction: dirEl.value,
        hourlyRate: MAR.val('hourly-rate'),
        annualSalary: MAR.val('annual-salary'),
        hoursWeek: MAR.val('hours-week'),
        daysWeek: MAR.val('days-week'),
        weeksYear: MAR.val('weeks-year')
      });

      if (!res.ok) {
        MAR.setFieldError(errorEl, res.field, res.error);
        return;
      }
      MAR.setFieldError(errorEl, null, '');

      var labelEl = byId('out-head-label');
      MAR.clearEl(labelEl);
      if (res.direction === 'annual') {
        MAR.setText('out-head', MAR.money(res.hourly, true));
        labelEl.appendChild(document.createTextNode('per hour, from a gross salary of '));
        labelEl.appendChild(MAR.createEl('strong', null, MAR.money(res.annual)));
      } else {
        MAR.setText('out-head', MAR.money(res.annual));
        labelEl.appendChild(document.createTextNode('a year gross, from '));
        labelEl.appendChild(MAR.createEl('strong', null, MAR.money(res.hourly, true)));
        labelEl.appendChild(document.createTextNode(' an hour'));
      }

      MAR.setText('p-hour', MAR.money(res.hourly, true));
      MAR.setText('p-day', MAR.money(res.daily, true));
      MAR.setText('p-week', MAR.money(res.weekly, true));
      MAR.setText('p-month', MAR.money(res.monthly));
      MAR.setText('p-year', MAR.money(res.annual));

      MAR.setText('h-day', MAR.num(res.hoursPerDay, 1) + 'h');
      MAR.setText('h-week', MAR.num(res.hoursWeek, 1) + 'h');
      MAR.setText('h-month', MAR.num(res.monthlyHours, 1) + 'h');
      MAR.setText('h-year', MAR.num(res.annualHours, 0) + 'h');

      MAR.setText('out-summary',
        'Based on ' + MAR.num(res.hoursWeek, 1) + ' paid hours a week across ' +
        MAR.num(res.weeksYear, 0) + ' paid weeks (' + MAR.num(res.annualHours, 0) + ' paid hours a year).');

      // Deep-link straight into True Hourly Wage with this exact pay & schedule!
      var nextBtn = byId('link-to-true-wage');
      if (nextBtn) {
        nextBtn.href = '/' + Calc.encodeHashState({
          c: MAR.code,
          m: res.direction,
          hr: res.direction === 'hourly' ? res.hourly.toFixed(2) : '',
          sal: res.direction === 'annual' ? Math.round(res.annual) : '',
          hw: res.hoursWeek,
          wd: res.daysWeek,
          pw: res.weeksYear
        });
      }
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
        d: dirEl.value,
        hr: byId('hourly-rate').value,
        sal: byId('annual-salary').value,
        hw: byId('hours-week').value,
        dw: byId('days-week').value,
        wy: byId('weeks-year').value
      }, toastEl);
    });

    hydrateHash();
    compute();
  });
}());

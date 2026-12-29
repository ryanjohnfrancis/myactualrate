/* My Actual Rate v3.0 — Commute Cost controller (fixes unit-conversion & initial currency sync bugs) */
(function () {
  'use strict';
  var Calc = window.MARCalc;
  var MAR = window.MAR;

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('calc');
    var errorEl = document.getElementById('error');
    var toastEl = document.getElementById('share-toast');
    var modeEl = document.getElementById('mode');
    var effUnitEl = document.getElementById('eff-unit');
    var fareTypeEl = document.getElementById('fare-type');
    var prevEffUnit = effUnitEl.value;
    var touched = {};
    var lastResult = null;

    function byId(id) { return document.getElementById(id); }

    function paintUnits() {
      var u = effUnitEl.value;
      var metric = u === 'l100';
      MAR.setText('unit-distance', metric ? 'km' : 'miles');
      MAR.setText('label-efficiency', metric ? 'Fuel economy (L / 100 km)' : "Vehicle fuel economy (mpg)");
      MAR.setText('label-fuel', u === 'mpg-us' ? 'Fuel price per US gallon' : 'Fuel price per litre');
      MAR.setText('label-running', 'Wear, tyres & servicing per ' + (metric ? 'km' : 'mile'));
    }

    function convertTouchedUnitFields(fromUnit, toUnit) {
      if (fromUnit === toUnit) { return; }
      var curEff = MAR.val('efficiency');
      if (isFinite(curEff) && curEff > 0) {
        byId('efficiency').value = String(Calc.convertFuelEfficiency(curEff, fromUnit, toUnit));
      }
      var curPrice = MAR.val('fuel-price');
      if (isFinite(curPrice) && curPrice >= 0) {
        byId('fuel-price').value = String(Calc.convertFuelPrice(curPrice, fromUnit, toUnit));
      }
      var wasMetric = fromUnit === 'l100';
      var isMetric = toUnit === 'l100';
      if (wasMetric !== isMetric) {
        var curDist = MAR.val('distance');
        if (isFinite(curDist) && curDist >= 0) {
          byId('distance').value = String(Calc.convertDistance(curDist, wasMetric, isMetric));
        }
        var curRun = MAR.val('running');
        if (isFinite(curRun) && curRun > 0) {
          byId('running').value = String(Calc.convertRunningCost(curRun, wasMetric, isMetric));
        }
      }
    }

    function applyRegionDefaults(force, convertIfTouched) {
      var r = MAR.region();
      var profile = MAR.loadProfile();
      var hasMatch = profile && profile.currency === MAR.code && isFinite(profile.actualRate) && profile.actualRate > 0;

      var targetUnit = r.defaultEffUnit;
      var oldUnit = prevEffUnit;
      if (force || !touched['eff-unit']) {
        effUnitEl.value = targetUnit;
        if (convertIfTouched && oldUnit !== targetUnit) {
          // Convert any user-edited unit-dependent fields via the single shared conversion path
          if (touched.efficiency) {
            var curEff = MAR.val('efficiency');
            if (isFinite(curEff) && curEff > 0) {
              byId('efficiency').value = String(Calc.convertFuelEfficiency(curEff, oldUnit, targetUnit));
            }
          } else {
            byId('efficiency').value = String(r.defaultEfficiency);
          }
          if (touched['fuel-price']) {
            var curPrice = MAR.val('fuel-price');
            if (isFinite(curPrice) && curPrice >= 0) {
              byId('fuel-price').value = String(Calc.convertFuelPrice(curPrice, oldUnit, targetUnit));
            }
          } else {
            byId('fuel-price').value = String(r.fuelPrice);
          }
          if (touched.distance) {
            var curDist = MAR.val('distance');
            if (isFinite(curDist) && curDist >= 0) {
              byId('distance').value = String(Calc.convertDistance(curDist, oldUnit === 'l100', targetUnit === 'l100'));
            }
          } else {
            byId('distance').value = String(r.defaultOneWayDistance);
          }
          if (touched.running) {
            var curRun = MAR.val('running');
            if (isFinite(curRun) && curRun > 0) {
              byId('running').value = String(Calc.convertRunningCost(curRun, oldUnit === 'l100', targetUnit === 'l100'));
            }
          }
        } else {
          if (force || !touched.efficiency) { byId('efficiency').value = String(r.defaultEfficiency); }
          if (force || !touched.distance) { byId('distance').value = String(r.defaultOneWayDistance); }
          if (force || !touched['fuel-price']) { byId('fuel-price').value = String(r.fuelPrice); }
        }
        prevEffUnit = targetUnit;
      } else if (force || !touched['fuel-price']) {
        byId('fuel-price').value = String(r.fuelPrice);
      }

      if (force || !touched['weeks-year']) { byId('weeks-year').value = String(r.workedWeeks); }
      if (force || !touched.minutes) { byId('minutes').value = String(r.defaultCommuteMins); }
      if (force || !touched['fare-daily']) { byId('fare-daily').value = String(r.defaultFareDaily); }
      if (force || !touched['fare-season']) { byId('fare-season').value = String(r.defaultFareSeason); }
      if (force || !touched['time-rate']) {
        if (hasMatch) {
          byId('time-rate').value = Number(profile.actualRate).toFixed(r.code === 'INR' ? 0 : 2);
          MAR.setText('hint-rate', 'Carried over from your True Hourly Wage (' + MAR.code + ').');
        } else {
          byId('time-rate').value = r.defaultHourly.toFixed(r.code === 'INR' ? 0 : 2);
          MAR.setText('hint-rate', 'Your hourly rate puts travel time on the same scale as fuel.');
        }
      }
      paintUnits();
    }

    function toggleSections() {
      var car = modeEl.value === 'car';
      byId('fs-car').hidden = !car;
      byId('fs-transport').hidden = car;
      var season = fareTypeEl.value === 'season';
      byId('wrap-fare-season').hidden = !season;
      byId('wrap-fare-daily').hidden = false; // Keep daily visible for season-vs-daily breakeven!
      MAR.setText('label-fare-daily', season ? 'Daily return fare (for comparison)' : 'Return fare per day');
    }

    function hydrateHash() {
      applyRegionDefaults(true, false);
      var h = MAR.readHash();
      if (!h.v) { return; }
      var ids = ['mode', 'days-week', 'weeks-year', 'distance', 'eff-unit', 'efficiency', 'fuel-price', 'parking', 'running', 'fare-type', 'fare-daily', 'fare-season', 'extras', 'minutes', 'time-rate'];
      for (var i = 0; i < ids.length; i++) {
        if (h[ids[i]] !== undefined) {
          byId(ids[i]).value = h[ids[i]];
          touched[ids[i]] = true;
        }
      }
      prevEffUnit = effUnitEl.value;
      paintUnits();
    }

    function compute() {
      toggleSections();
      var r = MAR.region();
      var res = Calc.calcCommuteCost({
        mode: modeEl.value,
        daysWeek: MAR.val('days-week'),
        weeksYear: MAR.val('weeks-year'),
        distance: MAR.val('distance'),
        effUnit: effUnitEl.value,
        efficiency: MAR.val('efficiency'),
        fuelPrice: MAR.val('fuel-price'),
        parking: MAR.valOr('parking', 0),
        running: MAR.valOr('running', 0),
        fareType: fareTypeEl.value,
        fareDaily: MAR.valOr('fare-daily', 0),
        fareSeason: MAR.valOr('fare-season', 0),
        extras: MAR.valOr('extras', 0),
        minutes: MAR.valOr('minutes', 0),
        timeRate: MAR.valOr('time-rate', 0),
        fullTimeWeekHours: r.standardHours
      });

      var card = document.querySelector('.result-card');
      var actionBtns = [byId('btn-send-true-wage'), byId('btn-share-link')];

      if (!res.ok) {
        lastResult = null;
        MAR.setFieldError(errorEl, res.field, res.error, card, actionBtns);
        return;
      }
      MAR.setFieldError(errorEl, null, '', card, actionBtns);
      lastResult = res;

      MAR.setText('out-cash', MAR.money(res.cash));
      var lbl = byId('out-cash-label');
      MAR.clearEl(lbl);
      lbl.appendChild(document.createTextNode('a year in direct cash, across '));
      lbl.appendChild(MAR.createEl('strong', null, MAR.num(res.trips, 0)));
      lbl.appendChild(document.createTextNode(' round trips'));

      MAR.setText('out-per-day', MAR.money(res.cashPerTrip, true));
      MAR.setText('out-hours', MAR.num(res.annualHours, 0) + 'h');
      MAR.setText('out-weeks', MAR.num(res.workingWeeks, 1) + ' wks');
      MAR.setText('out-time-value', MAR.money(res.timeValue));

      // Breakdown table (safe DOM construction)
      var tbody = byId('breakdown');
      MAR.clearEl(tbody);
      for (var i = 0; i < res.items.length; i++) {
        var it = res.items[i];
        var text = it.label;
        if (it.detail) { text += ' (' + MAR.num(it.detail, 0) + ' ' + it.distUnit + ')'; }
        else if (it.trips) { text += ' (' + MAR.num(it.trips, 0) + ' return trips)'; }
        var tr = MAR.createEl('tr');
        tr.appendChild(MAR.createEl('td', null, text));
        tr.appendChild(MAR.createEl('td', null, MAR.money(it.amount)));
        tbody.appendChild(tr);
      }
      var totRow = MAR.createEl('tr');
      var td1 = MAR.createEl('td');
      td1.appendChild(MAR.createEl('strong', null, 'Total cash cost'));
      var td2 = MAR.createEl('td');
      td2.appendChild(MAR.createEl('strong', null, MAR.money(res.cash)));
      totRow.appendChild(td1);
      totRow.appendChild(td2);
      tbody.appendChild(totRow);

      // SVG Cash vs Time value bars
      MAR.renderComparisonBars(byId('commute-bars'), [
        { label: 'Direct cash cost / year', value: res.cash, display: MAR.money(res.cash), color: 'var(--bad)' },
        { label: 'Unpaid travel time valued at your rate', value: res.timeValue, display: MAR.money(res.timeValue), color: 'var(--seg-lunch)' }
      ]);

      var summary = 'You make ' + MAR.num(res.trips, 0) + ' round trips a year' +
        (res.mode === 'car' ? ', covering ' + MAR.num(res.annualDistance, 0) + ' ' + res.distUnit : '') +
        '. That is ' + MAR.money(res.cash) + ' in cash (' + MAR.money(res.cashPerTrip, true) + '/day) plus ' +
        MAR.num(res.annualHours, 0) + ' unpaid hours — equal to ' + MAR.num(res.workingWeeks, 1) + ' working weeks.';

      if (res.seasonVsDailyNote) {
        var s = res.seasonVsDailyNote;
        if (s.saving > 1) {
          summary += ' Your season ticket saves ' + MAR.money(s.saving) + '/yr vs buying daily (breakeven: ' + s.breakevenTrips + ' trips/yr).';
        } else if (s.saving < -1) {
          summary += ' Buying daily fares would be ' + MAR.money(Math.abs(s.saving)) + '/yr cheaper than this season ticket (you need ' + s.breakevenTrips + ' trips/yr to break even).';
        }
      }
      MAR.setText('out-summary', summary);
    }

    // Properly convert efficiency, fuel price, distance, and running cost so annual spend stays invariant!
    effUnitEl.addEventListener('change', function () {
      var nextUnit = effUnitEl.value;
      convertTouchedUnitFields(prevEffUnit, nextUnit);
      prevEffUnit = nextUnit;
      touched['eff-unit'] = true;
      paintUnits();
      compute();
    });

    form.addEventListener('input', function (ev) {
      if (ev.target && ev.target.id) { touched[ev.target.id] = true; }
      compute();
    });
    form.addEventListener('change', function (ev) {
      if (ev.target && ev.target.id && ev.target.id !== 'currency' && ev.target.id !== 'eff-unit') {
        touched[ev.target.id] = true;
      }
      compute();
    });
    form.addEventListener('submit', function (ev) { ev.preventDefault(); compute(); });

    document.addEventListener('mar:currency', function () {
      applyRegionDefaults(false, true);
      compute();
    });

    byId('btn-send-true-wage').addEventListener('click', function () {
      if (!lastResult) { return; }
      MAR.saveProfile({ commuteCostPerDay: lastResult.cashPerTrip });
      window.location.href = '/#v=3&c=' + encodeURIComponent(MAR.code) +
        '&ic=1&cc=' + encodeURIComponent(lastResult.cashPerTrip.toFixed(2)) +
        '&cd=' + encodeURIComponent(byId('days-week').value) +
        '&ww=' + encodeURIComponent(byId('weeks-year').value) +
        '&cm=' + encodeURIComponent(byId('minutes').value);
    });

    byId('btn-share-link').addEventListener('click', function () {
      var payload = { c: MAR.code };
      var ids = ['mode', 'days-week', 'weeks-year', 'distance', 'eff-unit', 'efficiency', 'fuel-price', 'parking', 'running', 'fare-type', 'fare-daily', 'fare-season', 'extras', 'minutes', 'time-rate'];
      for (var k = 0; k < ids.length; k++) { payload[ids[k]] = byId(ids[k]).value; }
      MAR.shareHashState(payload, toastEl);
    });

    hydrateHash();
    compute();
  });
}());

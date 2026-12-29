/* My Actual Rate v3.0 — pure calculation, validation, and URL-state engine.
 * Zero dependencies. Runs identically in browsers (window.MARCalc) and Node tests. */

(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.MARCalc = api;
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var LITRES_PER_UK_GALLON = 4.54609;
  var LITRES_PER_US_GALLON = 3.785411784;
  var KM_PER_MILE = 1.609344;
  var UK_STATUTORY_HOLIDAY_WEEKS = 5.6;
  var UK_STATUTORY_HOLIDAY_CAP_DAYS = 28;
  var MAX_MONEY = 1e12;

  var REGIONS = {
    GBP: {
      code: 'GBP', symbol: '£', name: 'British Pound', locale: 'en-GB', regionLabel: 'UK',
      standardHours: 37.5, workedWeeks: 46, defaultHourly: 15.00, defaultSalary: 32000,
      defaultCommuteMins: 58, commuteSource: 'ONS England time-travel trend (~58 min round trip)',
      defaultCommuteCostDay: 8, defaultEffUnit: 'mpg-uk', defaultEfficiency: 45,
      fuelUnit: 'litre', fuelPrice: 1.42, distanceUnit: 'miles', defaultOneWayDistance: 12,
      defaultFareDaily: 9.60, defaultFareSeason: 1800, defaultRunningCost: 0.12,
      defaultInflation: 3.0, defaultTaxRate: 22,
      taxLabel: 'Income Tax, National Insurance & pension',
      defaultHolidayWeeks: 5.6, holidayCapDays: 28,
      holidayNote: 'UK statutory minimum is 5.6 weeks (capped at 28 days).',
      scalePrices: [4, 15, 50, 100, 500, 1000, 5000]
    },
    USD: {
      code: 'USD', symbol: '$', name: 'US Dollar', locale: 'en-US', regionLabel: 'US',
      standardHours: 40, workedWeeks: 50, defaultHourly: 25.00, defaultSalary: 60000,
      defaultCommuteMins: 54, commuteSource: 'US Census Bureau ACS (~54 min round trip)',
      defaultCommuteCostDay: 10, defaultEffUnit: 'mpg-us', defaultEfficiency: 30,
      fuelUnit: 'US gallon', fuelPrice: 3.25, distanceUnit: 'miles', defaultOneWayDistance: 14,
      defaultFareDaily: 8.50, defaultFareSeason: 1600, defaultRunningCost: 0.18,
      defaultInflation: 2.8, defaultTaxRate: 24,
      taxLabel: 'Federal & state tax, FICA & retirement',
      defaultHolidayWeeks: 2.0, holidayCapDays: null,
      holidayNote: 'The US has no federal statutory paid leave; enter your contract allowance.',
      scalePrices: [5, 20, 60, 150, 600, 1500, 6000]
    },
    EUR: {
      code: 'EUR', symbol: '€', name: 'Euro', locale: 'en-IE', regionLabel: 'Eurozone',
      standardHours: 38, workedWeeks: 46, defaultHourly: 18.00, defaultSalary: 38000,
      defaultCommuteMins: 50, commuteSource: 'Eurostat commuting survey (~50 min round trip)',
      defaultCommuteCostDay: 8, defaultEffUnit: 'l100', defaultEfficiency: 6.5,
      fuelUnit: 'litre', fuelPrice: 1.72, distanceUnit: 'km', defaultOneWayDistance: 18,
      defaultFareDaily: 7.50, defaultFareSeason: 1200, defaultRunningCost: 0.10,
      defaultInflation: 2.5, defaultTaxRate: 28,
      taxLabel: 'Income tax & social security contributions',
      defaultHolidayWeeks: 4.0, holidayCapDays: null,
      holidayNote: 'EU Working Time Directive sets a minimum of 4 weeks paid leave (national rules vary).',
      scalePrices: [4, 15, 50, 120, 500, 1200, 5000]
    },
    CAD: {
      code: 'CAD', symbol: 'C$', name: 'Canadian Dollar', locale: 'en-CA', regionLabel: 'Canada',
      standardHours: 40, workedWeeks: 49, defaultHourly: 26.00, defaultSalary: 62000,
      defaultCommuteMins: 52, commuteSource: 'Statistics Canada (~52 min round trip)',
      defaultCommuteCostDay: 12, defaultEffUnit: 'l100', defaultEfficiency: 8.2,
      fuelUnit: 'litre', fuelPrice: 1.55, distanceUnit: 'km', defaultOneWayDistance: 18,
      defaultFareDaily: 8.00, defaultFareSeason: 1650, defaultRunningCost: 0.14,
      defaultInflation: 2.5, defaultTaxRate: 25,
      taxLabel: 'Federal & provincial tax, CPP & EI',
      defaultHolidayWeeks: 2.0, holidayCapDays: null,
      holidayNote: 'Most Canadian provinces start at 2 weeks paid vacation; enter your own allowance.',
      scalePrices: [5, 20, 65, 150, 650, 1500, 6500]
    },
    AUD: {
      code: 'AUD', symbol: 'A$', name: 'Australian Dollar', locale: 'en-AU', regionLabel: 'Australia',
      standardHours: 38, workedWeeks: 47, defaultHourly: 32.00, defaultSalary: 72000,
      defaultCommuteMins: 64, commuteSource: 'HILDA / ABS average (~64 min round trip)',
      defaultCommuteCostDay: 14, defaultEffUnit: 'l100', defaultEfficiency: 8.0,
      fuelUnit: 'litre', fuelPrice: 1.85, distanceUnit: 'km', defaultOneWayDistance: 20,
      defaultFareDaily: 10.00, defaultFareSeason: 2100, defaultRunningCost: 0.15,
      defaultInflation: 3.0, defaultTaxRate: 24,
      taxLabel: 'Income tax & Medicare levy',
      defaultHolidayWeeks: 4.0, holidayCapDays: null,
      holidayNote: 'Australian full-time workers generally receive 4 weeks annual leave under the NES.',
      scalePrices: [6, 25, 80, 200, 800, 2000, 8000]
    },
    NZD: {
      code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar', locale: 'en-NZ', regionLabel: 'New Zealand',
      standardHours: 40, workedWeeks: 47, defaultHourly: 28.00, defaultSalary: 65000,
      defaultCommuteMins: 50, commuteSource: 'Stats NZ (~50 min round trip)',
      defaultCommuteCostDay: 12, defaultEffUnit: 'l100', defaultEfficiency: 8.0,
      fuelUnit: 'litre', fuelPrice: 2.65, distanceUnit: 'km', defaultOneWayDistance: 16,
      defaultFareDaily: 9.00, defaultFareSeason: 1900, defaultRunningCost: 0.15,
      defaultInflation: 2.8, defaultTaxRate: 23,
      taxLabel: 'PAYE tax, ACC & KiwiSaver',
      defaultHolidayWeeks: 4.0, holidayCapDays: null,
      holidayNote: 'New Zealand statutory annual leave is 4 weeks per year.',
      scalePrices: [6, 25, 75, 200, 750, 2000, 7500]
    },
    INR: {
      code: 'INR', symbol: '₹', name: 'Indian Rupee', locale: 'en-IN', regionLabel: 'India',
      standardHours: 40, workedWeeks: 48, defaultHourly: 450, defaultSalary: 950000,
      defaultCommuteMins: 70, commuteSource: 'Major metro average (~70 min round trip)',
      defaultCommuteCostDay: 250, defaultEffUnit: 'l100', defaultEfficiency: 6.0,
      fuelUnit: 'litre', fuelPrice: 105, distanceUnit: 'km', defaultOneWayDistance: 15,
      defaultFareDaily: 120, defaultFareSeason: 24000, defaultRunningCost: 5,
      defaultInflation: 5.0, defaultTaxRate: 15,
      taxLabel: 'Income tax, cess & Provident Fund',
      defaultHolidayWeeks: 3.0, holidayCapDays: null,
      holidayNote: 'Paid leave varies by state Shops & Establishments rules and contract.',
      scalePrices: [150, 500, 2000, 5000, 20000, 50000, 200000]
    }
  };

  function hasRegion(code) {
    return typeof code === 'string' && Object.prototype.hasOwnProperty.call(REGIONS, code);
  }

  function getRegion(code) {
    return hasRegion(code) ? REGIONS[code] : REGIONS.GBP;
  }

  function isValidNum(n) {
    return typeof n === 'number' && isFinite(n);
  }

  /** Substitute fallback ONLY for undefined/null, never masking NaN from invalid user input. */
  function optNum(val, fallback) {
    return (val === undefined || val === null) ? fallback : val;
  }

  function allFinite(arr) {
    for (var i = 0; i < arr.length; i++) {
      if (typeof arr[i] !== 'number' || !isFinite(arr[i])) { return false; }
    }
    return true;
  }

  /** Format currency cleanly, preserving negative sign (−) rather than swallowing losses. */
  function formatMoney(value, currencyCode, forceDecimals) {
    if (!isValidNum(value)) { return '—'; }
    var r = getRegion(currencyCode);
    var neg = value < -1e-9;
    var abs = Math.abs(value);
    var dp = (forceDecimals || (abs < 100 && r.code !== 'INR')) ? 2 : 0;
    if (r.code === 'INR' && forceDecimals && abs < 1000) { dp = 2; }
    var formatted = abs.toLocaleString(r.locale, {
      minimumFractionDigits: dp,
      maximumFractionDigits: dp
    });
    return (neg ? '−' : '') + r.symbol + formatted;
  }

  function formatSignedMoney(value, currencyCode, forceDecimals) {
    if (!isValidNum(value)) { return '—'; }
    if (Math.abs(value) < 1e-9) { return formatMoney(0, currencyCode, forceDecimals); }
    return (value > 0 ? '+' : '') + formatMoney(value, currencyCode, forceDecimals);
  }

  function formatNum(value, currencyCode, dp) {
    if (!isValidNum(value)) { return '—'; }
    var r = getRegion(currencyCode);
    dp = dp == null ? 1 : dp;
    var neg = value < -1e-9;
    var abs = Math.abs(value);
    return (neg ? '−' : '') + abs.toLocaleString(r.locale, {
      minimumFractionDigits: dp,
      maximumFractionDigits: dp
    });
  }

  function formatTrimmed(value, maxDp) {
    if (!isValidNum(value)) { return '—'; }
    maxDp = maxDp == null ? 2 : maxDp;
    return Number(value.toFixed(maxDp)).toString();
  }

  function formatHoursMins(totalHours) {
    if (!isValidNum(totalHours) || totalHours < 0) { return '—'; }
    var mins = Math.round(totalHours * 60);
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    if (h === 0) { return m + 'm'; }
    if (m === 0) { return h + 'h'; }
    return h + 'h ' + m + 'm';
  }

  /** Fuel & distance unit conversions that keep annual cost invariant across unit switches. */
  function convertFuelEfficiency(value, fromUnit, toUnit) {
    if (!isValidNum(value) || value <= 0) { return value; }
    if (fromUnit === toUnit) { return value; }
    var l100;
    if (fromUnit === 'l100') {
      l100 = value;
    } else if (fromUnit === 'mpg-uk') {
      l100 = (100 * LITRES_PER_UK_GALLON) / (value * KM_PER_MILE);
    } else {
      l100 = (100 * LITRES_PER_US_GALLON) / (value * KM_PER_MILE);
    }
    if (toUnit === 'l100') { return Number(l100.toFixed(2)); }
    if (toUnit === 'mpg-uk') {
      return Number(((100 * LITRES_PER_UK_GALLON) / (l100 * KM_PER_MILE)).toFixed(2));
    }
    return Number(((100 * LITRES_PER_US_GALLON) / (l100 * KM_PER_MILE)).toFixed(2));
  }

  function convertFuelPrice(price, fromUnit, toUnit) {
    if (!isValidNum(price) || price < 0) { return price; }
    var fromGal = fromUnit === 'mpg-us';
    var toGal = toUnit === 'mpg-us';
    if (fromGal === toGal) { return price; }
    return Number((toGal ? price * LITRES_PER_US_GALLON : price / LITRES_PER_US_GALLON).toFixed(2));
  }

  function convertDistance(value, fromMetric, toMetric) {
    if (!isValidNum(value) || value < 0) { return value; }
    if (fromMetric === toMetric) { return value; }
    return Number((toMetric ? value * KM_PER_MILE : value / KM_PER_MILE).toFixed(2));
  }

  function convertRunningCost(costPerDist, fromMetric, toMetric) {
    if (!isValidNum(costPerDist) || costPerDist < 0) { return costPerDist; }
    if (fromMetric === toMetric) { return costPerDist; }
    // Cost per km = cost per mile / KM_PER_MILE
    return Number((toMetric ? costPerDist / KM_PER_MILE : costPerDist * KM_PER_MILE).toFixed(3));
  }

  /**
   * 1. TRUE HOURLY WAGE CALCULATOR
   * Denominator convention (explicitly documented):
   *   annualDenominatorHours = (paidHoursWeek * paidWeeksYear) + (unpaidHoursPerWorkedWeek * workedWeeksYear)
   * Paid holiday stays in the base paid-hours anchor so Contract Rate === Time-Adjusted Rate when unpaid = 0,
   * while commuting, breaks, and prep are ONLY accrued on workedWeeksYear (never during holiday weeks).
   */
  function calcTrueWage(input) {
    var payType = input.payType === 'annual' ? 'annual' : 'hourly';
    var paidHoursWeek = input.paidHoursWeek;
    var workDaysWeek = input.workDaysWeek;
    var commuteDaysWeek = input.commuteDaysWeek;
    var paidWeeksYear = input.paidWeeksYear;
    var workedWeeksYear = optNum(input.workedWeeksYear, paidWeeksYear);
    var commuteMins = optNum(input.commuteMins, 0);
    var lunchMins = optNum(input.lunchMins, 0);
    var prepMins = optNum(input.prepMins, 0);
    var extraUnpaidHoursWeek = optNum(input.extraUnpaidHoursWeek, 0);
    var includeCosts = Boolean(input.includeCosts);
    var commuteCostPerDay = includeCosts ? optNum(input.commuteCostPerDay, 0) : 0;
    var otherWorkCostAnnual = includeCosts ? optNum(input.otherWorkCostAnnual, 0) : 0;
    var includeTax = Boolean(input.includeTax);
    var taxRatePct = includeTax ? optNum(input.taxRatePct, 0) : 0;

    if (!isValidNum(paidHoursWeek) || paidHoursWeek <= 0 || paidHoursWeek > 168) {
      return { ok: false, field: 'hours-week', error: 'Enter paid hours per week between 0.5 and 168.' };
    }
    if (!isValidNum(workDaysWeek) || workDaysWeek <= 0 || workDaysWeek > 7) {
      return { ok: false, field: 'work-days', error: 'Enter working days per week between 0.5 and 7.' };
    }
    if (!isValidNum(commuteDaysWeek) || commuteDaysWeek < 0 || commuteDaysWeek > 7) {
      return { ok: false, field: 'commute-days', error: 'Commute days must be between 0 (fully remote) and 7.' };
    }
    if (commuteDaysWeek > workDaysWeek + 1e-9) {
      return { ok: false, field: 'commute-days', error: 'Commute days cannot exceed working days per week.' };
    }
    if (!isValidNum(paidWeeksYear) || paidWeeksYear <= 0 || paidWeeksYear > 52) {
      return { ok: false, field: 'paid-weeks', error: 'Paid weeks per year must be between 1 and 52.' };
    }
    if (!isValidNum(workedWeeksYear) || workedWeeksYear <= 0 || workedWeeksYear > 52) {
      return { ok: false, field: 'worked-weeks', error: 'Worked weeks per year must be between 1 and 52.' };
    }
    if (workedWeeksYear > paidWeeksYear + 1e-9) {
      return { ok: false, field: 'worked-weeks', error: 'Worked weeks per year cannot exceed paid weeks per year.' };
    }
    if (!isValidNum(commuteMins) || commuteMins < 0 || commuteMins > 720) {
      return { ok: false, field: 'commute', error: 'Daily round-trip commute must be between 0 and 720 minutes.' };
    }
    if (!isValidNum(lunchMins) || lunchMins < 0 || lunchMins > 360) {
      return { ok: false, field: 'lunch', error: 'Unpaid break must be between 0 and 360 minutes per day.' };
    }
    if (!isValidNum(prepMins) || prepMins < 0 || prepMins > 360) {
      return { ok: false, field: 'prep', error: 'Getting-ready time must be between 0 and 360 minutes per day.' };
    }
    if (!isValidNum(extraUnpaidHoursWeek) || extraUnpaidHoursWeek < 0 || extraUnpaidHoursWeek > 80) {
      return { ok: false, field: 'unpaid-ot', error: 'Unpaid overtime must be between 0 and 80 hours per week.' };
    }
    if (!isValidNum(commuteCostPerDay) || commuteCostPerDay < 0 || commuteCostPerDay > MAX_MONEY) {
      return { ok: false, field: 'commute-cost-day', error: 'Enter a valid non-negative daily commute cost.' };
    }
    if (!isValidNum(otherWorkCostAnnual) || otherWorkCostAnnual < 0 || otherWorkCostAnnual > MAX_MONEY) {
      return { ok: false, field: 'other-cost-year', error: 'Enter a valid non-negative annual work cost.' };
    }
    if (!isValidNum(taxRatePct) || taxRatePct < 0 || taxRatePct >= 90) {
      return { ok: false, field: 'tax-rate', error: 'Effective tax & deduction rate must be between 0% and 89%.' };
    }

    var statedHourly, annualGross;
    if (payType === 'annual') {
      if (!isValidNum(input.annualSalary) || input.annualSalary <= 0 || input.annualSalary > MAX_MONEY) {
        return { ok: false, field: 'annual-salary', error: 'Enter a valid annual gross salary.' };
      }
      annualGross = input.annualSalary;
      statedHourly = annualGross / (paidHoursWeek * paidWeeksYear);
    } else {
      if (!isValidNum(input.hourlyRate) || input.hourlyRate <= 0 || input.hourlyRate > MAX_MONEY / 10000) {
        return { ok: false, field: 'hourly-rate', error: 'Enter a valid stated hourly rate.' };
      }
      statedHourly = input.hourlyRate;
      annualGross = statedHourly * paidHoursWeek * paidWeeksYear;
    }

    var commuteHoursWeek = (commuteMins * commuteDaysWeek) / 60;
    var lunchHoursWeek = (lunchMins * workDaysWeek) / 60;
    var prepHoursWeek = (prepMins * workDaysWeek) / 60;
    var unpaidHoursWeek = commuteHoursWeek + lunchHoursWeek + prepHoursWeek + extraUnpaidHoursWeek;
    var totalHoursWorkedWeek = paidHoursWeek + unpaidHoursWeek;

    if (totalHoursWorkedWeek > 168) {
      return { ok: false, field: 'hours-week', error: 'Combined paid and unpaid hours exceed 168 hours in a week.' };
    }

    var annualPaidWorkedHours = paidHoursWeek * workedWeeksYear;
    var annualContractedPaidHours = paidHoursWeek * paidWeeksYear;
    var annualCommuteHours = commuteHoursWeek * workedWeeksYear;
    var annualLunchHours = lunchHoursWeek * workedWeeksYear;
    var annualPrepHours = prepHoursWeek * workedWeeksYear;
    var annualExtraUnpaidHours = extraUnpaidHoursWeek * workedWeeksYear;
    var annualUnpaidHours = unpaidHoursWeek * workedWeeksYear;

    var annualTotalDenominatorHours = annualContractedPaidHours + annualUnpaidHours;
    var timeAdjustedRate = annualGross / annualTotalDenominatorHours;

    var annualCommuteTrips = commuteDaysWeek * workedWeeksYear;
    var annualCommuteCash = commuteCostPerDay * annualCommuteTrips;
    var annualTotalCashCost = annualCommuteCash + otherWorkCostAnnual;

    var costAdjustedAnnual = annualGross - annualTotalCashCost;
    var costAdjustedRate = costAdjustedAnnual / annualTotalDenominatorHours;

    var annualTax = includeTax ? annualGross * (taxRatePct / 100) : 0;
    var annualNetBeforeCosts = annualGross - annualTax;
    var annualNetAfterCosts = annualNetBeforeCosts - annualTotalCashCost;
    var takeHomeActualRate = annualNetAfterCosts / annualTotalDenominatorHours;

    var headlineRate = includeTax
      ? takeHomeActualRate
      : (includeCosts && annualTotalCashCost > 0 ? costAdjustedRate : timeAdjustedRate);

    var gapPct = statedHourly > 0 ? (1 - headlineRate / statedHourly) * 100 : 0;
    var timeGapPct = statedHourly > 0 ? (1 - timeAdjustedRate / statedHourly) * 100 : 0;
    var valueOfUnpaidTime = annualUnpaidHours * statedHourly;
    var extraWorkingWeeks = paidHoursWeek > 0 ? annualUnpaidHours / paidHoursWeek : 0;

    if (!allFinite([statedHourly, annualGross, timeAdjustedRate, costAdjustedRate, takeHomeActualRate, headlineRate, gapPct, valueOfUnpaidTime])) {
      return { ok: false, field: payType === 'annual' ? 'annual-salary' : 'hourly-rate', error: 'Values are too large to calculate accurately.' };
    }

    return {
      ok: true,
      payType: payType,
      statedHourly: statedHourly,
      annualGross: annualGross,
      timeAdjustedRate: timeAdjustedRate,
      costAdjustedRate: costAdjustedRate,
      takeHomeActualRate: takeHomeActualRate,
      headlineRate: headlineRate,
      includeCosts: includeCosts,
      includeTax: includeTax,
      taxRatePct: taxRatePct,
      gapPct: gapPct,
      timeGapPct: timeGapPct,
      paidHoursWeek: paidHoursWeek,
      commuteHoursWeek: commuteHoursWeek,
      lunchHoursWeek: lunchHoursWeek,
      prepHoursWeek: prepHoursWeek,
      extraUnpaidHoursWeek: extraUnpaidHoursWeek,
      unpaidHoursWeek: unpaidHoursWeek,
      totalHoursWorkedWeek: totalHoursWorkedWeek,
      paidWeeksYear: paidWeeksYear,
      workedWeeksYear: workedWeeksYear,
      workDaysWeek: workDaysWeek,
      commuteDaysWeek: commuteDaysWeek,
      annualContractedPaidHours: annualContractedPaidHours,
      annualPaidWorkedHours: annualPaidWorkedHours,
      annualCommuteHours: annualCommuteHours,
      annualLunchHours: annualLunchHours,
      annualPrepHours: annualPrepHours,
      annualExtraUnpaidHours: annualExtraUnpaidHours,
      annualUnpaidHours: annualUnpaidHours,
      annualTotalDenominatorHours: annualTotalDenominatorHours,
      annualCommuteTrips: annualCommuteTrips,
      annualCommuteCash: annualCommuteCash,
      otherWorkCostAnnual: otherWorkCostAnnual,
      annualTotalCashCost: annualTotalCashCost,
      annualTax: annualTax,
      annualNetBeforeCosts: annualNetBeforeCosts,
      annualNetAfterCosts: annualNetAfterCosts,
      valueOfUnpaidTime: valueOfUnpaidTime,
      extraWorkingWeeks: extraWorkingWeeks
    };
  }

  /**
   * 2. JOB OFFER / WFH COMPARISON CALCULATOR
   */
  function calcComparison(jobAInput, jobBInput) {
    var a = calcTrueWage(jobAInput);
    if (!a.ok) { return { ok: false, side: 'A', field: a.field, error: 'Option A: ' + a.error }; }
    var b = calcTrueWage(jobBInput);
    if (!b.ok) { return { ok: false, side: 'B', field: b.field, error: 'Option B: ' + b.error }; }

    var rateDiff = b.headlineRate - a.headlineRate;
    var rateDiffPct = a.headlineRate !== 0 ? (rateDiff / Math.abs(a.headlineRate)) * 100 : 0;
    var annualGrossDiff = b.annualGross - a.annualGross;
    var annualNetDiff = (b.includeTax ? b.annualNetAfterCosts : (b.annualGross - b.annualTotalCashCost)) -
                        (a.includeTax ? a.annualNetAfterCosts : (a.annualGross - a.annualTotalCashCost));
    var annualHoursDiff = b.annualUnpaidHours - a.annualUnpaidHours;
    var totalHoursDiff = b.annualTotalDenominatorHours - a.annualTotalDenominatorHours;
    var cashCostDiff = b.annualTotalCashCost - a.annualTotalCashCost;

    var winner = Math.abs(rateDiff) < 0.005 ? 'tie' : (rateDiff > 0 ? 'B' : 'A');

    return {
      ok: true,
      a: a,
      b: b,
      winner: winner,
      rateDiff: rateDiff,
      rateDiffPct: rateDiffPct,
      annualGrossDiff: annualGrossDiff,
      annualNetDiff: annualNetDiff,
      annualHoursDiff: annualHoursDiff,
      totalHoursDiff: totalHoursDiff,
      cashCostDiff: cashCostDiff
    };
  }

  /**
   * 3. HOURLY <-> SALARY CALCULATOR
   */
  function calcHourlySalary(input) {
    var direction = input.direction === 'annual' ? 'annual' : 'hourly';
    var hoursWeek = input.hoursWeek;
    var daysWeek = input.daysWeek;
    var weeksYear = input.weeksYear;

    if (!isValidNum(hoursWeek) || hoursWeek <= 0 || hoursWeek > 168) {
      return { ok: false, field: 'hours-week', error: 'Enter weekly hours between 0.5 and 168.' };
    }
    if (!isValidNum(daysWeek) || daysWeek <= 0 || daysWeek > 7) {
      return { ok: false, field: 'days-week', error: 'Enter working days per week between 0.5 and 7.' };
    }
    if (!isValidNum(weeksYear) || weeksYear <= 0 || weeksYear > 52) {
      return { ok: false, field: 'weeks-year', error: 'Enter paid weeks per year between 1 and 52.' };
    }

    var annualHours = hoursWeek * weeksYear;
    var hourly, annual;
    if (direction === 'annual') {
      if (!isValidNum(input.annualSalary) || input.annualSalary <= 0 || input.annualSalary > MAX_MONEY) {
        return { ok: false, field: 'annual-salary', error: 'Enter a valid annual salary above 0.' };
      }
      annual = input.annualSalary;
      hourly = annual / annualHours;
    } else {
      if (!isValidNum(input.hourlyRate) || input.hourlyRate <= 0 || input.hourlyRate > MAX_MONEY / 10000) {
        return { ok: false, field: 'hourly-rate', error: 'Enter a valid hourly rate above 0.' };
      }
      hourly = input.hourlyRate;
      annual = hourly * annualHours;
    }

    var hoursPerDay = hoursWeek / daysWeek;
    var daily = hourly * hoursPerDay;
    var weekly = hourly * hoursWeek;
    var monthly = annual / 12;

    if (!allFinite([hourly, daily, weekly, monthly, annual])) {
      return { ok: false, field: direction === 'annual' ? 'annual-salary' : 'hourly-rate', error: 'Values are too large to calculate.' };
    }

    return {
      ok: true, direction: direction,
      hourly: hourly, daily: daily, weekly: weekly, monthly: monthly, annual: annual,
      hoursPerDay: hoursPerDay, hoursWeek: hoursWeek,
      monthlyHours: annualHours / 12, annualHours: annualHours,
      daysWeek: daysWeek, weeksYear: weeksYear
    };
  }

  /**
   * 4. PRO RATA SALARY & HOLIDAY CALCULATOR
   */
  function calcProRata(input) {
    var fteSalary = input.fteSalary;
    var fteHours = input.fteHours;
    var myHours = input.myHours;
    var myDays = input.myDays;
    var myWeeks = input.myWeeks;
    var holidayWeeks = optNum(input.holidayWeeks, UK_STATUTORY_HOLIDAY_WEEKS);
    var capAt28 = Boolean(input.capAt28);

    if (!isValidNum(fteSalary) || fteSalary <= 0 || fteSalary > MAX_MONEY) {
      return { ok: false, field: 'fte-salary', error: 'Enter the full-time salary advertised.' };
    }
    if (!isValidNum(fteHours) || fteHours <= 0 || fteHours > 100) {
      return { ok: false, field: 'fte-hours', error: 'Enter full-time weekly hours between 1 and 100.' };
    }
    if (!isValidNum(myHours) || myHours <= 0 || myHours > 100) {
      return { ok: false, field: 'my-hours', error: 'Enter your weekly hours between 0.5 and 100.' };
    }
    if (myHours > fteHours + 1e-9) {
      return { ok: false, field: 'my-hours', error: 'Your hours exceed the full-time hours, so the role is not pro rata.' };
    }
    if (!isValidNum(myDays) || myDays <= 0 || myDays > 7) {
      return { ok: false, field: 'my-days', error: 'Enter your working days per week between 0.5 and 7.' };
    }
    if (!isValidNum(myWeeks) || myWeeks <= 0 || myWeeks > 52) {
      return { ok: false, field: 'my-weeks', error: 'Paid weeks per year must be between 1 and 52.' };
    }
    if (!isValidNum(holidayWeeks) || holidayWeeks < 0 || holidayWeeks > 20) {
      return { ok: false, field: 'holiday-weeks', error: 'Full-time holiday entitlement must be between 0 and 20 weeks.' };
    }

    var hoursFraction = myHours / fteHours;
    var weeksFraction = myWeeks / 52;
    var fraction = hoursFraction * weeksFraction;

    var mySalary = fteSalary * fraction;
    var hourly = fteSalary / (fteHours * 52);
    var fteWeekly = hourly * fteHours;
    var myWeekly = hourly * myHours;

    var rawHolidayDays = holidayWeeks * myDays * weeksFraction;
    var maxCap = capAt28 ? UK_STATUTORY_HOLIDAY_CAP_DAYS * weeksFraction : Infinity;
    var holidayDays = Math.min(rawHolidayDays, maxCap);
    var wasCapped = capAt28 && rawHolidayDays > maxCap + 1e-9;
    var hoursPerDay = myHours / myDays;
    var holidayHours = holidayDays * hoursPerDay;

    return {
      ok: true,
      fteSalary: fteSalary, mySalary: mySalary,
      fteMonthly: fteSalary / 12, myMonthly: mySalary / 12,
      fteWeekly: fteWeekly, myWeekly: myWeekly, hourly: hourly,
      hoursFraction: hoursFraction, weeksFraction: weeksFraction, fraction: fraction,
      holidayWeeks: holidayWeeks, rawHolidayDays: rawHolidayDays,
      holidayDays: holidayDays, holidayHours: holidayHours, wasCapped: wasCapped,
      myDays: myDays, myWeeks: myWeeks
    };
  }

  /**
   * 5. OVERTIME PAY CALCULATOR
   */
  function calcOvertime(input) {
    var rate = input.rate;
    var normalHours = optNum(input.normalHours, 0);
    var otHours = optNum(input.otHours, 0);
    var mult = input.mult;
    var weeks = optNum(input.weeks, 0);

    if (!isValidNum(rate) || rate <= 0 || rate > MAX_MONEY / 10000) {
      return { ok: false, field: 'rate', error: 'Enter a valid normal hourly rate.' };
    }
    if (!isValidNum(normalHours) || normalHours < 0 || normalHours > 168) {
      return { ok: false, field: 'normal-hours', error: 'Normal weekly hours must be between 0 and 168.' };
    }
    if (!isValidNum(otHours) || otHours < 0 || otHours > 168) {
      return { ok: false, field: 'ot-hours', error: 'Overtime hours must be between 0 and 168.' };
    }
    if (normalHours + otHours <= 0) {
      return { ok: false, field: 'ot-hours', error: 'Enter at least some normal or overtime hours.' };
    }
    if (normalHours + otHours > 168) {
      return { ok: false, field: 'ot-hours', error: 'Total weekly hours cannot exceed 168.' };
    }
    if (!isValidNum(mult) || mult <= 0 || mult > 10) {
      return { ok: false, field: 'ot-custom', error: 'Overtime multiplier must be between 0.1× and 10×.' };
    }
    if (!isValidNum(weeks) || weeks < 0 || weeks > 52) {
      return { ok: false, field: 'ot-weeks', error: 'Weeks per year must be between 0 and 52.' };
    }

    var otRate = rate * mult;
    var basePay = rate * normalHours;
    var otPay = otRate * otHours;
    var totalPay = basePay + otPay;
    var totalHours = normalHours + otHours;
    var effectiveRate = totalPay / totalHours;
    var annualExtra = otPay * weeks;

    return {
      ok: true, rate: rate, normalHours: normalHours, otHours: otHours, mult: mult, weeks: weeks,
      otRate: otRate, basePay: basePay, otPay: otPay, totalPay: totalPay,
      totalHours: totalHours, effectiveRate: effectiveRate, annualExtra: annualExtra
    };
  }

  /**
   * 6. COMMUTE COST CALCULATOR
   * Allows 0 travel days cleanly for remote comparisons.
   */
  function calcCommuteCost(input) {
    var mode = input.mode === 'transport' ? 'transport' : 'car';
    var daysWeek = input.daysWeek;
    var weeksYear = input.weeksYear;
    var minutes = optNum(input.minutes, 0);
    var timeRate = optNum(input.timeRate, 0);
    var fullTimeWeekHours = optNum(input.fullTimeWeekHours, 37.5);

    if (!isValidNum(daysWeek) || daysWeek < 0 || daysWeek > 7) {
      return { ok: false, field: 'days-week', error: 'Enter commute days per week between 0 (remote) and 7.' };
    }
    if (!isValidNum(weeksYear) || weeksYear <= 0 || weeksYear > 52) {
      return { ok: false, field: 'weeks-year', error: 'Enter worked weeks per year between 1 and 52.' };
    }
    if (!isValidNum(minutes) || minutes < 0 || minutes > 720) {
      return { ok: false, field: 'minutes', error: 'Round-trip minutes must be between 0 and 720.' };
    }
    if (!isValidNum(timeRate) || timeRate < 0 || timeRate > MAX_MONEY / 10000) {
      return { ok: false, field: 'time-rate', error: 'Enter a valid non-negative hourly time value.' };
    }

    var trips = daysWeek * weeksYear;
    var items = [];
    var cash = 0;
    var annualDistance = 0;
    var distUnit = 'miles';
    var seasonVsDailyNote = null;

    if (mode === 'car') {
      var oneWay = input.distance;
      var effUnit = input.effUnit || 'mpg-uk';
      var efficiency = input.efficiency;
      var fuelPrice = input.fuelPrice;
      var parking = optNum(input.parking, 0);
      var running = optNum(input.running, 0);

      if (!isValidNum(oneWay) || oneWay < 0 || oneWay > 5000) {
        return { ok: false, field: 'distance', error: 'Enter a valid one-way distance.' };
      }
      if (!isValidNum(efficiency) || efficiency <= 0 || efficiency > 1000) {
        return { ok: false, field: 'efficiency', error: 'Enter your vehicle fuel efficiency above 0.' };
      }
      if (!isValidNum(fuelPrice) || fuelPrice < 0 || fuelPrice > MAX_MONEY) {
        return { ok: false, field: 'fuel-price', error: 'Enter a fuel price of 0 or more.' };
      }
      if (!isValidNum(parking) || parking < 0 || parking > MAX_MONEY) {
        return { ok: false, field: 'parking', error: 'Parking cost cannot be negative.' };
      }
      if (!isValidNum(running) || running < 0 || running > MAX_MONEY) {
        return { ok: false, field: 'running', error: 'Running cost cannot be negative.' };
      }

      annualDistance = oneWay * 2 * trips;
      distUnit = effUnit === 'l100' ? 'km' : 'miles';
      var fuelCost;
      if (effUnit === 'l100') {
        fuelCost = (annualDistance / 100) * efficiency * fuelPrice;
      } else if (effUnit === 'mpg-us') {
        fuelCost = (annualDistance / efficiency) * fuelPrice;
      } else {
        fuelCost = (annualDistance / efficiency) * LITRES_PER_UK_GALLON * fuelPrice;
      }
      cash += fuelCost;
      items.push({ label: 'Fuel', detail: annualDistance, distUnit: distUnit, amount: fuelCost });

      var parkingYear = parking * trips;
      if (parkingYear > 0) {
        cash += parkingYear;
        items.push({ label: 'Parking & tolls', amount: parkingYear });
      }
      var runningYear = running * annualDistance;
      if (runningYear > 0) {
        cash += runningYear;
        items.push({ label: 'Wear, tyres & servicing', amount: runningYear });
      }
    } else {
      var fareType = input.fareType === 'season' ? 'season' : 'daily';
      var extras = optNum(input.extras, 0);
      if (!isValidNum(extras) || extras < 0 || extras > MAX_MONEY) {
        return { ok: false, field: 'extras', error: 'Other travel costs cannot be negative.' };
      }

      var fares;
      if (fareType === 'season') {
        fares = input.fareSeason;
        if (!isValidNum(fares) || fares < 0 || fares > MAX_MONEY) {
          return { ok: false, field: 'fare-season', error: 'Enter your annual season ticket price.' };
        }
        items.push({ label: 'Season ticket', amount: fares });
        if (isValidNum(input.fareDaily) && input.fareDaily > 0) {
          var dailyEquivalent = input.fareDaily * trips;
          seasonVsDailyNote = {
            season: fares,
            dailyTotal: dailyEquivalent,
            saving: dailyEquivalent - fares,
            breakevenTrips: Math.ceil(fares / input.fareDaily)
          };
        }
      } else {
        var daily = input.fareDaily;
        if (!isValidNum(daily) || daily < 0 || daily > MAX_MONEY) {
          return { ok: false, field: 'fare-daily', error: 'Enter your daily return fare.' };
        }
        fares = daily * trips;
        items.push({ label: 'Return fares', trips: trips, amount: fares });
      }
      cash += fares;

      var extrasYear = extras * trips;
      if (extrasYear > 0) {
        cash += extrasYear;
        items.push({ label: 'Other travel costs', amount: extrasYear });
      }
    }

    var cashPerTrip = trips > 0 ? cash / trips : 0;
    var annualHours = (minutes * trips) / 60;
    var workingWeeks = fullTimeWeekHours > 0 ? annualHours / fullTimeWeekHours : 0;
    var timeValue = annualHours * timeRate;

    return {
      ok: true, mode: mode, trips: trips, cash: cash, cashPerTrip: cashPerTrip,
      annualDistance: annualDistance, distUnit: distUnit, items: items,
      annualHours: annualHours, workingWeeks: workingWeeks, timeValue: timeValue,
      seasonVsDailyNote: seasonVsDailyNote
    };
  }

  /**
   * 7. PAY RISE CALCULATOR
   */
  function calcPayRise(input) {
    var basis = input.basis === 'percent' ? 'percent' : 'salary';
    var oldSalary = input.oldSalary;
    var inflation = optNum(input.inflation, 0);

    if (!isValidNum(oldSalary) || oldSalary <= 0 || oldSalary > MAX_MONEY) {
      return { ok: false, field: 'old-salary', error: 'Enter your current salary above 0.' };
    }
    if (!isValidNum(inflation) || inflation <= -99 || inflation > 200) {
      return { ok: false, field: 'inflation', error: 'Inflation rate must be between −99% and 200%.' };
    }

    var newSalary, pct;
    if (basis === 'percent') {
      pct = input.percent;
      if (!isValidNum(pct) || pct < -100 || pct > 1000) {
        return { ok: false, field: 'percent', error: 'Percentage change must be between −100% and 1,000%.' };
      }
      newSalary = oldSalary * (1 + pct / 100);
    } else {
      newSalary = input.newSalary;
      if (!isValidNum(newSalary) || newSalary < 0 || newSalary > MAX_MONEY) {
        return { ok: false, field: 'new-salary', error: 'New salary cannot be negative.' };
      }
      pct = ((newSalary - oldSalary) / oldSalary) * 100;
    }

    var diff = newSalary - oldSalary;
    var realPct = ((1 + pct / 100) / (1 + inflation / 100) - 1) * 100;
    var realValue = newSalary / (1 + inflation / 100);
    var realDiff = realValue - oldSalary;

    return {
      ok: true, basis: basis, oldSalary: oldSalary, newSalary: newSalary, diff: diff,
      monthlyOld: oldSalary / 12, monthlyNew: newSalary / 12, monthlyDiff: diff / 12,
      weeklyOld: oldSalary / 52, weeklyNew: newSalary / 52, weeklyDiff: diff / 52,
      pct: pct, inflation: inflation, realPct: realPct, realValue: realValue, realDiff: realDiff
    };
  }

  /**
   * 8. COST IN WORK HOURS CALCULATOR
   */
  function calcWorkHoursCost(input) {
    var rate = input.rate;
    var price = input.price;
    var frequency = input.frequency || 'once';
    var hoursDay = input.hoursDay;
    var hoursWeek = input.hoursWeek;
    var paidWeeks = optNum(input.paidWeeks, 52);

    if (!isValidNum(rate) || rate <= 0 || rate > MAX_MONEY / 10000) {
      return { ok: false, field: 'rate', error: 'Enter your hourly rate above 0.' };
    }
    if (!isValidNum(price) || price < 0 || price > MAX_MONEY) {
      return { ok: false, field: 'price', error: 'Enter a price of 0 or more.' };
    }
    if (!isValidNum(hoursDay) || hoursDay <= 0 || hoursDay > 24) {
      return { ok: false, field: 'hours-day', error: 'Working day length must be between 0.5 and 24 hours.' };
    }
    if (!isValidNum(hoursWeek) || hoursWeek <= 0 || hoursWeek > 168) {
      return { ok: false, field: 'hours-week', error: 'Working week length must be between 0.5 and 168 hours.' };
    }
    if (!isValidNum(paidWeeks) || paidWeeks <= 0 || paidWeeks > 52) {
      return { ok: false, field: 'paid-weeks', error: 'Paid weeks must be between 1 and 52.' };
    }

    var effectivePrice = frequency === 'monthly'
      ? price * 12
      : (frequency === 'weekly' ? price * 52 : price);

    var hours = effectivePrice / rate;
    var days = hours / hoursDay;
    var weeks = hours / hoursWeek;
    var annualPay = rate * hoursWeek * paidWeeks;
    var monthlyPay = annualPay / 12;
    var sharePct = frequency === 'once'
      ? (monthlyPay > 0 ? (effectivePrice / monthlyPay) * 100 : 0)
      : (annualPay > 0 ? (effectivePrice / annualPay) * 100 : 0);

    return {
      ok: true, rate: rate, price: price, frequency: frequency, effectivePrice: effectivePrice,
      hours: hours, days: days, weeks: weeks,
      monthlyPay: monthlyPay, annualPay: annualPay,
      sharePct: sharePct,
      shareLabel: frequency === 'once' ? 'Of a month’s pay' : 'Of a year’s pay'
    };
  }

  /** Client-side URL fragment (#hash) encoder / decoder. */
  function encodeHashState(obj) {
    var parts = ['v=3'];
    var keys = Object.keys(obj);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var v = obj[k];
      if (v === undefined || v === null) { continue; }
      parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(v)));
    }
    return '#' + parts.join('&');
  }

  function decodeHashState(hashStr) {
    var out = Object.create(null);
    if (!hashStr || typeof hashStr !== 'string') { return out; }
    var clean = hashStr.charAt(0) === '#' ? hashStr.slice(1) : hashStr;
    if (!clean) { return out; }
    var pairs = clean.split('&');
    for (var i = 0; i < pairs.length; i++) {
      var eq = pairs[i].indexOf('=');
      if (eq <= 0) { continue; }
      try {
        var k = decodeURIComponent(pairs[i].slice(0, eq));
        var v = decodeURIComponent(pairs[i].slice(eq + 1));
        if (k && k.length <= 32 && v.length <= 64 && k !== '__proto__' && k !== 'constructor' && k !== 'prototype') {
          out[k] = v;
        }
      } catch (e) { /* ignore malformed fragment pieces */ }
    }
    return out;
  }

  return {
    LITRES_PER_UK_GALLON: LITRES_PER_UK_GALLON,
    LITRES_PER_US_GALLON: LITRES_PER_US_GALLON,
    KM_PER_MILE: KM_PER_MILE,
    REGIONS: REGIONS,
    hasRegion: hasRegion,
    getRegion: getRegion,
    formatMoney: formatMoney,
    formatSignedMoney: formatSignedMoney,
    formatNum: formatNum,
    formatTrimmed: formatTrimmed,
    formatHoursMins: formatHoursMins,
    convertFuelEfficiency: convertFuelEfficiency,
    convertFuelPrice: convertFuelPrice,
    convertDistance: convertDistance,
    convertRunningCost: convertRunningCost,
    calcTrueWage: calcTrueWage,
    calcComparison: calcComparison,
    calcHourlySalary: calcHourlySalary,
    calcProRata: calcProRata,
    calcOvertime: calcOvertime,
    calcCommuteCost: calcCommuteCost,
    calcPayRise: calcPayRise,
    calcWorkHoursCost: calcWorkHoursCost,
    encodeHashState: encodeHashState,
    decodeHashState: decodeHashState
  };
}));

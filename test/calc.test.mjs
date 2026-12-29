import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const calc = require('../src/calc.js');

describe('Formatting & unit conversion', () => {
  it('preserves negative sign in formatMoney (fixes v2 pay-cut bug)', () => {
    assert.equal(calc.formatMoney(-1200, 'GBP'), '−£1,200');
    assert.equal(calc.formatMoney(-45.5, 'USD', true), '−$45.50');
    assert.equal(calc.formatSignedMoney(1200, 'GBP'), '+£1,200');
    assert.equal(calc.formatSignedMoney(-1200, 'GBP'), '−£1,200');
    assert.equal(calc.formatSignedMoney(0, 'GBP'), '£0.00');
  });

  it('converts fuel efficiency cleanly across UK mpg, US mpg, and L/100km', () => {
    const l100 = calc.convertFuelEfficiency(45, 'mpg-uk', 'l100');
    assert.ok(l100 > 6.1 && l100 < 6.4, `expected ~6.3 L/100km, got ${l100}`);
    const backToUk = calc.convertFuelEfficiency(l100, 'l100', 'mpg-uk');
    assert.ok(Math.abs(backToUk - 45) < 0.6, `round-trip got ${backToUk}`);
    const usMpg = calc.convertFuelEfficiency(45, 'mpg-uk', 'mpg-us');
    assert.ok(usMpg > 37 && usMpg < 38, `expected ~37.5 US mpg, got ${usMpg}`);
  });
});

describe('calcTrueWage', () => {
  it('allows 0 commute days for fully remote workers', () => {
    const r = calc.calcTrueWage({
      payType: 'hourly',
      hourlyRate: 20,
      paidHoursWeek: 40,
      workDaysWeek: 5,
      commuteDaysWeek: 0,
      paidWeeksYear: 52,
      workedWeeksYear: 48,
      commuteMins: 60,
      lunchMins: 30,
      prepMins: 10
    });
    assert.equal(r.ok, true);
    assert.equal(r.commuteHoursWeek, 0);
    assert.equal(r.annualCommuteHours, 0);
    // Lunch (2.5h) + prep (50m = 0.8333h) still counted across 5 working days!
    assert.ok(Math.abs(r.lunchHoursWeek - 2.5) < 1e-9);
    assert.ok(r.timeAdjustedRate < 20);
  });

  it('separates working days from commuting days for hybrid workers', () => {
    const r = calc.calcTrueWage({
      payType: 'annual',
      annualSalary: 39000,
      paidHoursWeek: 37.5,
      workDaysWeek: 5,
      commuteDaysWeek: 2,
      paidWeeksYear: 52,
      workedWeeksYear: 46,
      commuteMins: 60,
      lunchMins: 30,
      prepMins: 15
    });
    assert.equal(r.ok, true);
    assert.equal(r.commuteHoursWeek, 2); // 2 days * 60m
    assert.equal(r.lunchHoursWeek, 2.5); // 5 days * 30m (NOT 2 days!)
    assert.equal(r.prepHoursWeek, 1.25); // 5 days * 15m (NOT 2 days!)
    assert.equal(r.annualCommuteHours, 92); // 2h * 46 worked weeks (NOT 52!)
  });

  it('computes contract, time-adjusted, cost-adjusted, and take-home rates cleanly', () => {
    const r = calc.calcTrueWage({
      payType: 'hourly',
      hourlyRate: 15,
      paidHoursWeek: 40,
      workDaysWeek: 5,
      commuteDaysWeek: 5,
      paidWeeksYear: 52,
      workedWeeksYear: 52,
      commuteMins: 60,
      lunchMins: 0,
      prepMins: 0,
      includeCosts: true,
      commuteCostPerDay: 12, // £60/wk
      includeTax: true,
      taxRatePct: 20
    });
    assert.equal(r.ok, true);
    // £600/wk over 40 paid + 5 commute = 45h -> £13.333 time-adjusted
    // Minus £60/wk cost -> £540/45 = £12.00 cost-adjusted
    // Take-home: £600 * 0.80 = £480 minus £60 cost = £420 / 45 = £9.333
    assert.ok(Math.abs(r.statedHourly - 15) < 1e-9);
    assert.ok(Math.abs(r.timeAdjustedRate - (600 / 45)) < 1e-9);
    assert.ok(Math.abs(r.costAdjustedRate - 12) < 1e-9);
    assert.ok(Math.abs(r.takeHomeActualRate - (420 / 45)) < 1e-9);
  });

  it('rejects commute days exceeding working days', () => {
    const r = calc.calcTrueWage({
      payType: 'hourly',
      hourlyRate: 15,
      paidHoursWeek: 37.5,
      workDaysWeek: 3,
      commuteDaysWeek: 5,
      paidWeeksYear: 52,
      workedWeeksYear: 46
    });
    assert.equal(r.ok, false);
    assert.equal(r.field, 'commute-days');
  });
});

describe('calcComparison', () => {
  it('identifies when a lower-salary remote job beats a higher-salary office job', () => {
    const res = calc.calcComparison(
      {
        payType: 'annual',
        annualSalary: 45000,
        paidHoursWeek: 37.5,
        workDaysWeek: 5,
        commuteDaysWeek: 5,
        paidWeeksYear: 52,
        workedWeeksYear: 46,
        commuteMins: 90,
        lunchMins: 30,
        prepMins: 20,
        includeCosts: true,
        commuteCostPerDay: 14
      },
      {
        payType: 'annual',
        annualSalary: 40000,
        paidHoursWeek: 37.5,
        workDaysWeek: 5,
        commuteDaysWeek: 0,
        paidWeeksYear: 52,
        workedWeeksYear: 46,
        commuteMins: 0,
        lunchMins: 30,
        prepMins: 5,
        includeCosts: true,
        commuteCostPerDay: 0
      }
    );
    assert.equal(res.ok, true);
    assert.equal(res.winner, 'B');
    assert.ok(res.rateDiff > 0);
    assert.ok(res.annualGrossDiff < 0);
  });
});

describe('Other 6 calculators edge cases', () => {
  it('hourly-to-salary rejects impossible weeks/days and round-trips cleanly', () => {
    const bad = calc.calcHourlySalary({ direction: 'hourly', hourlyRate: 20, hoursWeek: 40, daysWeek: 8, weeksYear: 52 });
    assert.equal(bad.ok, false);
    const fwd = calc.calcHourlySalary({ direction: 'hourly', hourlyRate: 15, hoursWeek: 37.5, daysWeek: 5, weeksYear: 52 });
    assert.equal(fwd.annual, 29250);
    const rev = calc.calcHourlySalary({ direction: 'annual', annualSalary: 29250, hoursWeek: 37.5, daysWeek: 5, weeksYear: 52 });
    assert.ok(Math.abs(rev.hourly - 15) < 1e-9);
  });

  it('pro-rata caps UK statutory holiday at 28 days and supports custom non-UK holiday weeks', () => {
    const uk6 = calc.calcProRata({ fteSalary: 30000, fteHours: 37.5, myHours: 37.5, myDays: 6, myWeeks: 52, holidayWeeks: 5.6, capAt28: true });
    assert.equal(uk6.ok, true);
    assert.equal(uk6.holidayDays, 28);
    assert.equal(uk6.wasCapped, true);

    const us3 = calc.calcProRata({ fteSalary: 60000, fteHours: 40, myHours: 24, myDays: 3, myWeeks: 52, holidayWeeks: 3, capAt28: false });
    assert.equal(us3.ok, true);
    assert.equal(us3.mySalary, 36000);
    assert.equal(us3.holidayDays, 9);
  });

  it('overtime allows 0 overtime hours and rejects negative normal hours', () => {
    const zeroOt = calc.calcOvertime({ rate: 15, normalHours: 40, otHours: 0, mult: 1.5, weeks: 20 });
    assert.equal(zeroOt.ok, true);
    assert.equal(zeroOt.effectiveRate, 15);
    const neg = calc.calcOvertime({ rate: 15, normalHours: -5, otHours: 5, mult: 1.5, weeks: 20 });
    assert.equal(neg.ok, false);
  });

  it('pay-rise guards -100% inflation and computes negative pay cuts accurately', () => {
    const badInf = calc.calcPayRise({ basis: 'percent', oldSalary: 30000, percent: 4, inflation: -100 });
    assert.equal(badInf.ok, false);
    const cut = calc.calcPayRise({ basis: 'salary', oldSalary: 40000, newSalary: 36000, inflation: 3 });
    assert.equal(cut.ok, true);
    assert.equal(cut.diff, -4000);
    assert.ok(cut.pct < 0 && cut.realPct < cut.pct);
  });

  it('commute-cost computes UK mpg, US mpg, L/100km, and season-vs-daily breakeven', () => {
    const uk = calc.calcCommuteCost({ mode: 'car', daysWeek: 3, weeksYear: 46, distance: 12, effUnit: 'mpg-uk', efficiency: 45, fuelPrice: 1.42, minutes: 55, timeRate: 15 });
    assert.equal(uk.ok, true);
    assert.equal(uk.trips, 138);
    assert.equal(uk.annualDistance, 3312);

    const rail = calc.calcCommuteCost({ mode: 'transport', fareType: 'season', daysWeek: 3, weeksYear: 46, fareSeason: 1800, fareDaily: 12, minutes: 60, timeRate: 15 });
    assert.equal(rail.ok, true);
    assert.equal(rail.seasonVsDailyNote.breakevenTrips, 150);
    assert.ok(rail.seasonVsDailyNote.saving < 0); // daily is cheaper than season on 138 trips!
  });

  it('work-hours-cost handles one-off and monthly recurring subscriptions', () => {
    const sub = calc.calcWorkHoursCost({ rate: 12, price: 12, frequency: 'monthly', hoursDay: 7.5, hoursWeek: 37.5 });
    assert.equal(sub.ok, true);
    assert.equal(sub.effectivePrice, 144);
    assert.equal(sub.hours, 12);
  });

  it('URL hash state round-trips cleanly and blocks prototype keys', () => {
    const hash = calc.encodeHashState({ c: 'USD', m: 'annual', s: 75000, cd: 0 });
    assert.ok(hash.startsWith('#v=3&'));
    const decoded = calc.decodeHashState(hash);
    assert.equal(decoded.c, 'USD');
    assert.equal(decoded.s, '75000');
    assert.equal(decoded.cd, '0');
    assert.equal(calc.hasRegion('toString'), false);
    assert.equal(calc.hasRegion('GBP'), true);
    const evil = calc.decodeHashState('#__proto__=x&constructor=y&c=GBP');
    assert.equal(evil.c, 'GBP');
    assert.equal(Object.prototype.hasOwnProperty.call(evil, '__proto__'), false);
  });

  it('keeps annual commute cost invariant across UK mpg -> US mpg -> L/100km unit switches', () => {
    const base = { mode: 'car', daysWeek: 4, weeksYear: 46, distance: 15, effUnit: 'mpg-uk', efficiency: 45, fuelPrice: 1.42, running: 0.12, minutes: 60, timeRate: 15 };
    const rUk = calc.calcCommuteCost(base);
    const rUs = calc.calcCommuteCost({
      ...base,
      effUnit: 'mpg-us',
      efficiency: calc.convertFuelEfficiency(base.efficiency, 'mpg-uk', 'mpg-us'),
      fuelPrice: calc.convertFuelPrice(base.fuelPrice, 'mpg-uk', 'mpg-us')
    });
    const rMetric = calc.calcCommuteCost({
      ...base,
      effUnit: 'l100',
      distance: calc.convertDistance(base.distance, false, true),
      efficiency: calc.convertFuelEfficiency(base.efficiency, 'mpg-uk', 'l100'),
      fuelPrice: calc.convertFuelPrice(base.fuelPrice, 'mpg-uk', 'l100'),
      running: calc.convertRunningCost(base.running, false, true)
    });
    assert.ok(Math.abs(rUk.cash - rUs.cash) < 3, `UK £${rUk.cash} vs US £${rUs.cash}`);
    assert.ok(Math.abs(rUk.cash - rMetric.cash) < 5, `UK £${rUk.cash} vs Metric £${rMetric.cash}`);
  });

  it('allows 0 travel days in commute-cost and rejects overflow / >168h / workedWeeks>paidWeeks / NaN optional fields', () => {
    const remoteCommute = calc.calcCommuteCost({ mode: 'car', daysWeek: 0, weeksYear: 46, distance: 12, effUnit: 'mpg-uk', efficiency: 45, fuelPrice: 1.42, minutes: 50, timeRate: 15 });
    assert.equal(remoteCommute.ok, true);
    assert.equal(remoteCommute.cash, 0);
    assert.equal(remoteCommute.annualHours, 0);

    const overflow = calc.calcTrueWage({ payType: 'hourly', hourlyRate: 1e308, paidHoursWeek: 40, workDaysWeek: 5, commuteDaysWeek: 5, paidWeeksYear: 52, workedWeeksYear: 46 });
    assert.equal(overflow.ok, false);

    const badWeeks = calc.calcTrueWage({ payType: 'hourly', hourlyRate: 15, paidHoursWeek: 40, workDaysWeek: 5, commuteDaysWeek: 5, paidWeeksYear: 40, workedWeeksYear: 46 });
    assert.equal(badWeeks.ok, false);

    const over168 = calc.calcTrueWage({ payType: 'hourly', hourlyRate: 15, paidHoursWeek: 120, workDaysWeek: 7, commuteDaysWeek: 7, paidWeeksYear: 52, workedWeeksYear: 46, commuteMins: 480 });
    assert.equal(over168.ok, false);

    const nanOpt = calc.calcTrueWage({ payType: 'hourly', hourlyRate: 15, paidHoursWeek: 37.5, workDaysWeek: 5, commuteDaysWeek: 5, paidWeeksYear: 52, workedWeeksYear: 46, commuteMins: Number.NaN });
    assert.equal(nanOpt.ok, false);
  });
});

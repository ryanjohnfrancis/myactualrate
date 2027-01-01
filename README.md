# My Actual Rate

**Live site:** https://myactualrate.com

A free, privacy-first suite of pay and time calculators built around one simple question: **what does your job actually pay per hour once you count the unpaid time and direct costs it takes from your life?**

Everything runs locally in your browser with zero accounts, zero tracking cookies, zero ads, and zero external CDNs.

---

## Calculators

### Core tools
- **[True Hourly Wage](https://myactualrate.com/)** — Compares your stated contract rate against your real hourly rate after unpaid commuting, unpaid breaks, work-specific prep, unpaid overtime, optional direct travel/work costs, and an optional take-home tax estimate. Supports fully remote (`0` commute days), hybrid schedules, and separate paid vs. worked weeks.
- **[Compare Job Offers & WFH](https://myactualrate.com/compare/)** — Put two job offers — or office vs. hybrid vs. remote — head-to-head on actual hourly rate, annual unpaid hours, and direct commuting cash.
- **[Cost in Work Hours](https://myactualrate.com/work-hours-cost/)** — Converts any one-off purchase or recurring monthly/weekly subscription into the real hours and working days it costs you.

### Supporting calculators
- **[Commute Cost](https://myactualrate.com/commute-cost/)** — Annual cash and unpaid travel hours for driving (UK mpg, US mpg, L/100km) or public transport, including season-ticket vs. daily-fare breakeven.
- **[Hourly to Salary](https://myactualrate.com/hourly-to-salary/)** — Two-way conversion across hourly, daily, weekly, monthly, and annual gross pay.
- **[Pro Rata Salary & Holiday](https://myactualrate.com/pro-rata-salary/)** — Part-time and term-time pay with editable paid-leave entitlement (including an optional UK 5.6-week / 28-day statutory cap toggle).
- **[Overtime Pay](https://myactualrate.com/overtime-pay/)** — Time and a half, double time, or any custom multiplier, plus blended hourly rate and annual projection.
- **[Pay Rise & Real Terms](https://myactualrate.com/pay-rise/)** — Headline percentage, monthly difference, and true purchasing power after compounded inflation.

---

## Design & privacy principles

- **100% client-side:** Salary inputs never leave your browser. Share links store scenario values strictly inside the URL `#hash` fragment (which browsers never transmit to servers), and the downloadable **Honest Payslip PNG** is rendered locally on `<canvas>`.
- **Zero dependencies & strict CSP:** Pure vanilla JavaScript, custom CSS (light and dark themes), inline SVG charts, zero inline executable scripts, and strict `Content-Security-Policy` headers.
- **International defaults:** Supports 7 currencies (`GBP`, `USD`, `EUR`, `CAD`, `AUD`, `NZD`, `INR`) with region-aware standard weeks, commute references, fuel units, and leave notes.
- **Plain-text methodology for researchers & AI tools:** [`/llms.txt`](https://myactualrate.com/llms.txt) and [`/llms-full.txt`](https://myactualrate.com/llms-full.txt).

---

## Local development

Requires Node.js 22+ (zero npm dependencies):

```bash
# Rebuild all 9 static pages + discovery files and run the full test suite
npm run check

# Preview locally with the production strict CSP headers
node scripts/serve.mjs
```

Hosted on Cloudflare Pages directly from this repository (`main`). See [PLAN.md](PLAN.md) for architecture notes.

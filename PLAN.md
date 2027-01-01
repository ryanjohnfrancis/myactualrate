# My Actual Rate — Project Plan & Single Source of Truth (v3.0)

Live at **https://myactualrate.com** (Cloudflare Pages, deployed directly from `https://github.com/ryanjohnfrancis/myactualrate`, domain renewed through `2027-11-28`).

Last updated: **2027-01-01**.

---

## THE GOAL

Give working people an instant, honest, 100% private calculation of what their job **really** pays per hour — after unpaid commuting, unpaid breaks, work-specific prep, unpaid overtime, direct work costs, and optional take-home tax — plus side-by-side Job Offer / WFH comparison and money-to-hours conversion.

---

## WHAT'S IN v3.0 ("THE RESURRECTION")

### 1. Product & UX Overhaul
- **Instant 3-second clarity:** Every calculator runs live on page load and updates as you type — no more blank form waiting for a Submit click.
- **Flagship True Hourly Wage (`/`):**
  - One-click work-pattern presets (`5 days office`, `2 days hybrid`, `Fully remote (0 commute)`).
  - Properly separates **working days** (breaks & prep) from **commuting days** (`0` allowed for remote workers), and **paid weeks** (`52`) from **worked weeks** (`46–50`, so holiday weeks don't add commute time/cost).
  - Clear 4-layer **Rate Waterfall**: Contract rate → After unpaid time → After direct work costs (optional) → Estimated take-home actual rate (optional slider with region-aware label).
  - Inline **SVG weekly stacked bar** (Paid vs Commute vs Breaks vs Prep vs Unpaid Overtime).
  - One-click **Copy private link** (`#hash` fragment — browsers never transmit fragments to servers), **Save payslip PNG** (1200×630 client-side `<canvas>` card), and **Copy plain-text summary**.
- **New Killer Tool — Job Offer & WFH Comparison (`/compare/`):**
  - Compare Option A vs Option B head-to-head (presets: *Higher salary, longer commute*, *Office vs Remote (−10% pay)*, *5 days office vs 2 days hybrid*), live verdict banner, inline SVG comparison bars, and private `#hash` share links.
- **Money → Time (`/work-hours-cost/`):**
  - Carries over saved rate safely *only* when currency matches (`mar.v3.profile`), adds **One-off / Monthly subscription (×12) / Weekly habit (×52)** toggle and inline SVG comparison against a full working week.
- **All 5 other calculators fixed & upgraded:**
  - `/commute-cost/`: Fixes currency-switch clobbering and unit conversion (UK mpg ↔ US mpg ↔ L/100km), adds season-vs-daily breakeven readout, inline SVG cash-vs-time bars, and one-click **"Use in True Hourly Wage →"**.
  - `/hourly-to-salary/`: Strict bounds validation + one-click carry-over into True Hourly Wage.
  - `/pro-rata-salary/`: Strict bounds + editable full-time paid leave weeks + optional UK 28-day statutory cap toggle so non-UK users aren't trapped in UK holiday law.
  - `/overtime-pay/`: Allows `0` overtime hours, rejects negative normal hours/weeks, fixes `1.5×` formatting, adds inline SVG base-vs-overtime bar.
  - `/pay-rise/`: Fixes `formatMoney` negative-sign bug so pay cuts display `−£1,200` accurately, guards `−100%` inflation divide-by-zero, handles deflation cleanly, adds nominal vs buying-power SVG bars.
- **Bespoke Editorial Ledger Identity:**
  - Warm-paper light mode + deep slate dark mode with explicit `Light / Dark` toggle and `color-scheme` support (fixing harsh white native number spinners on dark mode).
  - Custom inline SVG brand mark + `/favicon.svg`.
  - Clean single-row header (`True wage`, `Compare`, `Cost in hours`, zero-JS `Tools ▾` dropdown, theme toggle) — zero 3-row mobile wrapping bloat.

### 2. Architecture, Security & Discovery
- **Single-source static build (`scripts/build.mjs` + `src/pages.mjs`):** Eliminates all duplicated HTML chrome and outputs directly to the repo root so Cloudflare Pages deploys straight from `main` with zero dashboard changes.
- **Shared pure calculation engine (`src/calc.js` → `assets/calc.js`):** Runs identically in browsers and Node's built-in test runner (`node --test`).
- **Strict CSP (`_headers`):** `script-src 'self' https://static.cloudflareinsights.com; style-src 'self'; connect-src 'self' https://cloudflareinsights.com`, zero inline executable scripts, zero inline `style=` attributes, zero `innerHTML` with dynamic data.
- **Analytics:** Cloudflare Web Analytics enabled via Cloudflare Pages automatic injection (`2027-01-01`) — privacy-first, zero cookies.
- **AI & Search Discovery:** `/llms.txt`, `/llms-full.txt`, HTTP `Link:` discovery headers on `/`, `WebApplication` + `BreadcrumbList` + `WebSite` + `FAQPage` JSON-LD, updated `sitemap.xml`, `robots.txt`, and IndexNow verification key (`mar30a8c7e2f4b1d9065a3c8e1f2d4b7a9.txt`).

---

## COMMANDS

- Build + test: `npm run check` (`node scripts/build.mjs && node --test test/*.test.mjs`)
- Deploy: Push to `origin main` (Cloudflare Pages auto-deploys from GitHub `ryanjohnfrancis/myactualrate`)
- Analytics: Cloudflare Web Analytics enabled on the `myactualrate` Pages project (injected automatically by Cloudflare on deploy).

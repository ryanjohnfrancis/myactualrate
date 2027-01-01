/* My Actual Rate v3.0 — Zero-dependency static site generator.
 * Builds all 9 HTML pages, copies assets/calc.js, and generates
 * _headers, _redirects, robots.txt, sitemap.xml, llms.txt, llms-full.txt, and IndexNow key. */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, PAGES } from '../src/pages.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function writeUtf8(relPath, content) {
  const full = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
}

function buildJsonLd(page, canonical) {
  const blocks = [];

  if (page.slug === '' || page.slug === 'calculators/') {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE.name,
      url: SITE.origin + '/',
      description: 'Free, private pay and time calculators showing what a job really pays per hour after unpaid commuting, breaks, prep, and direct work costs.'
    });
  }

  if (page.slug === 'calculators/') {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'My Actual Rate calculators',
      itemListElement: PAGES.filter((p) => p.slug !== 'calculators/').map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: p.appName || p.h1,
        url: SITE.origin + '/' + p.slug
      }))
    });
  }

  if (page.appName) {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: page.appName,
      url: canonical,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'Any',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP' }
    });
  }

  if (page.breadcrumb) {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'My Actual Rate', item: SITE.origin + '/' },
        ...(page.slug !== 'calculators/'
          ? [{ '@type': 'ListItem', position: 2, name: 'Calculators', item: SITE.origin + '/calculators/' }]
          : []),
        {
          '@type': 'ListItem',
          position: page.slug !== 'calculators/' ? 3 : 2,
          name: page.breadcrumb,
          item: canonical
        }
      ]
    });
  }

  if (page.faqs && page.faqs.length) {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a }
      }))
    });
  }

  return blocks
    .map((b) => `<script type="application/ld+json">\n${JSON.stringify(b, null, 2)}\n</script>`)
    .join('\n');
}

function renderFaqSection(faqs) {
  if (!faqs || !faqs.length) { return ''; }
  const items = faqs
    .map(
      (f) => `      <details>
        <summary>${escHtml(f.q)}</summary>
        <p>${escHtml(f.a)}</p>
      </details>`
    )
    .join('\n');
  return `
    <section aria-labelledby="faq-heading">
      <h2 id="faq-heading">Frequently asked questions</h2>
      <div class="faq">
${items}
      </div>
    </section>`;
}

function renderPage(page) {
  const canonical = `${SITE.origin}/${page.slug}`;
  const jsonLd = buildJsonLd(page, canonical);
  const crumbs = page.breadcrumb && page.slug !== 'calculators/'
    ? `<p class="crumbs"><a href="/">True hourly wage</a> / <a href="/calculators/">Calculators</a> / ${escHtml(page.breadcrumb)}</p>`
    : (page.slug === 'calculators/' ? `<p class="crumbs"><a href="/">True hourly wage</a> / All calculators</p>` : '');

  const v = `?v=${SITE.version}`;
  const pageScript = page.script ? `\n<script src="${page.script}${v}" defer></script>` : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escHtml(page.title)}</title>
<meta name="description" content="${escHtml(page.description)}">
<link rel="canonical" href="${canonical}">
<link rel="icon" href="/favicon.svg${v}" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="alternate" type="text/plain" title="LLMs Methodology Guide" href="/llms.txt">
<meta property="og:title" content="${escHtml(page.title)}">
<meta property="og:description" content="${escHtml(page.ogDescription || page.description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE.origin}/og-image.png${v}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE.name}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escHtml(page.title)}">
<meta name="twitter:description" content="${escHtml(page.ogDescription || page.description)}">
<meta name="twitter:image" content="${SITE.origin}/og-image.png${v}">
<link rel="stylesheet" href="/assets/styles.css${v}">
${jsonLd}
</head>
<body>
<a class="skip-link" href="#main">Skip to calculator</a>

<header class="site-header">
  <div class="wrap header-bar">
    <a class="brand" href="/">
      <svg class="brand-mark" viewBox="0 0 64 64" width="24" height="24" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#0f1720"/>
        <circle cx="32" cy="32" r="21" fill="none" stroke="#52bad0" stroke-width="4"/>
        <path d="M32 18v14l10 6" fill="none" stroke="#edf1f5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M32 11a21 21 0 0 1 18.2 10.5" fill="none" stroke="#f07a72" stroke-width="4.5" stroke-linecap="round"/>
      </svg>
      <span>My Actual <em class="brand-accent">Rate</em></span>
    </a>

    <div class="nav-cluster">
      <nav class="site-nav" aria-label="Primary">
        <a class="hide-sm" href="/">True wage</a>
        <a href="/compare/">Compare</a>
        <a class="hide-xs" href="/work-hours-cost/">Cost in hours</a>
        <details class="nav-more">
          <summary>Tools ▾</summary>
          <div class="nav-menu" role="menu">
            <a href="/">True hourly wage</a>
            <a href="/compare/">Compare jobs &amp; WFH</a>
            <a href="/work-hours-cost/">Cost in work hours</a>
            <a href="/commute-cost/">Commute cost</a>
            <div class="menu-sep"></div>
            <a href="/hourly-to-salary/">Hourly &amp; salary</a>
            <a href="/pro-rata-salary/">Pro rata salary</a>
            <a href="/overtime-pay/">Overtime pay</a>
            <a href="/pay-rise/">Pay rise &amp; inflation</a>
            <div class="menu-sep"></div>
            <a href="/calculators/">All 8 calculators</a>
          </div>
        </details>
      </nav>
      <button type="button" class="theme-btn" id="theme-toggle" aria-pressed="false" aria-label="Toggle light or dark theme">
        <span class="theme-icon" id="theme-icon" aria-hidden="true">☾</span>
        <span class="theme-text" id="theme-text">Dark</span>
      </button>
    </div>
  </div>
</header>

<main id="main">
  <div class="wrap">
    ${crumbs}
    ${page.eyebrow ? `<span class="eyebrow">${escHtml(page.eyebrow)}</span>` : ''}
    <h1>${escHtml(page.h1)}</h1>
    <p class="standfirst">${escHtml(page.standfirst)}</p>
${page.body}
${renderFaqSection(page.faqs)}
  </div>
</main>

<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div>
        <p><strong>Method &amp; privacy.</strong> Every calculation runs locally in your browser with zero tracking cookies and zero server storage. Share links encode values inside the URL <code>#hash</code> fragment, which browsers never send to servers. Figures are estimates to inform your own thinking, not tax, legal, or financial advice.</p>
      </div>
      <div>
        <p><strong>Reference data &amp; machine docs:</strong></p>
        <ul>
          <li><a href="https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/employmentandemployeetypes/articles/timetraveltrendsinengland/2013to2022" rel="noopener">UK ONS commuting trends</a> · <a href="https://www.gov.uk/holiday-entitlement-rights" rel="noopener">GOV.UK holiday rights</a></li>
          <li><a href="https://www.census.gov/topics/employment/commuting.html" rel="noopener">US Census commuting data</a> · <a href="https://www.bls.gov/tus/" rel="noopener">BLS Time Use Survey</a></li>
          <li><a href="/llms.txt">llms.txt</a> · <a href="/llms-full.txt">Full methodology (plain text)</a> · <a href="/calculators/">All calculators</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-meta">
      <span>My Actual Rate · Version ${SITE.version} · Last reviewed ${SITE.reviewed}</span>
      <span>100% client-side · Zero external CDNs</span>
    </div>
  </div>
</footer>

<script src="/assets/calc.js${v}" defer></script>
<script src="/assets/site.js${v}" defer></script>${pageScript}
</body>
</html>
`;
}

function buildSitemap() {
  const urls = PAGES.map(
    (p) => `  <url>
    <loc>${SITE.origin}/${p.slug}</loc>
    <lastmod>${SITE.lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${p.priority}</priority>
  </url>`
  ).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

function buildHeaders() {
  return `/*
  Content-Security-Policy: default-src 'none'; script-src 'self' https://static.cloudflareinsights.com; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self' https://cloudflareinsights.com; base-uri 'none'; form-action 'self'; frame-ancestors 'none'
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: geolocation=(), microphone=(), camera=(), interest-cohort=()

/
  Link: </llms.txt>; rel="alternate"; type="text/plain", </llms-full.txt>; rel="alternate"; type="text/plain", </sitemap.xml>; rel="sitemap"; type="application/xml"
`;
}

function buildRedirects() {
  return `/true-hourly-wage/*  /  301
/compare-jobs/*      /compare/  301
`;
}

function buildRobots() {
  return `User-agent: *
Allow: /

Sitemap: ${SITE.origin}/sitemap.xml
`;
}

function buildLlmsTxt() {
  return `# My Actual Rate (https://myactualrate.com)

> Free, privacy-first pay and time calculators revealing what a job truly pays per hour once unpaid commuting, unpaid breaks, work-specific prep, unpaid overtime, direct work expenses, and optional take-home tax are counted honestly.

## Core Tools
- [True Hourly Wage Calculator](${SITE.origin}/): Contract rate vs. time-adjusted rate vs. cost-adjusted rate vs. estimated take-home rate. Supports 0 commute days (remote), hybrid schedules, and separate paid vs. worked weeks.
- [Job Offer & WFH Comparison](${SITE.origin}/compare/): Side-by-side comparison of two job offers or office vs. hybrid vs. remote on actual hourly rate, unpaid annual hours, and travel cost.
- [Cost in Work Hours](${SITE.origin}/work-hours-cost/): Converts any one-off purchase or monthly/weekly subscription into hours and working days at your true hourly rate.

## Supporting Calculators
- [Commute Cost Calculator](${SITE.origin}/commute-cost/): Driving (UK mpg, US mpg, L/100km) and public transport (daily fares vs. annual season ticket breakeven) plus unpaid travel hours.
- [Hourly to Salary Calculator](${SITE.origin}/hourly-to-salary/): Two-way conversion across hourly, daily, weekly, monthly, and annual gross pay.
- [Pro Rata Salary & Holiday Calculator](${SITE.origin}/pro-rata-salary/): Part-time and term-time pay plus editable paid-leave entitlement (with optional UK 5.6-week / 28-day statutory cap).
- [Overtime Pay Calculator](${SITE.origin}/overtime-pay/): Premium overtime pay at any multiplier and blended hourly rate.
- [Pay Rise & Real Terms Calculator](${SITE.origin}/pay-rise/): Headline percentage, monthly difference, and compounded real-terms buying power after inflation.
- [All Calculators](${SITE.origin}/calculators/): Complete directory.

## Full Methodology & Worked Examples
- [Full Plain-Text Methodology](${SITE.origin}/llms-full.txt): Exact mathematical formulas, UK/US/international conventions, and worked examples.
`;
}

function buildLlmsFullTxt() {
  return `# My Actual Rate — Full Methodology, Formulas & Worked Examples (v${SITE.version})

Canonical site: ${SITE.origin}/
Last reviewed: ${SITE.reviewed}
Privacy model: 100% client-side execution. Shareable links encode state strictly in URL #hash fragments, which web browsers never send in HTTP requests.

---

## 1. True Hourly Wage Formula

Unlike naive calculators that conflate working days with commuting days or charge commuting on paid holiday weeks, My Actual Rate separates four dimensions:

- \`paidHoursWeek\`: contracted paid hours per week (e.g., 37.5 UK, 40 US)
- \`workDaysWeek\`: days worked per week (used for unpaid breaks and work-specific prep)
- \`commuteDaysWeek\`: days travelled in per week (0 allowed for fully remote workers; must be <= workDaysWeek)
- \`paidWeeksYear\` vs \`workedWeeksYear\`: salaried employees are typically paid for 52 weeks but commute and work for 46–50 weeks.

### Layer 1 — Contract Rate
\`annualGross = payType == 'annual' ? annualSalary : hourlyRate * paidHoursWeek * paidWeeksYear\`
\`contractRate = annualGross / (paidHoursWeek * paidWeeksYear)\`

### Layer 2 — Time-Adjusted Hourly Rate
\`unpaidHoursPerWorkedWeek = (commuteMins * commuteDaysWeek / 60) + (lunchMins * workDaysWeek / 60) + (prepMins * workDaysWeek / 60) + unpaidOvertimeHoursWeek\`
\`annualUnpaidHours = unpaidHoursPerWorkedWeek * workedWeeksYear\`
\`annualDenominatorHours = (paidHoursWeek * paidWeeksYear) + annualUnpaidHours\`
\`timeAdjustedRate = annualGross / annualDenominatorHours\`

Note: When unpaid time is 0, \`timeAdjustedRate\` equals \`contractRate\` identically.

### Layer 3 — Cost-Adjusted Hourly Rate (optional)
\`annualWorkCashCost = (commuteCostPerDay * commuteDaysWeek * workedWeeksYear) + otherAnnualWorkCosts\`
\`costAdjustedRate = (annualGross - annualWorkCashCost) / annualDenominatorHours\`

Direct travel expenses are deducted from the numerator while travel time sits in the denominator; travel time is never double-counted as cash.

### Layer 4 — Estimated Take-Home Actual Rate (optional)
\`annualNetAfterCosts = annualGross * (1 - effectiveTaxRatePct / 100) - annualWorkCashCost\`
\`takeHomeActualRate = annualNetAfterCosts / annualDenominatorHours\`

Note: Commuting and work costs are paid out of post-tax income, so they are subtracted after tax.

### Worked Example
- Gross pay: £15.00/hr × 40h/week × 52 weeks = £31,200/yr (£600/week)
- Unpaid commute: 60 min/day × 5 days = 5h/week (worked all 52 weeks for simple arithmetic)
- Direct commute cash: £12/commute day = £60/week
- Effective tax rate: 20%
- Results:
  1. Contract rate: £15.00/hr
  2. After unpaid time: £600 ÷ 45h = £13.33/hr
  3. After direct travel costs: (£600 − £60) ÷ 45h = £12.00/hr
  4. Estimated take-home actual rate: (£480 − £60) ÷ 45h = £9.33/hr

---

## 2. Regional & Legal Notes

- **UK (GBP):** Typical full-time contract is 37.5 hours/week; statutory holiday minimum is 5.6 weeks capped at 28 days; no statutory right to premium overtime multiplier (governed by contract, subject to National Minimum Wage floor).
- **US (USD):** Standard full-time week is 40 hours (2,080 hrs/yr); FLSA mandates at least 1.5× overtime beyond 40 hours/week for non-exempt employees; no federal statutory paid vacation minimum.
- **Eurozone / Australia / New Zealand:** Statutory paid leave minimums start at 4 weeks/year; metric distances (km) and L/100km fuel economy are default.
- **Fuel unit constants:** 1 UK imperial gallon = 4.54609 litres; 1 US gallon = 3.785411784 litres; 1 mile = 1.609344 km.

---

## 3. Other Calculator Formulas

- **Pay Rise Real Terms:** \`realPct = ((1 + nominalPct / 100) / (1 + inflationPct / 100) - 1) * 100\` (exact compounding, not subtraction).
- **Pro Rata Salary:** \`mySalary = fteSalary * (myHours / fteHours) * (myWeeks / 52)\`.
- **Overtime Blended Rate:** \`(normalHours * rate + otHours * rate * mult) / (normalHours + otHours)\`.
- **Cost in Work Hours:** \`hours = effectiveAnnualOrOneOffPrice / hourlyRate\`.
`;
}

// 1. Copy shared pure calculation engine to assets/calc.js
fs.copyFileSync(path.join(ROOT, 'src', 'calc.js'), path.join(ROOT, 'assets', 'calc.js'));

// 2. Render all 9 HTML pages
for (const page of PAGES) {
  writeUtf8(page.outFile, renderPage(page));
}

// 3. Generate infrastructure & discovery files
writeUtf8('_headers', buildHeaders());
writeUtf8('_redirects', buildRedirects());
writeUtf8('robots.txt', buildRobots());
writeUtf8('sitemap.xml', buildSitemap());
writeUtf8('llms.txt', buildLlmsTxt());
writeUtf8('llms-full.txt', buildLlmsFullTxt());
writeUtf8(`${SITE.indexNowKey}.txt`, `${SITE.indexNowKey}\n`);

console.log(`Built My Actual Rate v${SITE.version}: ${PAGES.length} HTML pages + assets/calc.js + discovery & security files.`);

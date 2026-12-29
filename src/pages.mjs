/* My Actual Rate v3.0 — Authoritative page definitions & body templates. */

export const SITE = {
  name: 'My Actual Rate',
  origin: 'https://myactualrate.com',
  version: '3.0',
  reviewed: 'December 2026',
  lastmod: '2026-12-29',
  indexNowKey: 'mar30a8c7e2f4b1d9065a3c8e1f2d4b7a9'
};

export const PAGES = [
  /* =========================================================================
   * 1. HOME — TRUE HOURLY WAGE CALCULATOR
   * ========================================================================= */
  {
    slug: '',
    outFile: 'index.html',
    priority: '1.0',
    title: 'True Hourly Wage Calculator — What Your Job Really Pays Per Hour',
    description: 'Calculate your true hourly wage after unpaid commuting, unpaid breaks, getting ready, direct travel costs, and optional take-home tax. Instant, private, and shareable.',
    ogDescription: 'Your pay divided by every hour your job actually takes — commuting, unpaid breaks, prep, and direct travel costs.',
    eyebrow: 'Flagship calculator',
    h1: 'True hourly wage calculator',
    standfirst: 'Your contract divides your pay by the hours you are paid for. This divides it by the hours — and direct costs — your job actually takes from your life.',
    script: '/assets/pages/true-wage.js',
    appName: 'True Hourly Wage Calculator',
    body: `
    <div class="workspace">
      <form class="card calc" id="calc" novalidate>
        <div class="preset-row" role="group" aria-label="Work pattern presets">
          <button type="button" class="chip active" data-preset="office">5 days office</button>
          <button type="button" class="chip" data-preset="hybrid">2 days hybrid</button>
          <button type="button" class="chip" data-preset="remote">Fully remote (0 commute)</button>
        </div>

        <fieldset>
          <legend>Your pay</legend>
          <div class="grid">
            <div class="field">
              <label for="currency">Currency &amp; region</label>
              <select id="currency"></select>
            </div>
            <div class="field">
              <label for="pay-type">I am paid</label>
              <select id="pay-type">
                <option value="hourly">An hourly rate</option>
                <option value="annual">An annual salary</option>
              </select>
            </div>
            <div class="field" id="wrap-hourly">
              <label for="hourly-rate">Stated hourly rate</label>
              <div class="affix">
                <span class="sym" data-sym>£</span>
                <input type="number" id="hourly-rate" step="0.01" min="0" value="15.00" inputmode="decimal">
              </div>
            </div>
            <div class="field" id="wrap-annual" hidden>
              <label for="annual-salary">Annual gross salary</label>
              <div class="affix">
                <span class="sym" data-sym>£</span>
                <input type="number" id="annual-salary" step="500" min="0" value="32000" inputmode="decimal">
              </div>
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend>Your schedule</legend>
          <div class="grid">
            <div class="field">
              <label for="hours-week">Paid hours / week</label>
              <input type="number" id="hours-week" step="0.5" min="0.5" max="168" value="37.5" inputmode="decimal">
            </div>
            <div class="field">
              <label for="work-days">Working days / week</label>
              <input type="number" id="work-days" step="0.5" min="0.5" max="7" value="5" inputmode="decimal">
              <span class="hint">Used for unpaid breaks &amp; prep.</span>
            </div>
            <div class="field">
              <label for="commute-days">Commute days / week</label>
              <input type="number" id="commute-days" step="0.5" min="0" max="7" value="5" inputmode="decimal">
              <span class="hint">Set to 0 if fully remote.</span>
            </div>
          </div>
          <details class="sub-details">
            <summary><span>Paid &amp; worked weeks (<span id="weeks-summary">52 paid / 46 worked</span>)</span></summary>
            <div class="grid-2">
              <div class="field">
                <label for="paid-weeks">Paid weeks / year</label>
                <input type="number" id="paid-weeks" step="1" min="1" max="52" value="52" inputmode="numeric">
                <span class="hint">52 if your annual leave is paid.</span>
              </div>
              <div class="field">
                <label for="worked-weeks">Worked weeks / year</label>
                <input type="number" id="worked-weeks" step="1" min="1" max="52" value="46" inputmode="numeric">
                <span class="hint">Excludes holiday so leave weeks don’t add commute.</span>
              </div>
            </div>
          </details>
        </fieldset>

        <fieldset>
          <legend>Unpaid time</legend>
          <div class="grid">
            <div class="field">
              <label for="commute">Commute round trip / commute day</label>
              <div class="affix">
                <input type="number" id="commute" step="1" min="0" max="720" value="58" inputmode="numeric">
                <span class="unit">min</span>
              </div>
              <span class="hint" data-commute-hint></span>
            </div>
            <div class="field">
              <label for="lunch">Unpaid break / working day</label>
              <div class="affix">
                <input type="number" id="lunch" step="1" min="0" max="360" value="30" inputmode="numeric">
                <span class="unit">min</span>
              </div>
              <span class="hint">Only if deducted from paid hours.</span>
            </div>
            <div class="field">
              <label for="prep">Getting ready / working day</label>
              <div class="affix">
                <input type="number" id="prep" step="1" min="0" max="360" value="20" inputmode="numeric">
                <span class="unit">min</span>
              </div>
              <span class="hint">Only extra time this job forces.</span>
            </div>
            <div class="field">
              <label for="unpaid-ot">Unpaid overtime / week</label>
              <div class="affix">
                <input type="number" id="unpaid-ot" step="0.5" min="0" max="80" value="0" inputmode="decimal">
                <span class="unit">hrs</span>
              </div>
              <span class="hint">Regular late finishes or off-clock emails.</span>
            </div>
          </div>

          <div class="toggle-box">
            <label class="toggle-head">
              <span class="toggle-title">
                <input type="checkbox" id="include-costs">
                Include commuting &amp; direct work costs
              </span>
              <span class="toggle-sub">Optional</span>
            </label>
            <div class="toggle-body" id="panel-costs" hidden>
              <div class="grid-2">
                <div class="field">
                  <label for="commute-cost-day">Travel &amp; parking / commute day</label>
                  <div class="affix">
                    <span class="sym" data-sym>£</span>
                    <input type="number" id="commute-cost-day" step="0.5" min="0" value="8" inputmode="decimal">
                  </div>
                  <span class="hint">Unsure? <a href="/commute-cost/">Work it out in Commute cost</a>.</span>
                </div>
                <div class="field">
                  <label for="other-cost-year">Other annual work costs</label>
                  <div class="affix">
                    <span class="sym" data-sym>£</span>
                    <input type="number" id="other-cost-year" step="50" min="0" value="0" inputmode="decimal">
                  </div>
                  <span class="hint">Uniforms, tools, professional fees, extra childcare.</span>
                </div>
              </div>
            </div>
          </div>

          <div class="toggle-box">
            <label class="toggle-head">
              <span class="toggle-title">
                <input type="checkbox" id="include-tax">
                Estimate take-home after tax &amp; deductions
              </span>
              <span class="toggle-sub">Optional</span>
            </label>
            <div class="toggle-body" id="panel-tax" hidden>
              <div class="field">
                <label for="tax-rate">Effective deductions rate: <strong class="mono" id="tax-rate-out">22%</strong></label>
                <input type="range" id="tax-rate" min="0" max="60" step="1" value="22">
                <span class="hint">Combined estimate for <span data-tax-label>tax and deductions</span>. Overwrite with your own payslip percentage — work costs are deducted from post-tax pay.</span>
              </div>
            </div>
          </div>
        </fieldset>

        <p class="error" id="error" hidden role="alert"></p>
      </form>

      <section class="result-card result-sticky is-loss" id="result-card" aria-live="polite">
        <div class="result-kicker" id="result-kicker">Your actual hourly rate</div>
        <div class="headline">
          <span class="big" id="out-actual">—</span>
          <span class="big-label">per real hour<br>vs <strong id="out-stated">—</strong> on paper</span>
        </div>

        <div class="tiles">
          <div class="tile"><span class="v" id="out-gap">—</span><span class="k">Below contract rate</span></div>
          <div class="tile"><span class="v" id="out-unpaid-week">—</span><span class="k">Unpaid / working week</span></div>
          <div class="tile"><span class="v" id="out-unpaid-year">—</span><span class="k">Unpaid hours / year</span></div>
          <div class="tile"><span class="v" id="out-extra-weeks">—</span><span class="k">Extra free work weeks</span></div>
        </div>

        <div class="waterfall" id="waterfall" aria-label="Rate waterfall breakdown"></div>

        <div class="chart-block">
          <div class="chart-title">
            <span>Where a working week goes</span>
            <span class="mono" id="chart-week-total">—</span>
          </div>
          <div id="week-bar"></div>
          <div class="legend-row" id="week-legend"></div>
        </div>

        <p class="note" id="out-summary"></p>

        <div class="actions">
          <button type="button" class="btn" id="btn-download-card">Save Honest Payslip PNG</button>
          <button type="button" class="btn btn-secondary" id="btn-share-link">Copy share link</button>
          <button type="button" class="btn btn-secondary" id="btn-copy-summary">Copy summary</button>
        </div>
        <div class="status-toast" id="share-toast" role="status" aria-live="polite"></div>

        <details class="sub-details">
          <summary>Full weekly &amp; annual hours breakdown</summary>
          <div class="table-scroll">
            <table>
              <caption>Working week vs worked year</caption>
              <thead>
                <tr><th scope="col">Time</th><th scope="col">Working wk</th><th scope="col">Worked yr</th></tr>
              </thead>
              <tbody>
                <tr><td>Paid hours</td><td id="t-paid-w">—</td><td id="t-paid-y">—</td></tr>
                <tr><td>Commuting</td><td id="t-com-w">—</td><td id="t-com-y">—</td></tr>
                <tr><td>Unpaid breaks</td><td id="t-lun-w">—</td><td id="t-lun-y">—</td></tr>
                <tr><td>Getting ready</td><td id="t-prep-w">—</td><td id="t-prep-y">—</td></tr>
                <tr><td>Unpaid overtime</td><td id="t-ot-w">—</td><td id="t-ot-y">—</td></tr>
                <tr><td><strong>Total committed</strong></td><td id="t-tot-w">—</td><td id="t-tot-y">—</td></tr>
              </tbody>
            </table>
          </div>
        </details>
      </section>
    </div>

    <div class="next-strip">
      <a class="next-link" href="/compare/">
        <strong>Compare two job offers or WFH →</strong>
        <span>See whether a higher salary with a longer commute actually pays less per hour.</span>
      </a>
      <a class="next-link" href="/work-hours-cost/">
        <strong>Price purchases in your real hours →</strong>
        <span>Your actual rate carries over automatically to cost items and subscriptions in time.</span>
      </a>
      <a class="next-link" href="/commute-cost/">
        <strong>Calculate exact annual commute cash →</strong>
        <span>Work out fuel, parking, fares, and season-ticket breakeven, then feed it back here.</span>
      </a>
    </div>

    <div class="prose">
      <h2>How the calculation works</h2>
      <p>The arithmetic is deliberately transparent so you can verify every line. First we establish your annual gross pay and your contracted hourly rate (annual pay divided by contracted paid hours across your paid weeks).</p>
      <p>Next we add unpaid time accrued only across your <strong>worked weeks</strong> — never charging commuting or unpaid breaks during paid holiday weeks. We keep paid annual leave in the base paid-hours anchor so your time-adjusted rate matches your contracted rate exactly when unpaid time is zero.</p>
      <p>Finally, if you switch on direct work costs or the take-home estimate, we show each layer separately in the waterfall: contract rate, after unpaid time, after direct commuting/work cash, and estimated take-home. Direct travel expenses are never double-counted with commute time — time sits in the denominator, cash comes off the numerator.</p>

      <h2>Why the gap is usually bigger than people expect</h2>
      <p>Two things compound quietly. A commute that feels like “half an hour to work” is an hour every travel day, and an unpaid half-hour lunch is still time tied to your job. On a standard full-time week, commuting plus unpaid breaks routinely adds 7 to 10 unpaid hours every working week — roughly two months of extra full-time work each year.</p>
      <p>Switching from 5 days in the office to 2 days hybrid (or fully remote) often raises your true hourly rate more than a 10% pay rise — without changing a single digit on your contract.</p>
    </div>`,
    faqs: [
      {
        q: 'What is a true hourly wage?',
        a: 'Your true hourly wage is your pay divided by all the hours your job actually takes from your life — not just the hours on your contract. Adding unpaid commuting, unpaid lunch breaks, work-specific prep, and unpaid overtime enlarges the denominator, revealing what an hour of your life is genuinely exchanged for.'
      },
      {
        q: 'How does this handle remote and hybrid work?',
        a: 'Working days and commuting days are kept separate. A fully remote worker enters 0 commuting days while still counting unpaid breaks or unpaid overtime on working days. A hybrid worker commuting 2 days a week only counts travel time and travel cash on those 2 days.'
      },
      {
        q: 'Why separate paid weeks from worked weeks?',
        a: 'Most salaried workers are paid across 52 weeks (holiday included) but only commute and work on roughly 46 to 50 weeks. Separating worked weeks stops the calculator from falsely charging you commuting time and fuel during your annual leave.'
      },
      {
        q: 'Should I include commuting cash costs and tax?',
        a: 'Both are optional toggles so you can choose the comparison you need. Leave both off to compare directly against gross job adverts on time alone; turn on work costs to see the true pre-tax cash effect of a commute; turn on the tax slider to estimate what lands in your bank account per real hour.'
      },
      {
        q: 'Is my salary stored or sent anywhere?',
        a: 'Never. Every calculation and PNG payslip export runs completely inside your browser. Even when you click Copy private link, your numbers live after the # symbol (the URL fragment), which web browsers never transmit to servers.'
      }
    ]
  },

  /* =========================================================================
   * 2. JOB OFFER & WFH COMPARISON (/compare/)
   * ========================================================================= */
  {
    slug: 'compare/',
    outFile: 'compare/index.html',
    priority: '0.95',
    title: 'Job Offer & Remote Work Comparison Calculator | My Actual Rate',
    description: 'Compare two job offers — or office vs hybrid vs remote — by true hourly wage, unpaid commuting hours, and annual travel cost. Find which role genuinely pays more.',
    ogDescription: 'Compare two job offers or remote vs office head-to-head on true hourly wage, unpaid hours, and commute cost.',
    eyebrow: 'Side-by-side comparison',
    h1: 'Compare job offers or WFH',
    standfirst: 'A higher salary with a longer commute often pays less per real hour than a closer or remote role. Put two options side by side and see the honest winner.',
    script: '/assets/pages/compare.js',
    appName: 'Job Offer & WFH Comparison Calculator',
    breadcrumb: 'Compare jobs',
    body: `
    <div class="verdict-banner is-winner" id="verdict-banner" aria-live="polite">
      <div class="result-kicker">Side-by-side verdict</div>
      <div class="verdict-headline" id="verdict-headline">—</div>
      <p class="note mt-xs" id="verdict-detail"></p>
      <div id="compare-bars" class="mt-sm"></div>
    </div>

    <form class="calc" id="calc" novalidate>
      <div class="card mb-md">
        <div class="preset-row" role="group" aria-label="Comparison presets">
          <button type="button" class="chip active" data-scenario="offer">Higher salary, longer commute</button>
          <button type="button" class="chip" data-scenario="wfh-cut">Office vs Remote (−10% pay)</button>
          <button type="button" class="chip" data-scenario="hybrid">5 days office vs 2 days hybrid</button>
        </div>

        <div class="grid">
          <div class="field">
            <label for="currency">Currency &amp; region</label>
            <select id="currency"></select>
          </div>
          <div class="field">
            <label for="worked-weeks">Worked weeks / year</label>
            <input type="number" id="worked-weeks" step="1" min="1" max="52" value="46" inputmode="numeric">
          </div>
        </div>

        <div class="toggle-box">
          <label class="toggle-head">
            <span class="toggle-title">
              <input type="checkbox" id="include-tax">
              Compare estimated take-home after tax
            </span>
            <span class="toggle-sub">Optional</span>
          </label>
          <div class="toggle-body" id="panel-tax" hidden>
            <div class="field">
              <label for="tax-rate">Effective deductions rate: <strong class="mono" id="tax-rate-out">22%</strong></label>
              <input type="range" id="tax-rate" min="0" max="60" step="1" value="22">
              <span class="hint">Applied to both options (<span data-tax-label>tax and deductions</span>). Commute costs come off after tax.</span>
            </div>
          </div>
        </div>
      </div>

      <div class="compare-grid">
        <div class="card">
          <div class="offer-head">
            <input type="text" id="a-name" class="offer-name-input" value="Closer job (current)" aria-label="Option A name">
            <span class="offer-badge" id="badge-a">Option A</span>
          </div>
          <div class="grid-2">
            <div class="field">
              <label for="a-salary">Annual gross salary</label>
              <div class="affix"><span class="sym" data-sym>£</span><input type="number" id="a-salary" step="500" min="0" value="32000" inputmode="decimal"></div>
            </div>
            <div class="field">
              <label for="a-hours">Paid hours / week</label>
              <input type="number" id="a-hours" step="0.5" min="0.5" max="168" value="37.5" inputmode="decimal">
            </div>
            <div class="field">
              <label for="a-wdays">Working days / week</label>
              <input type="number" id="a-wdays" step="0.5" min="0.5" max="7" value="5" inputmode="decimal">
            </div>
            <div class="field">
              <label for="a-cdays">Commute days / week</label>
              <input type="number" id="a-cdays" step="0.5" min="0" max="7" value="3" inputmode="decimal">
            </div>
            <div class="field">
              <label for="a-commute">Commute round trip (min)</label>
              <input type="number" id="a-commute" step="1" min="0" max="720" value="35" inputmode="numeric">
            </div>
            <div class="field">
              <label for="a-cost">Travel cost / commute day</label>
              <div class="affix"><span class="sym" data-sym>£</span><input type="number" id="a-cost" step="0.5" min="0" value="6" inputmode="decimal"></div>
            </div>
            <div class="field">
              <label for="a-lunch">Unpaid break / day (min)</label>
              <input type="number" id="a-lunch" step="1" min="0" max="360" value="30" inputmode="numeric">
            </div>
            <div class="field">
              <label for="a-prep">Prep / day (min)</label>
              <input type="number" id="a-prep" step="1" min="0" max="360" value="15" inputmode="numeric">
            </div>
          </div>
        </div>

        <div class="card">
          <div class="offer-head">
            <input type="text" id="b-name" class="offer-name-input" value="Higher-paying offer" aria-label="Option B name">
            <span class="offer-badge" id="badge-b">Option B</span>
          </div>
          <div class="grid-2">
            <div class="field">
              <label for="b-salary">Annual gross salary</label>
              <div class="affix"><span class="sym" data-sym>£</span><input type="number" id="b-salary" step="500" min="0" value="36000" inputmode="decimal"></div>
            </div>
            <div class="field">
              <label for="b-hours">Paid hours / week</label>
              <input type="number" id="b-hours" step="0.5" min="0.5" max="168" value="37.5" inputmode="decimal">
            </div>
            <div class="field">
              <label for="b-wdays">Working days / week</label>
              <input type="number" id="b-wdays" step="0.5" min="0.5" max="7" value="5" inputmode="decimal">
            </div>
            <div class="field">
              <label for="b-cdays">Commute days / week</label>
              <input type="number" id="b-cdays" step="0.5" min="0" max="7" value="5" inputmode="decimal">
            </div>
            <div class="field">
              <label for="b-commute">Commute round trip (min)</label>
              <input type="number" id="b-commute" step="1" min="0" max="720" value="95" inputmode="numeric">
            </div>
            <div class="field">
              <label for="b-cost">Travel cost / commute day</label>
              <div class="affix"><span class="sym" data-sym>£</span><input type="number" id="b-cost" step="0.5" min="0" value="14" inputmode="decimal"></div>
            </div>
            <div class="field">
              <label for="b-lunch">Unpaid break / day (min)</label>
              <input type="number" id="b-lunch" step="1" min="0" max="360" value="30" inputmode="numeric">
            </div>
            <div class="field">
              <label for="b-prep">Prep / day (min)</label>
              <input type="number" id="b-prep" step="1" min="0" max="360" value="25" inputmode="numeric">
            </div>
          </div>
        </div>
      </div>

      <p class="error" id="error" hidden role="alert"></p>
    </form>

    <section class="card mb-lg">
      <div class="table-scroll">
        <table>
          <caption>Head-to-head annual &amp; hourly comparison</caption>
          <thead>
            <tr>
              <th scope="col">Metric</th>
              <th scope="col" id="th-a">Option A</th>
              <th scope="col" id="th-b">Option B</th>
              <th scope="col">B vs A</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Annual gross salary</td><td id="c-gross-a">—</td><td id="c-gross-b">—</td><td id="c-gross-d">—</td></tr>
            <tr><td>Stated contract rate</td><td id="c-stated-a">—</td><td id="c-stated-b">—</td><td id="c-stated-d">—</td></tr>
            <tr><td>Unpaid hours / year</td><td id="c-unpaid-a">—</td><td id="c-unpaid-b">—</td><td id="c-unpaid-d">—</td></tr>
            <tr><td>Direct travel cash / year</td><td id="c-cost-a">—</td><td id="c-cost-b">—</td><td id="c-cost-d">—</td></tr>
            <tr><td>Annual pay after travel costs</td><td id="c-net-a">—</td><td id="c-net-b">—</td><td id="c-net-d">—</td></tr>
            <tr><td><strong>Actual hourly rate</strong></td><td><strong id="c-actual-a">—</strong></td><td><strong id="c-actual-b">—</strong></td><td><strong id="c-actual-d">—</strong></td></tr>
          </tbody>
        </table>
      </div>
      <div class="actions">
        <button type="button" class="btn" id="btn-share-link">Copy private comparison link</button>
      </div>
      <div class="status-toast" id="share-toast" role="status" aria-live="polite"></div>
    </section>

    <div class="prose">
      <h2>How to judge a pay rise tied to a return to the office</h2>
      <p>Employers rarely quote the true cost of extra office days. Adding three commuting days a week at 90 minutes round trip and 12 in daily travel costs removes over 200 hours of your life and more than 1,600 in after-tax cash every year — which often takes a 4,000+ gross salary jump just to break even on your actual hourly rate.</p>
      <p>Run the exact numbers above before accepting a promotion, switching employers, or negotiating hybrid days. If you want to share the comparison with a partner or friend, click <strong>Copy private comparison link</strong> — all figures stay inside the URL fragment and never touch our server.</p>
    </div>`,
    faqs: [
      {
        q: 'Can a lower-paying remote job really beat a higher-paying office job?',
        a: 'Yes, frequently. Once you subtract daily commuting cash (paid out of post-tax income) and divide by total committed hours including travel and prep, a role paying 10% less with zero commute often produces a higher actual hourly rate and hundreds of reclaimed hours a year.'
      },
      {
        q: 'How should I compare different weekly hours between two offers?',
        a: 'Enter each role’s exact contracted weekly hours (for example, 37.5 vs 40). A 40-hour job needs roughly 6.7% more annual salary just to keep the same stated hourly rate as a 37.5-hour job, before commuting is even counted.'
      },
      {
        q: 'What if the higher salary puts me in a higher tax bracket?',
        a: 'Toggle on the take-home tax estimate as a quick baseline, and remember that any extra salary above a threshold is taxed at your marginal rate while commuting costs are paid in full from take-home cash — which makes long commutes even more expensive at higher incomes.'
      }
    ]
  },

  /* =========================================================================
   * 3. COST IN WORK HOURS (/work-hours-cost/)
   * ========================================================================= */
  {
    slug: 'work-hours-cost/',
    outFile: 'work-hours-cost/index.html',
    priority: '0.9',
    title: 'Cost in Work Hours Calculator — Price Anything in Your Time',
    description: 'Convert any purchase or monthly subscription into the hours and working days of your life it actually costs. Carries over your true hourly wage automatically.',
    ogDescription: 'Convert any purchase or subscription into the real hours and working days it costs you.',
    eyebrow: 'Money to time',
    h1: 'Cost in work hours calculator',
    standfirst: 'Prices are abstract. Hours are not. Convert any one-off purchase — or recurring subscription — into the working time it actually costs you.',
    script: '/assets/pages/work-hours-cost.js',
    appName: 'Cost in Work Hours Calculator',
    breadcrumb: 'Cost in hours',
    body: `
    <div class="workspace">
      <form class="card calc" id="calc" novalidate>
        <fieldset>
          <legend>Your rate</legend>
          <div class="grid">
            <div class="field">
              <label for="currency">Currency &amp; region</label>
              <select id="currency"></select>
            </div>
            <div class="field">
              <label for="rate">Your hourly rate</label>
              <div class="affix">
                <span class="sym" data-sym>£</span>
                <input type="number" id="rate" step="0.01" min="0" value="15.00" inputmode="decimal">
              </div>
              <span class="hint" id="hint-rate">Use your actual take-home rate for the truest answer.</span>
            </div>
            <div class="field">
              <label for="hours-day">Hours / working day</label>
              <input type="number" id="hours-day" step="0.5" min="0.5" max="24" value="7.5" inputmode="decimal">
            </div>
            <div class="field">
              <label for="hours-week">Hours / working week</label>
              <input type="number" id="hours-week" step="0.5" min="0.5" max="168" value="37.5" inputmode="decimal">
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend>The purchase</legend>
          <div class="grid">
            <div class="field">
              <label for="price">Price</label>
              <div class="affix">
                <span class="sym" data-sym>£</span>
                <input type="number" id="price" step="0.01" min="0" value="500" inputmode="decimal">
              </div>
            </div>
            <div class="field">
              <label for="frequency">Frequency</label>
              <select id="frequency">
                <option value="once">One-off purchase</option>
                <option value="monthly">Monthly subscription (×12 / yr)</option>
                <option value="weekly">Weekly habit (×52 / yr)</option>
              </select>
            </div>
          </div>
        </fieldset>

        <p class="error" id="error" hidden role="alert"></p>
      </form>

      <section class="result-card result-sticky is-loss" aria-live="polite">
        <div class="result-kicker">Time cost</div>
        <div class="headline">
          <span class="big bad" id="out-time">—</span>
          <span class="big-label" id="out-time-label"></span>
        </div>

        <div class="tiles">
          <div class="tile"><span class="v" id="out-hours">—</span><span class="k">Hours of work</span></div>
          <div class="tile"><span class="v" id="out-days">—</span><span class="k">Working days</span></div>
          <div class="tile"><span class="v" id="out-weeks">—</span><span class="k">Working weeks</span></div>
          <div class="tile"><span class="v" id="out-share">—</span><span class="k" id="out-share-label">Of a month’s pay</span></div>
        </div>

        <div class="chart-block">
          <div class="chart-title"><span>Against a full working week</span></div>
          <div id="cost-bars"></div>
        </div>

        <div class="table-scroll">
          <table>
            <caption>What other amounts cost at this rate</caption>
            <thead><tr><th scope="col">Price</th><th scope="col">Time to earn it</th></tr></thead>
            <tbody id="scale"></tbody>
          </table>
        </div>

        <p class="note" id="out-summary"></p>

        <div class="actions">
          <button type="button" class="btn" id="btn-share-link">Copy private link</button>
        </div>
        <div class="status-toast" id="share-toast" role="status" aria-live="polite"></div>
      </section>
    </div>

    <div class="prose">
      <h2>Why pricing in hours changes decisions</h2>
      <p>Money is abstract; a working afternoon is concrete. Most people hesitate to judge whether a price tag is steep, yet know instantly whether something is worth two and a half days at their desk. Small recurring subscriptions usually look far more expensive once converted into annual working hours, while durable items you use daily for years often look like bargains.</p>
      <p>For the honest version of this number, run the <a href="/">true hourly wage calculator</a> first with the take-home toggle switched on — your result carries over here automatically when your currency matches.</p>
    </div>`,
    faqs: [
      {
        q: 'How do I work out what something costs in hours of work?',
        a: 'Divide the price by your hourly rate. Using your true take-home hourly rate (after unpaid commuting, breaks, and tax) gives the most honest figure because purchases come out of post-tax pay.'
      },
      {
        q: 'Why include a monthly and weekly subscription toggle?',
        a: 'Recurring charges hide their real cost in small instalments. Switching Frequency to Monthly multiplies by 12 automatically so you can see how many full working days a year a subscription quietly consumes.'
      },
      {
        q: 'Does my hourly rate carry over safely if I switch currency?',
        a: 'Yes. Your saved profile stores both the rate and its currency code, so switching from GBP to USD or INR will never accidentally reuse a pounds figure under a different currency symbol.'
      }
    ]
  },

  /* =========================================================================
   * 4. COMMUTE COST (/commute-cost/)
   * ========================================================================= */
  {
    slug: 'commute-cost/',
    outFile: 'commute-cost/index.html',
    priority: '0.85',
    title: 'Commute Cost Calculator — Annual Cash & Time Cost of Getting to Work',
    description: 'Calculate the true annual cost of commuting by car or public transport — fuel (UK mpg, US mpg, L/100km), parking, season-ticket breakeven, and unpaid travel hours.',
    ogDescription: 'Calculate the annual cash and unpaid time cost of getting to work — driving or public transport.',
    eyebrow: 'Travel cost',
    h1: 'Commute cost calculator',
    standfirst: 'What it costs you every year to arrive at work — in fuel, fares, parking, and unpaid hours of your life.',
    script: '/assets/pages/commute-cost.js',
    appName: 'Commute Cost Calculator',
    breadcrumb: 'Commute cost',
    body: `
    <div class="workspace">
      <form class="card calc" id="calc" novalidate>
        <fieldset>
          <legend>Your journey</legend>
          <div class="grid">
            <div class="field">
              <label for="currency">Currency &amp; region</label>
              <select id="currency"></select>
            </div>
            <div class="field">
              <label for="mode">How you travel</label>
              <select id="mode">
                <option value="car">By car</option>
                <option value="transport">Public transport</option>
              </select>
            </div>
            <div class="field">
              <label for="days-week">Commute days / week</label>
              <input type="number" id="days-week" step="0.5" min="0" max="7" value="3" inputmode="decimal">
            </div>
            <div class="field">
              <label for="weeks-year">Worked weeks / year</label>
              <input type="number" id="weeks-year" step="1" min="1" max="52" value="46" inputmode="numeric">
            </div>
          </div>
        </fieldset>

        <fieldset id="fs-car">
          <legend>Driving</legend>
          <div class="grid">
            <div class="field">
              <label for="distance">One-way distance</label>
              <div class="affix">
                <input type="number" id="distance" step="0.1" min="0" value="12" inputmode="decimal">
                <span class="unit" id="unit-distance">miles</span>
              </div>
              <span class="hint">Doubled automatically for the round trip.</span>
            </div>
            <div class="field">
              <label for="eff-unit">Efficiency unit</label>
              <select id="eff-unit">
                <option value="mpg-uk">Miles per gallon (UK)</option>
                <option value="mpg-us">Miles per gallon (US)</option>
                <option value="l100">Litres per 100 km</option>
              </select>
            </div>
            <div class="field">
              <label for="efficiency" id="label-efficiency">Vehicle fuel economy (mpg)</label>
              <input type="number" id="efficiency" step="0.1" min="0.1" value="45" inputmode="decimal">
            </div>
            <div class="field">
              <label for="fuel-price" id="label-fuel">Fuel price per litre</label>
              <div class="affix">
                <span class="sym" data-sym>£</span>
                <input type="number" id="fuel-price" step="0.01" min="0" value="1.42" inputmode="decimal">
              </div>
            </div>
            <div class="field">
              <label for="parking">Parking &amp; tolls / day</label>
              <div class="affix">
                <span class="sym" data-sym>£</span>
                <input type="number" id="parking" step="0.5" min="0" value="0" inputmode="decimal">
              </div>
            </div>
            <div class="field">
              <label for="running" id="label-running">Wear, tyres &amp; servicing per mile</label>
              <div class="affix">
                <span class="sym" data-sym>£</span>
                <input type="number" id="running" step="0.01" min="0" value="0" inputmode="decimal">
              </div>
              <span class="hint">Optional. Tyres, servicing &amp; depreciation often double fuel cost.</span>
            </div>
          </div>
        </fieldset>

        <fieldset id="fs-transport" hidden>
          <legend>Fares</legend>
          <div class="grid">
            <div class="field">
              <label for="fare-type">Ticket type</label>
              <select id="fare-type">
                <option value="daily">Pay per day</option>
                <option value="season">Annual season ticket</option>
              </select>
            </div>
            <div class="field" id="wrap-fare-season" hidden>
              <label for="fare-season">Annual season ticket</label>
              <div class="affix">
                <span class="sym" data-sym>£</span>
                <input type="number" id="fare-season" step="10" min="0" value="1800" inputmode="decimal">
              </div>
            </div>
            <div class="field" id="wrap-fare-daily">
              <label for="fare-daily" id="label-fare-daily">Return fare per day</label>
              <div class="affix">
                <span class="sym" data-sym>£</span>
                <input type="number" id="fare-daily" step="0.1" min="0" value="9.60" inputmode="decimal">
              </div>
            </div>
            <div class="field">
              <label for="extras">Other daily travel cost</label>
              <div class="affix">
                <span class="sym" data-sym>£</span>
                <input type="number" id="extras" step="0.5" min="0" value="0" inputmode="decimal">
              </div>
              <span class="hint">Station parking, connecting bus, etc.</span>
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend>Your unpaid travel time</legend>
          <div class="grid-2">
            <div class="field">
              <label for="minutes">Round trip travel time</label>
              <div class="affix">
                <input type="number" id="minutes" step="1" min="0" max="720" value="58" inputmode="numeric">
                <span class="unit">min/day</span>
              </div>
            </div>
            <div class="field">
              <label for="time-rate">Value an hour of time at</label>
              <div class="affix">
                <span class="sym" data-sym>£</span>
                <input type="number" id="time-rate" step="0.01" min="0" value="15.00" inputmode="decimal">
              </div>
              <span class="hint" id="hint-rate">Your hourly rate puts travel time on the same scale as cash.</span>
            </div>
          </div>
        </fieldset>

        <p class="error" id="error" hidden role="alert"></p>
      </form>

      <section class="result-card result-sticky is-loss" aria-live="polite">
        <div class="result-kicker">Annual commute cost</div>
        <div class="headline">
          <span class="big bad" id="out-cash">—</span>
          <span class="big-label" id="out-cash-label"></span>
        </div>

        <div class="tiles">
          <div class="tile"><span class="v" id="out-per-day">—</span><span class="k">Cash / commute day</span></div>
          <div class="tile"><span class="v" id="out-hours">—</span><span class="k">Unpaid travel hrs / yr</span></div>
          <div class="tile"><span class="v" id="out-weeks">—</span><span class="k">Working weeks of travel</span></div>
          <div class="tile"><span class="v" id="out-time-value">—</span><span class="k">Time valued at your rate</span></div>
        </div>

        <div class="chart-block">
          <div class="chart-title"><span>Cash vs unpaid time value</span></div>
          <div id="commute-bars"></div>
        </div>

        <div class="table-scroll">
          <table>
            <caption>Annual cash breakdown</caption>
            <thead><tr><th scope="col">Item</th><th scope="col">Per year</th></tr></thead>
            <tbody id="breakdown"></tbody>
          </table>
        </div>

        <p class="note" id="out-summary"></p>

        <div class="actions">
          <button type="button" class="btn" id="btn-send-true-wage">Use in True Hourly Wage →</button>
          <button type="button" class="btn btn-secondary" id="btn-share-link">Copy private link</button>
        </div>
        <div class="status-toast" id="share-toast" role="status" aria-live="polite"></div>
      </section>
    </div>

    <div class="prose">
      <h2>Why cash and time are kept separate</h2>
      <p>Fuel and train fares leave your bank account directly; commuting hours leave your calendar. Showing both on the same scale — without double-counting them into a single inflated sum — makes the real trade-off obvious. When you click <strong>Use in True Hourly Wage</strong>, your daily cash cost feeds into the numerator while travel time feeds into the denominator.</p>
    </div>`,
    faqs: [
      {
        q: 'How are UK mpg, US mpg, and L/100km handled?',
        a: 'UK mpg converts at 4.54609 litres per imperial gallon and prices fuel per litre; US mpg prices directly per US gallon; L/100km uses metric distance and litres directly. Switching efficiency units converts your existing value cleanly rather than mixing units.'
      },
      {
        q: 'Is an annual season ticket cheaper on a hybrid schedule?',
        a: 'Often not. Select Annual season ticket and enter your normal daily return fare alongside it — the calculator shows whether daily fares beat the season ticket and how many trips per year you need to break even.'
      },
      {
        q: 'Does fuel alone reflect the true cost of driving?',
        a: 'No. Tyres, servicing, insurance mileage bands, and depreciation routinely add as much again as fuel. Enter a per-mile or per-km running cost to capture the full driving cost.'
      }
    ]
  },

  /* =========================================================================
   * 5. HOURLY TO SALARY (/hourly-to-salary/)
   * ========================================================================= */
  {
    slug: 'hourly-to-salary/',
    outFile: 'hourly-to-salary/index.html',
    priority: '0.8',
    title: 'Hourly to Salary Calculator — Convert Hourly Rate to Annual Pay',
    description: 'Convert an hourly rate into daily, weekly, monthly and annual gross pay — or turn an annual salary back into an hourly rate. Instant and accurate for any weekly hours.',
    ogDescription: 'Convert an hourly rate into daily, weekly, monthly and annual gross pay — and back again.',
    eyebrow: 'Pay conversion',
    h1: 'Hourly to salary calculator',
    standfirst: 'Convert an hourly rate into daily, weekly, monthly and annual pay — or work backwards from an advertised salary to its contracted hourly rate.',
    script: '/assets/pages/hourly-to-salary.js',
    appName: 'Hourly to Salary Calculator',
    breadcrumb: 'Hourly & salary',
    body: `
    <div class="workspace">
      <form class="card calc" id="calc" novalidate>
        <fieldset>
          <legend>What you know</legend>
          <div class="grid">
            <div class="field">
              <label for="currency">Currency &amp; region</label>
              <select id="currency"></select>
            </div>
            <div class="field">
              <label for="direction">Start from</label>
              <select id="direction">
                <option value="hourly">An hourly rate</option>
                <option value="annual">An annual salary</option>
              </select>
            </div>
            <div class="field" id="wrap-hourly">
              <label for="hourly-rate">Hourly rate</label>
              <div class="affix">
                <span class="sym" data-sym>£</span>
                <input type="number" id="hourly-rate" step="0.01" min="0" value="15.00" inputmode="decimal">
              </div>
            </div>
            <div class="field" id="wrap-annual" hidden>
              <label for="annual-salary">Annual salary</label>
              <div class="affix">
                <span class="sym" data-sym>£</span>
                <input type="number" id="annual-salary" step="500" min="0" value="32000" inputmode="decimal">
              </div>
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend>Your working pattern</legend>
          <div class="grid">
            <div class="field">
              <label for="hours-week">Paid hours / week</label>
              <input type="number" id="hours-week" step="0.5" min="0.5" max="168" value="37.5" inputmode="decimal">
              <span class="hint">37.5 is common in the UK; 40 in the US &amp; Canada; 38 in Australia.</span>
            </div>
            <div class="field">
              <label for="days-week">Days / week</label>
              <input type="number" id="days-week" step="0.5" min="0.5" max="7" value="5" inputmode="decimal">
            </div>
            <div class="field">
              <label for="weeks-year">Paid weeks / year</label>
              <input type="number" id="weeks-year" step="1" min="1" max="52" value="52" inputmode="numeric">
              <span class="hint">Use 52 if holiday is paid; lower for unpaid-leave contracting.</span>
            </div>
          </div>
        </fieldset>

        <p class="error" id="error" hidden role="alert"></p>
      </form>

      <section class="result-card result-sticky" aria-live="polite">
        <div class="result-kicker">Gross pay conversion</div>
        <div class="headline">
          <span class="big" id="out-head">—</span>
          <span class="big-label" id="out-head-label"></span>
        </div>

        <div class="table-scroll">
          <table>
            <caption>The same gross pay across every period</caption>
            <thead><tr><th scope="col">Period</th><th scope="col">Gross pay</th><th scope="col">Paid hours</th></tr></thead>
            <tbody>
              <tr><td>Per hour</td><td id="p-hour">—</td><td>1h</td></tr>
              <tr><td>Per day</td><td id="p-day">—</td><td id="h-day">—</td></tr>
              <tr><td>Per week</td><td id="p-week">—</td><td id="h-week">—</td></tr>
              <tr><td>Per month</td><td id="p-month">—</td><td id="h-month">—</td></tr>
              <tr><td><strong>Per year</strong></td><td><strong id="p-year">—</strong></td><td id="h-year">—</td></tr>
            </tbody>
          </table>
        </div>

        <p class="note" id="out-summary"></p>

        <div class="actions">
          <a class="btn" id="link-to-true-wage" href="/">See true rate after unpaid time →</a>
          <button type="button" class="btn btn-secondary" id="btn-share-link">Copy private link</button>
        </div>
        <div class="status-toast" id="share-toast" role="status" aria-live="polite"></div>
      </section>
    </div>

    <div class="prose">
      <h2>Why the “double it and add three zeros” rule drifts</h2>
      <p>Doubling an hourly rate and adding three zeros assumes 2,000 paid hours a year (close to a 40-hour week over 52 weeks = 2,080 hours). On a 37.5-hour contract you work 1,950 paid hours, so the shortcut overstates annual salary by nearly 7%. Monthly pay here is always annual pay divided by 12 — never weekly pay × 4, because an average calendar month has 4.33 weeks.</p>
    </div>`,
    faqs: [
      {
        q: 'Should I enter 52 paid weeks or 48?',
        a: 'Use 52 if you are an employee with paid annual leave, because your salary covers all 52 weeks. Use a lower number if you are a contractor or seasonal worker who is genuinely unpaid during time off.'
      },
      {
        q: 'Why does the monthly amount differ from four times my weekly pay?',
        a: 'A year has 52 weeks and 12 months, so an average month contains 4.33 weeks rather than 4. Dividing annual pay by 12 matches how monthly salaries are actually paid.'
      },
      {
        q: 'Does this include commuting or unpaid breaks?',
        a: 'No — this converts your contracted gross pay only. Click “See true rate after unpaid time” to carry these exact numbers straight into the True Hourly Wage calculator.'
      }
    ]
  },

  /* =========================================================================
   * 6. PRO RATA SALARY (/pro-rata-salary/)
   * ========================================================================= */
  {
    slug: 'pro-rata-salary/',
    outFile: 'pro-rata-salary/index.html',
    priority: '0.8',
    title: 'Pro Rata Salary & Holiday Calculator — Part-Time & Term-Time Pay',
    description: 'Work out what a full-time salary pays on part-time or term-time hours, plus your pro rata holiday entitlement in days and hours.',
    ogDescription: 'Calculate your exact pro rata salary and paid holiday allowance for part-time or term-time hours.',
    eyebrow: 'Part-time & term-time',
    h1: 'Pro rata salary calculator',
    standfirst: 'A role advertised as “pro rata” quotes the full-time salary, not what you will receive. Enter the full-time terms and your actual schedule to see your true share and holiday allowance.',
    script: '/assets/pages/pro-rata-salary.js',
    appName: 'Pro Rata Salary Calculator',
    breadcrumb: 'Pro rata salary',
    body: `
    <div class="workspace">
      <form class="card calc" id="calc" novalidate>
        <fieldset>
          <legend>The full-time post</legend>
          <div class="grid">
            <div class="field">
              <label for="currency">Currency &amp; region</label>
              <select id="currency"></select>
            </div>
            <div class="field">
              <label for="fte-salary">Advertised full-time salary</label>
              <div class="affix">
                <span class="sym" data-sym>£</span>
                <input type="number" id="fte-salary" step="500" min="0" value="32000" inputmode="decimal">
              </div>
            </div>
            <div class="field">
              <label for="fte-hours">Full-time hours / week</label>
              <input type="number" id="fte-hours" step="0.5" min="1" max="100" value="37.5" inputmode="decimal">
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend>Your part-time schedule</legend>
          <div class="grid">
            <div class="field">
              <label for="my-hours">Your hours / week</label>
              <input type="number" id="my-hours" step="0.5" min="0.5" max="100" value="22.5" inputmode="decimal">
            </div>
            <div class="field">
              <label for="my-days">Your days / week</label>
              <input type="number" id="my-days" step="0.5" min="0.5" max="7" value="3" inputmode="decimal">
            </div>
            <div class="field">
              <label for="my-weeks">Paid weeks / year</label>
              <input type="number" id="my-weeks" step="1" min="1" max="52" value="52" inputmode="numeric">
              <span class="hint">52 for year-round; e.g. 39 for term-time only.</span>
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend>Paid leave allowance</legend>
          <div class="grid">
            <div class="field">
              <label for="holiday-weeks">Full-time leave (weeks / year)</label>
              <input type="number" id="holiday-weeks" step="0.1" min="0" max="20" value="5.6" inputmode="decimal">
              <span class="hint" data-holiday-note></span>
            </div>
          </div>
          <div class="toggle-box">
            <label class="toggle-head">
              <span class="toggle-title">
                <input type="checkbox" id="uk-cap" checked>
                Apply UK statutory 28-day cap
              </span>
              <span class="toggle-sub">UK rule only</span>
            </label>
          </div>
        </fieldset>

        <p class="error" id="error" hidden role="alert"></p>
      </form>

      <section class="result-card result-sticky" aria-live="polite">
        <div class="result-kicker">Your pro rata pay</div>
        <div class="headline">
          <span class="big" id="out-salary">—</span>
          <span class="big-label" id="out-salary-label"></span>
        </div>

        <div class="tiles">
          <div class="tile"><span class="v" id="out-fraction">—</span><span class="k">Share of full-time</span></div>
          <div class="tile"><span class="v" id="out-monthly">—</span><span class="k">Gross / month</span></div>
          <div class="tile"><span class="v" id="out-hourly">—</span><span class="k">Hourly rate (same as FTE)</span></div>
          <div class="tile"><span class="v" id="out-holiday">—</span><span class="k">Paid leave / year</span></div>
        </div>

        <div class="chart-block">
          <div class="chart-title"><span>Full-time vs your share</span></div>
          <div id="prorata-bars"></div>
        </div>

        <div class="table-scroll">
          <table>
            <caption>Full-time post vs your pro rata pay</caption>
            <thead><tr><th scope="col">Period</th><th scope="col">Full-time</th><th scope="col">You</th></tr></thead>
            <tbody>
              <tr><td>Per year</td><td id="f-year">—</td><td id="m-year">—</td></tr>
              <tr><td>Per month</td><td id="f-month">—</td><td id="m-month">—</td></tr>
              <tr><td>Per week worked</td><td id="f-week">—</td><td id="m-week">—</td></tr>
              <tr><td>Per hour</td><td id="f-hour">—</td><td id="m-hour">—</td></tr>
            </tbody>
          </table>
        </div>

        <p class="note" id="out-holiday-note"></p>

        <div class="actions">
          <button type="button" class="btn" id="btn-share-link">Copy private link</button>
        </div>
        <div class="status-toast" id="share-toast" role="status" aria-live="polite"></div>
      </section>
    </div>

    <div class="prose">
      <h2>How pro rata pay and leave work</h2>
      <p>Pro rata means “in proportion”. Your weekly hours divided by full-time weekly hours gives your hours fraction; for term-time or seasonal roles, paid weeks divided by 52 multiplies on top. Because pay and hours scale by the same factor, your hourly rate must match a full-time colleague on the same grade.</p>
      <p>Holiday law varies by country. In the UK, statutory leave is 5.6 weeks capped at 28 days (including bank holidays); in the EU, Australia, and New Zealand statutory minimums start at 4 weeks; in the US paid leave is set by contract. Edit the full-time leave weeks field to match your contract anywhere in the world.</p>
    </div>`,
    faqs: [
      {
        q: 'Should my pro rata hourly rate equal a full-time worker’s rate?',
        a: 'Yes. Because both pay and hours scale by the exact same fraction, the hourly rate stays identical. If an employer’s pro rata quote produces a lower hourly rate, the maths is wrong and worth challenging.'
      },
      {
        q: 'How does the UK 28-day statutory holiday cap work?',
        a: 'Under UK law, statutory minimum holiday is 5.6 weeks multiplied by days worked per week, capped at 28 days even if you work 6 or 7 days. Uncheck the UK statutory cap box if you are outside the UK or have a more generous contractual allowance.'
      },
      {
        q: 'How does term-time only working affect pro rata pay?',
        a: 'Both reductions multiply: your weekly hours ratio times your paid weeks ratio (for example, 30/37.5 × 39/52 = 0.60, or 60% of the full-time salary), usually paid in 12 equal monthly instalments.'
      }
    ]
  },

  /* =========================================================================
   * 7. OVERTIME PAY (/overtime-pay/)
   * ========================================================================= */
  {
    slug: 'overtime-pay/',
    outFile: 'overtime-pay/index.html',
    priority: '0.8',
    title: 'Overtime Pay Calculator — Time and a Half, Double Time & Effective Rate',
    description: 'Calculate overtime pay at time and a half, double time, or any custom multiplier. See your total weekly gross pay, annual extra income, and blended hourly rate.',
    ogDescription: 'Calculate overtime pay at any multiplier, plus annual projection and blended hourly rate.',
    eyebrow: 'Extra hours',
    h1: 'Overtime pay calculator',
    standfirst: 'Time and a half, double time, or any custom contract multiplier. See what extra shifts add to your week, your blended rate, and your year.',
    script: '/assets/pages/overtime-pay.js',
    appName: 'Overtime Pay Calculator',
    breadcrumb: 'Overtime pay',
    body: `
    <div class="workspace">
      <form class="card calc" id="calc" novalidate>
        <fieldset>
          <legend>Your normal week</legend>
          <div class="grid">
            <div class="field">
              <label for="currency">Currency &amp; region</label>
              <select id="currency"></select>
            </div>
            <div class="field">
              <label for="rate">Normal hourly rate</label>
              <div class="affix">
                <span class="sym" data-sym>£</span>
                <input type="number" id="rate" step="0.01" min="0" value="15.00" inputmode="decimal">
              </div>
            </div>
            <div class="field">
              <label for="normal-hours">Normal hours / week</label>
              <input type="number" id="normal-hours" step="0.5" min="0" max="168" value="37.5" inputmode="decimal">
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend>The overtime</legend>
          <div class="grid">
            <div class="field">
              <label for="ot-hours">Overtime hours</label>
              <input type="number" id="ot-hours" step="0.5" min="0" max="168" value="6" inputmode="decimal">
            </div>
            <div class="field">
              <label for="ot-mult">Overtime multiplier</label>
              <select id="ot-mult">
                <option value="1.5">Time and a half (1.5×)</option>
                <option value="2">Double time (2×)</option>
                <option value="1.25">Quarter extra (1.25×)</option>
                <option value="1.3333">Time and a third (1.33×)</option>
                <option value="1">Normal rate (1×)</option>
                <option value="custom">Custom multiplier</option>
              </select>
            </div>
            <div class="field" id="wrap-custom" hidden>
              <label for="ot-custom">Custom multiplier</label>
              <div class="affix">
                <input type="number" id="ot-custom" step="0.05" min="0.1" max="10" value="1.75" inputmode="decimal">
                <span class="unit">×</span>
              </div>
            </div>
            <div class="field">
              <label for="ot-weeks">Weeks / year you do this</label>
              <input type="number" id="ot-weeks" step="1" min="0" max="52" value="20" inputmode="numeric">
            </div>
          </div>
        </fieldset>

        <p class="error" id="error" hidden role="alert"></p>
      </form>

      <section class="result-card result-sticky is-gain" aria-live="polite">
        <div class="result-kicker">Weekly gross pay with overtime</div>
        <div class="headline">
          <span class="big good" id="out-total">—</span>
          <span class="big-label" id="out-total-label"></span>
        </div>

        <div class="tiles">
          <div class="tile"><span class="v" id="out-ot-rate">—</span><span class="k">Overtime hourly rate</span></div>
          <div class="tile"><span class="v good" id="out-ot-pay">—</span><span class="k">Overtime pay alone</span></div>
          <div class="tile"><span class="v" id="out-effective">—</span><span class="k">Blended hourly rate</span></div>
          <div class="tile"><span class="v" id="out-annual">—</span><span class="k">Annual extra (gross)</span></div>
        </div>

        <div class="chart-block">
          <div class="chart-title"><span>Base pay vs overtime pay</span></div>
          <div id="ot-bar"></div>
          <div class="legend-row" id="ot-legend"></div>
        </div>

        <div class="table-scroll">
          <table>
            <caption>This week’s breakdown</caption>
            <thead><tr><th scope="col">Element</th><th scope="col">Hours</th><th scope="col">Rate</th><th scope="col">Pay</th></tr></thead>
            <tbody>
              <tr><td>Normal hours</td><td id="r-nh">—</td><td id="r-nr">—</td><td id="r-np">—</td></tr>
              <tr><td>Overtime</td><td id="r-oh">—</td><td id="r-or">—</td><td id="r-op">—</td></tr>
              <tr><td><strong>Total</strong></td><td id="r-th">—</td><td id="r-tr">—</td><td><strong id="r-tp">—</strong></td></tr>
            </tbody>
          </table>
        </div>

        <p class="note" id="out-summary"></p>

        <div class="actions">
          <button type="button" class="btn" id="btn-share-link">Copy private link</button>
        </div>
        <div class="status-toast" id="share-toast" role="status" aria-live="polite"></div>
      </section>
    </div>

    <div class="prose">
      <h2>Overtime rules differ sharply by country</h2>
      <p>In the UK there is no automatic statutory right to a premium overtime multiplier — it depends on your contract, provided your average hourly pay stays above the National Minimum Wage. In the US, non-exempt employees covered by the Fair Labor Standards Act (FLSA) must legally receive at least 1.5× beyond 40 hours in a workweek. If your extra hours are <em>unpaid</em>, enter them in the <a href="/">true hourly wage calculator</a> instead to see how much they dilute your rate.</p>
    </div>`,
    faqs: [
      {
        q: 'How is time and a half calculated?',
        a: 'Multiply your normal hourly rate by 1.5, then multiply by your overtime hours. Double time uses a multiplier of 2.0.'
      },
      {
        q: 'Does overtime get taxed at a higher rate?',
        a: 'Overtime is taxed as normal income, not at a special overtime tax rate. However, because it sits on top of your existing earnings, it is taxed at your marginal bracket — which can feel steeper than your average tax rate.'
      },
      {
        q: 'What if I work unpaid overtime?',
        a: 'Paid overtime at a multiplier above 1× raises your blended hourly rate. Unpaid overtime lowers it — use the Unpaid overtime field on the True Hourly Wage page to measure the exact drop.'
      }
    ]
  },

  /* =========================================================================
   * 8. PAY RISE (/pay-rise/)
   * ========================================================================= */
  {
    slug: 'pay-rise/',
    outFile: 'pay-rise/index.html',
    priority: '0.8',
    title: 'Pay Rise Calculator — Percentage, Monthly Gain & Real Terms After Inflation',
    description: 'Calculate a pay rise as a percentage, monthly difference, and real-terms purchasing power after inflation. Works from a new salary or a percentage — including pay cuts.',
    ogDescription: 'Your pay rise as a percentage, per month, and after inflation — the number that decides whether it is a rise at all.',
    eyebrow: 'Inflation check',
    h1: 'Pay rise calculator',
    standfirst: 'The headline percentage, the monthly difference, and the figure that actually decides whether it was a rise: what survives once inflation takes its cut.',
    script: '/assets/pages/pay-rise.js',
    appName: 'Pay Rise & Real Terms Calculator',
    breadcrumb: 'Pay rise',
    body: `
    <div class="workspace">
      <form class="card calc" id="calc" novalidate>
        <fieldset>
          <legend>The offer</legend>
          <div class="grid">
            <div class="field">
              <label for="currency">Currency &amp; region</label>
              <select id="currency"></select>
            </div>
            <div class="field">
              <label for="basis">I know</label>
              <select id="basis">
                <option value="salary">The new salary</option>
                <option value="percent">The percentage offered</option>
              </select>
            </div>
            <div class="field">
              <label for="old-salary">Current annual salary</label>
              <div class="affix">
                <span class="sym" data-sym>£</span>
                <input type="number" id="old-salary" step="500" min="0" value="32000" inputmode="decimal">
              </div>
            </div>
            <div class="field" id="wrap-new">
              <label for="new-salary">New annual salary</label>
              <div class="affix">
                <span class="sym" data-sym>£</span>
                <input type="number" id="new-salary" step="500" min="0" value="33300" inputmode="decimal">
              </div>
            </div>
            <div class="field" id="wrap-percent" hidden>
              <label for="percent">Percentage change</label>
              <div class="affix">
                <input type="number" id="percent" step="0.1" min="-100" max="1000" value="4" inputmode="decimal">
                <span class="unit">%</span>
              </div>
            </div>
            <div class="field">
              <label for="inflation">Inflation rate (CPI)</label>
              <div class="affix">
                <input type="number" id="inflation" step="0.1" min="-50" max="200" value="3.0" inputmode="decimal">
                <span class="unit">%</span>
              </div>
              <span class="hint">Set to 0 to ignore inflation.</span>
            </div>
          </div>
        </fieldset>

        <p class="error" id="error" hidden role="alert"></p>
      </form>

      <section class="result-card result-sticky is-gain" id="result-card" aria-live="polite">
        <div class="result-kicker">Headline vs real-terms change</div>
        <div class="headline">
          <span class="big good" id="out-pct">—</span>
          <span class="big-label" id="out-pct-label"></span>
        </div>

        <div class="tiles">
          <div class="tile"><span class="v" id="out-annual">—</span><span class="k">Annual difference (gross)</span></div>
          <div class="tile"><span class="v" id="out-monthly">—</span><span class="k">Monthly difference (gross)</span></div>
          <div class="tile"><span class="v" id="out-real-pct">—</span><span class="k">Change in real terms</span></div>
          <div class="tile"><span class="v" id="out-real-value">—</span><span class="k">New pay in today’s money</span></div>
        </div>

        <div class="chart-block">
          <div class="chart-title"><span>Nominal pay vs buying power</span></div>
          <div id="rise-bars"></div>
        </div>

        <div class="table-scroll">
          <table>
            <caption>Before and after (gross)</caption>
            <thead><tr><th scope="col">Period</th><th scope="col">Now</th><th scope="col">After</th><th scope="col">Difference</th></tr></thead>
            <tbody>
              <tr><td>Per year</td><td id="o-year">—</td><td id="n-year">—</td><td id="d-year">—</td></tr>
              <tr><td>Per month</td><td id="o-month">—</td><td id="n-month">—</td><td id="d-month">—</td></tr>
              <tr><td>Per week</td><td id="o-week">—</td><td id="n-week">—</td><td id="d-week">—</td></tr>
            </tbody>
          </table>
        </div>

        <p class="note" id="out-verdict"></p>
        <p class="note">Gross figures before <span data-tax-label>tax and deductions</span>. If the rise requires extra hours or more office days, run both sides in <a href="/compare/">Compare jobs</a>.</p>

        <div class="actions">
          <button type="button" class="btn" id="btn-share-link">Copy private link</button>
        </div>
        <div class="status-toast" id="share-toast" role="status" aria-live="polite"></div>
      </section>
    </div>

    <div class="prose">
      <h2>Why real terms uses division, not subtraction</h2>
      <p>Inflation compounds rather than subtracts: a 4% rise against 3% inflation gives <code>(1.04 ÷ 1.03) − 1 = +0.97%</code> in real buying power. Whenever your rise sits below inflation, your payslip number climbs while what it buys shrinks — a real-terms pay cut.</p>
    </div>`,
    faqs: [
      {
        q: 'How do you calculate a pay rise percentage?',
        a: 'Subtract your old salary from your new salary, divide by the old salary, and multiply by 100. Always divide by the original salary, never the new one.'
      },
      {
        q: 'What is a real-terms pay rise?',
        a: 'It is the change in your purchasing power after inflation, calculated accurately as (1 + rise) ÷ (1 + inflation) − 1. If inflation exceeds your pay rise, your real-terms change is negative.'
      },
      {
        q: 'Why does less than the monthly gross rise land in my bank account?',
        a: 'Because a pay increase sits at the top of your earnings, so it is reduced at your marginal tax and deduction rate — often leaving 55% to 70% of the gross rise as extra take-home cash.'
      }
    ]
  },

  /* =========================================================================
   * 9. ALL CALCULATORS HUB (/calculators/)
   * ========================================================================= */
  {
    slug: 'calculators/',
    outFile: 'calculators/index.html',
    priority: '0.85',
    title: 'All Pay & Time Calculators | My Actual Rate',
    description: 'Eight free, private, zero-tracker calculators for what your time and pay are really worth: true hourly wage, job offer comparison, cost in work hours, commute cost, and more.',
    ogDescription: 'Eight free, private calculators for what your time and pay are really worth.',
    eyebrow: 'All tools',
    h1: 'All pay and time calculators',
    standfirst: 'Every calculator runs instantly in your browser, stores nothing on any server, and adapts to your currency and working pattern.',
    script: null,
    appName: null,
    breadcrumb: 'All calculators',
    body: `
    <h2>Core tools</h2>
    <ul class="cards">
      <li><a href="/">
        <span class="tag">Flagship</span>
        <span class="t">True hourly wage</span>
        <span class="d">Your actual hourly rate after unpaid commute, breaks, prep, unpaid overtime, direct work costs, and optional take-home tax.</span>
      </a></li>
      <li><a href="/compare/">
        <span class="tag">New in v3.0</span>
        <span class="t">Compare job offers &amp; WFH</span>
        <span class="d">Put two job offers — or office vs hybrid vs remote — head-to-head on true hourly rate, unpaid hours, and travel cash.</span>
      </a></li>
      <li><a href="/work-hours-cost/">
        <span class="tag">Money → Time</span>
        <span class="t">Cost in work hours</span>
        <span class="d">Price any purchase or recurring monthly subscription in hours and working days of your real time.</span>
      </a></li>
    </ul>

    <h2>Supporting pay &amp; commute calculators</h2>
    <ul class="cards">
      <li><a href="/commute-cost/">
        <span class="t">Commute cost</span>
        <span class="d">Annual cash and unpaid hours for driving (UK mpg, US mpg, L/100km) or public transport, with season-ticket breakeven.</span>
      </a></li>
      <li><a href="/hourly-to-salary/">
        <span class="t">Hourly to salary (and back)</span>
        <span class="d">Convert an hourly rate into daily, weekly, monthly, and annual gross pay — or work backwards from any salary.</span>
      </a></li>
      <li><a href="/pro-rata-salary/">
        <span class="t">Pro rata salary &amp; holiday</span>
        <span class="d">What a full-time salary pays on part-time or term-time hours, plus pro rata paid leave entitlement.</span>
      </a></li>
      <li><a href="/overtime-pay/">
        <span class="t">Overtime pay</span>
        <span class="d">Time and a half, double time, or any custom multiplier — plus your blended hourly rate and annual extra.</span>
      </a></li>
      <li><a href="/pay-rise/">
        <span class="t">Pay rise &amp; real terms</span>
        <span class="d">The percentage, monthly difference, and true purchasing power once inflation is compounded out.</span>
      </a></li>
    </ul>

    <div class="prose">
      <h2>Built for honesty and privacy</h2>
      <p>Every tool here uses the same verified calculation engine with zero tracking cookies, zero ads, and zero external CDNs. When you copy a shareable link, your figures are encoded inside the URL <code>#hash</code> fragment — which web browsers never transmit to servers.</p>
      <p>Looking for our formulas and methodology in plain text for research or AI assistants? Read <a href="/llms.txt">/llms.txt</a> or <a href="/llms-full.txt">/llms-full.txt</a>.</p>
    </div>`,
    faqs: [
      {
        q: 'Is any of my salary data stored or transmitted?',
        a: 'No. All calculations, SVG charts, and PNG payslip exports run locally inside your browser. Nothing is logged, stored on a server, or shared with third parties.'
      },
      {
        q: 'Which currencies and regions are supported?',
        a: 'Seven currencies (GBP, USD, EUR, CAD, AUD, NZD, INR) with region-aware standard working weeks, typical commute times, fuel units, tax labels, and editable paid-leave defaults.'
      }
    ]
  }
];

---
id: introduction
course: buyside-foundations
n: 1
week: 1
title: What buy-side investing actually is
locale: en
minutes: 15
status: draft
book: true
sources:
  - sal-capital/courses/buyside-foundations/docs/index.md
  - sal-capital/courses/buyside-foundations/docs/00-charter-and-sources.md
  - sal-capital/courses/buyside-foundations/docs/01-introduction.md
---

## About This Course {#about-this-course}

> Theory, math, and code for the slowest end of the trading spectrum: **positions held for
> weeks to years**, where patience, structure, and cost discipline — not reaction speed —
> carry the edge. First course of the Sal Capital curriculum; the direct descendant of the
> Meridian courses (market-making, stat-arb, long-horizon options), with the same flat
> voice, the same citation discipline, and the same refusal to present a backtest as a
> track record. {#s1-1}

### Who this is for {#s1-2}

The operator of a small, honest desk — and specifically the reader who has worked through
(or will work through) the Meridian courses and now asks the buy-side questions: *where
is the edge, how is this different from gambling, and how do I validate a strategy that
gives me four data points a year?* You need:
- **Probability at undergraduate level.** Expectation, variance, compounding. The heaviest
  math here is the Kelly criterion and a regression — nothing beyond it.
- **Comfort reading code.** TypeScript code shapes throughout; the ones marked
  **[meridian]** already run in the sister repo and are on the port list.
- **Patience with genuinely slow feedback.** Market-making tells you in hours whether
  you're wrong; an options cycle tells you monthly; a factor tilt can take a decade.
  Chapter 8 is the master chapter on what that does to validation — this
  course is honest about it from page one.
{#s1-3}

### What this course actually is {#s1-4}

The working syllabus for running **investor capital as a disciplined desk** — a
prop-style or fund-style mandate measured in years, built from documented risk premia,
structural dislocations, and behavioral discipline, with every claim cited and every
strategy pre-registered before it is sized. It is **not** stock tips, market forecasts,
or "passive income" content. Every chapter follows the same five-part shape as the
Meridian courses:
1. **What it is** — one paragraph, plain language.
2. **Math sketch** — the minimum equations you need to implement it.
3. **When it works / when it breaks** — the empirical edges, with real episodes.
4. **Code shape** — TypeScript interfaces and pure functions the desk implements.
5. **Sources** — papers, indices, books, and desk measurements with sample sizes.
{#s1-5}

### The map: four op tempos, one discipline {#s1-6}

The table the whole curriculum hangs off (Meridian's three-column comparison, extended): {#s1-7}

| | Stat-arb | Market-making | Options (Meridian) | **Buy-side (this course)** |
|---|---|---|---|---|
| The bet | A spread reverts | Spread pays for inventory + adverse selection | Implied vol exceeds realized | A risk premium, mispricing, or structural flow is real and persistent |
| Holding period | Hours–weeks | Milliseconds–minutes | Weeks–months | **Weeks–years** |
| Edge source | Universe filtering + regime detection | Latency, queue position, inventory | VRP + structure + sizing | **Patience, capacity, behavior, structure — ch. 2** |
| What kills you | Cointegration break | Toxic flow, inventory blow-up | The fat left tail | **Capitulation at the bottom, fee/tax drag, concentration** |
| Risk control lives in | The stop and re-fit | The re-quote (ms) | The structure, at entry | **Size, structure, and exit rule — chosen before entry, never revised under pressure** |
| Feedback cadence | Days | Hours | Months | **Months–years — the defining constraint** |
{#s1-8}

One row deserves its own sentence: the buy side is **not a volume game**. Nobody pays
you for turnover here; every unnecessary trade is a fee, a tax event, and a chance to be
wrong, and chapter 3 shows the evidence that the average investor's activity is itself
the largest self-inflicted cost in the field. {#s1-9}

### The curriculum this course opens {#s1-10}

1. **Buy-Side Foundations** (this course) — the frame: edge, behavior, sizing,
   benchmarks, data, costs, validation, production.
2. **Options Income & Hedging** — the near-direct port of Meridian's options-desk
   course to equity-index underlyings, §1256 tax treatment, and two genuinely new
   chapters (concentrated-position hedging, tax-aware mechanics).
3. **Factor & Systematic Equity** — point-in-time data, factor construction,
   cross-sectional backtesting with purge/embargo, tax-aware implementation.
4. **Macro, Carry & Special Situations** — trend, carry, spin-offs, closed-end funds.
{#s1-11}

The desk documents this course trains you to use are in the repo root:
`docs/RANKED_PLAN.md` (the live strategy plan and session ledger), `docs/DECISIONS.md`
(the binding decision log), `docs/DATA_PLAN.md`, and `docs/FUND_BEHAVIOR_PLAN.md`. {#s1-12}

## 0. Course charter & sources {#0-course-charter-and-sources}

### The promise {#s2-1}

Every claim in this course is one of three things, and is labeled as which:
1. **A theorem or identity** — derivable from stated assumptions (the arithmetic of active management, the Kelly criterion, the volatility drag on geometric returns). These are true the way arithmetic is true.
2. **An empirical regularity with citations** — the equity risk premium, the variance risk premium via the CBOE PUT index, factor premia, the activist-13D announcement effect. These have decades of data behind them and **can still stop working** — this course contains a worked example of one that did (the index-inclusion effect, ch. 2), kept in deliberately, because watching an edge die in the data is the best inoculation against trusting old citations.
3. **A desk measurement** — a number produced by the Sal Capital engine on real data, cited to its journal entry with its sample size. **At course birth this tier is nearly empty** — the desk's own tape (options-chain snapshots, filings collectors) started accruing in session 1 and the first scored cycles are months away. Where the Meridian options course could cite #12/#42/#96, this course says "not yet measured" and names the collector that will measure it. That honesty is the standard, not a gap to apologize for.
{#s2-2}

What you will not find: stock picks, market forecasts, backtests without cost and tax models, the word "income" used as if it were riskless, survivor-only performance quoted without the `UPPER-BOUND` caveat, or any suggestion that a strategy's win rate means anything without its loss distribution and its feedback cadence. {#s2-3}

### The one-sentence version of the whole course {#s2-4}

**The buy side pays you for warehousing real risks, supplying patience where others are forced to sell, and working niches too small for large capital — and nearly all of that payment is forfeited by the average participant through fees, taxes, turnover, and capitulation, which is why the discipline *is* the edge.** {#s2-5}

### Notation {#s2-6}

| Symbol | Meaning |
|---|---|
| \(r_p\), \(r_b\), \(r_f\) | portfolio, benchmark, and risk-free return |
| \(\alpha\), \(\beta\) | intercept and slope of the excess-return regression (ch. 5) |
| \(\mu\), \(\sigma\) | arithmetic mean return and volatility (annualized) |
| \(g\) | geometric (compound) growth rate — \(g \approx \mu - \sigma^2/2\) |
| \(SR\) | Sharpe ratio \((\mu - r_f)/\sigma\); \(SE(SR) \approx \sqrt{(1+SR^2/2)/N}\) |
| \(f\), \(f^*\) | bet fraction; Kelly-optimal fraction (ch. 4) |
| IC | information coefficient — correlation between a signal and subsequent returns |
| CAR | cumulative abnormal return around an event |
| NAV | net asset value; this desk publishes **NAV per share, monthly, never restated** (`docs/DECISIONS.md` D2) |
| sleeve | one strategy's capital allocation with its own cap, benchmark, and gate |
| DD | drawdown, always quoted from the realised-first equity curve |
{#s2-7}

Returns are annualized unless a holding period is stated; costs and taxes are charged in every worked example at the rates in the desk cost model (ch. 7, forthcoming; summary in `docs/FABLE_ALPHA_MANDATE.md` §4). {#s2-8}

### The load-bearing sources {#s2-9}

The field is old and the evidence is public. A half-dozen books and a dozen papers carry most of the weight; each chapter cites its own. {#s2-10}

**Books** — Ilmanen, *Expected Returns* (the encyclopedia of risk premia — closest in spirit to ch. 2); Greenblatt, *You Can Be a Stock Market Genius* (special situations, ch. 2 §2.3); Sinclair, *Positional Option Trading* (the options bridge to the Meridian course); Bernstein, *The Four Pillars of Investing* (the behavioral base rate, ch. 3); López de Prado, *Advances in Financial Machine Learning* (the validation machinery, chs. 4–5 and the forthcoming ch. 8). {#s2-11}

**Papers** — Sharpe (1991), "The Arithmetic of Active Management"; Grossman & Stiglitz (1980) on why markets are exactly inefficient enough to pay for real work; Fama & French (1993, 2015) and the AQR century-of-factor-premia datasets; Whaley (2002) and Bondarenko (2019) on the PUT index; Israelov & Nielsen (2014) on what covered-call "income" actually is; Barber & Odean (2000) on what trading costs households; Shleifer & Vishny (1997), "The Limits of Arbitrage," on why edges persist; Brav, Jiang, Partnoy & Thomas (2008) on activist 13Ds; Cohen, Polk & Silli on best-ideas concentration; Greenwood & Sammon (2024), "The Disappearing Index Effect"; Bailey & López de Prado (2014), "The Deflated Sharpe Ratio." {#s2-12}

**Indices as evidence** — CBOE **PUT** and **BXM**: four decades of investable, third-party-computed proof that a mechanical option-selling rule delivers equity-like returns at lower volatility — and the template for this desk's "ungated twin" benchmark discipline (ch. 5). The S&P index family total-return series and FRED's T-bill series are the hurdle rails. {#s2-13}

**The desk's own measurements** — cited to `docs/RANKED_PLAN.md` and future journal entries, always with sample sizes. Where a desk measurement and the literature disagree, the course says so and trusts neither by default. {#s2-14}

### The honesty rules (inherited from the Meridian courses, with one addition) {#s2-15}

- Costs **and taxes** are charged in every worked example — for this desk taxes are frequently the largest single cost (ch. 7), and any result that only survives under an optimistic tax assumption is shown failing under the realistic one.
- Win rates are never quoted without the loss distribution; returns are never quoted without the drawdown; nothing is quoted without its sample size.
- Every strategy chapter has a **"when it breaks"** section, and the break case is a real historical episode, not a hypothetical.
- Survivor-only data is labeled `UPPER-BOUND` wherever it appears, and no promotion decision may cite it.
- **The addition for this course: feedback cadence is stated next to every claim.** "This premium is real (40 years of monthly data)" and "this premium is real (8 quarters of our own tape)" are different kinds of sentence, and a buy-side desk that conflates them will size a guess like a fact. The cadence column is load-bearing everywhere in this curriculum.
{#s2-16}

## What it is {#what-it-is}

The buy side is the business of **owning risk on purpose**: deploying capital into positions whose expected compensation you have measured, for holding periods long enough that the compensation — not the noise — dominates the outcome. **A buy-side desk is a disciplined warehouse for three things other market participants pay to shed: risk they cannot hold, time they do not have, and positions too small to be worth their while.** Everything else in this curriculum — the taxonomy of edges (ch. 2), the behavioral discipline (ch. 3), the sizing math (ch. 4), the benchmark rail (ch. 5) — is the craft of running that warehouse without lying to yourself at a feedback cadence of a handful of meaningful data points per year. {#s3-1}

That definition is deliberately unglamorous. It contains no forecasts, no genius, and no secrets — and it is already more than most market participants can execute, which is precisely why it pays. {#s3-2}

## The three franchise lines {#the-three-franchise-lines}

Every legitimate buy-side operation — an endowment, a multi-strategy fund, this desk — is some mix of three businesses: {#s4-1}

**1. Collecting risk premia.** The equity premium, the variance risk premium, factor premia, carry. These are payments for warehousing real risk (drawdowns, gap risk, decade-long droughts), documented across decades, and available to anyone — which means the business is not *finding* them but *holding* them at a size that survives their worst historical episode, net of costs. Chapter 2 §2.1 is the inventory. {#s4-2}

**2. Supplying patience and liquidity to the constrained.** Funds facing redemptions sell at bottoms; index funds transact on announcement schedules everyone can read; institutions dump spun-off subsidiaries their mandate forbids holding; leveraged holders are liquidated into falling markets. Capital that is *not* forced — the defining structural property of a prop-style desk, and the property this desk's fund-mimicking frame deliberately stress-tests rather than assumes (see "the mandate decision" below) — gets paid for taking the other side. Chapter 2 §2.2–2.3. {#s4-3}

**3. Not paying away the edge.** Fees, taxes, spreads, turnover, and panic are the counter-business: the average investor hands back some or all of lines 1 and 2 through them (ch. 3 has the measurements). A desk that merely *avoids the give-back* — low turnover, tax-aware structures, rules instead of moods — captures an edge with zero informational advantage. It is the least glamorous line and the most reliable. {#s4-4}

The mix is a mandate decision, and the mandate is the single most underrated risk control in the field: it decides what you can be forced to do, and **everything a market can force you to do, it will eventually force you to do at the worst price.** {#s4-5}

## The mandate spectrum (and where Sal Capital sits) {#the-mandate-spectrum-and-where-sal-capital-sits}

| Mandate | Capital | Can be forced to sell by | Structural edge available |
|---|---|---|---|
| Mutual fund / ETF | public, daily liquidity | daily redemptions, index rules, tracking-error limits | almost none — it *is* the forced flow |
| Hedge fund | LPs, gated quarterly-ish | redemptions after drawdowns, prime-broker margin, career risk | some — until the gate meets a 2008 |
| Endowment / family office | permanent-ish | spending policy, committee panic | large, if governance holds |
| **Prop / personal** | own | **only its own leverage and its own nerve** | the maximum available |
{#s5-1}

Sal Capital's decided frame (`docs/DECISIONS.md` D2) is deliberately hybrid: **the capital is prop, the books are kept like a fund** — simulated LP share classes, management and performance fees with a high-water mark, quarterly-redemption stress scenarios, monthly unrestated NAV per share. The desk therefore *earns* the prop-capital patience edge only if it can demonstrate, on its own simulated redemption stress, that it would have survived a fund's constraints anyway. Rehearsing the harder mandate while holding the easier one is the point: it converts "we would have held through 2022" from a story into a computed line on the tear-sheet. {#s5-2}

## What this is not {#what-this-is-not}

- **Not market-making.** The MM desk is paid a spread for standing in the flow for milliseconds; this desk pays that spread (once, at entry) as a cost of doing business, and holds through thousands of the MM desk's full inventory cycles.
- **Not sell-side research.** The sell side is paid for activity — commissions, spreads, deal fees — and its output is calibrated to generate it. Every incentive in this curriculum runs the other way: the correct number of trades is the minimum the thesis requires.
- **Not a volume game, and not a conviction game.** Turnover is a cost center (ch. 3), and conviction is not a sizing input (ch. 4). The two sentences the desk's doctrine inherits verbatim from Meridian: *no edge → no position*, and *position size is a risk lever, not an alpha lever*.
- **Not gambling — conditionally.** The difference is not confidence or intelligence; it is that every position answers five questions before size goes on (which edge bucket; what sizing rule; what exit rule; how will we know we were right for the reason we thought; what evidence preceded capital). The five questions are the mandate's §3 and they reappear as this course's spine. A position that cannot answer them **is** gambling, whatever its narrative.
{#s6-1}

## When it works / when it breaks {#when-it-works-when-it-breaks}

**Works:** when the desk's structural situation (unforced capital, small size, long horizon) is actually exploited — patience deployed *at* the moments it is worth the most, which are by construction the moments it feels worst to deploy. The literature's recurring finding is that the premia are fattest exactly when holding them is hardest; the mandate exists to pre-commit the holding. {#s7-1}

**Breaks:** at the operator. The instrument-level failure modes (drawdowns, droughts, fat tails) are priced and survivable at pre-registered size; the operator-level ones — capitulating at the bottom, doubling a loser on conviction, revising an exit rule mid-drawdown, mistaking eleven green months for proof — are not priced, and they are the actual cause of most retail and much institutional underperformance. Chapter 3 is the evidence; chapters 4–5 and the validation machinery are the engineering response: **every discretionary decision this course cannot eliminate, it forces to be made in advance.** {#s7-2}

## Code shape {#code-shape}

The mandate as a type — every sleeve on the desk hangs off these fields: {#s8-1}

```typescript {#s8-2}
/** One strategy sleeve's mandate. The desk-level fund frame is DECISIONS.md D2. */
export interface SleeveMandate {
  id: string;                        // 'core-b8', 'wheel-spx-b1', 'activist-b9a', ...
  franchise: 'risk-premia' | 'structural-flow' | 'cost-discipline';
  /** The §2 edge bucket this sleeve claims — unnameable bucket = invalid sleeve. */
  edgeBucket: '2.1-premium' | '2.2-behavioral' | '2.3-structural';
  /** Sleeve cap as a fraction of desk NAV — a risk lever, never an alpha lever. */
  sleeveFrac: number;
  /** Pre-registered before the first position; the sleeve is judged on this only. */
  preRegisteredMetric: string;
  /** The ungated-twin / passive hurdle rendered on every tear-sheet (ch. 5). */
  benchmark: string;
  /** Exit discipline chosen at entry: time-, level-, or thesis-invalidation-based. */
  exitRule: string;
  /** D1 ladder position. Promotion is mechanical, streaks don't vote. */
  status: 'scored-paper' | 'token-capital' | 'sized' | 'cut';
}
```

### Sources {#s8-3}

- Sharpe (1991), "The Arithmetic of Active Management" — the identity that frames the whole field: before costs, active is average; after costs, below it. The buy side's escape routes from that identity are exactly ch. 2's buckets.
- Grossman & Stiglitz (1980) — markets are inefficient precisely to the extent required to pay for the work of making them efficient.
- Shleifer & Vishny (1997), "The Limits of Arbitrage" — why constrained capital leaves money on the table for unconstrained capital.
- Swensen, *Pioneering Portfolio Management* — the mandate-design argument from the institution that exploited it best.
- Meridian: `docs/RESEARCH_FINDINGS.md` §1 (size-invariance of edge), `docs/FABLE_ALPHA_MANDATE.md` §10 (the trading doctrine this desk inherits), options course §12 (the validation problem this course generalizes).
- Sal Capital: `docs/FABLE_ALPHA_MANDATE.md` §1–§3 (the seed framing), `docs/DECISIONS.md` D1–D2 (the mandate decisions this chapter teaches).
{#s8-4}

::: ship {#ship}
Write the mandate of your desk on one page: whose capital it is, for how long, what risk it takes on purpose, and three things it will never do.
:::

::: explain
- What is the desk paid for, if not for forecasts?
- Where on the mandate spectrum does yours sit, and who should not invest in it?
:::

---
id: discovery-data
course: buyside-foundations
n: 6
week: 6
title: Discovery & data — point-in-time or it didn't happen
locale: en
minutes: 9
status: draft
book: true
sources:
  - sal-capital/courses/buyside-foundations/docs/06-discovery-and-data.md
---

## What it is {#what-it-is}

The chapter that supplies the raw material for every sleeve and, in the same breath, states the two ways that raw material lies. **Discovery** is where candidate ideas come from — the universe scan that runs before anyone trades a single name: EDGAR/XBRL fundamentals, cross-sectional factor screens, options-chain screens, event calendars, and institutional-flow filings, each behind a swap-seam data interface with a free Tier-F source wired first (`DATA_PLAN.md`). **Data discipline** is the pair of non-negotiable rails that keep a backtest from flattering itself: **point-in-time availability** (a test may see a datum only as of the date the public could) and **survivorship control** (a universe reconstructed from today's survivors reads high, and any result on one is capped `UPPER-BOUND` — cannot certify a deploy, however strong the statistic). Discovery finds candidates cheaply and continuously; it decides nothing. The verdict belongs to ch. 8, and it only means something if these two rails held while the data was assembled. {#s1-1}

## Math sketch {#math-sketch}

### The two silent inflators {#s2-1}

A backtested return is a sum of the real edge and two biases that are always signed the same way — up: {#s2-2}

```math {#s2-3}
\hat{r}_{\text{backtest}} \;=\; r_{\text{true}} \;+\; b_{\text{survivor}} \;+\; b_{\text{look-ahead}} \;-\; c
```

Both bias terms are strictly non-negative in expectation, which is what makes them dangerous: they never warn you by making a good strategy look bad. **Survivorship** (\(b_{\text{survivor}}\)): a universe built from names that exist *today* silently deletes every company that went to zero, merged away, or delisted, so the average is taken over winners. The literature places the inflation at roughly **1–4 pts/yr for broad US equity universes and materially worse for small- and micro-cap**, where delisting is common (Tier B — verify against the specific universe before quoting the decimal; the figure is a range, not a constant). **Look-ahead** (\(b_{\text{look-ahead}}\)): using a datum before the public had it — most often a *restated* financial fed in at period-end instead of the *as-reported* number at its filing date, or an index membership known only in hindsight. Neither bias shrinks with sample size; more survivor-only years is more confident wrongness. {#s2-4}

### The availability-date rule {#s2-5}

The rail that kills look-ahead is a single inequality enforced in code. A backtest running as of time \(t\) may read a datum \(d\) only if {#s2-6}

```math {#s2-7}
t \;\ge\; \text{availableAt}(d) \;=\; \text{filedAt}(d) + \text{processingLag}
```

where `availableAt` is the *filing/publication* date plus realistic processing lag — **never the period-end date the datum describes**. A Q4 earnings number dated December 31 was not public until the 10-K was filed in February; a 13F position dated March 31 was not public until the mid-May filing 45 days later. The desk's discipline (`DATA_PLAN.md`; `FUND_BEHAVIOR_PLAN.md` §4): **every row carries `filedAt`, nothing joins on period-end, and the ported `look-ahead.ts` Proxy guard wraps every backtest read** so a violation throws rather than quietly inflating the result. {#s2-8}

### 6.1 Discovery — the universe scan (cadence: continuous/periodic; it finds, never decides) {#s2-9}

The pattern is Meridian's, transplanted (`mm-suitability-scorer.ts`, `hl-universe-discovery.ts`): **build a swap-seam data-source interface, wire a real free source behind it, then score and rank the whole universe before trading one name.** The buy-side sources, Tier F first: {#s2-10}

| Domain | Free source (Tier F) | Interface | Cadence / lag | Discovers |
|---|---|---|---|---|
| Fundamentals | EDGAR XBRL `companyfacts`/frames; full-text search | `IFundamentalsSource` | as-filed, `filedAt`-keyed | value/quality screens (B3); spin-off Form 10s, going-concern language (B5a) |
| Prices/corp-actions | Alpaca (IEX), Yahoo, Stooq, Tiingo | `IPriceSource` | daily EOD; survivors-only | momentum/low-vol screens; the tape for everything |
| Options chains | Cboe delayed JSON; Tradier sandbox | `IOptionsChainSource` | hourly snapshot → daily decision | IV rank, skew, term-structure screens (B1/B2) |
| Event calendars | Nasdaq/exchange calendars; EDGAR 8-K/Form 10 | — | scheduled | ex-div, earnings, spin-off pipeline, index-change dates (B5a) |
| Institutional flow | EDGAR 13F/13D/Form 4; FINRA SI; CFTC COT | `IFilingsSource` | 13F quarterly/≤45d · 13D event/5-bd · Form 4 ~2d · SI bi-monthly/~T+9 · COT weekly/3d | activist follow, best-ideas clone, insider clusters, crowding (B9) |
{#s2-11}

Two rules ride on top of the table. First, discovery output is a *ranked candidate list*, not a trade — the same universe-scan-before-anyone-trades order Meridian runs. Second, a flow signal is an **OOS-gated input**: it earns its place only with a measured out-of-sample information coefficient or event-CAR *before* it moves a live decision (mandate §5.5's honesty rail, `FUND_BEHAVIOR_PLAN.md` §3), never on the strength of a plausible story about what the smart money is doing. {#s2-12}

### 6.2 Point-in-time or it didn't happen {#s2-13}

The availability-date inequality above is the whole of it, applied relentlessly. The three places it is most often violated, in ascending subtlety: (1) **restatement** — using GAAP numbers as they read now rather than as first filed (EDGAR's as-filed XBRL is the defense; the free tier makes genuine point-in-time achievable, at the cost of building the standardization layer yourself); (2) **index membership** — screening within *today's* S&P 500 constituents over a decade when a third of them joined mid-window (point-in-time constituency, e.g. Norgate P1, is a named purchase-order blocker, `DATA_PLAN.md` §9); (3) **the reporting lag itself** — trading a 13F on quarter-end rather than at `filedAt + 1 trading day`, which is the difference between a real edge and a time machine. Free scrape-ish sources (Yahoo, Cboe delayed) are fine for research and the desk's own forward tape; they are never trusted for a live fill without a quality check. {#s2-14}

### 6.3 Survivorship and the UPPER-BOUND verdict {#s2-15}

Survivorship is not a discount to apply — it is a **ceiling on what the result can claim**. The desk ports Meridian's `survivorship-gate.ts` (`applySurvivorshipGate`, the `UPPER-BOUND` verdict tier): a backtest run on a survivor-only universe is stamped `UPPER-BOUND`, meaning *the true number is at or below this and cannot be certified for a deploy, however strong it reads*. The gate's `DEFAULT_SURVIVOR_SAFE_DAYS` heuristic (Meridian used ~5 years, reasoning that almost no large-cap name goes to zero inside that window) is a large-cap assumption and **must be re-tuned downward for the small- and micro-cap universes where this desk's structural edges live** (B5a, B9a, B9c), because that is exactly where delisting is frequent and the bias is largest. The clean fix is delisted-inclusive history (Norgate/Sharadar, P1–P3), bought only when a named strategy's named validation step is actually blocked by the cap. Until then the rail does its job: it refuses to let survivor-only data be promoted, so the desk under-claims rather than over-deploys. {#s2-16}

## When it works / when it breaks {#when-it-works-when-it-breaks}

**Works:** as a division of labor. Discovery is deliberately cheap, wide, and free-tier — its whole value is surfacing candidates the desk would never have hand-picked (a spin-off buried in a Form 10, a cluster of insider buys in a name nobody covers). The two rails then guarantee that whatever survives discovery is measured on data the strategy could actually have traded, so the number handed to ch. 8 is honest by construction, not by hope. {#s3-1}

**Breaks:** silently, and only in the direction of optimism, which is why the rails are mechanical and not matters of judgment. A single unguarded period-end join, one survivor-only universe promoted past its `UPPER-BOUND` stamp, one restated fundamental, and the backtest becomes a confident fiction that the operator has no felt reason to distrust — the numbers look *better*, not broken. The subtler failure is **discovery treated as decision**: a well-ranked screen is a hypothesis, and a desk that sizes off a screen without the ch. 8 gate has skipped the only step that separates a candidate from an edge. The two rails also cannot manufacture history they lack — a free source with no delisted names cannot be un-survivored by cleverness, only by buying the data or capping the claim. {#s3-2}

## Code shape {#code-shape}

```typescript {#s4-1}
/** Every data source is a swap-seam: mock + real, config-selected, safe default on.
 *  The real v1 of each is the Tier-F free source in DATA_PLAN. */
export interface IFundamentalsSource {
  /** As-filed, point-in-time. Returns only facts whose filedAt <= asOf. */
  factsAsOf(cik: string, asOf: number): FiledFact[];
}
export interface FiledFact {
  cik: string; tag: string; value: number;
  periodEnd: number;               // what the datum describes
  filedAt: number;                 // when the public could see it — the ONLY legal join key
}

/** The look-ahead rail: a read is legal iff the datum was available by the as-of clock.
 *  Ported look-ahead.ts wraps every backtest read in this guard; a violation throws. */
export function availableAt(f: FiledFact, processingLagMs = 0): number {
  return f.filedAt + processingLagMs;      // never periodEnd
}
export function assertPointInTime(f: FiledFact, asOf: number): void {
  if (asOf < availableAt(f)) throw new LookAheadError(f.tag, f.filedAt, asOf);
}

/** The survivorship verdict — a ceiling, not a discount. */
export type UniverseVerdict = 'certified' | 'UPPER-BOUND';
export function applySurvivorshipGate(
  universeHasDelisted: boolean, spanDays: number, survivorSafeDays: number,
): UniverseVerdict {
  // survivor-only, or a span long enough that delisting matters, caps the claim.
  return universeHasDelisted && spanDays <= survivorSafeDays ? 'certified' : 'UPPER-BOUND';
}

/** Discovery output — a ranked candidate, never a position. */
export interface DiscoveryCandidate {
  ticker: string; cusip: string;   // CUSIP-first matching (TICKER_COLLISION lesson)
  screen: 'value' | 'quality' | 'momentum' | 'iv-rank' | 'skew' | 'spin-off' | 'activist-13d' | 'insider-cluster';
  score: number;                   // cross-sectional rank within the scanned universe
  asOf: number;                    // the point-in-time clock this candidate was scored under
}
```

### Sources {#s4-2}

- Mandate `docs/FABLE_ALPHA_MANDATE.md` §5 (the discovery playbook and its Meridian analogues), §5.1 (point-in-time and the survivorship-gate transplant).
- `docs/DATA_PLAN.md` (Tier-F-first sources per domain, the swap-seam interfaces, and §9's purchase order — every paid buy gated on a named blocker); `docs/FUND_BEHAVIOR_PLAN.md` §4 (`filedAt`-keyed joins, CUSIP-first entity matching, event-block discipline).
- Meridian: `src/stat-arb/research/survivorship-gate.ts` (`applySurvivorshipGate`, the `UPPER-BOUND` tier, `DEFAULT_SURVIVOR_SAFE_DAYS`), `look-ahead.ts` (the Proxy read-guard), `src/market-making/screen/mm-suitability-scorer.ts` + `scripts/hl-universe-discovery.ts` (the scan-before-you-trade pattern), `docs/TICKER_COLLISION_POSTMORTEM.md` (CUSIP-first, never name-string, matching).
- Survivorship/look-ahead magnitudes: standard in the empirical-finance literature (e.g. the CRSP delisting-return corrections; Fama-French universe construction) — **Tier B, verify the specific figure against the specific universe**; the desk treats the bias as a ceiling, not a point estimate. Verified framing 2026-07-17.
- Point-in-time index constituency and delisted-inclusive prices: Norgate / Sharadar coverage (`DATA_PLAN.md` §1–§2), verified 2026-07-17.
{#s4-3}

::: ship {#ship}
Choose one figure your strategy needs, such as earnings. Find three past values and the date each became public. Show what a backtest would have known too early if you had used the wrong date.
:::

::: explain
- What does point-in-time mean, to someone who has never seen a database?
- Which companies are missing from your list because they no longer exist?
:::

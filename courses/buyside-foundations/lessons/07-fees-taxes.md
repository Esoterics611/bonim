---
id: fees-taxes
course: buyside-foundations
n: 7
week: 7
title: Fees, taxes & frictions — the cost stack that decides thin edges
locale: en
minutes: 10
status: draft
book: true
sources:
  - sal-capital/courses/buyside-foundations/docs/07-fees-taxes-and-frictions.md
---

## What it is {#what-it-is}

The chapter that charges every cost, in every worked example, at the realistic rate — and re-ranks the strategies afterward, because on this desk **taxes are frequently the largest single cost, and modelling costs honestly flips leaderboards rather than merely shrinking numbers** (Meridian's finding, `RESEARCH_FINDINGS.md` §1: *"adding realistic costs reverses the leaderboard, not just the level"*). The buy-side cost stack differs in composition from a crypto market-maker's — spreads and impact are smaller, but a whole tax layer appears that the MM desk never had — and the discipline is identical: nothing is quoted structurally-only, every result is re-priced under a small sweep of assumptions so that a strategy which survives *only* the optimistic tax case is visibly fragile rather than blended into a single flattering line. One decision-log caveat rides over the entire chapter: **D5 (tax jurisdiction) is still open** (`DECISIONS.md`), so every after-tax figure here assumes US federal rates, verified 2026-07-17, with **state tax not yet in the model** — which means every after-tax number below is an *upper bound* on what is actually kept, and is flagged as such. {#s1-1}

## Math sketch {#math-sketch}

### The after-tax compounding arithmetic — why turnover is expensive twice {#s2-1}

A pre-tax compound return \(r\) over \(N\) years, realized (and taxed at rate \(\tau\)) at different cadences, produces very different terminal wealth. Two paths bound the range: **defer and tax once at the end**, versus **realize every year**: {#s2-2}

```math {#s2-3}
W_{\text{defer}} = 1 + \big[(1+r)^N - 1\big](1-\tau), \qquad W_{\text{churn}} = \big(1 + r(1-\tau)\big)^N
```

At \(r = 7\%\) and \(N = 30\) years, using the verified 2026 top-of-schedule federal rates below: {#s2-4}

| Path (7%/yr, 30 yr, federal-only) | Terminal multiple | Relative to deferred-LTCG |
|---|---|---|
| Defer, tax once at LTCG 23.8% | **6.04×** | — |
| Realize annually at LTCG 23.8% | 4.76× | −21% |
| Realize annually at STCG 40.8% | **3.38×** | −44% |
{#s2-5}

Read the bottom row against the top: **the same 7% pre-tax return keeps nearly twice the terminal wealth when deferred at the long-term rate versus churned at the short-term rate.** This is the quantitative case for the desk's low-turnover default (ch. 1, franchise line 3): turnover is a cost twice over — the spread paid to trade, and the tax cadence accelerated. A thesis you would otherwise exit at month eleven is worth holding to month thirteen for the LTCG rate alone, and the exit rule (ch. 3) should price that. (These figures fall further once D5 adds state tax; federal-only overstates what is kept.) {#s2-6}

### The §1256 lever — the same trade, a different rate {#s2-7}

For broad-based index options (SPX, not SPY), **Section 1256** imposes a blended **60% long-term / 40% short-term** treatment *regardless of holding period*. For an income book that holds monthly cycles — so all gains are short-term absent §1256 — the effect at top federal brackets is: {#s2-8}

```math {#s2-9}
\tau_{1256} = 0.6\,(23.8\%) + 0.4\,(40.8\%) = 30.6\%\quad\text{vs}\quad\tau_{\text{equity-option}} = 40.8\%
```

roughly **10 points of the gain**, on identical economics, purchased by choosing SPX over SPY as the underlying. This is why B1 is SPX-preferred (`RANKED_PLAN.md` §3.2): the tax treatment is part of the thesis, not an afterthought. It is a *rate* advantage, not a return claim — the pre-tax P&L is the same; §1256 keeps more of it. {#s2-10}

### The wash-sale window — the harvesting trap {#s2-11}

A realized loss is disallowed if a "substantially identical" security is bought within **±30 days** (a 61-day window centered on the sale), and the rule reaches **options on the same underlying**. The consequence for this desk is specific: a tax-loss-harvesting program cannot run naively *concurrent* with a wheel/covered-call program on the same name, because the option leg re-establishes the position inside the window and voids the harvest. The defense is a wash-sale detector on the tax-lot ledger, deferred in the build only until a harvesting strategy actually exists (`RANKED_PLAN.md` §3.3). {#s2-12}

### 7.1 The cost stack (charge every line, every backtest) {#s2-13}

Magnitudes are approximate 2026 figures — **verify at use**; the discipline is charging them, not the exact decimal: {#s2-14}

| Cost | Typical magnitude (verify) | Note |
|---|---|---|
| Equity/ETF commission | ~$0 at most US retail brokers now | Was real historically — don't assume free when backtesting older periods |
| Bid-ask spread | bps for liquid large-caps; 1%+ for micro-caps / far-OTM options | The dominant cost in small-caps and thin option wings |
| Market impact | negligible at desk size in liquid names; real in micro-caps | Meridian's linear model ports: `impactBps = min(1000, λ·notional/ADV)` — cap ADV participation |
| Options per-contract fee | ~$0.50–0.65/contract | Small but real for high-contract-count books (the wheel, spreads) |
| Assignment/exercise fee | $0–15, broker-dependent | Check the broker; some now free |
| Early-assignment risk | real near ex-dividend on short calls | A dividend-motivated early exercise turns a covered call into an unplanned sale — model it |
| Margin interest | mid-to-high single digits %/yr | Relevant for any leveraged sleeve |
| Short-borrow fee | ~0.3–1%/yr "easy"; tens of %/yr "hard-to-borrow"/"special" | The dominant short-leg cost in equities — **no crypto analogue, genuinely new work** (Meridian stat-arb §10) |
| ETF/fund expense ratio | 0.03%–1%+ | A steady, easy-to-underestimate drag on any fund-of-fund sleeve |
| Foreign transaction / FX conversion | varies | Relevant for international diversification |
| Foreign dividend withholding | 15–30%+ by treaty | Easy to forget when comparing international vs domestic yield |
{#s2-15}

Turnover is where these compound: every unnecessary trade is a spread, a possible impact cost, a per-contract fee, *and* a tax-cadence acceleration (the arithmetic above). The correct trade count is the minimum the thesis requires (ch. 1). {#s2-16}

### 7.2 Taxes — the 2026 facts (verified) and the open jurisdiction {#s2-17}

Verified 2026-07-17 against current sources (`RANKED_PLAN.md` §1); **US federal, D5 state posture open**: {#s2-18}

| Item | 2026 treatment (federal, verified) | Desk consequence |
|---|---|---|
| Long-term capital gains | 0 / 15 / 20% (0% ≤ $48,350 single; 20% > $533,400) | The reward for >1-year holds — a real reason not to exit a thesis early |
| Net investment income tax (NIIT) | +3.8% above \(200k/\)250k MAGI | Stacks on both LT and ST; the "+3.8%" in every rate above |
| Short-term capital gains | ordinary income rates (top 37% + NIIT) | The default for anything held ≤1 year — the churn penalty |
| Section 1256 contracts | 60/40 blended, regardless of holding period | The SPX-vs-SPY lever (§ math above) — SPX-preferred for B1 |
| Wash-sale rule | loss disallowed on ±30-day repurchase; reaches options on the same underlying | Blocks naive harvesting concurrent with a wheel/covered-call book |
| Qualified dividends | preferential rate if holding-period met | A covered call can break the qualified-holding-period clock — verify before an income overlay on dividend payers |
| Assignment / protective-put holding-period reset | qualified-covered-call and straddle/constructive-sale rules can convert LT to ST or suspend the clock | A real trap for overlays on appreciated concentrated positions (B4) — **needs proper tax research, not a guess from this document** |
{#s2-19}

The honest posture on the last two rows: they are flagged, not modelled, because they turn on facts (the specific strike relative to price, the exact holding period) the desk cannot assume. Any B4 concentrated-position hedge is a *research-and-tax* task before it is a code task (`RANKED_PLAN.md` B4). And the whole table is federal — **until D5 closes, no after-tax return is fully trusted; the model states its jurisdiction assumption on every tear-sheet rather than burying it.** {#s2-20}

### 7.3 The three honesty layers, plus the sweep {#s2-21}

Ported from Meridian's P&L accounting (`PNL_ACCOUNTING.md` §6) and extended one layer for the fund frame (ch. 5): every strategy reports (1) **structural** — the raw thesis edge before any cost, which cannot be flattered by assumption-shopping; (2) **net** — structural minus real costs *and* taxes at the desk cost model; (3) **net-of-fees** — minus simulated management/performance fees (D2), what a simulated LP keeps; and (4) **the sweep** — the same result re-priced under a few cost/tax assumptions (SPX vs SPY treatment; a state-tax band standing in for the open D5; a pessimistic spread), so that a strategy surviving only the optimistic cell is visibly fragile rather than averaged into one benign number. {#s2-22}

## When it works / when it breaks {#when-it-works-when-it-breaks}

**Works:** as a re-ranking. Charging the full stack does not merely shrink returns uniformly — it reorders the menu, because high-turnover and short-borrow-heavy strategies pay costs a low-turnover core never sees. The §1256 lever and the deferral arithmetic are pure, permanent, structural edges available with zero informational advantage: keeping ten points more of the same gain, or nearly doubling terminal wealth by not churning, are exactly the "not paying away the edge" franchise line, quantified. {#s3-1}

**Breaks:** through the assumptions the model cannot yet make. D5 being open means every after-tax figure is a federal-only upper bound; a desk that forgets this will over-report kept return by the size of its state's rate. The qualified-covered-call and constructive-sale rules are genuine traps that a plausible-sounding overlay can spring silently — the only defense is treating B4 as a tax-research task and refusing to size it on a guess. And costs verified at one date drift: broker commissions, borrow rates, and even tax brackets reprice, so every figure here carries its verified-date and the instruction to re-check at use, not to trust the decimal a year later. {#s3-2}

## Code shape {#code-shape}

```typescript {#s4-1}
/** The cost model — charged in every backtest; no structural-only number ships alone. */
export interface CostModel {
  commissionUsd(order: Order): number;
  spreadCostUsd(order: Order, halfSpreadBps: number): number;   // tape-real, not assumed
  impactBps(notionalUsd: number, advUsd: number, lambdaBps: number): number; // min(1000, λ·n/ADV)
  borrowCostUsd(shortNotionalUsd: number, borrowAprFrac: number, days: number): number;
}

/** Tax treatment as a first-class field on every realized lot. */
export type TaxTreatment =
  | { kind: 'short-term' }                     // ordinary + NIIT
  | { kind: 'long-term' }                      // 0/15/20 + NIIT, holdingDays > 365
  | { kind: 'section-1256' };                  // 60/40 blended, regardless of holding period

/** Federal-only until D5 closes; jurisdiction is a stated assumption, never a silent one. */
export interface TaxAssumptions {
  ltcgRate: number; stcgRate: number; niit: number;   // verified 2026-07-17
  jurisdiction: 'us-federal';                          // D5 OPEN — state band lives in the sweep
}
export function effectiveRate(t: TaxTreatment, a: TaxAssumptions): number {
  switch (t.kind) {
    case 'short-term':   return a.stcgRate + a.niit;                        // ~40.8%
    case 'long-term':    return a.ltcgRate + a.niit;                        // ~23.8%
    case 'section-1256': return 0.6 * (a.ltcgRate + a.niit) + 0.4 * (a.stcgRate + a.niit); // ~30.6%
  }
}

/** The four reporting layers — a tear-sheet without all four does not render. */
export interface HonestyLayers {
  structuralUsd: bigint;   // before any cost
  netUsd: bigint;          // minus real costs AND taxes
  netOfFeesUsd: bigint;    // minus simulated mgmt/perf fees (D2) — the LP-truth number
  sweep: { label: string; netUsd: bigint }[];   // re-priced under alt cost/tax cells incl. a state-tax band
}
```

### Sources {#s4-2}

- Mandate `docs/FABLE_ALPHA_MANDATE.md` §4 (the cost table this chapter expands; the three-honesty-layers pattern); Meridian `docs/RESEARCH_FINDINGS.md` §1 ("costs decide thin edges; modelling them flips rankings"), `docs/PNL_ACCOUNTING.md` §6 (the honesty layers + fee sweep), `courses/stat-arb/docs/10-equities-stat-arb.md` (the short-borrow cost stack with no crypto analogue), `src/execution/slippage-model.ts` (the linear impact model).
- 2026 tax facts, **verified 2026-07-17** (`RANKED_PLAN.md` §1): LTCG 0/15/20% + 3.8% NIIT; STCG ordinary; §1256 60/40 confirmed current; wash-sale and qualified-dividend/holding-period rules. Primary references: [2026 LTCG brackets + NIIT (Kiplinger)](https://www.kiplinger.com/taxes/capital-gains-tax/602224/capital-gains-tax-rates) · [Schwab on §1256 / STCG](https://www.schwab.com/learn/story/how-are-capital-gains-taxed). **Re-verify at use; brackets and rates reprice.**
- `docs/DECISIONS.md` D2 (simulated fees / HWM — the net-of-fees layer), **D5 (tax jurisdiction — OPEN**: federal assumed, state unmodelled, stated as an assumption throughout).
- The qualified-covered-call, straddle, and constructive-sale rules (B4 overlays): **Tier C — flagged, not modelled; requires proper tax research against current IRS rules before any sizing**, per mandate §4 and `RANKED_PLAN.md` B4.
{#s4-3}

::: ship {#ship}
Charge your strategy every cost in this chapter at a realistic rate, with taxes for one country you name and a source for each. Show the return before and after, and whether it still beats its dumb version.
:::

::: explain
- Which cost is the largest, and could the strategy be built around it?
- When does trading less beat trading better?
:::

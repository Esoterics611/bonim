---
id: portfolio
course: buyside-foundations
n: 4
week: 4
title: Portfolio construction — risk budgets, not conviction
locale: en
minutes: 5
status: draft
book: true
sources:
  - sal-capital/courses/buyside-foundations/docs/04-portfolio-construction.md
---

## What it is {#what-it-is}

The chapter that answers the mandate's question 2: *what is the ex-ante sizing rule, tied to a portfolio risk budget — not conviction?* The buy side's core sizing fact was established on the sister desk as a first-class research finding and transfers unchanged: **position size is a risk lever, not an alpha lever.** Net edge per dollar is size-invariant until impact; size only scales variance. So sizing is never "how sure are we" — it is "how much of the portfolio's risk budget does this sleeve rent," and the budget is set by the arithmetic of survival (Kelly, drawdown targets, stress grids), all of it computable before the position exists. Conviction's only legitimate role is binary: the thesis either clears the five questions or it doesn't. After that, the budget speaks. {#s1-1}

## Math sketch {#math-sketch}

### Kelly, and why the desk runs half {#s2-1}

For a strategy with expected excess return \(\mu\) and variance \(\sigma^2\) (continuous approximation), the growth-optimal capital fraction is {#s2-2}

```math {#s2-3}
f^* = \frac{\mu}{\sigma^2}
```

Full Kelly maximizes long-run geometric growth *if \(\mu\) and \(\sigma\) are known exactly*. They never are, and the error is asymmetric: **betting above \(f^*\) lowers growth *and* raises variance simultaneously — past \(2f^*\), expected growth goes negative.** Since \(\hat\sigma\) is always too low in finite samples (the tail you haven't seen yet), the estimated \(f^*\) is biased high, and the safe side of the error is the only acceptable side. Hence the desk default, ported directly from Meridian's `kelly.ts` **[meridian]**: `HALF_KELLY = 0.5`. {#s2-4}

The price and the purchase, quantified. Betting a fraction \(c \cdot f^*\) delivers \(\big(2c - c^2\big)\) of full-Kelly growth, and the probability of *ever* touching \(x\) of starting wealth is approximately \(x^{\,2/c - 1}\): {#s2-5}

| \(c\) | Growth captured | P(ever halving the book) |
|---|---|---|
| 1.0 (full) | 100% | **50%** |
| 0.5 (half) | 75% | 12.5% |
| 0.25 | 44% | ~1.6% |
{#s2-6}

Half-Kelly buys a 4× reduction in the chance of ever halving for a 25% growth toll. For a fund-framed desk whose simulated LPs redeem after a halving (D2's stress scenario), that trade is not close. {#s2-7}

### Risk contribution — the budget's unit of account {#s2-8}

Portfolio variance attributes exactly to positions: with weights \(w\) and covariance \(\Sigma\), {#s2-9}

```math {#s2-10}
RC_i = \frac{w_i\,(\Sigma w)_i}{\sigma_p}, \qquad \sum_i RC_i = \sigma_p
```

The desk budgets in \(RC\), not in dollars — a 5% position in a 40-vol micro-cap and a 20% position in a 10-vol quality name are the *same size* in the only currency that matters. Two corollaries the naive dollar view misses: a position's risk cost depends on what it correlates with (the \((\Sigma w)_i\) term), and adding a low-correlation sleeve *frees* budget elsewhere — the honest quantitative case for the multi-bucket design of ch. 2. {#s2-11}

### The two liars in the covariance matrix {#s2-12}

Diversification math fails exactly when needed if fed peacetime inputs. (1) **Correlations rise toward 1 in crises** — equity/credit/carry/short-vol are one trade in a deleveraging, however uncorrelated their quiet-year daily returns. (2) **Vol clusters** — trailing σ understates entering a regime shift. The desk's response is structural, ported from Meridian's stress harness: **sizing is gated on the stress grid, not the covariance matrix.** Run every candidate book through scenario cells (spot shock × vol shock × correlation-to-1), and the sleeve's size must keep the *worst cell's* loss inside its drawdown budget. The covariance matrix optimizes; the grid vetoes. {#s2-13}

### Drawdown gates and the Pause verdict {#s2-14}

Each sleeve carries a pre-registered drawdown gate; the portfolio carries one more. Breach does not trigger liquidation — it triggers **Pause** (Meridian's `CompositeRiskGate` verdict, ported): hold, block new entries, run the review ritual. Panic-flattening a diversified book at its drawdown low is ch. 3's capitulation identity executed by a robot; the Pause primitive exists so the code never does what the operator is forbidden to do. {#s2-15}

## When it works / when it breaks {#when-it-works-when-it-breaks}

**Works:** as arithmetic, always — the budget's whole value is that it holds when the operator's judgment is at its worst. The half-Kelly desk survives its own estimation error; the RC budget catches concentration wearing a diversified costume; the stress veto catches the correlation lie before it is load-bearing. {#s3-1}

**Breaks:** through its inputs and around its edges. \(\hat\mu\) is the most dangerous number in finance — a backtested edge fed to Kelly at face value produces confident oversizing (the fix is the validation ladder: scored-paper \(\hat\mu\), deflated for multiple testing, before any sizing math sees it). The grid can only stress scenarios someone imagined — 2008 correlations exceeded every 2007 grid, which is why sleeve caps exist as the dumb, unmodeled, final bound. And the subtlest break: a budget respected in form and gamed in spirit — ten "independent" 2%-RC sleeves that are all secretly short volatility. The defense is the bucket taxonomy: risk budgets are allocated **per edge bucket** (ch. 2), not per sleeve name. {#s3-2}

## Code shape {#code-shape}

```typescript {#s4-1}
/** [meridian] Half-Kelly — ported verbatim; the comment is the reason. */
export const HALF_KELLY = 0.5;   // σ̂ is always too low in finite samples; full Kelly
                                 // bankrupts you when σ̂ underestimates σ.
export function kellyFraction(mu: number, sigma: number, scale = HALF_KELLY): number {
  return sigma > 0 ? scale * (mu / (sigma * sigma)) : 0;
}

/** Composable, stateless portfolio gates — [meridian] pattern (drawdown-gate,
 *  correlation-cap, exposure-caps). Verdict includes Pause: hold, block entries,
 *  never panic-liquidate. */
export type GateVerdict = 'Allow' | 'Pause' | 'Deny';
export interface PortfolioGate {
  id: string;
  evaluate(book: PortfolioSnapshot): GateVerdict;   // pure; composed worst-verdict-wins
}

/** Stress-as-sizing — the grid vetoes what the covariance matrix approves. */
export interface StressCell { spotShockFrac: number; volShockPts: number; corrToOne: boolean; }
export function stressAdmits(worstCellLossFrac: number, ddBudgetFrac: number): boolean {
  return worstCellLossFrac <= ddBudgetFrac;         // sized on the worst cell, not the mean
}
```

### Sources {#s4-2}

- Kelly (1956); Thorp (2006), "The Kelly Criterion in Blackjack, Sports Betting, and the Stock Market" — the growth/drawdown trade-offs and the \(x^{2/c-1}\) result.
- MacLean, Thorp & Ziemba (2011), *The Kelly Capital Growth Investment Criterion* — fractional-Kelly properties.
- López de Prado, *Advances in Financial Machine Learning* — why backtested \(\hat\mu\) must be deflated before sizing sees it.
- Meridian: `docs/RESEARCH_FINDINGS.md` §1 (size-invariance; "costs decide thin edges"), `src/stat-arb/risk/kelly.ts`, `src/market-making/risk/risk-gate.ts`, `regime-stress.ts` — the three ported shapes above.
- Sal Capital: `docs/RANKED_PLAN.md` §3 (the pre-registered bars that produce the only \(\hat\mu\) this chapter's math is allowed to consume).
{#s4-3}

::: ship {#ship}
Size one strategy from the risk budget: what the whole desk may lose, what share this strategy rents, and the size that follows. Then show the size conviction would have given you.
:::

::: explain
- Why is size a lever on risk and not on skill?
- What happens to a desk that sizes at full Kelly on a number it only guessed?
:::

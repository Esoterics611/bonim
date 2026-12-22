---
id: behavioral-edge
course: buyside-foundations
n: 3
week: 3
title: The behavioral edge — not being the average investor
locale: en
minutes: 6
status: draft
book: true
sources:
  - sal-capital/courses/buyside-foundations/docs/03-behavioral-edge.md
---

## What it is {#what-it-is}

The one edge in this curriculum that requires no informational advantage, no niche, and no balance sheet: **the measured gap between what markets pay and what participants collect**, forfeited through overtrading, performance-chasing, and capitulation — available to any desk that can hold a rule when holding it hurts. It is also the easiest edge to claim and the hardest to actually have, because everyone believes they are disciplined in the same way everyone believes they are an above-average driver. This chapter states the evidence, does the arithmetic of why the give-back is so expensive, and then does the only thing that reliably works: **moves the discipline out of the operator's character and into the desk's code.** {#s1-1}

## Math sketch {#math-sketch}

### The volatility drag — why the give-back compounds {#s2-1}

Wealth compounds at the geometric rate, not the arithmetic one: {#s2-2}

```math {#s2-3}
g \;\approx\; \mu - \tfrac{1}{2}\sigma^2
```

Two consequences. First, any behavior that adds variance without adding mean — churning between strategies, concentrated lottery bets — lowers compounded wealth even when each bet is fair. Second, the drag is why a smoother path to the same mean (the PUT index's whole sales pitch, ch. 2) is worth real basis points in compounded terms, and why ch. 4 treats variance as a cost to be budgeted, not a neutral statistic. {#s2-4}

### The capitulation identity — the cost of selling the bottom {#s2-5}

The panic round-trip, priced. Sell after a drawdown \(d\), buy back after the market recovers \(u\) from where you sold: your permanent wealth haircut relative to having held is {#s2-6}

```math {#s2-7}
\text{haircut} = 1 - \frac{1}{1+u}\quad\text{— independent of } d.
```

Sell down 30%, rebuy after a 20% rally off the low: you keep \(1/1.2\) of the held path — a **16.7% permanent NAV haircut**, from one episode, with no further error required. Two such episodes in an investing lifetime cost more than a lifetime of management fees. This identity is the quantitative core of the whole chapter: the average investor's dominant cost is not fees and not spreads — it is *this*, executed at maximum size, at the moment of maximum certainty that "this time is different." {#s2-8}

### The measured gaps {#s2-9}

- **Trading is hazardous to your wealth.** Barber & Odean (2000), 66,000+ households: the quintile that traded most underperformed the market by ~6.5 pts/yr; the average household by ~1.5 pts/yr — before taxes. The mechanism was not bad picks so much as costs plus overconfidence-driven turnover.
- **The behavior gap.** Morningstar's "Mind the Gap" series (methodologically the most defensible of this literature): the average fund *investor* lags the average fund by roughly **1–1.7 pts/yr** across a decade, from timing flows alone — buying after gains, selling after losses. Treat the precise number as directional (dollar-weighting methodology is contested); the sign has survived every re-measurement.
- **The disposition effect.** Odean (1998): retail investors realize gains ~50% more readily than losses, mechanically converting a tax asset (the loss) into a tax liability (the gain) while cutting winners and watering losers.
- **Institutions are not exempt.** Career risk fires managers at the bottom of their factor's drought (value, 2019–2020, canonically); redemption cycles force funds to sell what just fell. Shleifer-Vishny (1997) formalized why: the capital judging the arbitrageur evaluates on exactly the horizon the arbitrage needs to be left alone. This is the supply side of ch. 2's premia — *someone* must be structurally unable to hold; the desk's entire mandate design (ch. 1) is arranging to not be them.
{#s2-10}

## When it works / when it breaks {#when-it-works-when-it-breaks}

**Works:** continuously and invisibly — the edge accrues as *absence of self-inflicted loss*, so a quiet year in which the desk merely followed its rules at low turnover collected it in full. It works best in exactly the episodes it feels worst: the pre-committed rebalance into a crash is the behavioral edge and the forced-flow counterparty trade of §2.3 executed simultaneously. {#s3-1}

**Breaks:** in two opposite ways, and naming both is the honesty this chapter owes. (1) **The discipline was never real** — a rule followed for eleven green months and abandoned in the twelfth red one was a mood wearing a rule's clothes; this is the failure the scored-paper ladder and the "streaks don't vote" doctrine exist to catch *before* real capital is watching. (2) **Discipline curdles into rigidity** — holding a thesis whose invalidation condition has actually fired is not patience, it is the disposition effect at desk scale. The resolution is not judgment in the moment; it is that every position carries a **pre-defined thesis-invalidation exit** (ch. 1's `exitRule`), written when calm, so that "the thesis broke" and "the price fell" are distinguishable events on the tape. The desk holds through the second and exits on the first, and the distinction was made in advance. {#s3-2}

## Code shape {#code-shape}

Pre-commitment as code — the chapter's entire content, mechanized: {#s4-1}

```typescript {#s4-2}
/** Exit discipline, chosen at entry, immutable under pressure. */
export type ExitRule =
  | { kind: 'time';   maxHoldDays: number }
  | { kind: 'level';  stopNavFrac: number }                  // realised-first, from entry
  | { kind: 'thesis'; invalidation: string; checkCadence: 'daily' | 'weekly' | 'quarterly' };

/** A parameter change to any live sleeve during its own drawdown is refused by
 *  default and requires the run-review ritual (STEP -1 coherence check) to override —
 *  the mechanization of "never revised under pressure." */
export interface ParamChangeGate {
  sleeveId: string;
  inDrawdown: boolean;              // current equity below sleeve high-water mark
  reviewArtifact?: string;          // path to the completed sal-run-review verdict
  allowed(): boolean;               // !inDrawdown || reviewArtifact present
}

/** The rebalance that executes the crash-buying the operator pre-committed to. */
export interface RebalancePolicy {
  cadence: 'quarterly';
  bandFrac: number;                 // act only outside ±band — turnover control
  /** Rebalancing into a drawdown is the policy working, not a decision to re-make. */
  executeIntoDrawdown: true;
}
```

The `true` literal type on `executeIntoDrawdown` is not a joke — it is the point. A field the code cannot express as `false` is a decision the operator cannot unmake at 2am. {#s4-3}

### Sources {#s4-4}

- Barber & Odean (2000), "Trading Is Hazardous to Your Wealth"; Odean (1998), "Are Investors Reluctant to Realize Their Losses?"
- Morningstar, "Mind the Gap" (annual) — the behavior-gap measurement; read the methodology notes before quoting the decimal.
- Shleifer & Vishny (1997), "The Limits of Arbitrage" — why the constrained pay the unconstrained.
- Kahneman & Tversky (1979), prospect theory — the loss-aversion asymmetry under all of the above.
- Bernstein, *The Four Pillars of Investing* — the practitioner synthesis.
- Meridian: options course §12's closing sentence (the metric chosen before the streak), `mm-run-review` SKILL STEP −1 (the parameter-change ritual this desk ports as `sal-run-review`).
- Sal Capital: `docs/DECISIONS.md` D2 (the redemption-stress rehearsal — the institutional version of this chapter).
{#s4-5}

::: ship {#ship}
Write the rules your desk will hold when it hurts: what you do after a fall of a fifth, of a third, and after a year behind the market. Say what you will be tempted to do instead, and who will stop you.
:::

::: explain
- How large is the gap between what markets pay and what people collect, and where does it go?
- Why does everyone believe this edge is already theirs?
:::

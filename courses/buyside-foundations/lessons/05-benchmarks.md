---
id: benchmarks
course: buyside-foundations
n: 5
week: 5
title: Benchmarks & attribution — the hurdle that keeps you honest
locale: en
minutes: 6
status: draft
book: true
sources:
  - sal-capital/courses/buyside-foundations/docs/05-benchmarks-and-attribution.md
---

## What it is {#what-it-is}

The accounting chapter: how the desk knows whether a strategy is *adding* anything — and whether it was right for the reason it claimed (the mandate's question 4) — rather than collecting beta while narrating alpha. The rule, inherited from Meridian's options course §12.6 and promoted here to desk law: **every sleeve's tear-sheet renders next to (a) its passive benchmark, (b) its ungated twin, and (c) the risk-free rate, always, at every honesty layer.** A strategy that cannot beat the dumb version of itself is complexity theater; a desk that never renders the comparison will not find out. "The gated wheel did not beat the ungated wheel" is a publishable finding, and the whole point of this desk is that honest numbers are the product. {#s1-1}

## Math sketch {#math-sketch}

### The decomposition {#s2-1}

Estimate, per sleeve, on excess returns: {#s2-2}

```math {#s2-3}
r_p - r_f \;=\; \alpha \;+\; \beta\,(r_b - r_f) \;+\; \varepsilon
```

\(\beta(r_b - r_f)\) is rented exposure — available from an index fund at 3 bps, and **priced at 3 bps when judging the sleeve**, whatever the sleeve paid to manufacture it. \(\alpha\) is the claim under test. Extend with factor terms (ch. 2's equation) when the sleeve's style makes single-β dishonest: a "stock picker" who is structurally long small-value has factor betas, not alpha, and the multi-factor regression says so. {#s2-4}

### The standard error that rules the desk {#s2-5}

```math {#s2-6}
SE(\hat\alpha) \;\approx\; \frac{\sigma_\varepsilon}{\sqrt{T}}
\qquad\Rightarrow\qquad
T_{\text{needed}} \;\approx\; \left(\frac{2\,\sigma_\varepsilon}{\alpha}\right)^{\!2}\ \text{years for } t\ge 2
```

A genuinely skilled sleeve running \(\alpha = 2\%/\text{yr}\) at tracking error \(\sigma_\varepsilon = 6\%\) needs **~36 years** for its alpha to clear two standard errors. This is the options course's §12 arithmetic-of-not-knowing, generalized: **at buy-side cadence, P&L-based alpha significance is unreachable within a career.** The consequence is not despair; it is the redirect this curriculum keeps executing: judge sleeves on **mechanism metrics** that converge in months (premium capture for an income book; filedAt-aligned event CAR for B9a; IC for a signal; construction checks for anything defined-risk), and let the alpha regression be the slow background audit it can only ever be — while the deflated-Sharpe machinery (ported from `deflated-sharpe.ts` **[meridian]**) keeps every backtest's claimed \(\alpha\) honest about how many trials produced it. {#s2-7}

### Choosing the benchmark (where the lying usually happens) {#s2-8}

The benchmark is **what the capital would earn with no skill claim at all**, matched on risk shape:
- **B8 core** → SPY total return. Not price return — dividends are ~2 pts/yr of quiet flattery.
- **B1 gated wheel** → the **PUT index** (the third-party-computed unconditional twin — the gate must beat *it*, not cash) *and* SPY TR (the equity alternative). The BXM decomposition (Israelov & Nielsen) is this subsection's permanent case study: forty years of covered-call marketing called it "income" until the regression showed it was passive equity + short vol. The desk's defense against ever being that pitch is rendering the decomposition, not the narrative.
- **Absolute-return sleeves (B9a events, CEF screen)** → T-bills as the floor benchmark plus an explicit **annualized-return-on-locked-capital** line (Meridian's prediction-market lesson: a 10% win locked for 90 days is a 4% trade wearing a 10% costume).
- **Fund level** → the D4 blend (proposed 60% SPY TR / 40% T-bills, pending Ronnie's confirmation), rendered net of simulated fees — the LP-truth number under the D2 frame.
{#s2-9}

The trap in every case is benchmark-shopping after the fact. Benchmarks are declared in the `SleeveMandate` **before** scored-paper begins, and changing one afterward is a decision-log event (`DECISIONS.md`), not an edit. {#s2-10}

### The three honesty layers, desk-wide {#s2-11}

Ported from Meridian's P&L accounting §6 and extended one layer for the fund frame:
1. **Structural** — the thesis edge before costs. Cannot be flattered by assumption-shopping.
2. **Net** — structural minus real costs and taxes at the desk's cost model.
3. **Net-of-fees** — minus simulated management/performance fees (D2). What an LP would keep.
4. **The sweep** — the same result re-priced under a few cost/tax assumptions, so a strategy that only survives the optimistic case is visibly fragile, not blendedly fine.
{#s2-12}

## When it works / when it breaks {#when-it-works-when-it-breaks}

**Works:** as an immune system. The ungated-twin rail catches complexity theater; the factor regression catches beta sold as alpha; the locked-capital line catches annualization flattery; the fee layer catches the desk grading itself gross while charging itself net. Each rail is cheap — a few lines on a tear-sheet — and each pays for itself the first time it prints an unwelcome number the desk would otherwise have narrated away. {#s3-1}

**Breaks:** subtly, through the residual. \(\varepsilon\) contains everything the model didn't name — and a sleeve can run positive \(\hat\alpha\) for years on an unnamed risk (short liquidity, short crisis-correlation) that prices exactly once. The partial defenses: the stress grid (ch. 4) prices the unnamed risk structurally; the mechanism metric ties the return to its claimed cause, so return *without* mechanism reads as the warning it is (capture 20% in a winning quarter = lucky and broken — the options course's diagnostic, now desk-wide); and the attribution split below makes "luck" a rendered column instead of a silent remainder. {#s3-2}

## Code shape {#code-shape}

```typescript {#s4-1}
/** The per-sleeve attribution row — Meridian's 4-component split, buy-side components. */
export interface SleeveAttribution {
  sleeveId: string;
  period: string;
  thesisUnits: bigint;      // return attributable to the pre-registered mechanism
  betaUnits: bigint;        // benchmark exposure at index-fund cost
  costUnits: bigint;        // spreads + fees + taxes, signed (+ = cost)
  residualUnits: bigint;    // luck and unnamed risk — rendered, never absorbed
}

/** The tear-sheet's mandatory hurdle rows — a sheet without them does not render. */
export interface HurdleBlock {
  benchmarkReturn: number;         // (a) declared passive benchmark, total-return
  ungatedTwinReturn?: number;      // (b) the same structure with no gate, where one exists
  riskFreeReturn: number;          // (c) T-bill over the identical window
  annualizedOnLockedCapital?: number; // mandatory for anything capital-locked
}

/** OLS alpha/beta with its standard error — the desk never prints α̂ without SE(α̂). */
export function alphaBeta(excessP: number[], excessB: number[]):
  { alpha: number; beta: number; alphaSe: number; tStat: number };
```

### Sources {#s4-2}

- Sharpe (1991), "The Arithmetic of Active Management" — the identity the hurdle discipline operationalizes.
- Israelov & Nielsen (2014), "Covered Call Strategies: One Fact and Eight Myths" — the decomposition case study.
- Fama & French (1993, 2015) — the factor extension that keeps style from masquerading as skill.
- Bailey & López de Prado (2014), "The Deflated Sharpe Ratio" — multiple-testing honesty for every backtested α̂; ported as `deflated-sharpe.ts`.
- Meridian: `docs/PNL_ACCOUNTING.md` §3/§6 (attribution + honesty layers), options course §12.6 (the ungated-twin rail), `docs/FABLE_ALPHA_MANDATE.md` §6 (the locked-capital trap).
- Sal Capital: `docs/DECISIONS.md` D2/D4, `docs/RANKED_PLAN.md` §2–§3 (the declared benchmarks this chapter enforces).
{#s4-3}

::: ship {#ship}
Write down the benchmark, the ungated twin and the risk-free rate for your strategy, and compare them over one public period. Say what is left once the market's own return is taken out.
:::

::: explain
- Were you right for the reason you gave?
- Which benchmark would a skeptic choose for you?
:::

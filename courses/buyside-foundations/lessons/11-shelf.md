---
id: shelf
course: buyside-foundations
n: 11
week: 1
title: Glossary and Appendices
locale: en
minutes: 6
status: draft
book: true
shelf: true
sources:
  - sal-capital/courses/buyside-foundations/docs/A-code-shapes.md
  - sal-capital/courses/buyside-foundations/docs/B-sources.md
---

## Appendix A · Code shapes {#appendix-a-code-shapes}

Every code shape in the course, in one place, mapped to the chapter that motivates it and the repository file that implements it (or will). `**[meridian]**` marks a shape ported from the sister repo with its tests; `*(pending)*` marks a named-but-unbuilt endpoint — the honest status, per the desk's accrue-don't-build rule (ch. 9). Code shapes are TypeScript because the desk is (D3); they are *shapes*, not the implementations — the running truth is the repo, verified against `tsc --noEmit` and its jest suites before every commit. {#s1-1}

### The through-line: money is integer minor units {#s1-2}

Before any shape: the desk never represents money as a floating-point number. Dollars are `bigint` minor units; the `black-scholes`/`kelly` ports return `number` only for dimensionless quantities (a Greek, a fraction). This is a construction check (ch. 8, Leg 4), not a style preference — a float dollar is a reconciliation bug waiting for a mark. {#s1-3}

| Shape | Chapter | Repo file | Status |
|---|---|---|---|
| `halfKelly(edge, variance)` position sizing | 4 · Portfolio construction | `src/risk/kelly.ts` | **[meridian]** |
| `alphaBeta(excessP, excessB)` → α, β, SE | 5 · Benchmarks | `src/research/attribution.ts` | built |
| `SleeveAttribution` (thesis/beta/cost/residual) + reconciliation | 5 · Benchmarks | `src/research/attribution.ts` | built |
| `HurdleBlock` (benchmark / ungated-twin / risk-free) + render guard | 5 · Benchmarks | `src/research/attribution.ts` | built |
| `assessSurvivorship` / `applySurvivorshipGate` (survivor-safe horizon → UPPER-BOUND) | 6 · Discovery & data | `src/research/survivorship-gate.ts` | **[meridian]** |
| `IOptionsChainSource` + surface-tape row | 6 · Discovery & data | `src/collectors/options/options-chain.source.ts` | built (Cboe-delayed + mock) |
| `blackScholes(S, K, t, r, q, σ)` → price + Greeks | 7 · Frictions / derivatives | `src/derivatives/greeks/black-scholes.ts` | **[meridian]** (+ dividend yield q) |
| `ewmaRv(returns, λ)` realized-vol surface | 7 / 8 | `src/derivatives/surface/ewma-rv.ts` | **[meridian]** |
| `ScoredObservation` (the row validation reduces to) | 8 · Validating slow strategies | `src/research/scored-cycle.ts` | built |
| `promotionVerdict(obs, minObs, bar, …)` → PROMOTE/CONTINUE/CUT | 8 · Validating slow strategies | `src/research/scored-cycle.ts` | built |
| `blockBootstrapPaths(tape, blockLen, …)` | 8 · Validating slow strategies | `src/research/` | *(pending)* |
| `assertFloorHeld(worstMark, floor)` construction check | 8 · Validating slow strategies | `src/derivatives/` | *(pending)* |
| `LadderState` + `ladderTransition(...)` | 9 · Research → production | `src/research/scored-cycle.ts` | built |
| `SleeveMandate` (pre-registered bar + benchmark) | 9 · Research → production | `src/research/scored-cycle.ts` | built |
| `tapeFreshness` / `assessClock` accrue-vs-build alarm | 9 · Research → production | `src/collectors/freshness.ts` + `scripts/tape-freshness.ts` | built |
| share ledger (GP + simulated LP classes), append-only NAV/units | 10 · The desk (B8 spine) | `src/fund/share-ledger.ts`, `src/fund/units.ts` | built |
| `DeskMap` / `deskStatus(...)` the honest manifest | 10 · The desk | `src/research/` | *(pending)* |
{#s1-4}

### Reading the status column {#s1-5}

The column is the point. Roughly half these shapes are built with green tests; several are named endpoints accruing nothing yet — the fund-behavior collector, the block bootstrap, the construction-check assertions. A course appendix that listed only what exists would be the *building-instead-of-accruing* lie in documentation form (ch. 9). The named-but-pending rows are the desk's real to-do list, and they are here on purpose. {#s1-6}

Verified 2026-07-18. {#s1-7}

## Appendix B · Sources {#appendix-b-sources}

The course's consolidated bibliography, under the same Tier A/B/C discipline as the Meridian courses (charter, ch. 0). **Tier A** — peer-reviewed or primary (papers, index methodologies, primary filings). **Tier B** — practitioner work, exchange/vendor documentation, reputable books. **Tier C** — the desk's own measurements, always with a sample size and a cadence, never promotable on their own. Every external citation carries a verified date; a source without one is not yet checked and is not load-bearing. {#s2-1}

### Tier A — peer-reviewed and primary {#s2-2}

- Sharpe (1991), "The Arithmetic of Active Management" — the identity under the hurdle discipline (ch. 5).
- Bailey & López de Prado (2014), "The Deflated Sharpe Ratio" — multiple-testing honesty; ported as `deflated-sharpe.ts` **[meridian]** (ch. 5, 8).
- Fama & French (1993, 2015) — the factor extension that keeps style from masquerading as skill (ch. 2, 5).
- Politis & Romano (1994), the stationary block bootstrap — why blocks, not i.i.d. (ch. 8).
- Gneiting & Raftery (2007), proper scoring rules — the calibration leg's foundation (ch. 8).
- Gelman & Loken (2013), "The Garden of Forking Paths" — why the bar is fixed before the data is seen (ch. 9).
- Israelov & Nielsen (2014), "Covered Call Strategies: One Fact and Eight Myths" — the BXM decomposition case study (ch. 5).
- Greenwood & Sammon (2022 wp), on the decay of the index-reconstitution effect — the finding that CUT the index-recon sleeve in `RANKED_PLAN.md` §8 (ch. 2).
- Cboe index methodologies (PUT, BXM, VIX, VIX3M, SPX TR) — the benchmark rails and B1's unconditional twin (ch. 5, 10).
- Primary filings: SEC EDGAR 13F / 13D / 13G / Form 4; FINRA short interest; CFTC COT — the F-0 fund-behavior tape (ch. 6, 10; `FUND_BEHAVIOR_PLAN.md`).
{#s2-3}

### Tier B — practitioner, vendor, and books {#s2-4}

- López de Prado, *Advances in Financial Machine Learning*, ch. 7 (purged k-fold / embargo) and ch. 11–12 (the bootstrap and backtest overfitting) — ported as `purged-kfold.ts` / `walk-forward.ts` **[meridian]** (ch. 6, 8).
- FRED (T-bill series) — the risk-free / benchmark-floor rail (ch. 5, 10).
- ORATS historical options surface — the named Tier-1 purchase (~$2k one-time), gated in `DATA_PLAN.md` §9 on B1 needing history; not bought this year.
- Exchange and broker documentation for the swap-seam implementations (Cboe delayed JSON, Tradier sandbox) — mock defaults until the ladder earns a live wire (ch. 9).
{#s2-5}

### Tier C — the desk's own measurements (and Meridian's, cited as prior) {#s2-6}

- Meridian journal **#42** (117 rolling windows / 30 days; short vol won 86.3% — the base-rate point, ch. 8) and **#96** (calibration-before-capital; n=6 decides nothing, ch. 8, 9).
- Meridian `docs/PROFIT_PIVOT_II.md` R7/R10 (distribution-first triggers; the 19-bps trigger that never fired — ch. 8, 9) and `docs/TICKER_COLLISION_POSTMORTEM.md` (CUSIP-first entity matching, ch. 6).
- **Sal Capital's own tape: nearly empty at course birth.** Every mechanism metric in chapters 8–10 is *pre-registered, not yet measured*; the collector that will measure each is named in `RANKED_PLAN.md` §3.3. This is the one Tier-C entry that matters most, and it currently has a sample size of approximately zero — by design, and stated so.
{#s2-7}

### The desk documents this course teaches you to use {#s2-8}

At the repository root: `docs/FABLE_ALPHA_MANDATE.md` (seed mandate), `docs/RANKED_PLAN.md` (live plan + session ledger — the pickup point), `docs/DECISIONS.md` (binding decision log), `docs/DATA_PLAN.md` (tiered data plan), `docs/FUND_BEHAVIOR_PLAN.md` (the B9 program). {#s2-9}

All external citations verified 2026-07-18. {#s2-10}

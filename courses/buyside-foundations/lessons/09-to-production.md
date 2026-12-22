---
id: to-production
course: buyside-foundations
n: 9
week: 9
title: From research to production — the ladder, the plumbing, the ledger
locale: en
minutes: 7
status: draft
book: true
sources:
  - sal-capital/courses/buyside-foundations/docs/09-research-to-production.md
---

## What it is {#what-it-is}

The operational chapter: how a strategy that survived chapter 8's validation stack actually reaches capital without the desk lying to itself on the way. Three things have to hold simultaneously, and this chapter is each one. **The promotion ladder** (D1: scored-paper → token capital → sized) is the only path a sleeve travels, and it is mechanical — the bar and the sample are declared before the streak, and the streak does not vote (ch. 8). **The plumbing** is the engineering discipline that makes a result reproducible: point-in-time data, swap-seam interfaces with mock defaults, `tsc --noEmit` plus the relevant jest suite green before every commit, migrations as the only schema truth. **The ledger** is the session record in `RANKED_PLAN.md` — the desk's pickup point, updated every session, where "nothing cleared the bar" is written down as the finding it is. The chapter matters because the documented failure mode of this desk, inherited verbatim from Meridian, is *building instead of accruing*: a fourth abstraction is more fun to write than a collector that quietly logs its 400th row, and the discipline here exists to make the boring thing the mandatory thing. {#s1-1}

## Math sketch {#math-sketch}

There is little new math — the arithmetic of not knowing (ch. 5, ch. 8) already set the constraint; this chapter is what you *do* about it. What it adds is the accounting of a promotion decision as a state machine, and the one inequality that gates capital. {#s2-1}

### The ladder as a state machine {#s2-2}

A sleeve occupies exactly one state, and transitions are one-directional except for demotion, which any breach forces: {#s2-3}

| State | What runs | What is measured (converges in) | Exit up requires | Exit down forced by |
|---|---|---|---|---|
| **scored-paper** | signals + would-be fills at the tape's real half-spreads | gate-fires-correctly, spread-paid vs spread-recorded, mechanism metric (months) | pre-registered bar over pre-registered \(n\) | construction breach → CUT |
| **token capital** | live orders, minimum size | fill slippage vs paper, mechanism metric holds live (months) | mechanism metric stays in range live | metric leaves range, or breach |
| **sized** | live orders, budgeted size | full attribution + hurdle block (years) | — (terminal) | drawdown-budget or mandate breach |
{#s2-4}

The point of rendering it this way: **each state measures something that converges faster than the state's P&L.** Scored-paper cannot tell you the sleeve is profitable — it can tell you the gate is sane and the fills are achievable, and it can do that in a quarter. That asymmetry is the whole design. {#s2-5}

### The promotion inequality {#s2-6}

Promotion out of scored-paper fires only when, over the pre-registered sample \(n \ge n_{\min}\): {#s2-7}

```math {#s2-8}
\underbrace{\overline{m} \ge m^*}_{\text{mechanism bar}} \;\wedge\; \underbrace{\tfrac{1}{n}\textstyle\sum \mathbb{1}[m_i > 0] \ge p^*}_{\text{positive fraction}} \;\wedge\; \underbrace{\bigwedge_i c_i}_{\text{every construction check}} \;\wedge\; \underbrace{g_{\text{retro}} \ge g^*}_{\text{gate fired when the tape said so}}
```

with \(m^*, p^*, n_{\min}, g^*\) all fixed in the `SleeveMandate` **before** scored-paper begins. B1's instance is written down already (`RANKED_PLAN.md` §3.2): premium capture \(m^* = 0.55\), positive in \(p^* = 0.60\) of cycles, and the threshold that gates entry set from **≥ 30 days of the desk's own surface tape, never a textbook number.** A false construction check (\(\lnot c_i\) for any \(i\)) short-circuits the conjunction to **CUT** — a breach is a bug, not a drawdown (ch. 8, Leg 4). A short sample (\(n < n_{\min}\)) yields **CONTINUE**: \(n\) too small decides nothing, and refusing to decide is the correct decision. {#s2-9}

### Reproducibility as an equation the plumbing must satisfy {#s2-10}

A result is only a finding if it is reproducible, which means the same code over the same *point-in-time* inputs returns the same number. Two identities the plumbing enforces: {#s2-11}

```math {#s2-12}
\text{signal}(t) = f\big(\text{data as it existed at } t\big) \qquad \text{NAV}_{t} = \text{NAV}_{t-1} \cdot \frac{\text{units}_{t}}{\text{units}_{t-1}}\ \text{(never restated)}
```

The first bans look-ahead: the survivorship gate and the `filedAt`-keyed filing store (ch. 6) exist so that no signal can see a delisting, a restatement, or a filing before it was public. The second is the append-only NAV rule (D2, ch. 10's spine): a mark once struck is history, and history is not edited — the reconciliation identity holding at every mark is a construction check with no CONTINUE state. {#s2-13}

## When it works / when it breaks {#when-it-works-when-it-breaks}

**Works:** as friction against the desk's own optimism. The ladder makes sizing a consequence of a rendered number rather than a mood; the mock-default plumbing means a half-built live broker cannot accidentally trade (the `IBroker` impls are built-to-work, defaults stay paper — no real capital wiring until the ladder clears it); the session ledger means a session that produced no promotable result still produced a *record*, and the next session picks up from truth instead of from memory. The engineering rule — green types and green tests before every commit — is what let Friday's stranded multi-agent work be recovered without loss: every deliverable that was committed was reproducible, and the ones that mattered were committed. {#s3-1}

**Breaks:** at the two seams where discipline is cheapest to skip. The first is **the eleven-green-months whisper** (ch. 8): scored-paper and token capital can both look green on a negatively-skewed book precisely when the sample is worthless, and the only defense is that the bar was pre-registered and promotion is mechanical — the ladder is scaffolding, not willpower. The second is **building instead of accruing**: the collectors (ch. 6) are less satisfying to extend than to admire, and a desk that keeps refactoring its abstractions while the tape stays empty has a full commit history and no data. The stated remedy is blunt — prefer finishing a collector that accrues tape over starting a fourth abstraction — and the freshness-check script (below) exists to make the empty tape *visible* rather than assumed-full. {#s3-2}

## Code shape {#code-shape}

```typescript {#s4-1}
/** The promotion ladder as data — one state per sleeve, transitions one-directional up. */
export type LadderState = 'scored-paper' | 'token-capital' | 'sized';

export interface SleeveMandate {
  sleeveId: string;
  benchmarkId: string;              // declared BEFORE scored-paper; changing it is a DECISIONS.md event
  minObs: number;                   // n_min — the pre-registered sample
  mechanismBar: number;             // m* — e.g. B1 premium capture 0.55
  positiveFracBar: number;          // p* — e.g. 0.60
  thresholdSource: 'desk-tape';     // NEVER 'document' — R7: no textbook number goes live
}

/** The one gate that moves capital. Mechanical: bar + sample, nothing else. (ch. 8's promotionVerdict, laddered.) */
export function ladderTransition(
  state: LadderState, obs: ScoredObservation[], m: SleeveMandate,
): { next: LadderState; verdict: 'PROMOTE' | 'CONTINUE' | 'CUT' } {
  const verdict = promotionVerdict(obs, m.minObs, m.mechanismBar, m.positiveFracBar); // ch. 8
  if (verdict === 'CUT') return { next: state, verdict };            // a breach demotes/kills, never sizes
  if (verdict === 'CONTINUE') return { next: state, verdict };       // n too small: stay put
  const next: LadderState = state === 'scored-paper' ? 'token-capital'
    : state === 'token-capital' ? 'sized' : 'sized';
  return { next, verdict };
}

/** Reporting discipline: a tear-sheet without its hurdle block (ch. 5) does not render. */
export function renderTearsheet(rows: SleeveAttribution[], hurdle: HurdleBlock): string; // throws if hurdle missing

/** The plumbing's honesty alarm: is the tape actually accruing, or are we building on an empty store? */
export function tapeFreshness(store: SurfaceTapeRepository, now: number):
  { lastRowMs: number; rowsLast24h: number; stale: boolean };       // stale = the accrue-vs-build warning
```

### Sources {#s4-2}

- Meridian: `courses/options-desk/docs/12-validating-slow-strategies.md` (the ladder this generalizes), `docs/PROFIT_PIVOT_II.md` R7 (no threshold from a document goes live — the 19-bps trigger that never fired), journal **#96** (calibration-before-capital; n=6 decides nothing), CLAUDE.md §12 (the *building-instead-of-accruing* failure mode, stated as desk law).
- Sal Capital: `docs/DECISIONS.md` D1 (the scored-paper → token → sized ladder) and D3 (the engineering discipline: `tsc --noEmit` + relevant jest green before every commit, migrations as schema truth, swap-seam interfaces with mock defaults); `docs/RANKED_PLAN.md` §3.1–§3.2 (pre-registered bars, B1's instance, the session ledger as pickup point); `docs/DATA_PLAN.md` (point-in-time discipline, Tier F this week).
- Gelman & Loken (2013), "The Garden of Forking Paths" — why the bar must be fixed before the data is seen; the statistical spine under "the streak does not vote."
- The desk's own tape (per the charter): **nearly empty at course birth** — every mechanism metric above is pre-registered, not yet measured; the collector that will measure each is named in `RANKED_PLAN.md` §3.3. Verified 2026-07-18.
{#s4-3}

::: ship {#ship}
Write the promotion ladder for your strategy: scored paper, token capital, full size. Give the bar and the sample for each rung in advance, and what sends it back down.
:::

::: explain
- Why may a winning streak not vote?
- What must be reproducible a year from now, and by whom?
:::

---
id: the-desk
course: buyside-foundations
n: 10
week: 10
title: The Sal Capital desk — the build map
locale: en
minutes: 6
status: draft
book: true
sources:
  - sal-capital/courses/buyside-foundations/docs/10-the-sal-capital-desk.md
---

## What it is {#what-it-is}

The capstone: the chapter that stops teaching and points at the actual desk, so every prior chapter's discipline has a named endpoint in the repo. It mirrors the options-desk course's §13 — not a summary but a *build map*: the strategy menu the desk is allowed to run, the architecture the strategies live in, the two tape clocks that must be turning before any threshold is trusted, the fund frame that turns a set of sleeves into an accountable NAV, and — the honest part — what is built, what is a named collector accruing nothing yet, and what is deliberately not built this year. The through-line is one sentence the whole course has been circling: **on a desk where P&L is statistically mute for a career (ch. 5, ch. 8), the product is not the returns — it is the discipline that will still be honest about the returns when they finally arrive.** This chapter is the desk that discipline builds. {#s1-1}

## Math sketch {#math-sketch}

No new equations — the capstone's "math" is the map itself, and the arithmetic is the ranked-plan accounting of what each sleeve must clear before it is sized. {#s2-1}

### The strategy menu (what the desk is allowed to run) {#s2-2}

Every sleeve carries a pre-registered mechanism metric (ch. 8, Leg 1) and a benchmark (ch. 5); none may be sized before its bar clears on the desk's own tape. {#s2-3}

| Sleeve | What it is | Decision cadence | Mechanism metric | Status (2026-07-18) |
|---|---|---|---|---|
| **B8** core + spine | fund-accounting backbone, passive core | continuous | tracking diff, turnover, NAV reconciliation | **engineering-validated, no CONTINUE state** — spine built (`src/fund`) |
| **B1** gated SPX/XSP wheel | options income, VRP-gated | monthly | premium capture ≥ 55%, positive ≥ 60% cycles | **first book** — gate awaits 30 days of surface tape |
| **B2** defined-risk overlays | collars, verticals | per cycle | construction check (floor held) — binary | design; validates at compile-and-spec speed |
| **B3** factor tilt | value/quality/momentum | annual | signal IC, cross-sectional | Course 3 territory; unreachable P&L horizon |
| **B9** fund-behavior follow | 13F/13D/Form-4 event drift | episodic | `filedAt`-aligned event CAR | **most urgent collector** — Q2 13F season closes ~Aug 14 |
{#s2-4}

Two rows are the deliberate spine of the design. B8 carries **no alpha claim**, so it is engineering-validated and its failures are bugs, not drawdowns. B1 is the first sleeve that can earn capital, and it *cannot* until the surface-tape collector has logged ≥ 30 days — the threshold comes from the desk's own distribution, never a document (R7, ch. 8). {#s2-5}

### The architecture (where the strategies live) {#s2-6}

The D3 stack, ported from Meridian: Node 20, NestJS 10, TypeScript strict, Postgres 16, TypeORM raw-SQL migrations, **modular monolith with swap-seam interfaces** and one `process.env` config factory. The seam is the point: every external dependency — broker, chain source, filing feed — is an interface with a mock default, so the desk runs end-to-end on Tier-F data with no live wiring, and a live implementation is dropped in only when the ladder (ch. 9) has earned it. {#s2-7}

```text {#s2-8}
src/config      one app-config.factory.ts — all process.env lives here (D3)
src/database    migrations = the only schema truth; db.service raw SQL
src/common      money (integer minor units — no float dollars)
src/derivatives greeks/black-scholes(+q), surface/ewma-rv          [ported, tests green]
src/risk        kelly (half-Kelly sizing, ch. 4)                   [ported, tests green]
src/collectors  options/ surface-tape clock + index series; (fund-behavior clock pending)
src/fund        share-ledger + units — the D2 machinery (ch. 10 spine, B8)
src/research    backtest-seam — where ch. 8's stack plugs in
```

### The two tape clocks (why urgency is a section) {#s2-9}

Nothing on this desk is trustable until its own tape is old enough, so **the collectors are the critical path, not the strategies.** Clock one: the hourly SPX/XSP surface-tape snapshot (ATM IV per tenor, 25Δ/10Δ wings, quoted spreads, EWMA-RV) — B1's 30-day threshold clock starts at its first row. Clock two: the F-0 fund-behavior collectors (EDGAR 13F/13D/Form 4, FINRA short interest, CFTC COT) into the `filedAt`-keyed store — and this one has a *date*: the Q2-2026 13F season closes ~Aug 14, so the collector must exist before then or the season is lost and the next window is three months out. Building an abstraction instead of turning these clocks is the desk's named failure mode (ch. 9). {#s2-10}

## When it works / when it breaks {#when-it-works-when-it-breaks}

**Works:** as a coherent whole rather than a pile of sleeves. The fund frame (D2) makes every sleeve accountable to one net-of-fees NAV an LP would actually keep; the ladder (D1) makes sizing a rendered consequence; the pre-registration culture (ch. 8) means the desk wrote down what failure looks like before running, so it will notice failure years before a desk that didn't. The architecture's mock-default seams mean the whole thing is *runnable and testable today*, empty tape and all — which is exactly what lets the honest status column above say "not yet measured" without that being a euphemism. {#s3-1}

**Breaks:** the way every honest desk breaks — slowly, at the human seam. The tape-derived legs all invalidate together at a regime shift; the eleven-green-months whisper arrives precisely when the sample is worthless; and the temptation to narrate beta as alpha never fully leaves. The desk's only structural defenses are the ones this course has been: mechanism metrics that converge in months, hurdle blocks rendered on every tear-sheet, thresholds re-fit from the desk's own tape, and a session ledger that records "nothing cleared the bar" as a finding. **The desk is not finished and is not supposed to look finished** — this year's honest deliverable is turning the two clocks and keeping the status column true, not a track record. That is the whole point: the discipline is the product, and the returns, when the cadence finally yields them, will be measured by a desk that never lied about the wait. {#s3-2}

## Code shape {#code-shape}

```typescript {#s4-1}
/** The desk, as a manifest — every sleeve, its ladder state, its named blocker. Rendered, not narrated. */
export interface DeskMap {
  sleeves: Array<{
    id: 'B1' | 'B2' | 'B3' | 'B8' | 'B9';
    ladderState: LadderState;              // ch. 9 — where capital actually is
    mechanismMetric: string;               // ch. 8 Leg 1 — what converges
    benchmarkId: string;                   // ch. 5 — the hurdle it renders against
    blocker: string | null;                // e.g. "needs 30d surface tape"; null once accruing
  }>;
  clocks: Array<{ id: 'surface-tape' | 'fund-behavior'; lastRowMs: number; stale: boolean }>; // ch. 9 freshness
}

/** The one honest question the desk answers about itself at any moment. */
export function deskStatus(map: DeskMap, now: number): {
  sleevesSized: number;                    // how much is actually risking capital (probably 0 this year)
  clocksTurning: number;                   // how much tape is accruing — the real progress metric
  namedBlockers: string[];                 // the to-do list that is honest instead of aspirational
};
```

### Sources {#s4-2}

- Meridian: `courses/options-desk/docs/13-*` (the build-map format this chapter mirrors), CLAUDE.md §12 (accrue-don't-build), the three sister courses (market-making, stat-arb, options-desk) this curriculum descends from.
- Sal Capital, the desk documents this chapter maps: `docs/FABLE_ALPHA_MANDATE.md` (the seed mandate, §3 strategy menu, §9 curriculum), `docs/RANKED_PLAN.md` (the live strategy plan, pre-registered bars §3, session ledger), `docs/DECISIONS.md` (D1 ladder, D2 fund frame, D3 stack; D4 benchmark and D5 tax posture still open — Ronnie's call), `docs/DATA_PLAN.md` (tiered, free-first; Tier F this week), `docs/FUND_BEHAVIOR_PLAN.md` (B9 program; the ~Aug 14 13F deadline).
- The repository itself as of this writing: `src/derivatives`, `src/risk`, `src/collectors/options`, `src/fund`, `src/research` (built, tests green); the fund-behavior collector and the strategy books are named and pending. Verified 2026-07-18.
{#s4-3}

::: ship {#ship}
Gather your pages into one mandate: the promise, the edge, the size, the benchmark, the costs, the evidence and the ladder. Mark plainly what is not built yet. Add an opening and publish it from "Me".
:::

::: explain
- What in this mandate would you be ashamed to be caught without?
- What would you tell an investor who wants it to go faster?
:::

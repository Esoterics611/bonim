---
id: shelf
course: options-desk
n: 14
week: 1
title: Glossary and Appendices
locale: en
minutes: 9
status: draft
book: true
shelf: true
sources:
  - meridian-markets/courses/options-desk/docs/appendix-a-code-shapes.md
  - meridian-markets/courses/options-desk/docs/appendix-b-sources.md
---

## Appendix A — Code-shape catalogue {#appendix-a-code-shape-catalogue}

Every interface and pure function from the chapters, in one place, organized by layer. Shapes marked **[repo]** are quoted from the running engine; the rest are the desk-plan shapes the O-E chain builds (`docs/OPTIONS_DESK.md` §5). Conventions throughout are §2's (delta unitless; vega per 1.00 vol; theta per year; iv/rates as fractions; time from `expiryMs − asOfMs`). {#s1-1}

### Layer 0 — pricing (the validated seam) [repo] {#s1-2}

```typescript {#s1-3}
// src/derivatives/greeks/option-pricer.interface.ts
export type OptionType = 'CALL' | 'PUT';
export interface OptionSpec { type: OptionType; strike: number; expiryMs: number; }
export interface PriceInputs { spot: number; iv: number; rate: number; asOfMs: number; }
export interface Greeks { delta: number; gamma: number; vega: number; theta: number; rho: number; }
export interface OptionQuote extends Greeks { price: number; tYears: number; }
export interface IOptionPricer { readonly modelId: string; price(opt: OptionSpec, inp: PriceInputs): OptionQuote; }
export function yearsToExpiry(expiryMs: number, asOfMs: number): number;
// Implementations: BlackScholesPricer (validated vs Deribit, #12) · MockOptionPricer (tests)
```

### Layer 1 — market data: the surface tape (O-E1) and the estimator (O-E2) {#s1-4}

```typescript {#s1-5}
// §7 — one row per underlying × tenor × hour; every trigger in §4–§8 reads this
export interface SurfaceTapeRow {
  tsMs: number;
  underlying: 'BTC' | 'ETH';
  tenorDays: 7 | 14 | 30 | 90;
  atmIv: number;
  put25dIv: number; put10dIv: number; call25dIv: number;
  quotedSpreadVolPts: number;   // recorded, not assumed — the honesty of every cost claim
  ewmaRv: number;
}

// §3 — the #96 fix; one instance per underlying, fed per bar
export class EwmaRv {
  constructor(lambda?: number, barsPerYear?: number);
  update(logReturn: number): number;
  get rv(): number | undefined;
}
```

### Layer 2 — signals and gates {#s1-6}

```typescript {#s1-7}
// §3 — the desk's one structural-edge gate
export function vrpGateOpen(markIv: number, ewmaRv: number, thresholdPts: number, halfSpreadPts: number): boolean;

// §7 — term-structure trigger inputs (z from the tape's own rolling distribution — R7 rule)
export function backLegRatio(frontDays: number, backDays: number): number; // √(T_f/T_b)

// §8 — the skew signal three books consume (O5 trades it; O1/O2 gate on it)
export interface SkewSignal {
  underlying: 'BTC' | 'ETH';
  tenorDays: 14 | 30;
  rr25: number;                     // put25Iv − call25Iv
  rrZ: number;
  richWing: 'PUT' | 'CALL' | null;
}
```

### Layer 3 — the books (thin types over MultiLegBook, O-E3/O-E6) {#s1-8}

```typescript {#s1-9}
// §1 — every book's birth certificate
export interface OptionsBookMandate {
  id: string;
  franchise: 'income' | 'insurance' | 'efficiency';
  sleeveFrac: number;
  collateral: 'cash-secured' | 'covered-by-inventory' | 'stress-sized';
  preRegisteredMetric: string;
  status: 'scored-paper' | 'token-capital' | 'sized' | 'cut';
}

// §4 — O1: the wheel state machine + its two structural rules
type WheelState =
  | { phase: 'CASH'; sleeveUsd: number }
  | { phase: 'ASSIGNED'; coinQty: number; netCostUsd: number; premiumBankedUsd: number };
export function minCallStrike(s: Extract<WheelState, { phase: 'ASSIGNED' }>): number;
export function cashSecuredContracts(sleeveUsd: number, strike: number): number;

// §5 — O2: the collar's cycle report + the construction check (a spec, not a statistic)
export interface CollarCycleReport {
  floorUsd: number; worstMarkUsd: number; expiryValueUsd: number;
  netCarryUsd: number; ceilingBounds: number;
}
export function assertFloorHeld(r: CollarCycleReport): void;

// §6 — O3: the live v0 config [repo: src/derivatives/vrp/vrp-book.ts] + the ladder rung
export interface VrpBookConfig {
  minVrpPts: number; contractsCoin: number; hedgeBandFrac: number;
  hedgeFeeBps: number; maxLossBudgetUsd: number; minHoursToExpiry: number;
}
export interface LadderRungConfig extends Omit<VrpBookConfig, 'minHoursToExpiry'> {
  tenorDays: 7 | 14 | 30; wingDelta: number; markAtLiveIv: true;
}
export function ladderVegaOk(openRungVegas: number[], candidateVega: number, navUsd: number, capFracPerVolPt?: number): boolean;

// §8 — O5: the defined-risk container; risk is committed in max-loss terms
export interface CreditVertical {
  wing: 'PUT' | 'CALL'; shortLeg: OptionSpec; longLeg: OptionSpec;
  creditUsd: number; maxLossUsd: number;
}
export function sleeveHasRoom(open: CreditVertical[], candidate: CreditVertical, sleeveUsd: number): boolean;

// §9 — O6: the insurance budget + mechanical monetization
export interface TailLadderConfig {
  tenorDaysMin: 90; tenorDaysMax: 180; targetDelta: 0.10;
  annualBudgetFracNav: number; monetizeAtMultiple: number; restrikeSameTenor: true;
}
export function budgetAvailable(r: TailLadderReport, yearFracElapsed: number): number;

// §10 — O7: the entry gate is a measured inequality between two of the desk's own books
export interface ReplacementQuote {
  strike: number; callPriceUsd: number; intrinsicUsd: number; timeValueUsd: number;
  embeddedPutCreditUsd: number; rollCostUsd: number; freedCapitalUsd: number;
}
export function replacementEconomic(q: ReplacementQuote, carryAprFrac: number, cycleDays: number): boolean;
```

### Layer 4 — the desk (O-E5) {#s1-10}

```typescript {#s1-11}
// §11 — aggregation, the budget verdict, and the sizing arbiter
export interface DeskGreeks { delta: number; gamma: number; vega: number; theta: number; }
export interface GreeksBudget { maxAbsDeltaFracNav: number; maxAbsVegaFracNavPerPt: number; minGamma: number; }
export type BudgetVerdict = 'ALLOW' | 'PAUSE-NEW-ENTRIES';
export function checkBudget(g: DeskGreeks, b: GreeksBudget, navUsd: number): BudgetVerdict;
export function stressAdmits(positions: PricedPosition[], candidate: PricedPosition,
                             pricer: IOptionPricer, navUsd: number, ddBudgetFrac?: number): boolean;
```

### Layer 5 — validation (O-E4) {#s1-12}

```typescript {#s1-13}
// §12 — the row everything reduces to, and the mechanical promotion rule
export interface ScoredCycle {
  bookId: string; cycleEndMs: number;
  mode: 'scored-paper' | 'token-capital' | 'sized';
  premiumCollectedUsd: number; premiumRetainedUsd: number; captureFrac: number;
  gateFiredCorrectly: boolean; constructionChecksPass: boolean; hurdleDeltaUsd: number;
}
export function promotionVerdict(cycles: ScoredCycle[], minCycles: number, captureBar: number):
  'PROMOTE' | 'CONTINUE' | 'CUT';
```

### The dependency picture {#s1-14}

![Diagram: DeribitClient — repo; SurfaceTapeRow collector O-E1; EwmaRv O-E2; vrp / calendar-z / skew-z gates; IOptionPricer — repo, validated #12; MultiLegBook O-E3; O1..O7; stressAdmits O-E5; ScoredCycle harness O-E4; promotionVerdict; mm_nav desk='options' + DeskEvents — repo spine](img/shelf-s1-15.svg) {#s1-15}

## Appendix B — Source notebook {#appendix-b-source-notebook}

The annotated bibliography — what each source is *for*, in this course's terms. Same rule as the other two courses: nothing is cited that didn't earn its place, and the desk's own journal entries are cited as evidence with their sample sizes attached. {#s2-1}

### The four books that carry the field {#s2-2}

- **Natenberg, *Option Volatility and Pricing* (2nd ed.)** — the practitioner canon. Chapters 5–9 are §2's Greek intuition; 11–13 are §4's strike-selection craft. Read it for fluency, not for strategy.
- **Sinclair, *Volatility Trading* (2nd ed.)** — the quantitative practitioner's handbook: RV estimators and their efficiency (§3), hedging bands and error (§6), Kelly-style sizing for vol trades (§11's ancestor). The closest book in spirit to this course.
- **Sinclair, *Positional Option Trading*** — the same author at this course's exact horizon: premium selling, structure selection, and management-rule evidence (§4's 50%-take-profit family).
- **Bennett, *Trading Volatility*** — the sell-side encyclopedia: term structure and forward vol (§7), risk reversals and verticals (§8), collar variations (§5). Reference, not cover-to-cover.
{#s2-3}

Supporting: **Hull** (§2's derivations), **Gatheral, *The Volatility Surface*** (§8's smile dynamics), **Taleb, *Dynamic Hedging*** (§9's wing behavior, §11's scenario-grid case). {#s2-4}

### The load-bearing papers {#s2-5}

| Paper | What it establishes | Chapter |
|---|---|---|
| Bakshi & Kapadia (2003), "Delta-Hedged Gains and the Negative Market Volatility Risk Premium" | hedged option buyers systematically lose → the VRP exists | §3 |
| Carr & Wu (2009), "Variance Risk Premia" | the premium in 18 of 19 markets; destroyed-in-crises caveat | §3 |
| Carr & Madan (2001), "Towards a Theory of Volatility Trading" | the ½ΓS²(σᵢ²−σᵣ²) decomposition — the desk's central identity | §3 |
| Coval & Shumway (2001), "Expected Option Returns" | option buyers overpay vs any standard risk model | §1 |
| Gârleanu, Pedersen & Poteshman (2009), "Demand-Based Option Pricing" | who pays the premium and why it persists | §1 |
| Whaley (2002), CBOE PUT/BXM studies | four investable decades of put-writing evidence | §1, §4 |
| Israelov & Nielsen (2014), "Covered Call Strategies: One Fact and Eight Myths" | covered call = equity + short vol; "income" debunked | §4 |
| Israelov (2017), "Pathetic Protection" | naive protective puts cost more than they protect | §5, §9 |
| Israelov & Klein (2016), "Risk and Return of Equity Index Collars" | the collar as a distribution trade; the ceiling's historical cost | §5 |
| Santa-Clara & Saretto (2009), "Option Strategies: Good Deals and Margin Calls" | costs/margin eat naive option-selling paper profits | §4, §0 |
| Boyle & Emanuel (1980); Figlewski (1989) | discrete-hedging error: scale and consequences | §6 |
| Whalley & Wilmott (1997) | the asymptotic optimal hedge band (the forgiving cube root) | §6 |
| Derman (1999), "Regimes of Volatility" | term-structure/smile regime behavior | §7, §8 |
| Alexander & Korovilas (2012) and the VIX-ETP literature | the term-structure premium and its levered-short graveyard | §7 |
| Rubinstein (1994), "Implied Binomial Trees" | the post-1987 smirk as a permanent object | §8 |
| Mixon (2011), "What Does Implied Volatility Skew Measure?" | skew as flow/sentiment vs fair crash pricing | §8 |
| Bailey & López de Prado (2014), "The Deflated Sharpe Ratio" | why the fast-strategy gate exists — and why it's unreachable monthly | §12 |
| Politis & Romano (1994), the stationary bootstrap | block resampling that preserves vol clustering | §12 |
| Gneiting & Raftery (2007), proper scoring rules | the calibration leg (Brier) of scored-paper | §12 |
{#s2-6}

### Practitioner evidence (not papers, still evidence) {#s2-7}

- **CBOE PUT and BXM index methodologies + history** — the field's only multi-decade third-party record of systematic option selling; §4's honest ceiling.
- **Spitznagel, *Safe Haven*** — the geometric-compounding case for negative-EV tail insurance; read against Israelov (2017), and note §9 is the synthesis, not a side in the fight.
- **The February 2018 (XIV) and March 2020 short-vol postmortems** — public, well-documented sizing failures of a real premium; §1's graveyard.
- **Tail-fund March-2020 letters (Universa vs category median)** — monetization policy, not put ownership, separated the outcomes; §9's 4× rule.
- **Deribit contract specifications & mark-IV methodology** — the venue conventions §2's engine matches; inverse-settlement mechanics.
{#s2-8}

### The desk's own record (cited with sample sizes, per the charter) {#s2-9}

| Entry | What it measured | Used in |
|---|---|---|
| **#12** | BTC IV 37.1 vs RV 31.2 = +5.9 pts; ETH +3.7; Greeks validated line-by-line vs Deribit | §2, §3 — the desk's founding measurement |
| **#42** | 117 rolling 24h windows / 30 days: short vol won 86.3% | §3, §6, §12 — the premium's distribution *and* its fat-tail fraction |
| **#96** | live overnight: VRP gate honestly OUT all night; the one entry was an RV window artifact (0.511→0.429 in 1 min); ORV's −$78.65 negative-skew lesson, n=6 | §3 (the estimator), §12 (calibration-before-capital) |
| **#98** | md-plant Phase A live on the bus | §13 — the surface collector's substrate |
| PROFIT_PIVOT_II **R6/R7/R9/R10** | the parked-VRP diagnosis; distribution-first triggers; the margin-model gap; "gates are cheap, track records are slow" | §7, §11, §12, §13 |
{#s2-10}

**The standing caveat, repeated on purpose:** the desk's crypto measurements are weeks of data against the literature's decades. Where this course states a crypto number, the design treats it as a *prior to be re-measured from the surface tape* (Phase O-0), never as settled fact. That discipline — not any single citation above — is the course's actual bibliography. {#s2-11}

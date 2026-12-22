---
id: introduction
course: options-desk
n: 1
week: 1
title: What long-horizon options investing actually is
locale: en
minutes: 15
status: draft
book: true
sources:
  - meridian-markets/courses/options-desk/docs/index.md
  - meridian-markets/courses/options-desk/docs/00-charter-and-sources.md
  - meridian-markets/courses/options-desk/docs/01-introduction.md
---

## About This Course {#about-this-course}

> Theory, math, and code for the third strategy family on the desk: **options held for weeks to months**, where the *structure* — not reaction speed — carries the risk discipline. The companion to market making and statistical arbitrage — same flat voice, same citation discipline, same refusal to ship equity curves as proof. {#s1-1}

### Who this is for {#s1-2}

The same reader as the other two courses. Smart, patient, comfortable in code. You don't need a PhD; you do need:
- **Probability at undergraduate level.** Expectation, variance, the normal distribution, and enough comfort with Brownian motion to read Black-Scholes without flinching. If you worked through stat-arb §3 (the OU process), you're over-prepared.
- **The gamma-theta reflex, or the willingness to build it.** One identity — \(\Theta \approx -\tfrac{1}{2}\Gamma S^2\sigma^2\) — organizes this entire field. Chapter 2 derives it; every later chapter uses it.
- **Comfort reading code.** TypeScript for the code shapes; the working engine this course is grounded in is real and cited by file path.
- **Patience with slow feedback.** Market making tells you in hours whether you're wrong. A 30-day option cycle tells you twelve times a year. Chapter 12 is about the discipline that gap demands — it is the most important chapter in the course.
{#s1-3}

If you read every chapter, work the examples, and internalize the sizing discipline, you come out with the working knowledge of a junior trader on an options overlay desk — the person trusted to run the wheel and the collar book, not yet the person setting the vega budget. That's the bar. {#s1-4}

### What this course actually is {#s1-5}

The complete working syllabus for **long-horizon options investing** — the strategy family institutional desks run as "overlay," "overwriting," or "defensive equity" mandates, taught the way the field actually works. Every chapter follows the same shape:
1. **What it is** — one paragraph, plain language.
2. **Math sketch** — the minimum equations you need to implement it.
3. **When it works / when it breaks** — the empirical edges of the result.
4. **Code shape** — TypeScript interfaces and pure functions you can type into a project.
5. **Sources** — papers, indices, practitioner books.
{#s1-6}

It is **not** a payoff-diagram tour, and it is **not** an "income secrets" pitch — the internet is drowning in both. Selling options is not free money; it is being *paid a measurable premium to warehouse a measurable risk*, and the entire craft is in the measuring, the sizing, and the honesty of the accounting. The one structural edge in this field — the variance risk premium — is public knowledge with four decades of literature. What separates desks that survive from accounts that blow up is everything around it. {#s1-7}

### How it relates to the other two courses {#s1-8}

Three strategy families, three op tempos, one infrastructure: {#s1-9}

| | Stat arb | Market making | Long-horizon options |
|---|---|---|---|
| **The bet** | A spread reverts | The bid-ask spread compensates inventory + adverse selection | Implied vol exceeds realized; convexity is mispriced at the wings |
| **Holding period** | Hours to weeks | Milliseconds to minutes | Weeks to months |
| **Edge source** | Universe filtering + regime detection | Latency, queue position, inventory control | The variance risk premium + structure selection + sizing |
| **What kills you** | Cointegration break | Toxic flow, inventory blow-up | The fat left tail: one vol spike returning years of theta |
| **Risk control lives in** | The stop and the re-fit | The re-quote (milliseconds) | **The structure, chosen at entry** |
| **Feedback cadence** | Days | Hours | Months — see chapter 12 |
{#s1-10}

The third column is the odd one out in a specific way: it is the only family where the risk discipline can be made **provable at entry** (a credit spread's max loss is a number on the fill ticket; a collared position cannot breach its floor). That property is why this desk exists on a mandate whose first commandment is *conserve equity*. {#s1-11}

### How to read this {#s1-12}

| You are... | Start here | Then read |
|---|---|---|
| New to options entirely | [§2 pricing](/path/options-desk/pricing-engine/what-it-is) — slowly | §1, §3, then §4–§6 in order |
| Have read the MM course | [§1](/path/options-desk/introduction/what-it-is) | §3 (the VRP is the through-line), then in order |
| Retail options seller wanting rigor | [§3 VRP](/path/options-desk/variance-premium/what-it-is) | §4 (the wheel done honestly), §9, then **§12 twice** |
| Already a vol trader; want the desk design | [§11 portfolio](/path/options-desk/portfolio/what-it-is) | §12, §13, Appendix A |
{#s1-13}

The chapter sequence is deliberate: instrument (§2) → edge (§3) → the income books (§4–§6) → the relative-value books (§7–§8) → the insurance and efficiency overlays (§9–§10) → the desk (§11–§13). Each strategy chapter trains one live book on the Meridian desk; the mapping is in [§13](/path/options-desk/the-desk/what-it-is). {#s1-14}

## 0. Course charter & sources {#0-course-charter-and-sources}

### The promise {#s2-1}

Every claim in this course is one of three things, and is labeled as which:
1. **A theorem or identity** — derivable from stated assumptions (put-call parity, the delta-hedged P&L decomposition). These are true the way arithmetic is true.
2. **An empirical regularity with citations** — the variance risk premium, the expensiveness of index puts, the return profile of put-writing indices. These have decades of data behind them and can still stop working.
3. **A desk measurement** — a number produced by the Meridian engine on real market data, cited to its journal entry (e.g. "#12: BTC IV 37.1 vs RV 31.2"). These are the most honest numbers in the course *and* the thinnest samples. Both facts are stated wherever they appear.
{#s2-2}

What you will not find: payoff diagrams presented as strategy, backtests without cost models, the phrase "generate income" used as if the income were riskless, or any suggestion that a 90% win rate means anything without the size of the 10%. {#s2-3}

### The one-sentence version of the whole course {#s2-4}

**Option sellers are paid a persistent, measurable premium to warehouse convexity risk; the entire craft is sizing that trade so the fat left tail — which will arrive — is survivable, and accounting for it so honestly that the tail's arrival is boring.** {#s2-5}

### Notation {#s2-6}

| Symbol | Meaning |
|---|---|
| \(S\) | spot price of the underlying |
| \(K\) | strike |
| \(T\), \(\tau\) | expiry date; time to expiry in years |
| \(\sigma\) | volatility (annualized, as a fraction: 0.37 = "37 vol") |
| \(\sigma_i\), \(\sigma_r\) | implied and realized volatility |
| \(C\), \(P\), \(V\) | call, put, and generic option value |
| \(\Delta, \Gamma, \Theta, \nu\) | delta, gamma, theta, vega (per the standard definitions in §2) |
| \(N(\cdot)\), \(\varphi(\cdot)\) | standard normal CDF and PDF |
| "25Δ put" | the put whose delta is −0.25 — the standard way desks name strikes, because deltas are comparable across expiries and vol levels while strikes are not |
| "vol point" | 0.01 of annualized vol: IV 37 vs RV 31 is a 6-vol-point spread |
{#s2-7}

Time is measured in **years** inside every formula and in **days** in every trading conversation; the conversion (\(\tau = \text{days}/365\)) is where beginners' numbers go wrong by a factor of 19. {#s2-8}

### The load-bearing sources {#s2-9}

The field is old and the math is public. Four books and a half-dozen papers carry most of the weight; the full annotated list is [Appendix B](/learn/options-desk/shelf#b-appendix-b-source-notebook). {#s2-10}

**Books** — Natenberg, *Option Volatility and Pricing* (the practitioner's canon; strike selection and Greek intuition); Sinclair, *Volatility Trading* and *Positional Option Trading* (the quantitative practitioner's versions — closest in spirit to this course); Bennett, *Trading Volatility* (the sell-side encyclopedia: term structure, skew, dividends, everything); Hull, *Options, Futures and Other Derivatives* (the reference for §2's derivations). {#s2-11}

**Papers** — Bakshi & Kapadia (2003) on delta-hedged gains and the negative volatility risk premium; Carr & Wu (2009) on variance risk premia; Coval & Shumway (2001) on expected option returns; Whaley (2002) on the CBOE PUT index; Israelov & Nielsen (2014, 2015) on covered calls; Israelov (2017), "Pathetic Protection," on protective puts; Figlewski (1989) and Whalley & Wilmott (1997) on hedging error and hedge bands; Santa-Clara & Saretto (2009) on margin and transaction costs in option strategies. {#s2-12}

**Indices as evidence** — CBOE PUT (systematic cash-secured put-writing on SPX since 1986) and BXM (covered calls): four decades of investable, third-party-computed track record for the core claim of §4. Crypto has no equivalent index — which is exactly why the Meridian desk builds its own scored record (§12–§13). {#s2-13}

**The desk's own measurements** — cited as journal entries (#12, #42, #96, …) throughout, with the sample sizes stated. Where a desk measurement and the literature disagree, the course says so and trusts neither by default. {#s2-14}

### The honesty rules (inherited from the other two courses) {#s2-15}

- Costs are charged in every worked example — for options that means **half the quoted spread in vol points at the actual strike and tenor**, not a flat fee. Long-dated wings are wide; pretending otherwise is the field's favorite self-deception.
- Win rates are never quoted without the loss distribution. A strategy that wins 86.3% of windows (#42) is defined by the other 13.7%.
- Every strategy chapter has a **"when it breaks"** section, and the break case is always a real historical episode, not a hypothetical.
- Sample sizes appear next to every empirical number. "30 days of windows" and "38 years of monthly cycles" are different kinds of evidence and are treated as such.
{#s2-16}

## What it is {#what-it-is}

An option is a transferable insurance contract on a price. **Long-horizon options investing is the business of being a disciplined insurance company** — collecting premium for risks you have measured and sized (income), buying coverage whose cost you account for honestly (insurance), and using the contracts' embedded leverage to free capital (efficiency) — over holding periods of weeks to months, where the position's *structure* does the risk management that a faster desk would do with reaction speed. {#s3-1}

That sentence contains the whole course. The rest is measurement, math, and the discipline of not lying to yourself at a feedback cadence of twelve data points per year. {#s3-2}

## The three franchise lines {#the-three-franchise-lines}

Every legitimate long-horizon options operation — an institutional overwriting mandate, a defensive-equity fund, the Meridian desk — is some mix of three businesses: {#s4-1}

**1. Income: selling optionality for the variance risk premium.**
Implied volatility has exceeded subsequently realized volatility in most markets, most of the time, for as long as both have been measurable (§3 has the evidence, including this desk's own: BTC +5.9 vol points, ETH +3.7, journal #12). Sellers of options — cash-secured puts (§4), covered calls (§4), delta-hedged strangles (§6) — harvest that spread. The premium is real; it is compensation, not a free lunch, and the thing it compensates for arrives in §9's history lesson. {#s4-2}

**2. Insurance: buying the drawdown bound.**
Options are the only instrument that lets a portfolio *prove* a floor: a long put means the position cannot be worth less than the strike at expiry, as a matter of contract rather than of forecast. Collars (§5) and tail hedges (§9) spend measured premium to cap the left tail. The catch — and the literature is brutal on this — is that naive protection is systematically overpriced, so the craft is buying the floor cheaply and accounting for its cost as an explicit line, never pretending it's free. {#s4-3}

**3. Efficiency: convexity as capital structure.**
A deep in-the-money call replicates most of a spot position's delta for 20–30% of the capital (§10). The freed capital can earn elsewhere. This is the least glamorous line and the most quietly institutional: it's how overlay desks actually justify their seat. {#s4-4}

The mix is a mandate decision. A desk whose first commandment is *conserve equity* (Meridian's is) runs income sized small, insurance always-on, and reports the cost of the second against the earnings of the first without flinching. {#s4-5}

## Why the premium exists (the economics, not the folklore) {#why-the-premium-exists-the-economics-not-the-folklore}

The variance risk premium is not an anomaly waiting to be arbitraged away; it is a price for risk transfer with identifiable payers on the other side:
- **Hedgers pay for certainty.** Institutions with mandates, leverage constraints, or career risk buy puts structurally, not tactically. Demand is price-insensitive; supply requires a balance sheet that can survive gaps. The spread between them is the premium (Gârleanu, Pedersen & Poteshman 2009 formalize this as demand-based option pricing).
- **Gap risk cannot be hedged away.** Between the close and the open, through a halt, across a weekend — replication fails exactly when it matters. The Black-Scholes seller can hedge continuously in the model and cannot in the world; the premium is partly the fee for that difference (§6 measures it as hedging error).
- **Crash aversion is priced.** People pay more to insure against events that are catastrophic and vivid than diffusion statistics justify — the same behavioral regularity that makes lottery tickets and earthquake insurance both "overpriced" in expectation. Coval & Shumway (2001) showed option returns are too low (for buyers) to be explained by standard risk models.
{#s5-1}

None of these payers is going away. That is what "structural" means, and it is also the honest limit of the claim: the premium persists *on average*; it inverts violently in exactly the episodes that define the strategy's risk (§3, §9). {#s5-2}

## The institutional evidence {#the-institutional-evidence}

The claim "selling options earns a premium worth having" has a rare luxury: a third-party-computed, investable, four-decade track record. {#s6-1}

- **CBOE PUT index** (systematic at-the-money cash-secured SPX put writing, monthly, data from 1986): returned approximately equity-like performance with roughly two-thirds of the volatility over its first two decades (Whaley 2002; the pattern held in later extensions). Not because put-selling is magic — because it converts equity beta plus the variance premium into a smoother path.
- **CBOE BXM index** (covered calls on SPX): the same story from the other side of parity. Israelov & Nielsen (2014) decomposed it correctly: a covered call is *passive equity exposure plus a short volatility position* — the "income" is the short-vol leg, and calling it income without saying "short vol" is the field's original sin.
- **The graveyard, which is also evidence:** October 1987 (put sellers annihilated in a day, and the SPX smile has priced a crash ever since — §8), February 5, 2018 (the XIV ETN, a levered short-vol product, lost ~95% in an afternoon), March 2020 (short-vol funds gated or closed). Every one of these was a *sizing* failure wearing a strategy's clothes. The premium was real before each episode and real after; the accounts that died were the ones sized as if the 13.7% of windows (#42) didn't exist.
{#s6-2}

Crypto has no PUT index. It has Deribit (BTC and ETH options with real depth since ~2019), a measurable smile, and — on this desk — a validated pricing engine and its own premium measurements. Part of what the Meridian options desk *is*, is the construction of exactly the scored, honest, third-party-checkable record that crypto options don't have (§12–§13). {#s6-3}

## What this is not {#what-this-is-not}

- **Not market making.** The MM course's desk quotes both sides for milliseconds and lives on the re-quote. This desk *takes* positions in options and holds them for weeks; it happily pays the MM's spread (once, at entry, measured in vol points) as a cost of doing business.
- **Not directional trading with extra steps.** A naked call bought because "BTC is going up" is a delta-one bet with worse costs. Every book on this desk is defined by its *volatility and convexity* exposures; delta is either hedged (§6), structural and floored (§5), or explicitly budgeted (§11).
- **Not "income generation."** The word "income" implies the coupon is safe. Option premium is not a coupon; it is an insurance float. The correct mental model is combined ratio, not yield — an insurer that writes policies below actuarial cost calls its premium income too, right up until the hurricane.
{#s7-1}

## When it works / when it breaks {#when-it-works-when-it-breaks}

**Works:** in the long, boring middle of the distribution — sideways markets, slow trends, high-IV-after-the-panic regimes where the premium is fattest (the best month to sell vol is historically the month *after* the spike, not before). Works structurally when sized so no single tail event can consume more than a budgeted, pre-registered fraction of equity. {#s8-1}

**Breaks:** in vol spikes (short gamma bleeds fastest exactly when hedging costs most — §6), in slow grinding trends against a wheel position (§4's assignment spiral), and — most dangerously — in the *trader*, at month eleven of a smooth curve, when the temptation to double the size because "it obviously works" peaks precisely as the sample proves nothing (§12). The instrument's failure modes are priced; the operator's are not. {#s8-2}

## Code shape {#code-shape}

The desk mandate as a type — everything else in the course hangs off these fields: {#s9-1}

```typescript {#s9-2}
/** The mandate for one long-horizon options book (see ch. 11 for the desk level). */
export interface OptionsBookMandate {
  id: string;                       // 'wheel-btc', 'collar-core', 'vrp-ladder-eth', ...
  franchise: 'income' | 'insurance' | 'efficiency';
  /** Sleeve cap, fraction of desk NAV. Initial value; the stress grid (ch. 11) binds. */
  sleeveFrac: number;
  /** Every short is fully collateralized — the field that makes blow-ups a bug, not a risk. */
  collateral: 'cash-secured' | 'covered-by-inventory' | 'stress-sized';
  /** Pre-registered before the first trade; the book is judged on this and nothing else. */
  preRegisteredMetric: string;
  /** Books earn capital through the scored-paper gate (ch. 12), never by narrative. */
  status: 'scored-paper' | 'token-capital' | 'sized' | 'cut';
}
```

### Sources {#s9-3}

- Whaley (2002), "Return and Risk of CBOE Buy Write Monthly Index" / CBOE PUT & BXM index methodologies — the four-decade evidence base.
- Israelov & Nielsen (2014), "Covered Call Strategies: One Fact and Eight Myths" — the decomposition that keeps this course honest.
- Coval & Shumway (2001), "Expected Option Returns" — buyers systematically overpay.
- Gârleanu, Pedersen & Poteshman (2009), "Demand-Based Option Pricing" — who pays the premium and why.
- Sinclair, *Positional Option Trading* — the practitioner treatment of everything above.
- Meridian journal #12, #42 (the desk's own VRP measurements), #96 (the gate behaving honestly in live paper).
{#s9-4}

::: ship {#ship}
Take one listed option and write it as an insurance policy: what is insured, for how long, the premium, who would want to buy it and who would sell. End with the day on which the seller regrets it.
:::

::: explain
- Which of the three franchise lines is closest to insurance, and which to a loan?
- Why does the premium exist after everyone knows about it?
:::

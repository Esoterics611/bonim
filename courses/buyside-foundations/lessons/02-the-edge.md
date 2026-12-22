---
id: the-edge
course: buyside-foundations
n: 2
week: 2
title: Where is the edge — a taxonomy, not a hope
locale: en
minutes: 7
status: draft
book: true
sources:
  - sal-capital/courses/buyside-foundations/docs/02-where-is-the-edge.md
---

## What it is {#what-it-is}

The direct answer to the question that founds this desk. Edges on the buy side come in exactly three durable kinds — **payments for warehousing risk**, **payments for not being the average participant**, and **payments for working where large capital can't** — plus a fourth category, the largest by population: things that feel like edge and are not. Every strategy sleeve on this desk must name its bucket before it earns a backtest, let alone capital (`SleeveMandate.edgeBucket`, ch. 1); an idea that fits no bucket cleanly is a story, and stories are what §2.4 is for. {#s1-1}

The theoretical frame is Grossman-Stiglitz (1980): prices cannot be perfectly efficient, because then nobody would be paid to do the work that makes them efficient. Markets sit at the equilibrium where the remaining inefficiency just compensates the marginal analyst's costs. The corollaries that matter for a small desk: **(a)** on heavily-analyzed assets the remaining inefficiency compensates *professional* cost structures — a part-time desk with no informational machinery should expect nothing there; **(b)** where analysis is uneconomic (too small, too slow, too constrained), inefficiency persists *structurally*; **(c)** payments for risk-bearing require no analysis race at all — only the balance sheet and nerve to warehouse the risk. (b) and (c) are this desk's entire hunting ground. {#s1-2}

## Math sketch {#math-sketch}

The return decomposition every sleeve is accounted against (ch. 5 operationalizes it): {#s2-1}

```math {#s2-2}
r_p = r_f + \underbrace{\beta\,(r_m - r_f)}_{\text{market premium}} + \underbrace{\textstyle\sum_k \beta_k\,F_k}_{\text{other named premia}} + \underbrace{\alpha}_{\text{structural/behavioral edge}} - \underbrace{c}_{\text{costs + taxes + fees}}
```

Three facts about this identity organize the chapter. First, for the average dollar, \(\alpha \le 0\) and \(c > 0\) — Sharpe's arithmetic — so the *default* plan is maximizing the premia terms while minimizing \(c\), and any claimed \(\alpha\) carries the burden of proof. Second, the premia terms are large: the US equity premium alone has averaged roughly 5–7 points/yr over a century — more than any realistic \(\alpha\) a desk this size will ever produce — so **getting the boring terms right dominates getting the clever term right**. Third, \(\alpha\) from structural flow is capacity-constrained: it scales until your own trading closes the gap, which for the niches below happens at single-digit millions — a ceiling irrelevant to a fund and irrelevant *as an objection* to this desk. {#s2-3}

### 2.1 Risk premia — paid for warehousing (evidence: decades; cadence: your pain arrives in droughts) {#s2-4}

| Premium | Evidence (verified 2026-07, `RANKED_PLAN.md` §1) | The risk you warehouse |
|---|---|---|
| Equity | ~5–7 pts/yr over a century, every major market | −50%+ drawdowns, decade-flat stretches |
| Variance (VRP) | CBOE PUT since 1986: ~10%/yr at ~⅔ of S&P vol; −15.1% max DD as recently as 2025-04 | the fat left tail; "selling puts all the way down" |
| Factor (value/quality/momentum/low-vol) | Fama-French + AQR century datasets; value's 2007–2020 drought then 2021+ recovery — both parts are the evidence | 5–13 year underperformance stretches that fire every weak holder |
| Carry (FX/term/commodity) | real, modest, single digits, fee-bound — Meridian's funding-carry finding is the crypto instance of the same object | regime flips; the carry unwinds fastest when crowded |
| Illiquidity | CEF discounts, micro-caps, less-followed niches | you cannot exit when you most want to — that *is* the product being sold |
{#s2-5}

The uncomfortable, load-bearing property shared by all five: **the premium is compensation, so it concentrates its losses in exactly the states where losses hurt most.** A desk collecting them is an insurance company, and ch. 4's sizing discipline is the actuarial department. {#s2-6}

### 2.2 Behavioral edges — paid for not being the average investor (cadence: continuous, small, compounding) {#s2-7}

Preview only — ch. 3 is the full treatment. The three that are structural rather than aspirational: patience without forced redemption (the mandate table, ch. 1); refusing the behavior gap (the measured shortfall between fund returns and fund-*investor* returns); and taking the other side of calendar-forced flows (tax-loss selling, window dressing, forced deleveraging). {#s2-8}

### 2.3 Structural / capacity edges — paid for being small (cadence: episodic) {#s2-9}

- **Spin-offs.** Index and mandate-constrained holders are forced sellers of the spun entity on day one, independent of its quality (Greenblatt; Cusatis-Miles-Woolridge 1993). **Verified alive 2026-07:** the Bloomberg spin-off index beat the S&P by ~38 points cumulatively since 2020 — with the honest caveat that activist-driven spins of weak units drag the average, so this is a *screened* strategy (B5a), never an index buy.
- **Closed-end fund discounts.** Real, documented, episodic: post-2022 discounts reached GFC widths (~−9.6% average end-2023) and had already re-converged to ~−2.2% by mid-2025. The correct posture for a small desk is a **standing screen that activates when the discount distribution blows out** — not a permanent allocation, and not a competition with the $5.6B of professional activist capital (Saba et al.) that now polices the same trade.
- **Institutional-footprint niches.** The desk's fund-behavior program (B9, `FUND_BEHAVIOR_PLAN.md`): activist 13D follow-along (Brav-Jiang-Partnoy-Thomas 2008: ~6–8% abnormal return around announcement, limited long-run reversal), concentrated-manager best-ideas cloning (Cohen-Polk-Silli), insider cluster buys. All episodic, all small-cap-skewed, all requiring the filing-lag honesty rails before belief.
- **The cautionary exhibit, kept on display: the index-inclusion effect is dead.** S&P 500 addition abnormal returns fell from **7.4% in the 1990s to ~0.3% in the 2010s** (Greenwood & Sammon 2024) as migrations netted the flow and anticipatory capital closed the rest. A four-decade-documented, mechanism-understood, heavily-cited edge — gone. This is what "an empirical regularity can stop working" looks like in the data, it is why this desk CUT the strategy (`RANKED_PLAN.md` §2), and it is why every Tier-2 claim in this course carries a verification date.
{#s2-10}

### 2.4 What is NOT edge — the gambling list {#s2-11}

Named per the charter's promise, with the mandate's own words: narrative stock-picking on covered large caps with no documented process; sizing by conviction; frequent trading against an unmeasured cost/tax drag; believing you know something about a security hundreds of professionals cover, absent a specific, testable structural reason; and undefined-risk positions sized by "it'll probably be fine" — the buy-side twin of Meridian's directional-MM lesson, where a thesis valid for one quarter justifies risk held for years. The operational test is the mandate's five questions (§3 there, ch. 1 here); failing them doesn't make a position wrong, it makes it **unaccountable**, and unaccountable positions teach nothing even when they win. {#s2-12}

## When it works / when it breaks {#when-it-works-when-it-breaks}

**Works:** as a portfolio of buckets with different clocks — premia compound slowly and always, behavioral edges pay in crises, structural edges pay episodically. The desk's design target is that no single bucket's worst historical episode impairs the whole book (ch. 4's stress-as-sizing). {#s3-1}

**Breaks:** by bucket, in characteristic ways worth memorizing. Premia break their holders through droughts (value 2007–2020) and left tails (short vol, repeatedly). Behavioral edges break when the discipline turns out to be untested resolve — everyone is patient in a backtest. Structural edges break by **decay** (index effect: competed away), **crowding** (CEF activism), or **composition shift** (low-quality spin supply) — which is why each one is re-measured on the desk's own tape before each use, distribution before trigger, never trusted from a citation older than the last regime. {#s3-2}

## Code shape {#code-shape}

```typescript {#s4-1}
/** An edge claim — the form every strategy idea must complete before a backtest. */
export interface EdgeClaim {
  bucket: '2.1-premium' | '2.2-behavioral' | '2.3-structural';
  /** Who pays, and why they keep paying: mandate constraint, forced flow, risk aversion. */
  mechanism: string;
  /** Who is knowingly on the other side, and why we still expect to win. */
  otherSide: string;
  evidenceTier: 'identity' | 'literature' | 'desk-measurement';
  /** Every literature citation carries the date someone last verified it. */
  lastVerified: string;            // '2026-07-17'
  feedbackCadence: 'continuous' | 'monthly' | 'quarterly' | 'episodic' | 'multi-year';
  /** The size at which our own trading closes the gap. Small is a feature; unknown is a bug. */
  capacityUsd: number;
}
```

### Sources {#s4-2}

- Grossman & Stiglitz (1980), "On the Impossibility of Informationally Efficient Markets."
- Ilmanen, *Expected Returns* — the premia inventory at book length.
- Whaley (2002); Bondarenko (2019); [Cboe PUT factsheet](https://cdn.cboe.com/resources/indices/factsheet/CboeGlobalIndices_PUT-Index.pdf) — the VRP's four-decade investable record.
- Fama & French (1993, 2015); [AQR century-of-factor-premia data](https://www.aqr.com/Insights/Datasets/Century-of-Factor-Premia-Monthly).
- Greenblatt, *You Can Be a Stock Market Genius*; Cusatis, Miles & Woolridge (1993) — spin-offs.
- Brav, Jiang, Partnoy & Thomas (2008) — activist 13Ds. Cohen, Polk & Silli — best ideas.
- [Greenwood & Sammon (2024), "The Disappearing Index Effect"](https://www.nber.org/system/files/working_papers/w30748/w30748.pdf) — the edge that died, kept as the chapter's memento mori.
- Sal Capital: `docs/RANKED_PLAN.md` §1 (this chapter's claims, verified with dates), `docs/FUND_BEHAVIOR_PLAN.md` (the 2.3 research program).
{#s4-3}

::: ship {#ship}
Take one idea and place it in one of the durable kinds of edge in this chapter. Say who is on the other side and why they are willing to lose. If it fits no bucket, write why you are dropping it.
:::

::: explain
- Who pays you, and why do they go on paying?
- Which popular idea feels like edge and is not?
:::

---
id: introduction
course: stat-arb
n: 1
week: 1
title: What stat arb actually is
locale: en
minutes: 33
status: draft
book: true
sources:
  - meridian-markets/courses/stat-arb/docs/index.md
  - meridian-markets/courses/stat-arb/docs/00-charter-and-sources.md
  - meridian-markets/courses/stat-arb/docs/01-introduction.md
---

## About This Course {#about-this-course}

> Theory, math, and code for the strategy family that pays the rent on modern quant desks. No marketing voice, no "secrets revealed," and no curve-fit equity charts. The point is to make you genuinely dangerous, not to sell you a course. {#s1-1}

### Who this is for {#s1-2}

You're a smart newcomer with a working brain and some patience. Maybe a software engineer who reads quant papers on weekends. Maybe a graduate student in stats / physics / CS curious about whether the financial markets really are the playground people claim. Maybe you've traded a little, made some money, lost some money, and want to understand why. {#s1-3}

You don't need a PhD in mathematics. You do need:
- **Linear algebra at undergraduate level.** OLS regression, eigenvalues, basic matrix calc. We assume you've seen the normal equations at least once.
- **Probability and statistics at undergraduate level.** Mean, variance, normal distribution, hypothesis testing, p-values. We won't re-derive the central limit theorem.
- **Comfort reading code.** Code samples are TypeScript; the math we cite is in Python (`statsmodels`, `numpy`, `mlfinlab`) because the canonical open-source implementations live there.
- **Patience with the field's culture.** Stat arb is decades old. Most of the "discoveries" you'll read about online are either wrong, illusions of an in-sample backtest, or open secrets the field worked out in the 1990s. This course is built to skip past that noise.
{#s1-4}

If you read every chapter, work the exercises in your own code, and run an honest backtest on a small universe of your own choosing, you will come out the other side with the working knowledge of a junior quant on a pairs-trading or mean-reversion desk. That's the bar. {#s1-5}

### What this course actually is {#s1-6}

It is the **complete** working syllabus for one strategy family — *statistical arbitrage* — covered the way the field teaches itself in practice. Every chapter follows the same shape:
1. **What it is** — one paragraph, plain language, no jargon you haven't earned.
2. **Math sketch** — the minimum equations you need to implement it. Each symbol is named; each step is justified.
3. **When it works / when it breaks** — the empirical edges of the result. Where you should trust it; where the literature is honest about the limits.
4. **Code shape** — TypeScript interfaces and pure functions you can actually type into a project. The shape is opinionated; the math is canonical.
5. **Sources** — papers, repos, practitioner threads. Every chapter ends with a citations block, and every claim in the body is traceable to one of them.
{#s1-7}

It is **not** a textbook. We don't prove every claim — we cite where the proof is, and we tell you the truth about which proofs are worth reading and which are surprisingly readable. It is also **not** a magic-strategy-revealed pitch; if anyone tells you their stat-arb course will make you rich on default parameters, they are either lying or have not run a calibrated backtest. The strategies in §2 and §3 are real; the **defaults are skeletons**. The edge is the discipline you put around the skeletons. {#s1-8}

### How to read this {#s1-9}

| You are... | Start here | Then read |
|---|---|---|
| New to quant trading entirely | [§0 — charter & sources](/path/stat-arb/introduction/0-course-charter-and-sources) | §1, §2, §3 in order. Stop when §2 stops making sense and come back. |
| A software engineer who wants the codebase shape | [§1](/path/stat-arb/introduction/1-what-stat-arb-actually-is) for framing | [§4 execution](/path/stat-arb/execution/4-execution-and-venue-abstraction) → [Appendix A](/learn/stat-arb/shelf#b-appendix-a-code-shape-catalogue). The code patterns repeat. |
| Already a quant; want the operational discipline | [§6 backtesting](/path/stat-arb/backtesting/6-backtesting-honestly) | [§7 production](/path/stat-arb/production/7-from-paper-to-production), [§5 risk](/path/stat-arb/risk/5-risk-sizing-circuit-breakers). |
| Just kicking the tyres — should I invest a weekend? | [§1](/path/stat-arb/introduction/1-what-stat-arb-actually-is) | [§7](/path/stat-arb/production/7-from-paper-to-production). Together they're the cost / benefit picture. |
{#s1-10}

### Chapter map {#s1-11}

| # | Chapter | What you'll be able to do after reading it |
|---|---|---|
| 0 | [Course charter & sources](/path/stat-arb/introduction/0-course-charter-and-sources) | Tell a Tier-A peer-reviewed source from a Tier-C practitioner thread, and know which one wins when they disagree. |
| 1 | [What stat arb actually is](/path/stat-arb/introduction/1-what-stat-arb-actually-is) | Define stat arb in one paragraph. Name the four standard families. Recognise the five most common ways a strategy fails. |
| 2 | [Cointegration & pairs trading](/path/stat-arb/cointegration/2-cointegration-and-pairs-trading) | Run an Engle-Granger test in your sleep. Build a defensible cointegrated-pair universe from a basket of candidates. Know when a cointegration is "going stale" before P&L tells you. |
| 3 | [Ornstein-Uhlenbeck mean reversion](/path/stat-arb/ou-process/3-ornstein-uhlenbeck-mean-reversion) | Fit an OU process to a spread, derive Bertram's optimal entry/exit thresholds, and read the resulting parameters to detect a regime change. |
| 4 | [Execution & venue abstraction](/path/stat-arb/execution/4-execution-and-venue-abstraction) | Wire a strategy into an execution layer that doesn't lie to your backtest. Place orders that are passive on entry and aggressive on exit, and explain why. |
| 5 | [Risk, sizing, circuit breakers](/path/stat-arb/risk/5-risk-sizing-circuit-breakers) | Size a position by fractional Kelly with appropriate shrinkage. Build a drawdown gate and a kill switch. Know which circuit breakers fire automatically and which ones require an operator. |
| 6 | [Backtesting honestly](/path/stat-arb/backtesting/6-backtesting-honestly) | Run a purged k-fold cross-validation, report a deflated Sharpe ratio, calibrate a slippage model against live fills, and recognise the three most common backtest pathologies before they ship. |
| 7 | [From paper to production](/path/stat-arb/production/7-from-paper-to-production) | Take a strategy from shadow mode to minimum-capital live to full allocation along a published ramp, with named acceptance bands at every step. |
| 8 | [More strategies — baskets & funding carry](/path/stat-arb/more-strategies/8-more-strategies-baskets-and-funding-carry) | Generalise from two-leg pairs to N-leg baskets (Johansen weights) and to funding/carry spreads. |
| 9 | [Testing the lessons in Meridian Markets](/path/stat-arb/testing/9-testing-the-lessons-in-meridian-markets) | Run every lesson against the real engine — paper-trade on live data and read the validation harness output. |
| 10 | [Stat-arb in equities](/path/stat-arb/equities/10-stat-arb-in-equities) | Build a money-making same-sector equity pair: the factor model behind the spread, the signal/sizing hedge-ratio split, the short-borrow/dividend cost stack, and the daily-bar trade-count constraint that decides whether it validates. |
| A | [Code-shape catalogue](/learn/stat-arb/shelf#b-appendix-a-code-shape-catalogue) | Recognise the ten recurring TypeScript patterns the chapters lean on, with Jest test shapes for each. |
| B | [Source notebook](/learn/stat-arb/shelf#b-appendix-b-source-notebook-papers-repos-x-threads) | Look up any citation in the course; check the Tier-B repo URLs and licenses. |
| C | [Practitioner lore](/learn/stat-arb/shelf#b-appendix-c-practitioner-lore-rohonchain-archive) | Read the practitioner threads that informed the chapter body, mapped onto their Tier-A foundations. |
{#s1-12}

### What you will *not* get from this course {#s1-13}

- **A profitable strategy you can run on Monday.** That's a marketing offer, not an honest one. Strategies in textbooks lose money to fees and slippage on default parameters; the edge is in the universe filtering, regime detection, and execution discipline that we cover *around* the skeletons. The skeletons are skeletons on purpose.
- **Backtest plots.** Backtest plots in stat-arb courses are routinely curve-fit and routinely lie. We show you the *method* for an honest backtest in [§6](/path/stat-arb/backtesting/6-backtesting-honestly); you run your own. Anyone showing you their backtest equity curve as proof should be asked to also show you the 47 backtests they didn't show you.
- **Authoritative magic numbers.** Where the literature suggests a default (e.g. ADF p < 0.05 for cointegration, quarter-Kelly for sizing) we say so and cite. Where the default is arbitrary — z-score threshold of 2, refit cadence of "weekly" — we say *that*, too, and we use §6's sensitivity-sweep machinery to measure how much it matters.
- **Anything you can't audit.** Every step is traceable to a paper, a repo, or a practitioner archive that we've kept a copy of. If you disagree with us, you can read the source and argue back.
{#s1-14}

### Why we wrote it this way {#s1-15}

Statistical arbitrage is a thirty-year-old field. The math is settled; the operational discipline is what separates desks that compound capital from desks that get a great year, a terrible year, and then quietly close. Most published material falls into one of two camps: textbooks that prove every theorem and ship no code, or marketing courses that ship every claim and prove nothing. This course is the third camp — the math you actually need to implement, the code shape that survives contact with production, and an honest accounting of the limits of the result. {#s1-16}

The voice is deliberately flat. No exclamation marks, no "secrets," no "the one weird trick the desks don't want you to know." If a chapter sounds like a textbook you've seen before, that's because the underlying math has not changed in a generation — and pretending otherwise is the first step toward losing money. {#s1-17}

### A note on practitioner sources {#s1-18}

A small fraction of the course's operational sharpness comes from public practitioner threads — specifically the archive of work by [@RohOnChain](https://x.com/RohOnChain) (display name "Roan"), captured into the course's own `_archive/` directory so it survives even if the original threads are taken down. Every practitioner claim is paired with its Tier-A peer-reviewed mapping (see [§0.3](/path/stat-arb/introduction/0-course-charter-and-sources)) — practitioner material illustrates, peer-reviewed material proves. Where the two disagree, peer-reviewed material wins. {#s1-19}

The detailed Q&A version of the practitioner material is in [Appendix C](/learn/stat-arb/shelf#b-appendix-c-practitioner-lore-rohonchain-archive); the archive files themselves live in `docs/_archive/`. {#s1-20}

## 0. Course charter & sources {#0-course-charter-and-sources}

::: note {#s2-1} Where this chapter fits
**Read first.** This chapter defines the source-tiering rule that every later citation relies on. Without it, the "Tier-A / Tier-B / Tier-C" labels in [§2–§7](/path/stat-arb/introduction/1-what-stat-arb-actually-is) and the [appendices](/learn/stat-arb/shelf#b-appendix-b-source-notebook-papers-repos-x-threads) lose their meaning.
**Continue with:** [§1 — what stat arb is](/path/stat-arb/introduction/1-what-stat-arb-actually-is) for the framing, then [§2 cointegration](/path/stat-arb/cointegration/2-cointegration-and-pairs-trading).
:::

### 0.1 Why this course exists {#s2-2}

Statistical arbitrage is one of the most over-promised topics in quantitative finance. On any given week the internet will hand you a "cointegrated pairs strategy that returned 47% in backtest" and ask you to take it on faith. Most of those strategies do not survive ten minutes of careful examination — they are curve-fit, survivorship-biased, transaction-cost-optimistic, or all three. {#s2-3}

There is also a real, working version of the field. Its results are less spectacular than the marketing material but they are *reproducible*. The papers behind it date from the 1980s to the present and are mostly readable. The open-source implementations are mature. The operational discipline of a desk that compounds capital on these strategies for years is a set of habits, not a set of secrets. {#s2-4}

This course tries to bridge the two camps honestly. It assumes you already know the marketing material is mostly noise. It points you at the parts of the field that are real, names the load-bearing results, and walks through them in enough detail that you can implement, test, and operate a pairs-trading or mean-reversion book without lying to yourself about what it does. The voice is deliberately flat: no exclamation marks, no "secrets," no shortcuts. {#s2-5}

The course was originally written as the math-and-code-shape foundation for a real prop-trading book — the operational discipline below is the discipline that book actually uses. It has been generalised for public release: every chapter stands alone, the proprietary references have been stripped, and the strategy skeletons in §2 and §3 are the textbook canonical forms with no hidden parameters. {#s2-6}

### 0.2 What this course is NOT {#s2-7}

- **Not a textbook.** A textbook would prove every claim. We cite where the proof is and tell you the truth about which proofs are worth reading. You should read [Avellaneda & Lee (2010)](/learn/stat-arb/shelf#b-appendix-b-source-notebook-papers-repos-x-threads) end-to-end at some point; you can safely skim Engle & Granger (1987) once you've used the test ten times.
- **Not a "secrets revealed" pitch.** Stat arb is a thirty-year-old field. Nothing in it is secret. If a chapter, blog, or course tells you it has *the* trick that makes a textbook strategy profitable, it has a hidden assumption it isn't telling you about. The honest read is that the strategies are public; the *operational* discipline is what makes them produce returns; the *infrastructure* discipline is what makes the operations sustainable. We cover all three.
- **Not investment advice.** This is engineering and methodology material. It will help you understand a field; it will not tell you what to put your savings into. Run your own backtests on your own data with your own risk parameters, and if you are deploying actual capital, talk to a regulated professional first.
- **Not a finished work.** The course is an actively maintained document. Where we say "this is the conservative middle of practitioner ranges" or "URLs pending verification" we mean it — the source-vetting process is itself part of the discipline, not a polish layer.
{#s2-8}

### 0.3 Source-collection method {#s2-9}

Every claim in this course should be traceable to one of three tiers. The tiering matters because the most common way to be wrong in quant finance is to read one practitioner blog post, treat it as gospel, and never check whether the underlying claim survives a peer-reviewed treatment. {#s2-10}

| Tier | Description | Examples | What it can support |
|---|---|---|---|
| **A — Foundational literature** | Peer-reviewed papers or textbooks. Verified citations with full bibliographic detail. The proof of the underlying mathematical claim lives here. | Engle & Granger (1987), Johansen (1991), Avellaneda & Lee (2010), Bertram (2010), López de Prado (2018) | Any claim. These are the load-bearing citations. |
| **B — Reference implementations** | Open-source code we can read. URLs verified before citing. The *implementation* of a Tier-A result lives here, with all the corner cases the paper glossed over. | `mlfinlab`, `arbitragelab`, `statsmodels`, `zipline`, `pysystemtrade`, `jesse-ai/jesse` | "Here is one way to implement claim X." Cannot support a claim about *what is true* — only "what one project did." |
| **C — Practitioner commentary** | Blog posts, X threads, podcasts, conference talks. Useful for code-shape intuition and operational sharpness; never load-bearing on its own. Always marked unverified until the source is fetched and cross-checked against Tier A. | The [@RohOnChain](https://x.com/RohOnChain) X threads — verified 2026-05-26, archived in [`_archive/`](/learn/stat-arb/shelf#b-appendix-c-practitioner-lore-rohonchain-archive). | "Here is operational lore that's worth knowing." Only cited when paired with a Tier-A mapping that supports the underlying claim. |
{#s2-11}

**Promotion rule.** A Tier-C source is never used as the sole support for a claim in this course. It can illustrate something Tier A already proves, or operationalise something Tier A states abstractly, but if it contradicts Tier A then Tier A wins. The reason is concrete: a peer-reviewed paper has been scrutinised by trained reviewers; a thread on X has not. Both can be right; only one has been checked. {#s2-12}

**Why this matters in practice.** A lot of the noise in this field comes from confusing the *operational* sharpness of a practitioner source with the *mathematical* authority of a peer-reviewed source. A practitioner who runs a pairs-trading book may have excellent intuition for "this is when the fit breaks" without being able to write down the formal hypothesis test that catches it. A peer-reviewed paper may have the formal test but not the intuition. The two together are stronger than either alone, but only if you keep straight which is which. {#s2-13}

A worked example: §5.2 of this course cites a practitioner sharpening of the Kelly criterion (the \(f_{\text{empirical}} = f_{\text{Kelly}} \cdot (1 - \text{CV}_{\text{edge}})\) form). The underlying *mathematics* — Kelly itself — is Kelly (1956); the *shrinkage* argument is Thorp (2006); the *specific functional form* with CV-of-edge is a practitioner refinement. The course retains the textbook default (quarter-Kelly) and presents the practitioner form as the upgrade path, which is exactly the discipline the promotion rule describes. {#s2-14}

### 0.4 How to consume the rest of the book {#s2-15}

The chapters are designed to be read in order, but each chapter's "Where this chapter fits" abstract names what it depends on and what depends on it, so you can chart your own path. Three usage patterns: {#s2-16}

**The full read.** §0 → §1 → §2 → §3 → §4 → §5 → §6 → §7, then the appendices as reference. Roughly twelve to twenty hours of careful reading, plus whatever time you spend implementing the code shapes and running your own backtests. This is the path that takes a smart newcomer to working-quant proficiency. {#s2-17}

**The fast-orient.** §1 and §7 together give the cost / benefit picture: what stat arb actually is, and what the operational envelope looks like. Two hours of reading, no math required. Use this if you're vetting whether the whole programme is worth your engineering time. {#s2-18}

**The reference-lookup.** Use the chapter map in [the home page](/path/stat-arb/introduction/about-this-course) to find the specific topic, jump in. Every chapter's first section is a self-contained "what is this and why does it matter," so you can drop in without reading the predecessors. Cross-chapter links resolve to the section level so you can follow the trail. {#s2-19}

### 0.5 The RohOnChain archive (verified Tier-C) {#s2-20}

A particular case study in the source-tiering rule. Tier-C material from [@RohOnChain](https://x.com/RohOnChain) (display name "Roan", ≈ 47.3K followers, bio: *"building my life around quant systems in prediction markets and crypto on chain"*) appears throughout the course because the threads materially sharpen specific operational details — the persistence-diagonal-of-the-transition-matrix check in §2.9, the multi-seed-HMM-fit discipline in §3.6, the orthogonalised-effective-\(N\) argument in §6.5. Every claim is paired with its Tier-A foundation: {#s2-21}

::: key {#s2-22} Verified source — cited alongside Tier-A material per §0.3
Handle: [`@RohOnChain`](https://x.com/RohOnChain) (display name "Roan"). Verified 2026-05-26 by direct user confirmation plus cross-referencing against a third-party companion repo (`jackson-video-resources/markov-hedge-fund-method`, 211 ⭐, MIT-licensed, explicit Roan attribution).

**Two threads archived:**

1. **Markov Hedge Fund Method** — observable Markov regime detection (Bull / Sideways / Bear) with optional HMM upgrade, walk-forward backtesting, JSON composition contract. Captured verbatim from the public companion repo. Archive: `_archive/roan-markov-hedge-fund-method-2026-05-26.md`. Cited in §2.9, §3.6, §5.3, §6.5, Appendix C.

2. **Fundamental Law of Active Management / "50 weak signals"** — operationalises \(\text{IR} = \text{IC} \cdot \sqrt{N_{\text{eff}}}\), the effective-\(N\) correction, signal orthogonalisation, and Kelly-with-edge-uncertainty sizing. Captured as paraphrase (original X thread gated; verbatim retrieved second-hand from third-party write-ups). Archive: `_archive/roan-fundamental-law-active-mgmt-2026-05-26.md`. Cited in §2.8, §5.2, §6.5, §6.7, Appendix C.

**Promotion discipline.** All 20 claims extracted from the two archives were mapped to Tier-A literature (Hamilton 1989, Rabiner 1989, Grinold 1989, Grinold & Kahn 1999, Clarke et al. 2002, Bailey & López de Prado 2014, López de Prado 2018, Asness et al. 2013). Per §0.3's promotion rule, none of the practitioner claims is the *sole* support for any course assertion — each is cited alongside its Tier-A mapping. The two archive files exist as primary record (so the course retains its own copy if the X timeline rots) and as Tier-C citation target.

**One thread not promoted:** the "Neural Networks" thread (`https://en.rattibha.com/thread/2052043443766194272`) had its body gated at fetch time. Title and lead are visible; body is not. Documented in `_archive/x-search-attempt-2026-05-26.md` §3. Not integrated into the course body.
:::

The case study generalises: any Tier-C source you find — a blog post, a tweet, a podcast clip — should go through the same promotion process before you let it shape your strategy. Find the underlying Tier-A claim it's operationalising; if there isn't one, treat the practitioner claim as a *hypothesis to test*, not as a result. {#s2-23}

### 0.6 Verified sources used in this course {#s2-24}

(Full citations in [Appendix B](/learn/stat-arb/shelf#b-appendix-b-source-notebook-papers-repos-x-threads). Quick-list here so the rest of the course can reference them by short tag.) {#s2-25}

- **EG87** — Engle & Granger, "Co-Integration and Error Correction" (Econometrica, 1987). The foundational two-step cointegration procedure.
- **J91** — Johansen, "Estimation and Hypothesis Testing of Cointegration Vectors in Gaussian Vector Autoregressive Models" (Econometrica, 1991). The multi-variate cointegration test.
- **AL10** — Avellaneda & Lee, "Statistical Arbitrage in the U.S. Equities Market" (Quantitative Finance, 2010). PCA + OU residuals — the canonical "modern" stat-arb formulation.
- **B10** — Bertram, "Analytic Solutions for Optimal Statistical Arbitrage Trading" (Physica A, 2010). Closed-form OU entry/exit thresholds.
- **MLDP18** — López de Prado, *Advances in Financial Machine Learning* (Wiley, 2018). Purged k-fold CV; the correct methodology for ML on time-series data.
{#s2-26}

Tier-B (open-source repos) and Tier-C (practitioner) sources live in [Appendix B](/learn/stat-arb/shelf#b-appendix-b-source-notebook-papers-repos-x-threads) with their verification status. {#s2-27}

## 1. What stat arb actually is {#1-what-stat-arb-actually-is}

::: note {#s3-1} Where this chapter fits
**Feeds in from:** [§0 — course charter](/path/stat-arb/introduction/0-course-charter-and-sources). Read §0 first if you haven't seen the source-tiering rule.
**Feeds into:** [§2 cointegration](/path/stat-arb/cointegration/2-cointegration-and-pairs-trading) and [§3 OU process](/path/stat-arb/ou-process/3-ornstein-uhlenbeck-mean-reversion) (the two strategy families this course goes deep on); [§7 production](/path/stat-arb/production/7-from-paper-to-production) (the operational envelope this whole thing has to fit inside).
**Read alone if:** you want a one-sitting "is stat arb worth my engineering time?" overview — §1 + [§7](/path/stat-arb/production/7-from-paper-to-production) is enough.
:::

## 1.1 The one-paragraph definition {#1-1-the-one-paragraph-definition}

Statistical arbitrage is **mean-reversion trading on synthesized spreads**. You construct a portfolio whose value is (statistically) stationary — a *spread* that drifts around a known mean — and you bet that deviations from that mean will revert. The "statistical" qualifier matters: nothing here is risk-free in the textbook sense. The bet is that *on average across many such spreads* the mean-reverting property holds, and that the *expected return per unit of risk* beats a benchmark like cash or buy-and-hold. {#s4-1}

A worked example to anchor the definition. Two large-cap tech stocks — Coca-Cola and PepsiCo, say — both wander up and down with the broader market over a decade. Neither price series is mean-reverting on its own; both have a long-run upward drift. But consider the *spread* `log(Coke) − β · log(Pepsi)`, for some hedge ratio \(\beta\) that makes the spread, on average, neither rise nor fall. Empirically, that spread tends to oscillate around a stable level. When it gets unusually high — say, two standard deviations above its average — that means Coke has become unusually expensive relative to Pepsi. The trade is: short Coke, long \(\beta\)-units of Pepsi, and wait for the spread to come back. When it does, close both legs. Your profit is the size of the move, minus fees, minus slippage, minus whatever the spread did against you while you were waiting. {#s4-2}

That's the whole picture. The math of the rest of the course is about (a) finding spreads that are stationary, (b) estimating how fast they revert, (c) sizing bets so a few bad spreads don't ruin you, and (d) operating the resulting machinery without lying to yourself. {#s4-3}

Stat arb is **not** arbitrage in the textbook risk-free sense. The risk is real: regime change kills cointegrated pairs, mean-reversion speed can collapse, funding can spike against a perpetual-futures leg, venues can fail, regulators can announce something on a Thursday afternoon that breaks every spread you hold. The discipline of the field is in **measuring those risks honestly and sizing positions to survive them**. {#s4-4}

## 1.2 What's actually new vs textbook arbitrage {#1-2-whats-actually-new-vs-textbook-arbitrage}

![Diagram: Textbook arbitrage e.g. triangular FX; Risk-free if executed atomically; Statistical arbitrage; Mean-reverting *on average*; Requires position sizing; Requires regime detection; Pays out over many bets](img/introduction-s5-1.svg) {#s5-1}

Textbook arbitrage is the kind of thing finance professors put on exams: if EUR/USD trades at 1.10, USD/JPY at 150, and EUR/JPY at 167 simultaneously on a single venue with infinite liquidity, then buying EUR with USD and immediately selling EUR for JPY locks in a riskless profit. The arbitrage is *risk-free if executed atomically* — and gone the moment anyone with a computer finds it. Real exchanges close the loop within microseconds, so this kind of arbitrage exists mostly as a teaching tool. {#s5-2}

Statistical arbitrage is the second kind of trade entirely. The bet is on an *expectation*: across many such positions, the mean-reverting property holds on average, and that average payoff exceeds the cost of putting them on. Each individual trade can lose. The strategy only makes sense in aggregate — over a portfolio of pairs, over months of trading. That's why the infrastructure burden is much larger than for textbook arbitrage: you need the machinery to survive the bets that lose, the operational discipline to scale only when the bets that win are winning for the right reasons, and the audit trail to convince yourself (and eventually a fund administrator or external investor) that the realised P&L matches the strategy's stated edge rather than masking a different bet. {#s5-3}

Three pieces of machinery that have no analogue in textbook arbitrage:
1. **Position sizing.** Each trade has a recommended size based on the strategy's estimated edge and the variance of its outcomes — typically a fractional-Kelly calculation (§5.2). Textbook arbitrage has no sizing problem: you put on as much as the venue allows, atomically.
2. **Regime detection.** The cointegration that defines a tradeable spread can break. Detecting that break *before* P&L tells you about it requires its own diagnostic stack (§2.9, §3.6). Textbook arbitrage has no concept of regime — the trade either exists at this instant or it doesn't.
3. **Drawdown discipline.** Even a well-sized portfolio of real stat-arb strategies will lose money on bad weeks. You need a published rule for when to halt and reassess (§5.4) so that a manageable loss doesn't turn into an unmanageable one. Textbook arbitrage doesn't need a drawdown rule; the trade is risk-free.
{#s5-4}

This is the entire reason stat-arb desks employ engineers. Pairs trading on a whiteboard takes a paragraph; pairs trading in production takes the seven chapters that follow. {#s5-5}

## 1.3 The four families we'll cover {#1-3-the-four-families-well-cover}

| Family | What you bet on | Where the edge lives | Chapter |
|---|---|---|---|
| **Pairs trading** | The spread between two cointegrated assets reverts to its long-run mean | Universe filtering + half-life discipline | [§2](/path/stat-arb/cointegration/2-cointegration-and-pairs-trading) |
| **OU mean-reversion** | A synthesized spread follows an Ornstein-Uhlenbeck process and reverts at a measurable speed | Optimal entry/exit thresholds given the fit | [§3](/path/stat-arb/ou-process/3-ornstein-uhlenbeck-mean-reversion) |
| **Funding-rate carry** | A perpetual-futures funding rate is mispriced relative to realised carry on the underlying | Cross-venue funding spread; spot/perp basis | (mentioned where its machinery overlaps; full chapter deferred) |
| **Basis trade** | The spot/futures basis converges to zero at expiry | Term structure + cost of carry | (mentioned where its machinery overlaps; full chapter deferred) |
{#s6-1}

This course goes deep on the first two because those are the strategy families that need the most distinctive machinery — cointegration testing for pairs trading, OU fitting and Bertram thresholds for OU mean-reversion — and the machinery composes well into the third and fourth families if you ever want to extend. {#s6-2}

Funding-carry and basis trades reuse the *execution* infrastructure (§4), the *risk* infrastructure (§5), and the *backtest* infrastructure (§6) without modification. Their *signal* machinery is different — a basis trade's edge is computed from term-structure data, not residuals of a regression — so they each warrant their own chapter eventually. The skeletons in §2 and §3 are deliberately the foundational two; once you understand them, the others are variations. {#s6-3}

A note on terminology. "Stat arb" the term has migrated over the decades. In the 1990s it usually meant pairs trading on US equities. In the 2000s it broadened to include cross-sectional residual reversion (Avellaneda & Lee 2010 is the canonical paper). In the 2010s and 2020s, with the rise of crypto, the term loosely covers all four families above and a handful of others (basis, funding carry, cross-venue, liquidation cascades). When we say "stat arb" in this course we mean the family of strategies described in §1.1: synthesized stationary spreads, traded on mean reversion. {#s6-4}

## 1.4 Why bother — the honest pitch {#1-4-why-bother-the-honest-pitch}

Stat arb is **table stakes for a quant prop desk**, not a moat. The strategies are public; the literature is decades old; the edge is execution and discipline, not insight. So why include it at all? {#s7-1}

1. **The infrastructure it forces you to build.** Cointegration tests, half-life estimators, Bertram thresholds, drawdown gates, audited NAV machinery — these are what every later, more exotic strategy needs and what an auditor or investor wants to see. The infrastructure is the durable asset; the strategies that run on it are interchangeable.
2. **The track record it generates.** A year of audited returns from a portfolio of half a dozen small, uncorrelated stat-arb strategies is *much* more credible to an outside investor than the same year's returns from one or two flashy strategies. Statistical diversification across signals — see the Fundamental Law of Active Management treatment in [Appendix C Q11](/learn/stat-arb/shelf#b-appendix-c-practitioner-lore-rohonchain-archive) — is real and well-documented.
3. **Capital efficiency.** Stat arb scales down. You can run all five strategies at $50K each and the math still works. That makes a real audited track record achievable without a single concentrated bet, and without needing institutional-scale capital to make the math meaningful.
{#s7-2}

The honest negative pitch, fairness demands: stat arb is *capital-inefficient* relative to directional trading in a strong trend, *operationally heavy* relative to passive index investing, and *psychologically punishing* on bad weeks. A trend-follower running long-only BTC in 2020 had an easy and beautiful year; a stat-arb book working on small reversion edges had a fine but tedious year and required two operators to keep it running. The decision to build stat-arb infrastructure should be a deliberate one — typically driven by the audit-trail and risk-attribution benefits, not by raw expected return. {#s7-3}

## 1.5 What this course will not give you {#1-5-what-this-course-will-not-give-you}

- **A profitable strategy.** Strategies are not pasted into courses. The strategies in §2 and §3 are *skeletons* — running them as-is, with default thresholds, on a default universe, will lose money to fees and slippage. The edge comes from the universe-filtering, regime-detection, and execution work that we do *with* these skeletons. If a course tells you "here is the strategy, run it on the default parameters and make money," that course is selling you marketing material.
- **Backtest plots.** Backtest plots in stat-arb courses are routinely curve-fit. We'll show the **method** for an honest backtest (§6) and trust you to run your own. Anyone showing you an equity curve as proof should be asked to show you the 47 other backtests they ran and didn't publish — the deflated Sharpe ratio (§6.5) is the formal name for that correction.
- **Magic numbers.** Where the literature suggests defaults (e.g. ADF \(p < 0.05\) for cointegration), the number is cited and motivated. Where defaults are arbitrary (e.g. "z-score threshold of 2," "refit weekly") we say so and we use the sensitivity-sweep machinery in §6.7 to measure how much the choice matters. A strategy whose performance depends critically on a single arbitrary default is not a strategy — it's a curve fit to one point.
- **A finished view of the field.** Stat arb continues to evolve, especially in crypto. The course covers the canonical core (pairs trading, OU mean-reversion) thoroughly; the newer or more exotic strategies (funding carry, basis trades, cross-venue liquidation arb, perp-perp basis) reuse the same infrastructure but have their own signal machinery. We'll mention where the bridges are; the deep chapters belong to whoever extends the course later.
{#s8-1}

## 1.6 The standard failure modes {#1-6-the-standard-failure-modes}

The single best way to learn stat arb is to study how the strategies fail. There are roughly five common failure modes, each tied to a specific chapter of this course. The diagram below maps them: {#s9-1}

![Diagram: Cointegration found in backtest; Does it hold out-of-sample?; Overfit. Throw it away.; Does the spread mean-revert fast enough to be tradable?; Half-life too long. Capital tied up forever.; Are fees + slippage less than expected profit?; Strategy looks good only in zero-fee world; Have you sized for 3σ tail moves?; One bad week kills you; OK. Run it small.](img/introduction-s9-2.svg) {#s9-2}

Each failure mode maps to a chapter where the fix lives:
- **"Overfit"** → [§6 (purged k-fold CV)](/path/stat-arb/backtesting/6-3-purged-k-fold-cross-validation-worked-example). Most cointegrations that look great in-sample are statistical accidents. Purged k-fold cross-validation, properly applied, eliminates almost all of them before deployment.
- **"Half-life too long"** → [§2.4](/path/stat-arb/cointegration/2-4-half-life-of-mean-reversion). A spread that reverts on a six-month timescale is statistically real but economically dead — your capital is tied up while the rest of the market moves on. The half-life filter (\(1 \leq \text{half-life} \leq 200\) bars on your trading frequency) drops most of these.
- **"Fees too high"** → [§4 (execution cost models)](/path/stat-arb/execution/4-5-the-cost-model-is-what-makes-the-backtest-honest). A pair that's profitable at zero fees and dead at 10bps round-trip is the *most common* failure mode in practice. Calibrating the cost model is what §6.4's audit loop exists for.
- **"Position-sized wrong"** → [§5 (Kelly + circuit breakers)](/path/stat-arb/risk/5-2-per-strategy-fractional-kelly-with-shrinkage). Even a real edge can be ruined by full-Kelly sizing — the drawdowns are punishing, and the *estimate* of edge you're sizing against is itself noisy. Quarter-Kelly is the default for a reason.
- **"Regime broke"** — not in the flowchart above because it happens *after* deployment, but every chapter covers some aspect of it. The §2.9 staleness diagnostics catch the slow break; the §3.6 \(\theta\)-floor kill switch catches the fast break; the §5.5 circuit breakers catch the catastrophic break.
{#s9-3}

The chapters compose. If you skip §6 you'll deploy an overfit strategy. If you skip §4 your backtest will lie to you about fees. If you skip §5 a single bad week will erase a year of returns. The order matters; the discipline matters more. {#s9-4}

A pragmatic note about the order: most newcomers want to skip ahead to "the strategies" (§2 and §3) and treat §4–§7 as operational housekeeping. That's the wrong order. The strategies are public; the operational discipline is the part that's hard, the part that takes time to build, and the part that determines whether a year of stat-arb trading is a clean compounding curve or a noisy disaster. Read §2 and §3 for the math; read §4–§7 to understand whether you actually want to do this. {#s9-5}

## 1.7 A glossary of the terms you'll see in the next six chapters {#1-7-a-glossary-of-the-terms-youll-see-in-the-next-six-chapte}

Stat arb has its own vocabulary, partly inherited from time-series econometrics, partly from market microstructure, partly from the field's own internal lore. The terms below are the ones you'll see in §2–§7 used without further introduction; pin them now so the chapters read smoothly. {#s10-1}

- **Spread.** A linear combination of two or more price (usually log-price) series whose value, in aggregate, is statistically stationary. The thing you trade.
- **Hedge ratio.** The coefficient \(\beta\) in a spread definition. The number of units of asset B you hold short for every unit of asset A you hold long. Recovered by OLS regression in the Engle-Granger framework; recovered as the cointegrating vector's components in the Johansen framework.
- **Stationarity.** A time series is *stationary* if its statistical properties (mean, variance, autocorrelation structure) don't change over time. Stat-arb strategies trade on the assumption that the *spread* is stationary even though its component price series are not.
- **Unit root.** A time series with a unit root drifts indefinitely — it's *non-stationary*. Tests for cointegration are tests for the absence of a unit root in the spread's residual.
- **Augmented Dickey-Fuller (ADF) test.** The standard test for stationarity. Null hypothesis: the series has a unit root (non-stationary). Rejecting the null at \(p < 0.05\) is the textbook threshold for "this series is stationary." See §2.2.
- **Cointegration.** A pair (or basket) of non-stationary series is cointegrated if some linear combination of them *is* stationary. Cointegration is the formal name for "tradeable spread."
- **Half-life.** The number of bars (on your trading frequency) it takes for a deviation from the spread's mean to halve in expectation. Derived from the AR(1) coefficient of the spread. The single most useful number for deciding whether a cointegration is tradeable.
- **Mean-reversion speed (\(\theta\)).** The continuous-time analogue of the discrete half-life. Larger \(\theta\) means faster reversion. The defining parameter of the Ornstein-Uhlenbeck process (§3).
- **Z-score.** The number of standard deviations a spread is from its mean. The simplest signal for entering and exiting a position. Upgraded to the Bertram thresholds in §3.4 when you take transaction costs into account.
- **Bertram thresholds.** The closed-form entry and exit thresholds for an OU spread that maximise expected return per unit time given a transaction cost. The principled upgrade to a fixed z-score rule.
- **Sharpe ratio.** Annualised excess return divided by annualised return volatility. The standard single-number summary of risk-adjusted return. Has well-known pathologies (sensitive to skew/kurt, biased upward by multiple testing) that §6.5's deflated Sharpe corrects for.
- **Drawdown.** The peak-to-trough decline in NAV over some window. Used both as a risk metric (max drawdown is a published statistic on every fund) and as a kill-switch threshold (the drawdown gate in §5.4).
- **Kelly criterion.** The bet-sizing rule that maximises expected log-wealth growth: \(f^* = (\mu - r_f) / \sigma^2\) for a single bet. In practice always run *fractionally* (quarter-Kelly is the textbook default) because the \(\mu\) you're sizing against is itself estimated with noise. See §5.2.
- **Circuit breaker.** An automated gate that pauses or unwinds positions when a specific failure condition trips (funding spike, venue health, drawdown, cointegration decay). See §5.5.
- **Kill switch.** The human-callable override that cancels every order and flattens every position. The thing you reach for when something the model didn't see is happening. See §5.6.
- **Shadow mode.** A deployment phase where the strategy runs against live data but execution is disabled — every order it *would* have placed is logged and scored against a synthetic fill price. The first step of the production pipeline (§7.1).
- **Slippage.** The difference between the price you expected to fill at and the price you actually filled at. A function of order size, book depth, and how aggressive your order type is.
- **Maker / taker.** In a limit-order-book venue, a *maker* is an order that adds liquidity to the book (rests as a quote); a *taker* is an order that consumes liquidity (matches against a resting order). Most venues charge takers and rebate (or charge less to) makers.
{#s10-2}

These will all be introduced more carefully in the chapters that own them, but you'll see them used cross-chapter, and the glossary is what lets a chapter say "the half-life floor from §2.4" without breaking your concentration. {#s10-3}

### 1.8 Citations {#s10-4}

- §1.1's "mean-reversion on synthesized spreads" framing is the standard formulation from **AL10** (Avellaneda & Lee, 2010).
- §1.3's families are the canonical taxonomy across textbooks; the funding-carry / basis split is crypto-specific and discussed in detail in the practitioner literature on perpetual futures structure.
- §1.4's "audit-trail benefits dominate raw-return benefits" framing is the practitioner version of the institutional-quant playbook articulated in **GK99** (Grinold & Kahn 1999) chapters 1 and 6.
- §1.5's anti-cargo-cult framing draws on **MLDP18** (López de Prado, 2018), which is essentially 350 pages of warnings about how researchers fool themselves in this exact field.
- §1.6's failure-mode flowchart is original to this course; the underlying failure modes are documented across the field's operational write-ups, including **BBLPZ14** (Bailey, Borwein, López de Prado & Zhu 2014) on backtest overfitting and **AC01** (Almgren & Chriss 2001) on execution cost realism.
{#s10-5}

Full citations in [Appendix B](/learn/stat-arb/shelf#b-appendix-b-source-notebook-papers-repos-x-threads). {#s10-6}

::: ship {#ship}
Choose two assets you will follow through the course. Write why they should move together - the reason, before any chart - and what could end it. Your partner argues that it is a coincidence.
:::

::: explain
- What is the bet, in one sentence, with no formula?
- Which standard failure mode is your pair most exposed to?
:::

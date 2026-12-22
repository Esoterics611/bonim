---
id: introduction
course: market-making
n: 1
week: 1
title: What market making actually is
locale: en
minutes: 45
status: draft
book: true
sources:
  - meridian-markets/courses/market-making/docs/index.md
  - meridian-markets/courses/market-making/docs/00-charter-and-sources.md
  - meridian-markets/courses/market-making/docs/01-introduction.md
---

## About This Course {#about-this-course}

> Theory, math, and code for the strategy family that pays *the other half* of the rent on modern quant desks. The companion to statistical arbitrage — same flat voice, same citation discipline, same refusal to ship equity curves as proof. {#s1-1}

### Who this is for {#s1-2}

You are the same reader as the stat-arb course's reader. Smart, patient, comfortable in code. You don't need a PhD; you do need:
- **Linear algebra and probability at undergraduate level.** Conditional expectation, Bayes' rule, Brownian motion at the level of "I've seen Itô's lemma once."
- **Comfort with stochastic processes.** Not deep — the level of a one-term graduate course or a self-study read of Shreve I/II up to chapter 4. The OU process is the bridge between stat arb and market making; if you read §3 of the stat-arb course, you have what you need.
- **Comfort reading code.** TypeScript for the code shapes; Python (`numpy`, `pandas`, `nautilus_trader`) where the canonical reference implementation lives there.
- **Patience with the field's culture.** Market making is at least as old as stat arb. The math is settled (Glosten-Milgrom 1985, Kyle 1985, Avellaneda-Stoikov 2008 are the three load-bearing papers). What changes year-to-year is the venue plumbing.
{#s1-3}

If you read every chapter, work the exercises, and run an honest LOB replay backtest, you come out the other side with the working knowledge of a junior quoter on a market-making desk. That's the bar. {#s1-4}

### What this course actually is {#s1-5}

The complete working syllabus for one strategy family — *electronic market making* — covered the way the field teaches itself in practice. Every chapter follows the same shape:
1. **What it is** — one paragraph, plain language.
2. **Math sketch** — the minimum equations you need to implement it.
3. **When it works / when it breaks** — the empirical edges of the result.
4. **Code shape** — TypeScript interfaces and pure functions you can type into a project.
5. **Sources** — papers, repos, practitioner threads.
{#s1-6}

It is **not** a textbook. It is also **not** a "we'll show you Citadel Securities' secret quote-sizing rule" pitch. The math is in the public literature; the edge is in latency, queue position, risk discipline, and the operational stack the math sits inside. {#s1-7}

### How it relates to the stat-arb course {#s1-8}

Stat arb and market making are the two systematic-quant strategy families that pay the rent on modern desks. They share infrastructure (the execution layer, the risk layer, the backtest layer) but the *signal* and the *operational rhythm* are different: {#s1-9}

| | Stat arb | Market making |
|---|---|---|
| **The bet** | A spread reverts | The spread (bid-ask) compensates inventory + adverse selection |
| **Holding period** | Hours to weeks | Milliseconds to minutes |
| **Edge source** | Universe filtering + regime detection | Latency, queue position, inventory control |
| **What kills you** | Cointegration break | Toxic flow, adverse selection, inventory blow-up |
| **Capital efficiency** | Moderate | High (if you're fast); low (if you're not) |
| **Op tempo** | Hourly review | Microsecond-level monitoring |
{#s1-10}

If you've read the stat-arb course's §4 (execution) and §5 (risk), you've seen most of the infrastructure; this course adds the **microstructure layer** below them and the **inventory-aware quoting layer** above. {#s1-11}

### How to read this {#s1-12}

| You are... | Start here | Then read |
|---|---|---|
| Brand new — never read the stat-arb course | stat-arb §1 | come back, then read §1, §2, §3 in order |
| Have read stat-arb | [§1](/path/market-making/introduction/1-what-market-making-actually-is) | §2 → §3 in order |
| Software engineer, want the code shape | [§4 execution](/path/market-making/execution/4-execution-and-queue-position) → [Appendix A](/learn/market-making/shelf#b-appendix-a-code-shape-catalogue) | §3 backwards for the math |
| Already a quant; want the operational discipline | [§5 risk](/path/market-making/risk/5-risk-inventory-kill-switches) | §7 production, §6 backtesting |
| Want the *one finding* that changed everything | [§9](/path/market-making/fair-value/9-the-decisive-result-market-making-is-a-fair-value-problem) — why naive MM loses, and the fix | §10 (the fair-value engine), §11 (carry as a chosen bet) |
| Kicking the tyres — should I invest a weekend? | [§1](/path/market-making/introduction/1-what-market-making-actually-is) | [§7](/path/market-making/production/7-from-paper-to-production) — the cost / benefit picture |
{#s1-13}

### Chapter map {#s1-14}

| # | Chapter | What you'll be able to do after reading it |
|---|---|---|
| 0 | [Course charter & sources](/path/market-making/introduction/0-course-charter-and-sources) | Apply the same source-tiering rule the stat-arb course used; tell a Tier-A paper from a Tier-C tweet. |
| 1 | [What market making actually is](/path/market-making/introduction/1-what-market-making-actually-is) | Define market making in one paragraph. Name the three components of the bid-ask spread. Recognise the five most common ways a market-making strategy fails. |
| 2 | [Microstructure foundations](/path/market-making/microstructure/2-microstructure-foundations) | Read a limit order book. State Glosten-Milgrom and Kyle in one sentence each. Decompose a quoted spread into order-processing, inventory, and adverse-selection components. |
| 3 | [Avellaneda-Stoikov & inventory-aware quoting](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting) | Derive the Avellaneda-Stoikov optimal quotes, explain the inventory-skew term, and recognise the model's failure modes. |
| 4 | [Execution & queue position](/path/market-making/execution/4-execution-and-queue-position) | Place a quote that earns rebates and holds queue position. Decide when to cancel-and-replace vs hold. Wire the venue abstraction so a backtest doesn't lie. |
| 5 | [Risk, inventory, kill switches](/path/market-making/risk/5-risk-inventory-kill-switches) | Set inventory limits, adverse-selection circuit breakers, and toxicity gates. Know which fire automatically and which require an operator. |
| 6 | [Backtesting & LOB replay](/path/market-making/backtesting/6-backtesting-and-lob-replay) | Run an LOB-replay backtest that respects queue position. Calibrate a fill-probability model. Recognise the three most common backtest pathologies before they ship. |
| 7 | [From paper to production](/path/market-making/production/7-from-paper-to-production) | Take a quoter from shadow mode to minimum-capital live to full allocation along a published ramp, with named acceptance bands. |
| 8 | [The Meridian desk stack](/path/market-making/desk-stack/8-the-meridian-desk-stack-hyperliquid-queue-aware-fills-tuni) | Run the desk procedure: launch a book on Hyperliquid, keep the quoter price-scale-invariant, price each book at its own venue's fee, fill FIFO against a real L2 tape, tune γ/κ per pool, and size in dollars. |
| 9 | [The decisive result](/path/market-making/fair-value/9-the-decisive-result-market-making-is-a-fair-value-problem) | Explain *why naive spread market making loses at every spread width* — it is a fair-value problem, not a width problem — and the two fixes (micro-price center + sub-second cadence) that flipped the desk's spread edge from −$1,020 to +$133. **The hinge of the course.** |
| 10 | [The fair-value engine](/path/market-making/fair-value-engine/10-the-fair-value-engine-building-a-theo-and-re-quoting-fast) | Build the "theo": a fused fair-value estimate `μ` + confidence `Σ`, quote `μ ± f(Σ)`, re-quote on every tick behind a latency rail. The architecture every serious electronic MM actually runs. |
| 11 | [Directional market making](/path/market-making/directional/11-directional-market-making-carry-as-a-chosen-bet) | Turn inventory carry — the largest, most controllable P&L term — from a coin flip into a chosen, OOS-validated, governed bet. Includes the −$11,623 post-mortem that taught the discipline. |
| A | [Code-shape catalogue](/learn/market-making/shelf#b-appendix-a-code-shape-catalogue) | Recognise the recurring TypeScript patterns the chapters lean on. |
| B | [Source notebook](/learn/market-making/shelf#b-appendix-b-source-notebook) | Look up any citation in the course. |
{#s1-15}

### What you will *not* get from this course {#s1-16}

- **A profitable quoter you can run on Monday.** Same answer as the stat-arb course. The math is public; the edge is the infrastructure around it.
- **Curve-fit backtest plots sold as proof.** LOB-replay backtests can be made to look like anything, so we never ship one as evidence. We teach the *method* in §6 and trust you to run your own. (What §9–§11 *do* show is different: **measured results from this desk's own honest replay/paper runs, every one reported with its caveats** — including the losing runs. A −$11,623 post-mortem is not a sales pitch; it is the discipline.)
- **Latency-arms-race material.** This course assumes you're trading on a venue and exchange tier where you are *not* the fastest participant. The math we teach (Avellaneda-Stoikov, Glosten-Milgrom decomposition, inventory skew) is the math that matters when you're competing on quote quality and inventory management rather than on co-located FPGAs. If you want to learn the latency game, you need a different course and a different employer.
- **Anything you can't audit.** Every step is traceable to a paper or a repo we've kept a copy of.
{#s1-17}

### Why we wrote it this way {#s1-18}

Market making is older than stat arb. The math is more settled, the operational stack is more demanding, and the operational tempo is brutal. Most published material falls into one of two camps: textbooks that prove every theorem and ship no code (Cartea–Jaimungal–Penalva is the honorable exception), or marketing courses that ship every claim and prove nothing. This course is the third camp — the math you actually need to implement, the code shape that survives contact with production, and an honest accounting of the limits of the result. {#s1-19}

The voice is deliberately flat. If a chapter sounds like a textbook you've seen before, that's because the underlying math has not changed in twenty years. {#s1-20}

## 0. Course charter & sources {#0-course-charter-and-sources}

::: note {#s2-1} Where this chapter fits
**Read first.** This chapter defines the source-tiering rule that every later citation relies on. Without it, the "Tier-A / Tier-B / Tier-C" labels in [§1–§7](/path/market-making/introduction/1-what-market-making-actually-is) and the [appendices](/learn/market-making/shelf#b-appendix-b-source-notebook) lose their meaning. It also names the seven papers that the rest of the course presumes you will at least skim — if you remember nothing else from this chapter, remember §0.4.
**Continue with:** [§1 — what market making actually is](/path/market-making/introduction/1-what-market-making-actually-is) for the framing, then [§2 microstructure foundations](/path/market-making/microstructure/2-microstructure-foundations).
:::

### 0.1 What this course is, and what it is not {#s2-2}

Electronic market making is one of the most over-promised topics in quantitative finance, in roughly the same way and for roughly the same reasons that statistical arbitrage is. On any given week the internet will hand you a "delta-neutral quoter that prints money from the bid-ask spread" and ask you to take it on faith. Most of those quoters do not survive ten minutes of careful examination — they assume away adverse selection, they price queue position as zero, they ignore inventory risk, or they backtest against trade prints rather than against a reconstructed limit order book. If anyone tells you their market-making course will make you rich on default parameters, they are either lying or have not run a calibrated LOB-replay backtest. {#s2-3}

There is also a real, working version of the field. Its math is settled and has been since [Glosten & Milgrom (1985)](/learn/market-making/shelf#b-appendix-b-source-notebook), [Kyle (1985)](/learn/market-making/shelf#b-appendix-b-source-notebook), and [Ho & Stoll (1981)](/learn/market-making/shelf#b-appendix-b-source-notebook). Its modern operational form was written down by [Avellaneda & Stoikov (2008)](/learn/market-making/shelf#b-appendix-b-source-notebook) and extended in closed form by [Guéant, Lehalle & Fernandez-Tapia (2013)](/learn/market-making/shelf#b-appendix-b-source-notebook). The textbook synthesis is [Cartea, Jaimungal & Penalva (2015)](/learn/market-making/shelf#b-appendix-b-source-notebook). What changes year to year is not the math — it is the *venue plumbing*: tick sizes, fee schedules, queue priority rules, message-rate caps, post-only flags, the difference between FIFO and pro-rata matching engines. This course teaches the math the field has agreed on and the operational discipline that makes the math survive contact with a real venue. It is the companion to the stat-arb course, same voice, same rules, same refusal to ship equity curves as proof. {#s2-4}

This is **not** a textbook. A textbook would prove every result; we cite where the proof is and say which proofs are worth reading end-to-end versus which to skim. Read [Cartea, Jaimungal & Penalva (2015)](/learn/market-making/shelf#b-appendix-b-source-notebook) cover-to-cover; skim [Avellaneda & Stoikov (2008)](/learn/market-making/shelf#b-appendix-b-source-notebook) once you have implemented the closed-form quotes twice. It is also **not** a "secrets revealed" pitch — the math is public, the edge is in latency, queue position, inventory control, and the operational stack the math sits inside. We are not teaching the latency arms race; see the [home page](/path/market-making/introduction/about-this-course) for who the course is and is not for. {#s2-5}

### 0.2 The source-tiering rule {#s2-6}

Every claim in this course should be traceable to one of three tiers. The tiering matters because the most common way to be wrong in market making is exactly the same as the most common way to be wrong in stat arb: read one practitioner thread, treat it as gospel, and never check whether the underlying claim survives a peer-reviewed treatment. Market making attracts even more practitioner folklore than stat arb because the operational tempo is faster and the stack is more proprietary — so the discipline has to be tighter, not looser. {#s2-7}

| Tier | Description | Examples | What it can support |
|---|---|---|---|
| **A — Foundational literature** | Peer-reviewed papers, monographs, or textbooks. Verified citations with full bibliographic detail. The proof of the underlying mathematical claim lives here. | Glosten & Milgrom (1985), Kyle (1985), Ho & Stoll (1981), Avellaneda & Stoikov (2008), Guéant–Lehalle–Fernandez-Tapia (2013), Cartea–Jaimungal–Penalva (2015), Stoikov & Saglam (2009) | Any claim. These are the load-bearing citations. |
| **B — Reference implementations** | Open-source code we can read. URLs verified before citing. The *implementation* of a Tier-A result lives here, with all the corner cases the paper glossed over. | `nautilus_trader`, `hummingbot`, `mbt-gym`, the `frbny-dsge`-style LOB simulators, `lobster`-format parsers, `roq-trading` examples. | "Here is one way to implement claim X." Cannot support a claim about *what is true* — only "what one project did." |
| **C — Practitioner commentary** | Blog posts, X threads, podcasts, conference talks, exchange engineering blogs. Useful for venue plumbing and operational sharpness; never load-bearing on its own. Always marked unverified until the source is fetched and cross-checked against Tier A. | The Hummingbot foundation's strategy notes; the Deribit / Binance exchange-engineering posts; practitioner threads from named, accountable handles. | "Here is operational lore worth knowing." Only cited when paired with a Tier-A mapping that supports the underlying mathematical or microstructural claim. |
{#s2-8}

**Promotion rule (what wins when they disagree).** A Tier-C source is never the sole support for a claim in this course. It can illustrate something Tier A already proves, or operationalise something Tier A states abstractly, but if it *contradicts* Tier A then Tier A wins. A peer-reviewed paper has been scrutinised by trained reviewers; an exchange engineering blog has been scrutinised by the exchange's marketing department. Both can be right; only one has been checked by adversarial reviewers with no commercial stake. When a venue engineering post contradicts [Glosten & Milgrom (1985)](/learn/market-making/shelf#b-appendix-b-source-notebook) on something like "adverse selection only matters at extreme tick sizes," the paper wins and the venue post is recorded as a hypothesis to test — usually against the venue's own data. {#s2-9}

**Why this matters in market making specifically.** A lot of folklore confuses *venue-specific* claims with *general* claims. "Post-only orders never get adversely selected" is a venue-specific statement about a matching engine; the *general* claim — that adverse selection follows from information asymmetry between maker and marketable counterparty, independent of order flag — is [Glosten & Milgrom (1985)](/learn/market-making/shelf#b-appendix-b-source-notebook). The venue claim is a *consequence* of the general claim under specific rules, not a counter-example. Keep the levels of abstraction separate and the folklore stops being confusing. {#s2-10}

### 0.3 Source-collection method {#s2-11}

Same method as the stat-arb course, with one addition specific to market making. {#s2-12}

**Step one: list before reading.** Before reading a paper, we list it with a one-line "what claim does this support." This forces the question "do we actually need this paper, or are we citing it because it sounds impressive?" The seven canonical papers in §0.4 all earn their place by supporting a *specific* claim the course makes. {#s2-13}

**Step two: read with the claim in mind.** A paper's abstract often does not match the claim we need. Glosten & Milgrom is read for the *adverse-selection-component-of-the-spread* result, not the full equilibrium derivation. Avellaneda-Stoikov is read for the *closed-form optimal quotes under inventory aversion*, not the dynamic-programming exposition. We note the section the claim lives in and the assumptions it relies on — those assumptions are usually what breaks in production. {#s2-14}

**Step three: cross-check open-source implementations.** Most Tier-A market-making papers have at least one Tier-B reference implementation. The implementation will have made every corner-case decision the paper deferred. Where the two disagree, we note it. {#s2-15}

**Step four (new for market making): record the venue assumptions.** Every market-making result is stated under venue assumptions: tick size, fee schedule, matching rule (FIFO vs pro-rata), message-rate cap, maker rebate, self-trade prevention. Papers state these abstractly; the course records the *specific* venue parameters under which each claim has been tested, so you know whether to expect it to transfer to your venue. {#s2-16}

**Step five: archive Tier-C, do not just link.** Timelines rot, blogs go behind paywalls, exchange engineering teams rotate. Every promoted Tier-C source is archived in `_archive/` with a fetch date — same discipline as the stat-arb course's RohOnChain archive. {#s2-17}

### 0.4 The canonical market-making papers you must read {#s2-18}

If you read nothing else from the course's bibliography, read these seven. Each is load-bearing for at least one chapter and is cited by short tag throughout the rest of the course. {#s2-19}

- **GM85** — [Glosten & Milgrom, "Bid, Ask and Transaction Prices in a Specialist Market with Heterogeneously Informed Traders"](/learn/market-making/shelf#b-appendix-b-source-notebook) (Journal of Financial Economics, 1985). The foundational *adverse-selection* model. Where the bid-ask spread comes from when some counterparties are better-informed than the market maker. Load-bearing for §2's spread decomposition.
- **K85** — [Kyle, "Continuous Auctions and Insider Trading"](/learn/market-making/shelf#b-appendix-b-source-notebook) (Econometrica, 1985). The model of how a single informed trader's order flow moves price. Load-bearing for the *price-impact / Kyle-lambda* result in §2.6 and the adverse-selection cost calibration in §5.4.
- **HS81** — [Ho & Stoll, "Optimal Dealer Pricing under Transactions and Return Uncertainty"](/learn/market-making/shelf#b-appendix-b-source-notebook) (Journal of Financial Economics, 1981). The foundational *inventory* model. Where the inventory-skew term in a market maker's quotes comes from. Load-bearing for the motivation of §3 and the historical framing of why Avellaneda-Stoikov looks the way it does.
- **AS08** — [Avellaneda & Stoikov, "High-Frequency Trading in a Limit Order Book"](/learn/market-making/shelf#b-appendix-b-source-notebook) (Quantitative Finance, 2008). The modern canonical formulation: HJB-derived optimal bid and ask quotes for a risk-averse market maker holding inventory, in closed form for the linear-utility approximation. Load-bearing for the entire §3 derivation and the code shapes in Appendix A.
- **GLFT13** — [Guéant, Lehalle & Fernandez-Tapia, "Dealing with the Inventory Risk: A Solution to the Market Making Problem"](/learn/market-making/shelf#b-appendix-b-source-notebook) (Mathematics and Financial Economics, 2013). The closed-form fix to Avellaneda-Stoikov's "terminal time \(T\)" awkwardness; gives the *infinite-horizon* asymptotic that practitioners actually quote with. Load-bearing for §3.5.
- **CJP15** — [Cartea, Jaimungal & Penalva, *Algorithmic and High-Frequency Trading*](/learn/market-making/shelf#b-appendix-b-source-notebook) (Cambridge University Press, 2015). The textbook synthesis of the whole field through 2015. The honourable exception to the rule that market-making textbooks ship no code. Load-bearing as the *reference treatment* for §2 through §5 — when this course differs from CJP, we say why.
- **SS09** — [Stoikov & Saglam, "Option Market Making under Inventory Risk"](/learn/market-making/shelf#b-appendix-b-source-notebook) (Review of Derivatives Research, 2009). The extension of the Avellaneda-Stoikov framework to non-linear instruments (options) and, more generally, the cleanest treatment of *risk-aversion calibration* — how to choose the \(\gamma\) parameter in AS08 without hand-waving. Load-bearing for the calibration discussion in §3.7 and §5.6.
{#s2-20}

Tier-B repos and Tier-C practitioner sources used by individual chapters are catalogued in [Appendix B](/learn/market-making/shelf#b-appendix-b-source-notebook). The seven papers above are the *non-negotiable* reading; everything else is reference-as-needed. {#s2-21}

### 0.5 Course conventions {#s2-22}

**Math.** All math is rendered with MathJax via `pymdownx.arithmatex`. Inline math uses `$...$` (for example, the inventory-skew term in Avellaneda-Stoikov is \(\delta^a - \delta^b \propto q\)). Display math uses `$$...$$`. We use the same notational conventions as [Cartea, Jaimungal & Penalva (2015)](/learn/market-making/shelf#b-appendix-b-source-notebook) wherever possible — \(S_t\) for the mid-price, \(q_t\) for signed inventory, \(\delta^{a,b}\) for the ask/bid quote distances from mid, \(\gamma\) for the maker's risk aversion, \(\sigma\) for mid-price volatility, \(\lambda\) for the order-arrival intensity — so that you can read this course and CJP side by side without translating. {#s2-23}

The Avellaneda-Stoikov reservation price, which we will derive in §3.3, looks like this in display: {#s2-24}

```math {#s2-25}
r(s, q, t) = s - q \gamma \sigma^2 (T - t)
```

and the optimal half-spread is {#s2-26}

```math {#s2-27}
\delta^a + \delta^b = \gamma \sigma^2 (T - t) + \frac{2}{\gamma} \ln\!\left(1 + \frac{\gamma}{k}\right).
```

If those two formulas are unfamiliar now, that is fine — §3 derives them step by step. They appear here so you can verify the rendering works in your build. {#s2-28}

**Code.** All code blocks are TypeScript unless flagged otherwise, mirroring the shapes used in the Meridian Markets engine. A typical shape: {#s2-29}

```typescript {#s2-30}
interface Quote {
  readonly side: 'bid' | 'ask';
  readonly price: number;      // venue-tick-rounded
  readonly size: number;       // venue-lot-rounded
  readonly postOnly: boolean;  // default true for makers
}

interface IQuoter {
  quote(state: MarketState, inventory: number): readonly [Quote, Quote];
}
```

We do not ship runnable end-to-end systems in the course body. The code blocks are *shapes*: interfaces, pure functions, invariants. For a fully runnable reference, chapters cross-link to the relevant Tier-B repo (Hummingbot's `pure_market_making` is the easiest entry point) and to the Meridian engine's adapters. {#s2-31}

**Diagrams.** Mermaid for sequence diagrams (§2.3), state machines (§5.7), and flow diagrams (§7.2). The canonical quote-time interaction: {#s2-32}

![Diagram: bid, ask; post-only; queue position k; size s; inventory-skewed](img/introduction-s2-33.svg) {#s2-33}

Convention: interactions between components get a Mermaid; state evolution over time gets math. The reader should be able to verify the diagram matches the math without ambiguity. {#s2-34}

**Admonitions.** mkdocs-material admonitions: "abstract" (chapter-fit summary), "warning" (failure modes), "success" (verified citations), "info" (notational reminders). The vocabulary is restricted on purpose. {#s2-35}

### 0.6 Relationship to the stat-arb sister course {#s2-36}

This course and the stat-arb course are written to be read together, in either order, by the same reader. They share three things:
- **The voice and source discipline.** Same tiering rule, same promotion discipline, same flat tone, same refusal to ship equity curves. If you have read stat-arb §0 you can skip to §0.4 above.
- **The infrastructure layer.** The execution abstraction (`ITradingVenue`), the risk module (kill switches, inventory caps), and the backtest harness are shared. Both courses' §4 (execution) and §5 (risk) deliberately use the same chapter numbers for the shared concerns.
- **The reader.** Same baseline — undergrad linear algebra and probability, stochastic processes through Itô's lemma, comfort reading code.
{#s2-37}

They differ in three places:
- **The signal.** Stat arb's signal is a mean-reverting spread between cointegrated instruments; the bet is that the spread reverts. Market making's signal is the bid-ask spread itself; the bet is that the spread compensates for inventory risk and adverse-selection cost. The machinery differs: stat arb uses cointegration tests and OU fits (§2–§3 of stat-arb); market making uses Hamilton-Jacobi-Bellman equations and Poisson order-arrival models ([§3 here](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting)).
- **The operational tempo.** Hours-to-weeks vs milliseconds-to-minutes. A stat-arb desk can afford a one-second polling loop and human review; a market-making desk cannot. Stat-arb §7 is about *capital-ramp discipline*; market-making §7 is about *latency budgets and circuit breakers*.
- **What kills you.** Stat-arb books die when cointegration breaks (§3 and §5 of stat-arb). Market-making books die when toxic flow finds them (§2.7 and §5.4 of this course). Stat arb is about *recognising regime change*; market making is about *recognising adversaries in real time*.
{#s2-38}

The cleanest path for a reader new to both: stat-arb §0–§3, then market-making §0–§3, then both courses' §4–§7 in parallel. {#s2-39}

### Sources for this chapter {#s2-40}

This chapter is methodology; its citations are to the seven canonical papers it asks you to read and to the sister course it builds on. Full bibliographic detail in [Appendix B](/learn/market-making/shelf#b-appendix-b-source-notebook). {#s2-41}

- **Tier A — the seven canonical papers** (named in §0.4): Glosten & Milgrom (1985, *JFE*); Kyle (1985, *Econometrica*); Ho & Stoll (1981, *JFE*); Avellaneda & Stoikov (2008, *Quantitative Finance*); Guéant, Lehalle & Fernandez-Tapia (2013, *Mathematics and Financial Economics*); Cartea, Jaimungal & Penalva (2015, *Algorithmic and High-Frequency Trading*, Cambridge University Press); Stoikov & Saglam (2009, *Review of Derivatives Research*).
- **Tier B — open-source reference implementations**: `hummingbot/hummingbot` (the `pure_market_making` strategy is the easiest Avellaneda-Stoikov starting point); `nautilus_trader` (the cleanest open-source backtest harness with LOB-replay support); `mbt-gym` (academic reinforcement-learning environment built around the Avellaneda-Stoikov model). URLs and verification dates in [Appendix B](/learn/market-making/shelf#b-appendix-b-source-notebook).
- **Tier C — practitioner commentary**: deferred. None promoted into this chapter's body. The chapter is methodology; practitioner folklore enters in §2 (microstructure operational lore) and §5 (kill-switch design) and is archived in `_archive/` per §0.3 step five.
- **Sister course**: Meridian stat-arb course, §0 charter and sources. Read in parallel.
{#s2-42}

Next: [§1 — what market making actually is](/path/market-making/introduction/1-what-market-making-actually-is). {#s2-43}

## 1. What market making actually is {#1-what-market-making-actually-is}

::: note {#s3-1} Where this chapter fits
**Feeds in from:** [§0 — course charter](/path/market-making/introduction/0-course-charter-and-sources). Read §0 first if you haven't seen the source-tiering rule. If you haven't read the sister course's §1, the comparison table below carries enough of it to make this chapter stand alone.
**Feeds into:** [§2 microstructure](/path/market-making/microstructure/2-microstructure-foundations) (the limit-order-book mechanics this chapter takes for granted) and [§3 Avellaneda-Stoikov](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting) (the first inventory-aware quoting model); [§5 risk](/path/market-making/risk/5-risk-inventory-kill-switches) (the failure modes named here become the kill-switch list there); [§7 production](/path/market-making/production/7-from-paper-to-production) (the operational envelope this whole thing has to fit inside).
**Read alone if:** you want a one-sitting "is market making worth my engineering time?" overview — §1 + [§7](/path/market-making/production/7-from-paper-to-production) is enough.
:::

## 1.1 The one-paragraph definition {#1-1-the-one-paragraph-definition}

Market making is **selling immediacy at a price.** You post a bid and an ask. Whoever wants to buy *now* lifts your ask; whoever wants to sell *now* hits your bid. The price they pay for the service of trading immediately, rather than waiting and negotiating, is the **spread** — the gap between your bid and your ask. Your gross revenue is the spread times the number of round-trip fills you collect. Your costs are (a) the venue's fees minus its rebates, (b) the inventory you accumulate when one side fills more than the other, and (c) the losses you take when the trader who hit you was right and the price moves against your new position before you can unload it. The third cost — **adverse selection** — is what separates a viable quoter from a subsidy. Market making is the business of pricing the spread wide enough to cover all three. {#s4-1}

A worked example to anchor the definition. BTC/USDT is trading at a mid of $65,000. You post a bid at 64,990 and an ask at 65,010 — a 20-dollar quoted spread, ten dollars either side of mid. Over the next minute, suppose 100 takers cross your bid and 100 takers cross your ask. You collected the 20-dollar spread 100 times, your gross is $2,000, inventory is roughly flat, and life is good. Now suppose the next minute is different: the market is about to print a bad CPI number, smart traders know it, and 150 takers hit your bid while only 50 lift your ask. Your inventory is now long 100 BTC at an average price near 64,990. The price drops to 64,500 in five seconds. The 20-dollar spread per fill does not cover a 490-dollar adverse move on 100 BTC. The spread is the revenue. The inventory is the risk. The traders who pick off your stale side are the cost. {#s4-2}

The market-making bet is therefore on a **flow distribution**, not a price reversion. You are not betting that BTC reverts to 65,000. You are betting that the *mix* of informed and uninformed flow that crosses your quotes pays more in spread than it costs you in adverse selection. The rest of the course is about (a) sizing the spread for the flow you face, (b) skewing quotes when inventory drifts so you do not accumulate one-sided risk, (c) detecting toxic flow fast enough to widen or pull, and (d) running the machinery on a latency budget that lets you cancel a stale quote before someone else trades against it. {#s4-3}

Market making is **not** arbitrage. It is **not** stat arb either. The risk is structural and continuous: every quote you have resting in the book is a free option you have written to the rest of the market. If you forget that, the rest of the market reminds you. {#s4-4}

## 1.2 What's new vs textbook arbitrage and vs stat arb {#1-2-whats-new-vs-textbook-arbitrage-and-vs-stat-arb}

![Diagram: Textbook arbitrage; Risk-free if executed atomically; Statistical arbitrage; Bet on price reversion; Hours to weeks; Market making; Bet on flow distribution; Milliseconds to minutes; Always net-short an option](img/introduction-s5-1.svg) {#s5-1}

Textbook arbitrage is simultaneous, riskless, and gone the moment a computer finds it. Stat arb is a bet on the *expectation* that a synthesized spread mean-reverts, paid out over positions held for hours to weeks. Market making is the third kind, structurally different from both:
1. **The bet is on a flow distribution, not on a price.** You are not predicting where BTC will go. You are predicting that the *composition* of takers — the ratio of uninformed to informed flow — pays you more in spread than it costs you in adverse selection. See **GM85** (Glosten & Milgrom, 1985) for the canonical formalisation of this idea.
2. **The position is involuntary.** You did not choose to be long 100 BTC after the bad CPI print; the flow chose for you. Stat arb's positions are deliberately constructed; market-making positions are a byproduct of providing liquidity. The whole point of inventory-aware quoting (§3) is to *steer* this involuntary accumulation by skewing quotes.
3. **You are always net-short an option.** Every quote in the book is a free option you have written. A taker with better information than you exercises that option by trading against your stale side. The width of your spread is the option premium. See **CO95** (Copeland & Galai, 1983; the 1995 republication is the convenient one) for the formalisation of quote-as-option.
4. **The operational tempo is microseconds.** Stat arb runs on bar data and rebalances on an hourly to daily clock. Market making runs on tick data and cancels-and-replaces quotes on a millisecond clock. The infrastructure is heavier because the consequence of being slow is being picked off in real time, not in a quarterly review.
{#s5-2}

Three pieces of machinery that have no analogue in stat arb:
- **Queue position.** When you post a limit order at a price level, you join the back of the queue of orders already resting there. You only get filled after every order in front of you is filled or cancelled. This is the structural reason latency matters even when you are not racing for the trade itself — you race for the *queue slot*. See **MM12** (Moallemi & Yuan, 2012) for the canonical queue-position model.
- **Inventory accounting in real time.** A stat-arb book reviews inventory at the end of every bar. A market-making book has to know its inventory *every quote-update tick* because the optimal bid and ask are functions of current inventory, not yesterday's. The Avellaneda-Stoikov reservation price in §3 is exactly this dependence made explicit.
- **Adverse-selection detection.** A stat-arb book has the luxury of refitting its cointegration test on a weekly cadence; if the spread is degrading you find out next Tuesday. A market-making book has to detect that the flow has become toxic *while the toxic fills are still arriving* — typically by watching realised post-fill PnL on a rolling window and widening or pulling when it goes negative. See **HS01** (Hasbrouck, 2001) and **EHO02** (Easley, Hvidkjaer & O'Hara, 2002) for the empirical literature.
{#s5-3}

That is why market-making desks employ engineers as well as quants, and why the ratio of operations work to research work is much higher than on a stat-arb desk. The math is settled. The implementation is the job. {#s5-4}

## 1.3 The three components of the bid-ask spread {#1-3-the-three-components-of-the-bid-ask-spread}

The single most important framing in this course is the decomposition of the spread into three components: order-processing cost, inventory cost, and adverse selection. The decomposition is the load-bearing idea of **S78** (Stoll, 1978) and **GM85** (Glosten & Milgrom, 1985), and every quoting model in the rest of the course is some refinement of how it allocates premium across the three. {#s6-1}

| Component | What it is | Sketch | Where it's covered |
|---|---|---|---|
| **Order-processing cost** | Fees you pay the venue, infrastructure cost (colo, market-data feed, engineering), the irreducible operational cost of being in business at all | Per-fill: \(c_{\text{op}} \approx \text{taker fee} - \text{maker rebate} + \text{amortised infra} / N\) where \(N\) is fills per period | [§2.3](/path/market-making/microstructure/2-microstructure-foundations), [§4](/path/market-making/execution/4-execution-and-queue-position) |
| **Inventory cost** | The risk you carry when fills are asymmetric and you accumulate a one-sided position; the opportunity cost of capital tied up in that position; the expected variance of the position before you can unload it | Per-quote: \(c_{\text{inv}} \approx \gamma \sigma^2 q (T - t)\) where \(\gamma\) is risk aversion, \(\sigma^2\) is mid-price variance, \(q\) is current inventory, \((T-t)\) is the time horizon. This is the Avellaneda-Stoikov reservation-price shift; see §3 | [§3](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting), [§5](/path/market-making/risk/5-risk-inventory-kill-switches) |
| **Adverse selection** | The losses you take when the trader who hit you knew more than you did and the mid moves against your new position before you can unload it | Per-fill: \(c_{\text{adv}} \approx \mathbb{E}[\Delta m \mid \text{fill on side } s] \cdot s\) — the expected mid move conditional on having been hit, signed by which side was hit. Glosten-Milgrom derives this in closed form for a stylised informed-uninformed model | [§2.5](/path/market-making/microstructure/2-microstructure-foundations), [§3.5](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting), [§5](/path/market-making/risk/5-risk-inventory-kill-switches) |
{#s6-2}

The decomposition is operational, not just theoretical. Every component shows up on a real desk's PnL attribution dashboard, and every component has its own circuit breaker. {#s6-3}

Visually, the quoted half-spread is a **stack** — each component is a slice of premium the maker must collect just to break even on that source of cost: {#s6-4}

```text {#s6-5}
   the quoted HALF-SPREAD, decomposed into the premium each cost demands
   │
   ├─ order-processing   ▓▓                 known in advance: fees − rebate + infra/N   (§4)
   ├─ inventory          ▓▓▓▓               grows with |q|, σ², and time held           (§3)
   └─ adverse selection  ▓▓▓▓▓▓▓▓▓▓         the big, variable, dangerous one            (§2, §9)
                         └──────────────────────────────────────────────────────►
                          premium you must earn per fill to break even
```

Set your half-spread *below* this stack and you are quoting at a loss on every fill. The engineering job — the rest of the course — is to shrink each slice without giving away the premium, and the largest, most dangerous slice is the third one. **Chapter 9 is the discovery that adverse selection on a real venue routinely exceeds the *entire* half-spread, and that the fix is not a wider spread but a better-priced one.** {#s6-6}

The order-processing component is the easy one because it is *known in advance*. The venue's fee schedule is public; the cost per fill is arithmetic. The mistake here is forgetting that your *minimum profitable spread* must clear \(2 \times c_{\text{op}}\) (you pay it on both legs of a round trip). On a venue with 5 bps maker rebate and 10 bps taker fee, a quote-then-take round trip costs you 5 bps net; a maker-maker round trip earns you 10 bps in rebates. The choice of which round trips you target shapes the §4 infrastructure stack. {#s6-7}

The inventory component is the one **AS08** (Avellaneda & Stoikov, 2008) made tractable, and it is the math of §3. As inventory drifts long, the *next* bid-fill is worth less to you than the *next* ask-fill, because the bid-fill increases your position risk and the ask-fill decreases it. The response is to skew quotes — bid lower, ask lower — so the next ask-fill is more likely than the next bid-fill, and inventory drifts back toward zero. The skew is proportional to inventory, time horizon, and risk aversion. {#s6-8}

The adverse-selection component is what **GM85** formalised and what kills naive quoters. The Glosten-Milgrom setup is two types of traders: uninformed (noise) traders who arrive randomly, and informed traders who arrive only when they have a signal about true value. The maker cannot tell them apart at the moment of the fill. The maker's best response is to set the bid and ask such that, conditional on being hit on the bid, the expected revision of belief about true value compensates for the loss. As the proportion of informed traders goes to one, the spread goes to infinity and the maker stops quoting. Real desks measure realised adverse selection by computing the mid-price move over a fixed window after each fill (typically 10 to 60 seconds) and weighting by side; the rolling average is a live dashboard in §5. {#s6-9}

The honest version of why a desk exists at all: the spread is wide enough to cover the *worst plausible* mix of those three components, and the engineering work is to make all three smaller without giving away the spread. Lower infra costs lets you quote tighter. Tighter inventory control lets you carry more flow at the same risk. Better adverse-selection detection lets you pull or widen *exactly when* toxic flow arrives. {#s6-10}

## 1.4 The five families this course will cover (or reference) {#1-4-the-five-families-this-course-will-cover-or-reference}

Market making is a family of strategies, not a single strategy. The five most commonly named flavours — and the ones you will see referenced in the rest of the course — are: {#s7-1}

| Family | What it is | Coverage |
|---|---|---|
| **Symmetric quoting** | Post a bid and ask equidistant from mid at a fixed half-spread; cancel-and-replace as the mid moves; do not adjust for inventory | [§3](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting) (as the textbook baseline the rest of §3 improves on) |
| **Avellaneda-Stoikov inventory-aware quoting** | The same baseline, but with a reservation price \(r(s, q, t) = s - q \gamma \sigma^2 (T - t)\) and optimal half-spread that depends on inventory, time horizon, and order-arrival intensity | [§3](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting) (the full chapter) |
| **Multi-level / book-building quoting** | Post a *ladder* of quotes at multiple levels of the book simultaneously, with size and price adjusted by level — captures more fills but accumulates inventory faster | [§4.6](/path/market-making/execution/4-execution-and-queue-position) (mentioned; the production extension of §3) |
| **Cross-venue MM / latency arb** | Quote on venue A and hedge fills on venue B; profit from the latency-adjusted spread between the two venues | Out of scope. This is a fundamentally different game — the edge is in the network and the colocation, not in the quoting model. We mention it in §2 only to define what we are *not* doing. |
| **Options market making** | Quote bid and ask on options; manage greeks (delta, gamma, vega) rather than just inventory; hedge against the underlying continuously | Out of scope. Separate course. The math is **AS08** plus an additional layer of hedging that warrants its own treatment. |
{#s7-2}

The first three sit on a single continuum — same math, increasing realism. The last two are different games. Cross-venue market making is in the same business as triangular FX arb: the edge is structurally about being faster than the next-fastest participant, and the engineering investment to get there is qualitatively different from the engineering investment in a single-venue quoter. Options market making layers an additional state variable (the greeks) on top of the same Avellaneda-Stoikov core, but the hedging machinery and the model risk on the underlying volatility surface deserve their own course. {#s7-3}

This course goes deep on the first two because those are the strategies whose math is most distinctively new — the reservation price, the optimal half-spread, the inventory skew — and whose infrastructure composes into the third and fourth. If you understand the Avellaneda-Stoikov model and the LOB-replay backtest, you can build a multi-level quoter as a straightforward extension. If you want to build a latency-arb cross-venue book, you need a different course and a different employer. {#s7-4}

## 1.5 Why bother — the honest pitch {#1-5-why-bother-the-honest-pitch}

Market making is **the strategy family that pays the other half of the rent** on modern quant desks, but it is the half with the heavier engineering bill and the more brutal operational tempo. The decision to build a market-making capability rather than (or in addition to) a stat-arb capability is a deliberate one. The honest case for it has three parts. {#s8-1}

1. **The infrastructure forces you to build is durable.** A market-making stack needs an LOB replay engine, per-tick inventory accounting, fill-probability calibration, latency monitoring at sub-millisecond granularity, and a venue abstraction that does not lie about queue position. Those pieces are *also* what every later, more exotic strategy needs — basis trades, funding-carry, options market making, options-implied vol surfaces, cross-venue, you name it. The infrastructure is the durable asset; the quoting model that runs on it is interchangeable.
2. **The track record is statistically stronger.** A symmetric quoter on a liquid pair on Binance can collect hundreds to thousands of round-trip fills per day. A stat-arb book is doing well to make tens of round-trips per week. The variance of monthly PnL on the market-making book is much lower for the same Sharpe — fundamental-law-of-active-management math (**GK99**, Grinold & Kahn 1999, ch. 6) — and that lower variance translates directly into faster statistical convergence on the question "does this strategy actually have an edge?" A year of audited market-making returns is genuinely more credible than a year of audited stat-arb returns, holding strategy quality fixed.
3. **Capital efficiency is high *if* you have queue position and latency.** A market-making book quoting on a liquid pair turns over its capital many times per day. The same dollar of inventory budget generates orders of magnitude more revenue than the same dollar in a stat-arb book holding for days. *If* you are competitive on queue and latency.
{#s8-2}

The italics in point 3 are doing all the work. The honest negative pitch, because fairness demands it:
- *If* you are **not** competitive on queue position and latency, market making is **a great way to subsidize informed traders**. Your quotes get hit only when they are stale, your inventory drifts in the wrong direction systematically, and your realised spread is consistently negative. The literature on this is empirical and unforgiving — **HS01** (Hasbrouck 2001) and **EHO02** (Easley, Hvidkjaer & O'Hara 2002) document that the adverse-selection component of the spread is large enough on retail-accessible venues that an unsophisticated quoter loses money in expectation even before fees.
- The operational tempo is brutal. The stat-arb book reviews state hourly to daily. The market-making book reviews state every quote tick. The on-call rotation is heavier, the monitoring stack is heavier, and the consequence of a late deploy is being picked off in real time. Two operators per book is a sensible minimum.
- The capital-efficiency advantage evaporates on a thin pair. The math assumes a deep book with continuous flow. On a pair with sporadic flow your inventory clears slowly and your effective capital efficiency drops to (or below) a stat-arb book's.
{#s8-3}

The decision to build market-making infrastructure should be driven by the durability of the infrastructure, the strength of the track record, and the capital-efficiency profile *for the pairs and venues you actually have access to* — not by the headline returns of a Citadel Securities or a Jump Trading. Those firms operate on a fundamentally different latency tier; their numbers do not generalise. {#s8-4}

## 1.6 The standard failure modes {#1-6-the-standard-failure-modes}

The single best way to learn market making is to study how the strategies fail. There are roughly five canonical failure modes, each tied to a specific chapter of this course. The diagram below maps them: {#s9-1}

![Diagram: Quoter goes live; Are quotes getting filled at all?; Toxic flow. Section 5: detect and pull.; Is inventory drifting?; Inventory blow-up. Section 3 skew + Section 5 limits.; Are my quotes still at the right price when filled?; Picked off. Section 4: latency budget.; Does live PnL match the backtest?; Backtest assumed unrealistic fills. Section 6: queue + slippage.; Regime change. Section 5: circuit breakers.; OK. Scale carefully.](img/introduction-s9-2.svg) {#s9-2}

Each failure mode maps to a chapter where the fix lives:
- **"Toxic flow"** → [§5](/path/market-making/risk/5-risk-inventory-kill-switches). The flow that hits you knows something you do not. Most commonly: an information event (earnings, macro print, hack, exchange outage) is about to cause a directional move, and informed traders are positioning ahead of it. The defensive response is to widen quotes, then pull entirely, and only re-engage when realised post-fill PnL stabilises. The detection machinery — rolling realised PnL by side, tagged by flow source where possible — is one of the operational dashboards in §5.
- **"Inventory blow-up"** → [§3](/path/market-making/avellaneda-stoikov/3-avellaneda-stoikov-and-inventory-aware-quoting), [§5](/path/market-making/risk/5-risk-inventory-kill-switches). Inventory drifts long, the next bid-fill is even worse for you than the last, but a naive quoter does not adjust. The Avellaneda-Stoikov inventory skew (§3) is the principled fix; the hard inventory limit (§5) is the backstop when the skew is not enough.
- **"Quote stale, gets picked off"** → [§4](/path/market-making/execution/4-execution-and-queue-position). The mid moved while your quote was resting and you did not cancel-and-replace in time. The latency budget — measured from market-data tick to outgoing cancel — is the parameter that determines your survival rate against informed flow.
- **"Backtest assumed unrealistic fills"** → [§6](/path/market-making/backtesting/6-backtesting-and-lob-replay). The single most common pathology in market-making backtests is assuming that every order at the quoted price gets filled with no queue penalty. Real venues fill in queue order; an LOB-replay backtest that does not model queue position will overstate fills by an order of magnitude on a liquid pair. The cure is a real LOB-replay engine, a calibrated fill-probability model, and a published list of the assumptions the backtest is *not* relaxing.
- **"Regime change"** → [§5](/path/market-making/risk/5-risk-inventory-kill-switches). The volatility profile, the flow composition, or the venue's matching rules change, and a previously profitable quoter starts losing. Detection is rolling-window PnL gating; the response is the same kill-switch / shadow-mode pipeline as §7's deployment ramp run in reverse.
{#s9-3}

The chapters compose. If you skip §3, your inventory will blow up. If you skip §4, your quotes will be stale. If you skip §5, a toxic-flow event will erase a month of spread capture. If you skip §6, your backtest will overstate the edge by an order of magnitude. The order matters; the discipline matters more. {#s9-4}

A pragmatic note about the order: most newcomers want to skip ahead to "the model" (§3) and treat the rest as operational housekeeping. That is the wrong order. The Avellaneda-Stoikov model is forty pages of public mathematics and a hundred public reference implementations; the operational discipline is the part that is hard, the part that takes time to build, and the part that determines whether a quarter of market-making is a clean compounding curve or a noisy disaster. {#s9-5}

Anyone showing you their market-making backtest as proof should be asked to also show you the 47 they didn't show you. The same multiple-testing pathology that **MLDP18** (López de Prado, 2018) documents for stat-arb backtests applies here with equal force; the deflated Sharpe ratio in §6 is the formal correction. {#s9-6}

## 1.7 Glossary of the terms you'll see in the rest of the course {#1-7-glossary-of-the-terms-youll-see-in-the-rest-of-the-cours}

Market making has its own vocabulary, partly inherited from time-series microstructure, partly from execution research, partly from the field's own internal lore. The terms below are the ones you will see in §2–§7 used without further introduction; pin them now so the chapters read smoothly. {#s10-1}

- **Quote.** A pair of orders, one bid and one ask, posted by the market maker. The "quote" is the unit of action.
- **Bid.** The price at which the market maker is willing to *buy*. The maker's bid sits below the mid.
- **Ask** (also **offer**). The price at which the market maker is willing to *sell*. The maker's ask sits above the mid.
- **Mid.** The midpoint between the best bid and best ask in the order book. The reference price relative to which the maker's own quotes are offset.
- **Spread.** The gap between the maker's bid and ask, in price units or in basis points of the mid. The revenue per round-trip fill, before fees.
- **Quoted spread vs realised spread.** Quoted spread is the gap between your bid and ask at the moment of quoting. Realised spread is the gap you actually capture after accounting for the post-fill adverse mid-move on each leg. The two are different by exactly the adverse-selection component.
- **Depth.** The total quantity available at and near the best bid or best ask. A "deep" book has large quantities resting at multiple levels; a "thin" book does not.
- **LOB.** Limit Order Book. The data structure the venue uses to match orders. The whole microstructure layer of §2 is about reading and modelling the LOB.
- **Queue position.** The position of your resting order in the FIFO queue at a given price level. Orders at the front of the queue are filled first. Queue position is observable on most venues by tracking the cumulative size ahead of your order at submission time minus subsequent fills and cancels.
- **Inventory** (also **position**). The signed net quantity the maker currently holds. Long inventory (\(q > 0\)) is exposure to the asset; short inventory (\(q < 0\)) is short exposure. Inventory is the state variable the Avellaneda-Stoikov reservation price depends on.
- **Fill probability.** The probability that a quote at a given offset from mid is filled within a given time horizon. Modelled in §3 as a Poisson process with intensity \(\lambda(\delta) = A e^{-\kappa \delta}\) where \(\delta\) is the offset from mid.
- **Adverse selection.** The expected loss conditional on having been filled, signed by the side of the fill. Operationally, the rolling mean of (mid move in the \(\tau\) seconds after a fill) times (signed fill side), where \(\tau\) is the chosen horizon.
- **Toxic flow.** Flow that is on average adversely selected against you. A specific counterparty, a specific time-of-day, a specific market state can produce flow that is reliably toxic; the §5 dashboards exist to identify and gate it.
- **Maker rebate.** A payment from the venue to the maker for *adding* liquidity (posting a resting limit order that gets filled). Typical sizes: 0 to 3 bps on liquid venues, sometimes higher on illiquid ones. Negative on some venues (taker rebate, maker fee — the inverted fee schedule).
- **Taker fee.** A charge from the venue to the taker for *consuming* liquidity (sending a marketable order that crosses a resting limit order). Typical sizes: 1 to 10 bps depending on venue and tier.
- **Reservation price.** In the Avellaneda-Stoikov model (§3), the price at which the maker is indifferent between holding the current inventory \(q\) and having zero inventory. Equal to mid when \(q = 0\); lower than mid when \(q > 0\); higher than mid when \(q < 0\). The bid and ask are placed symmetrically around the reservation price, not around the mid.
- **Optimal spread** (also **optimal half-spread**). In the Avellaneda-Stoikov model, the half-spread \(\delta^*\) that maximises expected utility of terminal wealth given the order-arrival intensity, the maker's risk aversion, and the time horizon. Closed-form in **AS08**; we derive it in §3.
- **Inventory skew.** The shift in the reservation price (and therefore in the bid and ask) caused by non-zero inventory. The component of the quote that steers inventory back toward zero. Proportional to \(q\), \(\gamma\), \(\sigma^2\), and \((T - t)\) in the Avellaneda-Stoikov closed form.
- **\(\kappa\) (kappa).** The decay rate of the fill-probability function with respect to distance from mid. Larger \(\kappa\) means thicker / faster-decaying flow — a quote one cent away from mid is filled much more often than a quote five cents away. Estimated empirically from the venue's tick data; see §3.3.
- **\(\gamma\) (gamma).** The maker's risk-aversion parameter. Larger \(\gamma\) means the maker dislikes inventory more, so the inventory skew is larger and the optimal half-spread is wider. A free parameter chosen to match the maker's risk appetite; we recommend sweep-then-pick in §3.7.
- **Sharpe ratio.** Annualised excess return divided by annualised return volatility. The standard single-number summary. Same caveats and same deflation (§6) as the stat-arb course.
- **Drawdown.** The peak-to-trough decline in NAV. Same definition, same role as in stat arb. The kill-switch threshold in §5.
- **Shadow mode.** A deployment phase where the quoter runs against live data but quotes are not actually placed — every order it *would* have submitted is logged and scored against a synthetic-fill model. The first step of the §7 deployment ramp.
- **Cancel-and-replace.** The atomic (or as-atomic-as-the-venue-supports) operation of cancelling a resting quote and posting a new one at a different price. Cancel-and-replace latency is the single most important latency metric for a quoter; see §4.
{#s10-2}

These will all be introduced more carefully in the chapters that own them, but you will see them used cross-chapter, and the glossary is what lets a chapter say "the inventory skew from §3.2" without breaking your concentration. {#s10-3}

### 1.8 Sources {#s10-4}

- §1.1 and §1.3's decomposition of the spread is the standard formulation from **S78** (Stoll, 1978) and **GM85** (Glosten & Milgrom, 1985). The two papers together are the load-bearing foundation of every quoting model in this course.
- §1.2's framing of the quote as a written option is from **CO95** (Copeland & Galai, 1983, republished 1995). The framing is also implicit in **K85** (Kyle, 1985), which treats the informed-trader-versus-market-maker problem as a strategic game and derives the equilibrium price-discovery rate.
- §1.3's adverse-selection component formalisation is **GM85**; the empirical decomposition of realised spreads into the three components on real data is **HS01** (Hasbrouck, 2001).
- §1.4's Avellaneda-Stoikov family is **AS08** (Avellaneda & Stoikov, 2008); the multi-level extension is treated in **CJP15** (Cartea, Jaimungal & Penalva, 2015) ch. 10 and is mentioned in §4.6.
- §1.5's "track record converges faster" argument is the practitioner version of the fundamental-law-of-active-management treatment in **GK99** (Grinold & Kahn, 1999) ch. 6 — same calculation as the stat-arb course's §1.4, applied to the higher-frequency market-making case.
- §1.5's negative pitch about toxic flow on retail-accessible venues is supported empirically by **EHO02** (Easley, Hvidkjaer & O'Hara, 2002), who estimate the probability of informed trading (the PIN measure) on a cross-section of equity venues and show it is large enough to dominate naive-quoter PnL.
- §1.6's failure-mode flowchart is original to this course; the underlying failure modes are documented across the empirical microstructure literature and the operational write-ups from market-making practitioners — the same lineage as the stat-arb course's §1.6.
{#s10-5}

Full citations in [Appendix B](/learn/market-making/shelf#b-appendix-b-source-notebook). {#s10-6}

::: ship {#ship}
Pick one public order book and write down its bid, its ask and its size at five moments of one day. Split the spread you saw into the three components of 1.3, as well as you can, and say which one you could not see.
:::

::: explain
- Who pays the market maker, and for what?
- Which of the standard failure modes would have caught you first, and why?
:::

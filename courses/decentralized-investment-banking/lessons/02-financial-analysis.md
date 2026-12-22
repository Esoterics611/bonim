---
id: financial-analysis
course: decentralized-investment-banking
n: 2
week: 2
title: Financial Analysis Frameworks
locale: en
minutes: 40
status: draft
book: true
sources:
  - vanguard-academy/english-book/part-1-foundations/chapter-2-financial-analysis/README.md
  - vanguard-academy/english-book/part-1-foundations/chapter-2-financial-analysis/2.1-dao-financial-statements.md
  - vanguard-academy/english-book/part-1-foundations/chapter-2-financial-analysis/case-study-lido.md
  - vanguard-academy/english-book/part-1-foundations/chapter-2-financial-analysis/case-study-arbitrum.md
  - vanguard-academy/english-book/part-1-foundations/chapter-2-financial-analysis/case-study-uniswap.md
  - vanguard-academy/english-book/part-1-foundations/chapter-2-financial-analysis/2.2-key-performance-indicators.md
  - vanguard-academy/english-book/part-1-foundations/chapter-2-financial-analysis/2.3-data-sources-tools.md
  - vanguard-academy/english-book/part-1-foundations/chapter-2-financial-analysis/2.4-protocol-deep-dive.md
  - vanguard-academy/english-book/part-1-foundations/chapter-2-financial-analysis/practice-exercise.md
  - vanguard-academy/english-book/part-1-foundations/chapter-2-financial-analysis/review-questions.md
---

## Chapter 2 Overview {#chapter-2-overview}

::: note {#s1-1} Learning Objectives
After completing this chapter, you will be able to:
- Construct a DAO income statement, balance sheet, and cash flow statement from on-chain and off-chain data
- Calculate and interpret DAO runway
- Identify and track key performance indicators (KPIs) for protocol analysis
- Use the major DeFi data platforms (Dune Analytics, DefiLlama, Token Terminal)
- Conduct a comprehensive protocol deep dive
:::

### Why This Chapter Matters {#s1-2}

Traditional corporations publish standardized financial statements prepared according to GAAP or IFRS standards. DAOs have no such standardized reporting requirements. But the underlying economic realities these statements capture still exist and must be analyzed. {#s1-3}

The ability to construct financial statements from raw on-chain data — and to extract meaningful analytical insights from them — is the foundational skill of the DAO investment banker. Every valuation, every advisory engagement, every strategic recommendation in this handbook builds on the frameworks established in this chapter. {#s1-4}

::: discuss {#s1-5}
If you were analyzing a traditional company, you'd start with its 10-K filing. Where do you start with a DAO? There's no single document to reference — the analyst must synthesize data from blockchain explorers, governance forums, analytics dashboards, and treasury wallets into a coherent financial picture. This is both the challenge and the competitive advantage of the skilled DAO analyst.
:::

### Chapter Contents {#s1-6}

| Section | Topic | Key Skill |
|---------|-------|-----------|
| [2.1](/path/decentralized-investment-banking/financial-analysis/2-1-dao-financial-statements) | DAO Financial Statements | Constructing income statements, balance sheets, cash flows |
| [Case Study: Lido](/path/decentralized-investment-banking/financial-analysis/case-study-lido-income-statement) | Income Statement Construction | Revenue and expense analysis |
| [Case Study: Arbitrum](/path/decentralized-investment-banking/financial-analysis/case-study-arbitrum-balance-sheet) | Balance Sheet Analysis | Treasury paradox, liquidity discounts |
| [Case Study: Uniswap](/path/decentralized-investment-banking/financial-analysis/case-study-uniswap-cash-flows) | Cash Flow Analysis | The fee switch decision |
| [2.2](/path/decentralized-investment-banking/financial-analysis/2-2-key-performance-indicators) | Key Performance Indicators | Protocol activity, token, and competitive metrics |
| [2.3](/path/decentralized-investment-banking/financial-analysis/2-3-data-sources-and-analytical-tools) | Data Sources & Tools | Dune, DefiLlama, Token Terminal, governance forums |
| [2.4](/path/decentralized-investment-banking/financial-analysis/2-4-the-protocol-deep-dive) | The Protocol Deep Dive | Comprehensive 7-section analysis template |
| [Practice Exercise](/path/decentralized-investment-banking/financial-analysis/practice-exercise-1-1-protocol-deep-dive) | Build Your Own Deep Dive | Hands-on analysis of a real protocol |
| [Review Questions](/path/decentralized-investment-banking/financial-analysis/review-questions) | Test Your Understanding | 6 questions with expandable answers |
{#s1-7}

## 2.1 DAO Financial Statements {#2-1-dao-financial-statements}

::: note {#s2-1} Learning Objectives
After completing this section, you will be able to:
- Identify the key line items on a DAO income statement and their data sources
- Distinguish between gross protocol revenue and net protocol revenue
- Construct a DAO balance sheet with appropriate treatment of native token holdings
- Calculate DAO runway from cash flow analysis
- Apply liquidity discounts to native token holdings
:::

::: note {#s2-2} Key Terms
- **Gross Protocol Revenue**: Total fees generated by the protocol's economic activity
- **Net Protocol Revenue**: Fees actually accruing to the DAO treasury or token holders (often much less than gross)
- **Token-Based Compensation Expense**: The dilutive cost of paying contributors in native tokens — analogous to stock-based compensation (ASC 718)
- **Protocol-Controlled Value (PCV)**: Assets deployed in DeFi protocols (LP positions, lending positions, yield farming)
- **Liquidity Discount**: A reduction applied to asset values reflecting the market impact of selling large positions
- **Treasury Paradox**: When a DAO is wealthy in notional token value but cash-poor in deployable capital
- **Runway**: The number of months a DAO can sustain operations from its liquid treasury before running out of funds
:::

### The DAO Income Statement {#s2-3}

A DAO's income statement captures the protocol's revenue generation and expense structure over a defined period. While specific line items vary by DAO type, the general structure is: {#s2-4}

#### Revenue {#s2-5}

**Protocol Revenue** refers to fees generated by the protocol's core function: {#s2-6}

| DAO Type | Revenue Source | Example |
|----------|---------------|---------|
| DEX | Trading fees | Uniswap: fees on each swap |
| Lending | Interest rate spread | Aave: spread between borrow and lend rates |
| Liquid Staking | Commission on staking rewards | Lido: 10% of staking rewards |
| Stablecoin Issuer | Stability fees + liquidation penalties | MakerDAO: interest on borrowed DAI |
{#s2-7}

::: warn {#s2-8} Critical Distinction
There is a crucial difference between **gross** protocol revenue and **net** protocol revenue.

**Example:** Uniswap generates over $500M in annualized gross protocol revenue. But the DAO treasury captures **none of it** — all fees go to liquidity providers. The "fee switch" (if activated) would redirect a portion to the treasury.

If you confuse gross and net protocol revenue, your valuation will be fundamentally wrong. Always ask: *"Who actually receives these fees?"*
:::

**Other Revenue** includes:
- Treasury yield (interest on stablecoins, staking rewards on ETH)
- Investment gains (appreciation of treasury assets)
- Grant revenue (income from ecosystem funds or other DAOs)
- Service revenue (consulting, integration support)
{#s2-9}

#### Expenses {#s2-10}

**Contributor Compensation** is typically the largest expense. DAOs pay core contributors through combinations of stablecoins, native tokens (often with vesting schedules), and performance bonuses. {#s2-11}

**Grant Expenses** represent funds distributed to ecosystem participants for development, community building, and marketing — analogous to R&D and marketing expenses in traditional companies. {#s2-12}

::: note {#s2-13} Example: Optimism RetroPGF
Optimism's Retroactive Public Goods Funding (RetroPGF) program has distributed hundreds of millions of dollars to ecosystem contributors. This is a massive "grant expense" line item that directly affects the DAO's financial sustainability.
:::

**Infrastructure Costs** include gas fees, oracle costs, hosting for off-chain components, security audits, and legal expenses. Generally modest relative to compensation but can spike during network congestion. {#s2-14}

**Token-Based Compensation Expense** — When DAOs pay contributors in native tokens, this is both:
- A real economic cost (dilution to existing holders)
- A non-cash expense (no treasury stablecoins leave)
{#s2-15}

::: note {#s2-16} Formula
**Token compensation accounting** requires tracking:

```text
Fair value at grant date × Number of tokens granted = Total compensation expense
```

This expense is recognized over the vesting period, analogous to ASC 718 stock-based compensation accounting — but without the standardized framework.
:::

For a worked example of income statement construction, see the [Lido Case Study](/path/decentralized-investment-banking/financial-analysis/case-study-lido-income-statement). {#s2-17}

### The DAO Balance Sheet {#s2-18}

A DAO's balance sheet captures the protocol's assets, liabilities, and net position at a point in time. {#s2-19}

#### Assets {#s2-20}

**Liquid Assets**: Stablecoins (USDC, USDT, DAI), ETH, and other immediately liquid tokens. Analogous to cash and cash equivalents. {#s2-21}

**Native Token Holdings**: The DAO's unallocated governance tokens held in the treasury. {#s2-22}

::: warn {#s2-23} The Great Debate: Are Native Tokens an Asset?
This is one of the most significant accounting questions in DAO finance.

**Arguments FOR inclusion:**
- The DAO controls these tokens and can sell them to raise capital

**Arguments AGAINST inclusion:**
- Selling native tokens dilutes existing holders and depresses price
- The "asset" is partially self-referential — its value depends on the market's belief that it *won't* be sold

**Best Practice:** Present balance sheets **both** including and excluding native token holdings. When including them, apply a significant **liquidity discount** (typically 30-70%) reflecting market impact of potential sales.
:::

**Protocol-Controlled Value (PCV)**: Assets deployed in DeFi protocols — LP positions, lending positions, yield farming strategies. Analogous to investments on a traditional balance sheet. Must be valued at fair market value with appropriate risk adjustments. {#s2-24}

**Intangible Assets**: The protocol's codebase, brand, user base, network effects, and partnerships. Not recorded on any formal balance sheet, but they represent the majority of most DAOs' economic value — just as intangible assets dominate the value of tech companies. {#s2-25}

#### Liabilities {#s2-26}

| Type | Description | Traditional Analog |
|------|-------------|-------------------|
| **Vesting Obligations** | Tokens committed to contributors/investors not yet distributed | Stock compensation obligations |
| **Outstanding Debt** | Protocol bonds, credit lines, or formal borrowing | Corporate debt |
| **Operational Commitments** | Multi-year contributor agreements, committed grant programs | Operating leases, purchase obligations |
| **Contingent Liabilities** | Potential losses from exploits, regulatory actions, litigation | Legal contingencies |
{#s2-27}

For a worked example of balance sheet analysis, see the [Arbitrum Case Study](/path/decentralized-investment-banking/financial-analysis/case-study-arbitrum-balance-sheet). {#s2-28}

### The DAO Cash Flow Statement {#s2-29}

Cash flow analysis for DAOs focuses on three categories analogous to the traditional statement of cash flows: {#s2-30}

**Operating Cash Flows** — the protocol's core economic engine: fee revenue minus operational expenses, denominated in stablecoins or ETH. {#s2-31}

::: key {#s2-32} Key Point
A DAO with positive operating cash flow is self-sustaining. One with negative operating cash flow is depleting its treasury and has a finite runway.
:::

::: note {#s2-33} Formula
**DAO Runway Calculation:**

```text
Runway (months) = Liquid Treasury Assets (stablecoins + liquid crypto) / Monthly Net Operating Cash Outflow
```

This is the **single most important metric** for assessing a DAO's financial health:
- **< 12 months:** Existential pressure — the DAO must cut expenses or raise capital
- **12-24 months:** Caution zone — strategic flexibility is limited
- **24-36 months:** Healthy — room for investment and experimentation
- **36+ months:** Strong — full strategic flexibility
:::

**Investment Cash Flows** — treasury deployment into yield-generating positions, acquisitions of other protocols or assets, and strategic investments. {#s2-34}

**Financing Cash Flows** — token sales from treasury, debt issuance, and other external capital raising. For most DAOs, significant positive financing flows come from **OTC token sales** — negotiated sales of treasury tokens to institutional investors at a discount to market price. {#s2-35}

For a worked example of cash flow analysis, see the [Uniswap Case Study](/path/decentralized-investment-banking/financial-analysis/case-study-uniswap-cash-flows). {#s2-36}

### Section Summary {#s2-37}

- DAO financial statements capture the same economic realities as traditional statements — revenue, expenses, assets, liabilities, cash flows — but must be constructed from disparate on-chain and off-chain sources
- Always distinguish between gross and net protocol revenue
- Native token holdings on the balance sheet require careful treatment — present with and without, apply liquidity discounts
- Runway is the single most important metric for DAO financial health
- The analyst's ability to synthesize multiple data sources into a coherent financial picture is a core professional competency
{#s2-38}

## Case Study: Lido Income Statement {#case-study-lido-income-statement}

::: note {#s3-1} Protocol Snapshot
| Attribute | Value |
|-----------|-------|
| Protocol | Lido Finance |
| Category | Protocol DAO — Liquid Staking |
| Launched | 2020 |
| TVL | $15B+ (late 2024) |
| Core Product | Liquid staking for ETH (stETH) |
| Revenue Model | 10% commission on staking rewards |
| Token | LDO — governance |
:::

Lido Finance is the largest liquid staking protocol. Let's construct an approximate income statement from publicly available on-chain data to demonstrate how the framework from Section 2.1 works in practice. {#s3-2}

### Revenue Analysis {#s3-3}

#### Step 1: Gross Staking Rewards {#s3-4}

**Data needed:** Total staked ETH and average staking yield {#s3-5}

- Staked ETH: ~$15 billion
- Average annual staking yield: ~3.5%
{#s3-6}

**Calculation:** {#s3-7}

```text {#s3-8}
$15B × 3.5% = $525M in annual gross staking rewards
```

These are the total rewards generated by all ETH staked through Lido. {#s3-9}

#### Step 2: Protocol Revenue {#s3-10}

**Data needed:** Lido's commission rate {#s3-11}

Lido charges a **10% commission** on all staking rewards. {#s3-12}

```text {#s3-13}
$525M × 10% = $52.5M in annual protocol revenue
```

This is Lido's **gross protocol revenue** — the total fees the protocol captures. {#s3-14}

#### Step 3: Treasury Revenue {#s3-15}

**Data needed:** Revenue split between node operators and DAO {#s3-16}

Lido splits its commission **50/50** between node operators and the DAO treasury. {#s3-17}

```text {#s3-18}
$52.5M × 50% = $26.25M in annual DAO treasury revenue
```

This is Lido's **net protocol revenue** — what actually flows to the DAO. {#s3-19}

::: key {#s3-20} Key Point
Notice the waterfall: $525M in gross staking rewards becomes $52.5M in protocol revenue, which becomes $26.25M for the DAO treasury. Each step matters for valuation — using the wrong number in a DCF would produce wildly different results.
:::

### Expense Analysis {#s3-21}

| Category | Estimated Annual Cost | Notes |
|----------|----------------------|-------|
| Contributor teams (dev, research, marketing, legal, ops) | $15-20M | Based on governance proposals and published budgets |
| Grant and incentive programs | $5-10M | Ecosystem development funding |
| Infrastructure and operations (oracles, multi-sig, audits) | $3-5M | Can spike during high-activity periods |
| **Total Expenses** | **$25-35M** | |
{#s3-22}

### Operating Income Assessment {#s3-23}

#### Optimistic Case {#s3-24}

Revenue: $26.25M
Expenses: $25M {#s3-25}

**Operating income: +$1.25M** (barely breakeven) {#s3-26}

#### Conservative Case {#s3-27}

Revenue: $26.25M
Expenses: $35M {#s3-28}

**Operating loss: -$8.75M** (burning treasury) {#s3-29}

Lido's DAO treasury operates **near breakeven to slightly negative** on a cash basis when denominated in stablecoins. However, the treasury holds significant LDO token reserves, and the protocol's strategic value far exceeds its current cash-flow generation. {#s3-30}

::: discuss {#s3-31}
This dynamic — a protocol that generates massive gross fees but barely breaks even at the DAO level — is common among growth-stage protocol DAOs. It's analogous to high-growth technology companies that prioritize market share over near-term profitability. How would you determine whether this is a deliberate growth strategy vs. an unsustainable cost structure?
:::

### Analytical Takeaway {#s3-32}

::: key {#s3-33} Key Analytical Takeaway
When constructing a DAO income statement, the analyst must triangulate multiple data sources: on-chain protocol data (revenue flows), governance proposals (expense approvals), Dune Analytics dashboards (transaction-level detail), and treasury wallet monitoring (actual cash flows). There is no single "annual report" to reference. The analyst's ability to synthesize disparate data sources into a coherent financial picture is a core professional competency.
:::

**Related Sections:**
- [2.1 DAO Financial Statements](/path/decentralized-investment-banking/financial-analysis/2-1-dao-financial-statements) — the framework applied here
- [Case Study: Arbitrum](/path/decentralized-investment-banking/financial-analysis/case-study-arbitrum-balance-sheet) — balance sheet analysis (next)
{#s3-34}

## Case Study: Arbitrum Balance Sheet {#case-study-arbitrum-balance-sheet}

::: note {#s4-1} Protocol Snapshot
| Attribute | Value |
|-----------|-------|
| Protocol | Arbitrum (Layer 2 rollup) |
| Category | Protocol DAO — Infrastructure |
| Token Launch | March 2023 (ARB airdrop) |
| Treasury Allocation | 42.78% of total token supply |
| Peak Treasury Value | $6B+ (notional) |
| Token | ARB — governance |
:::

The Arbitrum DAO provides an excellent case study in balance sheet analysis due to the scale and complexity of its treasury — and the stark illustration of the "treasury paradox." {#s4-2}

### Asset Composition (approximate, mid-2024) {#s4-3}

#### Native Token Holdings {#s4-4}

#### Notional Value {#s4-5}

ARB tokens in treasury: ~3.5 billion ARB {#s4-6}

At $1.00 per ARB = **$3.5 billion in notional value** {#s4-7}

This makes Arbitrum one of the wealthiest DAOs ever created — on paper. {#s4-8}

#### Realistic Value (with Liquidity Discount) {#s4-9}

Selling even a small fraction of 3.5 billion ARB would dramatically impact the token price. {#s4-10}

Applying a **60-70% liquidity discount**: {#s4-11}

```text {#s4-12}
$3.5B × (1 - 0.65) = $1.225B accessible value
```

A more realistic treasury valuation: **$1.05 - $1.4 billion** {#s4-13}

This is still enormous — but it's less than half the notional figure. {#s4-14}

#### Non-ARB Assets {#s4-15}

Relatively small initially, but growing through treasury diversification initiatives. A governance proposal in 2024 allocated **$35 million** to a diversified stablecoin/ETH position — a step toward addressing the concentration risk. {#s4-16}

::: warn {#s4-17} The Treasury Paradox in Action
Arbitrum is simultaneously:
- **Extremely wealthy** in notional terms ($3.5B in ARB)
- **Potentially cash-poor** in deployable capital ($35M in non-ARB assets)

The DAO can't simply sell its ARB to fund operations without destroying the very value it's trying to deploy. This paradox affects most major DAOs and is the core reason why treasury management advisory is a critical IB function.
:::

### Liability Analysis {#s4-18}

The Arbitrum Foundation's commitments create significant ongoing obligations: {#s4-19}

| Liability | Details | Impact |
|-----------|---------|--------|
| **ARB-STIP** | Short-Term Incentive Program: 71.4M ARB allocated to ecosystem incentives | Major reduction in effective treasury |
| **Contributor compensation** | Ongoing team and foundation expenses | Recurring cash burn |
| **Ecosystem grants** | Committed development funding | Multi-year obligations |
| **Operational expenses** | Infrastructure, legal, administrative | Baseline burn rate |
{#s4-20}

Each commitment reduces the effective treasury, narrowing the gap between the notional wealth and actually available capital. {#s4-21}

### Balance Sheet Construction {#s4-22}

| Line Item | Notional | Adjusted (with discounts) |
|-----------|----------|--------------------------|
| **Assets** | | |
| ARB token holdings | $3,500M | $1,225M (65% discount) |
| Stablecoins & ETH | $35M | $35M |
| Other assets | $15M | $15M |
| **Total Assets** | **$3,550M** | **$1,275M** |
| **Liabilities** | | |
| STIP allocation (committed) | $71M | $71M |
| Vesting obligations | ~$200M | ~$200M |
| Operational commitments (1yr) | ~$50M | ~$50M |
| **Total Liabilities** | **$321M** | **$321M** |
| **Net Position** | **$3,229M** | **$954M** |
{#s4-23}

::: key {#s4-24} Key Point
The difference between $3.2 billion (notional) and $954 million (adjusted) net position illustrates why sophisticated balance sheet analysis matters. An advisor using notional values would dramatically overstate the DAO's financial capacity.
:::

### Analytical Takeaway {#s4-25}

::: key {#s4-26} Key Analytical Takeaway
DAO balance sheets are dominated by native token holdings that are difficult to convert to productive capital without price destruction. The investment banker's role is to help the DAO treasury convert this theoretical wealth into sustainable operational capacity through diversification strategies, OTC sales, treasury management protocols, and strategic deployment.
:::

::: discuss {#s4-27}
If you were advising the Arbitrum DAO on treasury diversification, how would you balance the need for liquid operational capital against the signal that large ARB sales send to the market? What structures could minimize price impact while building a sustainable operational treasury?
:::

**Related Sections:**
- [2.1 DAO Financial Statements](/path/decentralized-investment-banking/financial-analysis/2-1-dao-financial-statements) — the balance sheet framework
- [Case Study: Uniswap](/path/decentralized-investment-banking/financial-analysis/case-study-uniswap-cash-flows) — cash flow analysis (next)
{#s4-28}

## Case Study: Uniswap Cash Flows {#case-study-uniswap-cash-flows}

::: note {#s5-1} Protocol Snapshot
| Attribute | Value |
|-----------|-------|
| Protocol | Uniswap (Decentralized Exchange) |
| Category | Protocol DAO — DEX |
| Launched | 2018 (V1), 2020 (V2), 2021 (V3) |
| Annual Trading Fees | $500M+ (2024 annualized) |
| Fee to DAO Treasury | $0 (fee switch not activated) |
| Token | UNI — governance (no direct economic rights as of 2024) |
:::

Uniswap presents a fascinating cash flow case study because of the "fee switch" debate — one of the most consequential corporate finance decisions in DeFi history. {#s5-2}

### The Setup {#s5-3}

The Uniswap protocol generates over **$500 million** in annualized trading fees. Currently, **100% of these fees go to liquidity providers**. The DAO treasury receives none. {#s5-4}

The "fee switch" proposal would redirect a portion of these fees (potentially 10-20%) to the DAO treasury or UNI token holders. {#s5-5}

### Cash Flow Analysis: Two Scenarios {#s5-6}

#### Without Fee Switch (Current State) {#s5-7}

#### Operating Cash Flows {#s5-8}

| Item | Annual Amount |
|------|--------------|
| Protocol revenue to treasury | **$0** |
| Contributor compensation | -$20M to -$30M |
| Grants and incentives | -$10M to -$20M |
| **Net operating cash flow** | **-$30M to -$50M** |
{#s5-9}

The DAO runs at a significant operating loss with zero protocol revenue. {#s5-10}

#### How Does It Survive? {#s5-11}

**Financing cash flows:** The DAO periodically sells UNI tokens from its treasury to fund operations. This is sustainable only as long as:
1. The treasury has UNI tokens to sell
2. UNI maintains market value
3. The market absorbs sales without excessive price impact
{#s5-12}

#### With Fee Switch at 15% {#s5-13}

#### Operating Cash Flows {#s5-14}

| Item | Annual Amount |
|------|--------------|
| Protocol revenue to treasury (15% of $500M) | **+$75M** |
| Contributor compensation | -$20M to -$30M |
| Grants and incentives | -$10M to -$20M |
| **Net operating cash flow** | **+$25M to +$45M** |
{#s5-15}

The DAO achieves **strong positive operating cash flow**, fundamentally transforming its financial profile from treasury-depleting to self-sustaining. {#s5-16}

::: key {#s5-17} Key Point
The fee switch transforms Uniswap from a cash-burning entity surviving on treasury token sales to a profitable, self-sustaining protocol business generating $25-45M in annual free cash flow. This has massive implications for UNI token valuation.
:::

### The Multi-Dimensional Decision {#s5-18}

The fee switch is not just a cash flow question. In investment banking terms, it's a **capital structure and payout policy decision** with profound implications across multiple dimensions: {#s5-19}

::: note {#s5-20} Valuation Impact
A protocol generating $75M in annual treasury revenue can be valued using DCF and comparable multiples. At a 20x revenue multiple (conservative for a dominant DEX), the fee switch could imply a protocol value of $1.5 billion — providing fundamental support for UNI's market capitalization.

Without the fee switch, UNI's value rests entirely on *governance rights over a protocol that generates no cash flow for token holders* — a much harder valuation case.
:::

::: warn {#s5-21} Competitive Risk
Does charging a fee drive liquidity to competitors? If Uniswap takes 15% of trading fees, liquidity providers earn 15% less per trade on Uniswap than on a competitor without a fee switch. This could trigger LP migration to other DEXs.

**Counter-argument:** Uniswap's network effects (deepest liquidity, most integrations, strongest brand) may retain LPs even with slightly lower returns. The fee switch tests whether the moat is real.
:::

::: warn {#s5-22} Regulatory Exposure
Does distributing protocol revenue to token holders strengthen the argument that UNI is a security under the Howey test? This is a non-trivial legal question that would be central to any investment banking advisory on the fee switch.
:::

### Analytical Takeaway {#s5-23}

::: key {#s5-24} Key Analytical Takeaway
The Uniswap fee switch illustrates how a single governance decision can transform a protocol's entire financial profile. Cash flow analysis reveals the stakes: the difference between a cash-burning entity dependent on treasury sales and a profitable business with sustainable operations. This is exactly the type of analysis a DAO investment banker must produce to inform governance decision-making.
:::

**Related Sections:**
- [2.1 DAO Financial Statements](/path/decentralized-investment-banking/financial-analysis/2-1-dao-financial-statements) — the cash flow framework
- [2.2 Key Performance Indicators](/path/decentralized-investment-banking/financial-analysis/2-2-key-performance-indicators) — the metrics that supplement financial statements
{#s5-25}

## 2.2 Key Performance Indicators {#2-2-key-performance-indicators}

::: note {#s6-1} Learning Objectives
After completing this section, you will be able to:
- Identify and calculate the key protocol activity metrics
- Track and interpret token and governance health metrics
- Assess competitive positioning using market and ecosystem metrics
- Explain the limitations of TVL as a standalone measure
:::

::: note {#s6-2} Key Terms
- **TVL (Total Value Locked)**: Total value of assets deposited in a protocol's smart contracts
- **Token Velocity**: The rate at which tokens change hands — high velocity may indicate weak governance participation
- **Token Float**: The percentage of total token supply that is freely tradable (not locked)
- **Gini Coefficient**: A measure of distribution inequality; applied to token holdings to assess governance centralization
- **Capital Efficiency**: Revenue generated per dollar of capital deployed (Revenue / TVL)
:::

Beyond financial statements, DAO analysis requires a set of KPIs that capture protocol health, growth trajectory, and competitive positioning. These are the DAO equivalents of the metrics equity research analysts track for traditional companies. {#s6-3}

### 2.2.1 Protocol Activity Metrics {#s6-4}

#### Total Value Locked (TVL) {#s6-5}

TVL is the most widely cited DeFi metric — and the most misunderstood. {#s6-6}

::: warn {#s6-7} Common Mistake: Treating TVL as the Definitive Measure
TVL has significant limitations:
1. **Inflatable** via recursive borrowing/lending (deposit → borrow → redeposit → repeat)
2. **Incentive-driven** deposits leave when rewards end ("mercenary capital")
3. **Double-counted** across protocols (same dollar counted in Protocol A and Protocol B)
4. **Composition-blind** ($1B in stablecoins ≠ $1B in volatile altcoins)
5. **Revenue-agnostic** — high TVL with zero fees generates no value

The sophisticated analyst adjusts TVL for these factors and tracks **TVL composition** rather than headline TVL alone.
:::

#### Protocol Revenue {#s6-8}

Total fees generated by the protocol's economic activity. Track daily, weekly, monthly, and quarterly with year-over-year comparisons. {#s6-9}

**Data Sources:** Token Terminal, DefiLlama, Dune Analytics {#s6-10}

#### Revenue per TVL (Capital Efficiency) {#s6-11}

::: note {#s6-12} Formula
```text
Capital Efficiency = Annual Protocol Revenue / TVL
```

Higher ratios indicate superior capital efficiency. This is a marker of protocol quality.

**Example:** If Protocol A has $1B TVL and $100M revenue (10% efficiency) while Protocol B has $1B TVL and $10M revenue (1% efficiency), Protocol A generates 10x more value per unit of capital — despite identical TVL.
:::

#### Daily Active Users (DAU) {#s6-13}

Unique wallet addresses interacting with the protocol per day. Limitations: one person can use multiple wallets, bot activity inflates numbers. But **directional trends** are meaningful. {#s6-14}

#### Transaction Volume {#s6-15}

Total value of transactions processed. For DEXs = trading volume; lending protocols = borrow volume; stablecoins = transfer volume. {#s6-16}

### 2.2.2 Token and Governance Metrics {#s6-17}

| Metric | What It Measures | Why It Matters |
|--------|-----------------|----------------|
| **Token Velocity** | Rate of token turnover | High velocity = weak governance participation (tokens traded, not used for voting) |
| **Governance Participation Rate** | % of supply voting on proposals | Low rates (< 10% is common) raise legitimacy and attack vector concerns |
| **Token Holder Distribution** | Concentration of holdings (Gini coefficient) | High concentration = governance centralization risk |
| **Token Float** | % of supply freely tradable | Low float = future dilution pressure as locked tokens unlock |
| **Vesting Schedule Impact** | Timeline and magnitude of unlocks | Large unlock events create selling pressure |
{#s6-18}

::: discuss {#s6-19}
A protocol has a governance participation rate of 3% and its top 5 wallets control 60% of the token supply. What does this tell you about governance quality? What attack vectors does it create? How would this factor into your investment banking advisory?
:::

### 2.2.3 Competitive and Market Position Metrics {#s6-20}

**Market Share** — the protocol's share of total activity in its category. Uniswap's share of DEX volume, Aave's share of lending TVL, Lido's share of liquid staking. Market share trends are among the most important indicators of competitive health. {#s6-21}

**Switching Costs and Retention** — how easily users can move to competitors, and how well the protocol retains users. Protocols with high switching costs (deep liquidity, established integrations, strong brand) have more defensible positions. {#s6-22}

**Developer Activity** — GitHub commit frequency, number of active developers, pace of new feature deployment. Declining developer activity signals loss of innovation capacity. {#s6-23}

**Integration Density** — the number and quality of other protocols that integrate with the subject protocol. Deep integration creates network effects and switching costs that enhance competitive positioning. {#s6-24}

::: key {#s6-25} Key Point
No single metric tells the full story. The skilled analyst combines activity metrics, token metrics, and competitive metrics into a holistic assessment. The protocol deep dive framework (Section 2.4) provides the structure for this integration.
:::

### Section Summary {#s6-26}

- TVL is the most cited but most limited DeFi metric — always supplement with revenue and capital efficiency measures
- Protocol revenue and capital efficiency (revenue/TVL) are the strongest indicators of protocol economic quality
- Token and governance metrics reveal centralization risks, dilution pressure, and governance legitimacy
- Competitive metrics (market share, switching costs, developer activity, integration density) assess defensibility
- Combine all three metric categories for a holistic protocol assessment
{#s6-27}

## 2.3 Data Sources & Analytical Tools {#2-3-data-sources-and-analytical-tools}

::: note {#s7-1} Learning Objectives
After completing this section, you will be able to:
- Navigate the major DeFi data platforms and understand their strengths
- Identify the right data source for each analytical task
- Locate governance, development, and regulatory data for due diligence
- Write basic Dune Analytics queries for protocol analysis
:::

::: note {#s7-2} Key Terms
- **Dune Analytics**: A platform for writing SQL queries against indexed blockchain data — the primary tool for custom on-chain analysis
- **DefiLlama**: An aggregator of TVL, protocol revenue, and standardized DeFi metrics across the ecosystem
- **Token Terminal**: A platform that standardizes protocol financial data into formats familiar to traditional financial analysts
- **Block Explorer**: A tool (like Etherscan) for viewing transaction-level blockchain data, contract code, and token holder data
:::

The DAO investment banker must be proficient with a core set of data platforms. Here is your analytical toolkit: {#s7-3}

### On-Chain Data {#s7-4}

#### Dune Analytics {#s7-5}

The primary platform for custom on-chain queries. Analysts write SQL queries against indexed blockchain data to extract protocol-specific metrics. {#s7-6}

::: key {#s7-7} Key Point
Proficiency with Dune is **non-negotiable** for the DAO investment banker. The ability to write custom queries — not just view existing dashboards — separates professional analysts from casual observers.
:::

**Best for:** Custom protocol-specific analysis, transaction-level data, metric tracking over time, competitive analysis requiring non-standard comparisons. {#s7-8}

#### Etherscan and Block Explorers {#s7-9}

Provide transaction-level data, contract verification, token holder data, and treasury wallet monitoring. Essential for verifying on-chain claims and tracking specific wallet activity. {#s7-10}

**Best for:** Transaction verification, contract code review, token holder distribution, treasury wallet monitoring. {#s7-11}

#### DefiLlama {#s7-12}

Aggregates TVL, protocol revenue, and other standardized metrics across the DeFi ecosystem. The starting point for competitive analysis and market sizing. {#s7-13}

**Best for:** Cross-protocol comparison, market overview, TVL tracking, fee and revenue data, chain-level analysis. {#s7-14}

#### Token Terminal {#s7-15}

Standardizes protocol financial data into formats familiar to traditional financial analysts, including P/E ratios, P/S ratios, and revenue multiples. {#s7-16}

**Best for:** Traditional-style financial ratios, peer comparison tables, revenue and valuation metrics in familiar formats. {#s7-17}

### Off-Chain Data {#s7-18}

| Source | Data Type | Why It Matters |
|--------|-----------|----------------|
| **Governance forums** (Discourse, Commonwealth, Snapshot) | Proposal discussions, financial disclosures, strategic debates | Essential qualitative context behind the numbers |
| **GitHub repositories** | Development activity, code quality, technical roadmap | Reveals innovation velocity and technical health |
| **Social channels** (Discord, X/Twitter, Telegram) | Real-time sentiment, community health indicators | Early warning signals for governance crises or momentum shifts |
{#s7-19}

### Legal and Regulatory Sources {#s7-20}

Court filings, SEC enforcement actions, CFTC guidance, and international regulatory developments all affect DAO operations and must be monitored. {#s7-21}

::: note {#s7-22} Landmark Precedent
**CFTC v. Ooki DAO (2022)** established that DAOs can be held liable as unincorporated associations. This case has implications for every DAO advisory engagement and should be part of any regulatory risk assessment.
:::

### Choosing the Right Tool {#s7-23}

| Analytical Task | Primary Tool | Secondary Tool |
|----------------|-------------|----------------|
| Protocol revenue over time | DefiLlama | Dune Analytics (for custom breakdowns) |
| Treasury wallet composition | Etherscan | Dune Analytics |
| Peer comparison (P/E, P/S) | Token Terminal | DefiLlama |
| Custom metric tracking | Dune Analytics | — |
| Governance activity | Snapshot / Tally | Governance forum |
| Developer activity | GitHub | Electric Capital Developer Report |
| Regulatory exposure | Court filings, SEC.gov | Legal databases |
{#s7-24}

::: discuss {#s7-25}
A traditional equity analyst can construct a company's financial profile from a single 10-K filing. A DAO analyst must triangulate 5+ data sources. Is this a weakness of the DAO ecosystem (lack of standardization) or a competitive advantage for skilled analysts (information edge for those who can synthesize)?
:::

### Section Summary {#s7-26}

- Four on-chain platforms form the analytical core: Dune Analytics, Etherscan, DefiLlama, Token Terminal
- Off-chain data (governance forums, GitHub, social channels) provides essential qualitative context
- Legal and regulatory monitoring is mandatory, not optional
- Dune Analytics proficiency is the single most important technical skill for custom analysis
- Match the tool to the task — each platform has specific strengths
{#s7-27}

## 2.4 The Protocol Deep Dive {#2-4-the-protocol-deep-dive}

::: note {#s8-1} Learning Objectives
After completing this section, you will be able to:
- Execute a comprehensive 7-section protocol deep dive
- Identify the data sources for each section of the analysis
- Produce a deep dive document suitable for professional IB use
:::

::: note {#s8-2} Key Terms
- **Protocol Deep Dive**: A comprehensive analysis establishing the factual foundation for all subsequent advisory work — analogous to the company/industry analysis in a traditional IB pitch book
- **Competitive Moat**: A sustainable competitive advantage that protects a protocol from competitors (network effects, switching costs, brand, technology)
:::

Every engagement in DAO investment banking begins with a **protocol deep dive** — a comprehensive analysis that establishes the factual foundation for all subsequent advisory work. This is analogous to the industry and company analysis that forms the backbone of traditional investment banking pitch books. {#s8-3}

### The Protocol Deep Dive Template {#s8-4}

#### Section 1: Protocol Overview {#s8-5}

| Question | What You're Looking For |
|----------|----------------------|
| What does the protocol do? | Core value proposition in one sentence |
| What problem does it solve? | The pain point or inefficiency addressed |
| What is the core economic mechanism? | How value is created and captured |
| Who founded it and when? | Team credibility, track record, decentralization trajectory |
| What is the current development status? | Mainnet maturity, feature completeness, roadmap |
{#s8-6}

#### Section 2: Smart Contract Architecture {#s8-7}

| Question | What You're Looking For |
|----------|----------------------|
| What is the high-level technical architecture? | How the pieces fit together |
| What are the key smart contracts and their functions? | Which contracts handle what economic activity |
| Is the protocol upgradeable? | Who controls upgrades — governance, multi-sig, or immutable |
| What is the audit history? | How many audits, by whom, what was found |
| Are there known vulnerabilities? | Outstanding risks, bug bounty program |
{#s8-8}

::: warn {#s8-9} Common Mistake
Skipping smart contract analysis because "it's a technical thing." As a DAO investment banker, you don't need to audit the code — but you must understand the *architecture* well enough to assess upgradeability risk, governance control surfaces, and the economic logic encoded in the contracts.
:::

#### Section 3: Tokenomics {#s8-10}

- Token supply schedule (initial distribution, vesting, inflation/deflation)
- Token utility (governance, staking, fee capture, collateral)
- Token holder distribution and concentration analysis
- Historical price performance and correlation analysis
{#s8-11}

#### Section 4: Financial Analysis {#s8-12}

- Income statement construction (trailing twelve months)
- Balance sheet analysis with treasury composition
- Cash flow analysis and runway calculation
- Key financial metrics and trend analysis
{#s8-13}

*This section applies everything from [Section 2.1](/path/decentralized-investment-banking/financial-analysis/2-1-dao-financial-statements).* {#s8-14}

#### Section 5: Governance Analysis {#s8-15}

- Governance mechanism (token voting, delegation, multi-sig, optimistic governance)
- Governance participation rates and trends
- Key governance decisions and their outcomes
- Governance risk assessment (concentration, attack vectors, voter apathy)
{#s8-16}

#### Section 6: Competitive Analysis {#s8-17}

- Market definition and sizing
- Competitor identification and comparison
- Competitive advantages and vulnerabilities
- Market share trends and trajectory
{#s8-18}

#### Section 7: Risk Assessment {#s8-19}

| Risk Category | What to Assess |
|--------------|----------------|
| **Smart Contract Risk** | Audit findings, complexity, upgradeability, exploit history |
| **Regulatory Risk** | Jurisdiction, token classification, enforcement exposure |
| **Market Risk** | Liquidity depth, correlation, volatility, concentration |
| **Governance Risk** | Centralization, capture potential, voter apathy |
| **Operational Risk** | Key person dependency, infrastructure fragility, bus factor |
{#s8-20}

::: key {#s8-21} Key Point
The protocol deep dive is not an academic exercise — it is the foundation of every advisory deliverable. A valuation without a deep dive is speculation. An M&A recommendation without a deep dive is malpractice. Every claim you make to a governance community must be traceable back to the rigorous analysis in your deep dive.
:::

### Section Summary {#s8-22}

- Every DAO IB engagement begins with a 7-section protocol deep dive
- The deep dive covers: overview, smart contracts, tokenomics, financials, governance, competition, and risks
- Each section has specific data sources and analytical methods
- The deep dive is the factual foundation for all advisory work — valuations, M&A recommendations, and strategic advice
- If you cannot construct a comprehensive deep dive, you are not yet ready for the advisory work that follows
{#s8-23}

## Practice Exercise 1.1: Protocol Deep Dive {#practice-exercise-1-1-protocol-deep-dive}

::: note {#s9-1} Exercise Overview
| Attribute | Detail |
|-----------|--------|
| Type | Individual research project |
| Estimated Time | 8-12 hours |
| Deliverable | Written analysis (15+ pages) |
| Data Sources | Dune Analytics, DefiLlama, Token Terminal, governance forums, GitHub |
:::

### Assignment {#s9-2}

Select **one** of the following protocols and prepare a complete protocol deep dive using the 7-section template from [Section 2.4](/path/decentralized-investment-banking/financial-analysis/2-4-the-protocol-deep-dive): {#s9-3}

#### Aave {#s9-4}

**Category:** Lending Protocol {#s9-5}

**Why this choice:** Aave is one of the largest and most established DeFi lending protocols. It has rich on-chain data, active governance, and complex tokenomics (including the Safety Module). Excellent for demonstrating income statement construction and competitive analysis against Compound and newer lending protocols. {#s9-6}

#### Compound {#s9-7}

**Category:** Lending Protocol {#s9-8}

**Why this choice:** Compound pioneered the lending protocol model and the governance token distribution concept. Interesting for its trajectory — once dominant, now facing competitive pressure. Good for analyzing market share trends and governance evolution. {#s9-9}

#### Curve Finance {#s9-10}

**Category:** DEX (Stablecoin-focused) {#s9-11}

**Why this choice:** Curve has one of the most complex tokenomics systems in DeFi (veCRV, gauge weights, bribing). Excellent for demonstrating advanced tokenomics analysis and governance mechanism design. The "Curve Wars" provide rich material for competitive analysis. {#s9-12}

#### GMX {#s9-13}

**Category:** Perpetual DEX {#s9-14}

**Why this choice:** GMX represents the newer generation of DeFi protocols with a different fee distribution model (directly to stakers). Good for analyzing novel revenue sharing mechanisms and comparing DEX subtypes (spot vs. perpetual). {#s9-15}

### Requirements {#s9-16}

Your analysis should follow the 7-section template and include: {#s9-17}

#### Section 1: Protocol Overview {#s9-18}

- Clear description of core functionality and economic mechanism
- Founding history and team assessment
- Current development stage and roadmap
{#s9-19}

#### Section 2: Smart Contract Architecture {#s9-20}

- High-level architecture diagram or description
- Key contracts identified with their functions
- Upgradeability assessment
- Audit history summary
{#s9-21}

#### Section 3: Tokenomics {#s9-22}

- Complete supply schedule with vesting timeline
- Token utility breakdown
- Holder distribution analysis (top holders, Gini estimate)
- Price history with key events annotated
{#s9-23}

#### Section 4: Financial Analysis {#s9-24}

- **Constructed income statement** (trailing twelve months)
- **Balance sheet** with treasury composition (with and without native token holdings)
- **Cash flow analysis** with runway calculation
- Key financial metrics with trend data
{#s9-25}

#### Section 5: Governance Analysis {#s9-26}

- Governance mechanism description
- Participation rate data
- Summary of 3-5 key governance decisions and outcomes
- Governance risk assessment
{#s9-27}

#### Section 6: Competitive Analysis {#s9-28}

- Market definition and sizing
- Competitor comparison table (at least 3 competitors)
- Market share data with trend
- Competitive moat assessment
{#s9-29}

#### Section 7: Risk Assessment {#s9-30}

- At least one risk identified in each category (smart contract, regulatory, market, governance, operational)
- Qualitative severity and likelihood assessment for each
{#s9-31}

### Evaluation Criteria {#s9-32}

::: reveal {#s9-33} What makes a strong submission?
**Data rigor:** Claims are backed by specific on-chain data, not generalizations. Revenue figures come from Dune or DefiLlama queries you can reference. Treasury composition is verified against actual wallet addresses.

**Analytical depth:** The financial statements are constructed, not copied from a dashboard. The competitive analysis goes beyond listing competitors to assess competitive dynamics and positioning.

**Professional quality:** The analysis reads like a professional investment banking memo — clear structure, precise language, transparent methodology, honest about limitations and unknowns.

**Original insight:** The best submissions identify something non-obvious — a governance risk others have missed, a revenue trend that changes the valuation thesis, a competitive dynamic that isn't captured in market share data alone.
:::

::: reveal {#s9-34} Common pitfalls to avoid
- Reporting TVL without discussing its limitations
- Using gross protocol revenue instead of net when calculating valuations
- Ignoring token-based compensation as a real expense
- Treating the governance forum as ground truth without cross-referencing on-chain data
- Writing promotional copy instead of objective analysis
- Failing to quantify — every financial claim should have a number behind it
:::

::: key {#s9-35} Key Point
This exercise establishes the foundational analytical skills applied throughout the remainder of this handbook. If you cannot construct a comprehensive protocol deep dive, the valuation, M&A, and advisory work in later Parts will be built on shaky ground. Take this exercise seriously.
:::

## Review Questions {#review-questions}

Test your understanding of the financial analysis frameworks from Chapter 2. Try each question before expanding the guidance. {#s10-1}

### Question 1 {#s10-2}

::: discuss {#s10-3}
A DAO's treasury holds $50 million in stablecoins, $200 million in native tokens (at market price), and $30 million in ETH. Monthly operational expenses are $4 million.

Calculate the DAO's runway under:
- **(a)** Full liquidity assumption
- **(b)** Native tokens illiquid
- **(c)** Native tokens with a 60% liquidity discount
:::

::: reveal {#s10-4} Reveal Full Solution
**Scenario A — Full Liquidity:**

```text
Liquid assets = $50M + $200M + $30M = $280M
Runway = $280M / $4M = 70 months (5.8 years)
```

**Scenario B — Native Tokens Illiquid:**

```text
Liquid assets = $50M + $30M = $80M
Runway = $80M / $4M = 20 months (1.7 years)
```

**Scenario C — 60% Liquidity Discount on Native Tokens:**

```text
Discounted native tokens = $200M × (1 - 0.60) = $80M
Liquid assets = $50M + $80M + $30M = $160M
Runway = $160M / $4M = 40 months (3.3 years)
```

**Analytical takeaway:** The three scenarios span from 20 to 70 months — a massive range demonstrating why the treatment of native token holdings is critical. Scenario C (40 months) is likely the most realistic, placing the DAO in a healthy but not unlimited position.
:::

### Question 2 {#s10-5}

::: discuss {#s10-6}
Construct an income statement for a lending protocol given the following data:
- Active loans: $500M
- Average interest rate: 8%
- Protocol take rate: 15%
- Monthly contributor compensation: $2M
- Monthly grants: $500K
- Monthly infrastructure costs: $200K

Is the protocol self-sustaining?
:::

::: reveal {#s10-7} Reveal Hint
Calculate revenue first:

```text
Gross interest → Protocol share → Annual revenue
```

Then annualize expenses and compare.
:::

::: reveal {#s10-8} Reveal Full Solution
**Revenue:**
- Gross interest: $500M × 8% = $40M
- Protocol revenue: $40M × 15% = **$6M per year**

**Expenses:**
- Contributor compensation: $2M × 12 = $24M
- Grants: $500K × 12 = $6M
- Infrastructure: $200K × 12 = $2.4M
- **Total: $32.4M per year**

**Operating Income: $6M - $32.4M = -$26.4M**

**The protocol is NOT self-sustaining.** It burns $26.4M annually and needs to fund this gap from its treasury.

To break even, the protocol would need ~$2.7B in active loans at current rates and take rate ($2.7B × 8% × 15% = $32.4M).
:::

### Question 3 {#s10-9}

::: discuss {#s10-10}
Explain why Total Value Locked (TVL) is an imperfect measure of protocol success. Provide at least four specific limitations and suggest superior metrics.
:::

::: reveal {#s10-11} Reveal Answer Guidance
**Limitations:**
1. **Recursive inflation** — deposit-borrow-redeposit loops inflate TVL artificially
2. **Mercenary capital** — incentive-driven TVL leaves when rewards end
3. **Cross-protocol double-counting** — same dollar appears in multiple protocols
4. **Composition-blind** — doesn't distinguish between stablecoins and volatile assets
5. **Revenue-agnostic** — $10B TVL generating $0 in protocol revenue has no IB value

**Superior metrics:**
- **Protocol Revenue** (actual economic output)
- **Revenue / TVL** (capital efficiency)
- **Daily Active Users** (demand-side health)
- **Market Share** (competitive positioning)
- **Governance Participation** (community health)
- **Developer Activity** (innovation capacity)

The strongest analysis combines TVL with these metrics rather than discarding it entirely — TVL has informational value, just not on its own.
:::

### Question 4 {#s10-12}

::: discuss {#s10-13}
You are analyzing the balance sheet of a protocol DAO. The treasury contains:
- 500M native tokens (market price: $2 each = $1B notional)
- $20M in USDC
- $15M in ETH
- Vesting obligations: 100M tokens over 3 years
- Annual operating commitments: $10M

Construct a simplified balance sheet. Should you include the native tokens? At what discount?
:::

::: reveal {#s10-14} Reveal Answer Guidance
**Present the balance sheet in two versions:**

**Version 1 — Including Native Tokens (65% liquidity discount)**

| Line Item | Amount |
|-----------|--------|
| Native tokens (500M × $2 × 35%) | $350M |
| USDC | $20M |
| ETH | $15M |
| **Total Assets** | **$385M** |
| Vesting obligations (100M × $2 × 35%) | $70M |
| Operating commitments (1 year) | $10M |
| **Total Liabilities** | **$80M** |
| **Net Position** | **$305M** |

**Version 2 — Excluding Native Tokens**

| Line Item | Amount |
|-----------|--------|
| USDC | $20M |
| ETH | $15M |
| **Total Assets** | **$35M** |
| Operating commitments (1 year) | $10M |
| **Total Liabilities** | **$10M** |
| **Net Position** | **$25M** |

The difference ($305M vs. $25M) is the treasury paradox. The 65% discount reflects the reality that selling a significant portion of the native token treasury would destroy its value. The exact discount depends on token liquidity depth, market conditions, and selling timeframe.
:::

### Question 5 {#s10-15}

::: discuss {#s10-16}
Describe the seven sections of a protocol deep dive and explain why each is essential for investment banking advisory.
:::

::: reveal {#s10-17} Reveal Answer Guidance
1. **Protocol Overview** — Establishes what you're analyzing. Without understanding the core mechanism, no further analysis is meaningful.

2. **Smart Contract Architecture** — Reveals upgradeability risk, governance control surfaces, and technical debt. A protocol that can be upgraded by a 2-of-3 multi-sig has different risk than one governed by token voting with timelock.

3. **Tokenomics** — Determines who benefits economically, what dilution lies ahead, and how governance power is distributed. Central to valuation.

4. **Financial Analysis** — The quantitative core: revenue, expenses, runway, profitability. Without this, advisory is opinion, not analysis.

5. **Governance Analysis** — In DAO IB, the client is the governance process. Understanding how decisions are made, who participates, and what can go wrong is essential.

6. **Competitive Analysis** — Every strategic recommendation depends on understanding the competitive landscape. Is the moat growing or eroding?

7. **Risk Assessment** — No advisory is complete without honest risk identification. The banker who ignores risks fails their fiduciary duty.

**Why all seven are essential:** Each section can veto or transform the conclusions of the others. A protocol with excellent financials but critical smart contract vulnerabilities is not investable. A dominant market position means nothing if governance is captured.
:::

### Question 6 {#s10-18}

::: discuss {#s10-19}
You are a DAO investment banker asked to advise on a fee switch proposal. The protocol generates $300 million in annual fees for liquidity providers. A 10% fee switch would redirect $30 million annually to the DAO treasury. What analysis would you perform?
:::

::: reveal {#s10-20} Reveal Answer Guidance
A comprehensive advisory would analyze:

**1. Competitive Impact**
- Model LP retention under 5%, 10%, 15%, 20% fee switch levels
- Assess the protocol's competitive moat (would LPs actually leave?)
- Compare to competitors' fee structures

**2. Revenue & Valuation Impact**
- Model treasury revenue under the fee switch
- Calculate implied P/E and P/S ratios vs. comparables
- Build a DCF incorporating the new revenue stream
- Quantify value creation for token holders vs. value transfer from LPs

**3. Regulatory Risk**
- Does revenue distribution strengthen the "security" classification argument?
- Howey test analysis in context of fee distribution
- Jurisdictional exposure assessment

**4. Strategic Timing**
- Is market share growing or declining?
- Competitive intensity trends?
- Better to implement during dominance or vulnerability?

**5. Implementation Design**
- Treasury allocation vs. direct distribution to holders (buyback/burn/staking)?
- Gradual phase-in vs. immediate?
- Governance safeguards for adjustment/reversion?

**6. Stakeholder Communication**
- How to present to governance community
- How to address LP concerns transparently
- Framing as long-term value creation vs. extraction
:::

::: ship {#ship}
Write the protocol deep dive from Practice Exercise 1.1 - all seven sections, with an income statement, a balance sheet with and without the native token, and the runway. Every financial claim has a number and a source behind it.
:::

::: explain
- Which of your revenue figures is gross and which is net? Who receives the difference?
- What happens to the runway you calculated if the native token cannot be sold?
- Which number in your analysis are you least sure of, and what would settle it?
:::

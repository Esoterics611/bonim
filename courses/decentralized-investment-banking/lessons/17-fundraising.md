---
id: fundraising
course: decentralized-investment-banking
n: 17
week: 17
title: Fundraising Execution
locale: en
minutes: 50
status: draft
book: true
sources:
  - vanguard-academy/english-book/part-5-capital-raising/chapter-17-fundraising-execution/README.md
  - vanguard-academy/english-book/part-5-capital-raising/chapter-17-fundraising-execution/17.1-capital-raising-process.md
  - vanguard-academy/english-book/part-5-capital-raising/chapter-17-fundraising-execution/17.2-capital-markets-advisory.md
  - vanguard-academy/english-book/part-5-capital-raising/review-questions.md
---

## Chapter 17 Overview {#chapter-17-overview}

The capital raising process for a DAO follows a structured sequence that adapts the traditional fundraising roadshow to the decentralized context. Where a conventional IPO roadshow involves management teams presenting to institutional investors behind closed doors, a DAO capital raise must navigate governance pre-approval, on-chain transparency, and pseudonymous core teams -- all while maintaining the professional rigor that institutional investors expect. {#s1-1}

### Chapter Overview {#s1-2}

This chapter provides the complete fundraising execution framework for DAO investment bankers:
- **The four-phase capital raising process** -- a structured 12-18 week timeline from strategic preparation through governance approval and transaction execution
- **Strategic preparation** -- capital needs assessment, instrument selection, term sheet drafting, and governance pre-approval
- **Investor engagement** -- target list construction, investment memoranda, roadshow management, and DAO-specific differences from traditional processes
- **Negotiation and structuring** -- lead investor negotiations, allocation management, final documentation
- **Governance approval and execution** -- final proposals, community voting, smart contract execution, and post-close communication
- **Ongoing capital markets advisory** -- market intelligence, investor feedback synthesis, capital structure optimization, and strategic financing advisory
- **Benchmarking and competitive intelligence** -- maintaining transaction databases and benchmarking across key dimensions
{#s1-3}

### Key Concepts {#s1-4}

::: note {#s1-5} The DAO Capital Raising Timeline
Unlike traditional fundraising, a DAO capital raise includes overlapping phases that account for governance process requirements. The typical timeline runs 12-18 weeks, with phases running in parallel during transition periods:

```
Phase 1 (Weeks 1-4):   Strategic Preparation
Phase 2 (Weeks 4-10):  Investor Engagement
Phase 3 (Weeks 8-14):  Negotiation & Structuring
Phase 4 (Weeks 12-18): Governance Approval & Execution
```
:::

::: note {#s1-6} Governance Pre-Approval Is Non-Negotiable
Securing governance pre-approval before approaching investors is critical. It prevents the embarrassment and legal risk of negotiating a deal that governance subsequently rejects. It also demonstrates to investors that the DAO can execute decisions, reducing governance risk perception.
:::

### Sections {#s1-7}

1. **[17.1 The Capital Raising Process](/path/decentralized-investment-banking/fundraising/17-1-the-capital-raising-process)** -- The four-phase structured sequence from strategic preparation through governance approval and transaction execution, including investor identification, negotiation, and smart contract settlement
2. **[17.2 Capital Markets Advisory](/path/decentralized-investment-banking/fundraising/17-2-capital-markets-advisory)** -- Ongoing advisory services including market intelligence, investor feedback, capital structure optimization, strategic financing advisory, and competitive benchmarking
{#s1-8}

### Learning Objectives {#s1-9}

By the end of this chapter, you should be able to:
- Map the four-phase capital raising process and its 12-18 week timeline
- Conduct a capital needs assessment with specific use-of-proceeds statements
- Select optimal capital raising instruments with comparative analysis
- Draft preliminary term sheets covering all material terms
- Navigate governance pre-approval through temperature checks and formal proposals
- Build a tiered investor target list (Tier 1, 2, 3) with strategic rationale
- Prepare a comprehensive investment memorandum for institutional investors
- Manage the investor roadshow process with DAO-specific adaptations
- Negotiate lead investor terms and manage round allocation
- Execute a governance proposal for capital raise approval
- Provide ongoing capital markets advisory including benchmarking and market intelligence
- Maintain a competitive intelligence database of DAO capital raising transactions
{#s1-10}

**Time to Complete:** 3-4 hours
**Difficulty:** Advanced
**Prerequisites:** Chapter 15 (Treasury Management), Chapter 16 (Capital Raising Strategies), Parts I-IV completion {#s1-11}

## 17.1 The Capital Raising Process {#17-1-the-capital-raising-process}

The capital raising process for a DAO follows a structured sequence that adapts the traditional fundraising roadshow to the decentralized context. While the core mechanics -- identifying capital needs, engaging investors, negotiating terms, and closing -- remain familiar, each phase must account for governance requirements, on-chain transparency, and the unique dynamics of pseudonymous teams and token-based instruments. {#s2-1}

::: note {#s2-2} Learning Objectives
After completing this section, you will be able to:
- Map the four-phase capital raising timeline across a 12-18 week process
- Conduct a capital needs assessment with specific use-of-proceeds statements
- Select optimal instruments and prepare preliminary term sheets
- Navigate governance pre-approval before approaching investors
- Build a tiered investor target list and prepare an investment memorandum
- Manage the DAO roadshow and adapt for decentralized context
- Negotiate lead investor terms and manage allocation in oversubscribed rounds
- Execute governance proposals, smart contract settlement, and post-close communication
:::

### Capital Raising Timeline Overview {#s2-3}

The four phases overlap during transition periods, reflecting the parallel workstreams required for a DAO capital raise: {#s2-4}

```text {#s2-5}
Week:  1    2    3    4    5    6    7    8    9   10   11   12   13   14   15   16   17   18
       |============ Phase 1 ============|
                      |==================== Phase 2 ====================|
                                              |==================== Phase 3 ====================|
                                                                    |=============== Phase 4 ===============|

Phase 1: Strategic Preparation    (Weeks 1-4)
Phase 2: Investor Engagement      (Weeks 4-10)
Phase 3: Negotiation & Structuring (Weeks 8-14)
Phase 4: Governance Approval & Execution (Weeks 12-18)
```

| Phase | Timeline | Key Activities | Key Deliverables |
|-------|----------|----------------|------------------|
| **1. Strategic Preparation** | Weeks 1-4 | Capital needs assessment, instrument selection, term sheet drafting, governance pre-approval | Use-of-proceeds statement, comparative instrument analysis, preliminary term sheet, governance authorization |
| **2. Investor Engagement** | Weeks 4-10 | Investor identification, investment memorandum, outreach, roadshow | Tiered target list, investment memorandum, 20-40 investor meetings |
| **3. Negotiation & Structuring** | Weeks 8-14 | Lead investor negotiation, allocation management, legal documentation | Final term sheet, investment agreements, lock-up agreements |
| **4. Governance Approval & Execution** | Weeks 12-18 | Final governance proposal, community discussion, voting, smart contract execution | Governance proposal, transaction execution, post-close report |
{#s2-6}

### 17.1.1 Phase 1: Strategic Preparation (Weeks 1-4) {#s2-7}

Strategic preparation establishes the foundation for the entire capital raise. Insufficient preparation at this stage creates compounding problems in later phases -- vague use-of-proceeds statements weaken governance proposals and investor engagement, while poor instrument selection leads to suboptimal terms. {#s2-8}

#### Capital Needs Assessment {#s2-9}

Quantify the capital required and articulate the use of proceeds with specificity. {#s2-10}

::: note {#s2-11} Avoid Vague Use-of-Proceeds Statements
Vague statements like "general treasury purposes" weaken the governance proposal and investor engagement. Investors and governance participants require specificity to evaluate the capital raise.
:::

**Weak vs. Strong Use-of-Proceeds Comparison:** {#s2-12}

| Approach | Example Statement | Impact |
|----------|-------------------|--------|
| **Weak** | "$30 million for general treasury purposes" | Erodes governance confidence, raises investor concerns about financial discipline |
| **Strong** | "$15M for 18 months of operating expenses, $5M for protocol-owned liquidity deployment, $10M for ecosystem grants" | Demonstrates financial discipline, enables accountability |
{#s2-13}

#### Instrument Selection {#s2-14}

Based on the capital needs assessment, market conditions, and the DAO's specific circumstances, select the optimal capital raising instrument. The instruments covered in Chapter 16 -- OTC token sales, protocol bonds, convertible notes, revenue sharing agreements, or hybrid structures -- each carry distinct trade-offs. {#s2-15}

::: key {#s2-16} Best Practice: Present Options, Not Mandates
The investment banker should present 2-3 instrument options with comparative analysis across three dimensions:
- **Cost of capital** -- discount rates, coupon rates, return multiples
- **Dilution impact** -- immediate vs. deferred, magnitude
- **Structural complexity** -- documentation requirements, smart contract needs, governance burden
:::

#### Term Sheet Preparation {#s2-17}

Draft preliminary term sheets for the selected instrument. The term sheet should include all material terms: {#s2-18}

| Term Category | Key Elements |
|---------------|-------------|
| **Economic Terms** | Size, pricing methodology, discount to VWAP |
| **Lock-up / Vesting** | Duration, cliff periods, linear vs. milestone-based |
| **Governance Rights** | Voting power, delegate seats, proposal rights |
| **Covenants** | Financial covenants, reporting requirements, treasury management restrictions |
| **Special Provisions** | Anti-dilution, most-favored-nation, information rights |
{#s2-19}

#### Governance Pre-Approval {#s2-20}

Before approaching investors, the investment banker should secure governance authorization for the capital raise. This typically involves a two-step governance process: {#s2-21}

**Step 1: Temperature Check (Non-Binding)**
- Post a governance forum discussion outlining the capital raise rationale
- Gauge community sentiment and address concerns
- Signal: non-binding governance vote or snapshot poll
{#s2-22}

**Step 2: Formal Authorization Proposal**
- Submit a formal proposal authorizing the core team or treasury committee to execute a capital raise within defined parameters
- Parameters include: maximum size, minimum price, maximum dilution, acceptable instrument types
{#s2-23}

::: warn {#s2-24} Critical: Pre-Approval Before Investor Outreach
Securing governance pre-approval before approaching investors is critical for two reasons:

1. **Execution risk** -- It prevents the embarrassment and legal risk of negotiating a deal that governance subsequently rejects
2. **Investor confidence** -- It demonstrates to investors that the DAO can execute decisions, reducing governance risk perception

Never approach investors without governance authorization in hand.
:::

### 17.1.2 Phase 2: Investor Engagement (Weeks 4-10) {#s2-25}

With governance authorization secured and materials prepared, Phase 2 shifts to identifying, engaging, and presenting to potential investors. {#s2-26}

#### Investor Identification {#s2-27}

Build a target list of 20-50 potential investors, categorized by strategic value and commitment capacity: {#s2-28}

| Tier | Profile | Examples | Typical Commitment | Role |
|------|---------|----------|-------------------|------|
| **Tier 1: Lead Investors** | Large, reputable funds capable of anchoring the round | a16z crypto, Paradigm, Polychain, Dragonfly, Framework Ventures, Pantera Capital | $5M+ | Anchor the round, negotiate terms on behalf of all investors, provide credibility signal |
| **Tier 2: Strategic Investors** | Funds or entities with strategic value beyond capital | Exchange venture arms (Coinbase Ventures, Binance Labs), protocol-affiliated funds (Uniswap Ventures), industry-specific funds | $1-5M | Strategic partnerships, ecosystem access, exchange relationships |
| **Tier 3: Financial Investors** | Smaller funds and family offices interested in the space | Crypto-native family offices, smaller VC funds, angel syndicates | $250K-1M | Fill remaining allocation, diversify investor base |
{#s2-29}

#### Investment Memorandum {#s2-30}

Prepare a comprehensive investment memorandum covering the following sections: {#s2-31}

::: note {#s2-32} Investment Memorandum Structure
1. **Protocol Overview and Competitive Positioning** -- What the protocol does, market position, defensibility
2. **Financial Performance and Projections** -- Historical revenue, expenses, growth metrics, forward projections
3. **Tokenomics and Value Accrual Analysis** -- Token supply dynamics, value capture mechanisms, staking economics
4. **Governance Structure and Health Assessment** -- Voter participation, proposal activity, delegate quality
5. **Treasury Status and Use of Proceeds** -- Current treasury composition, runway, specific capital deployment plan
6. **Risk Factors** -- Smart contract risk, regulatory risk, competitive risk, governance risk
7. **Transaction Terms** -- Instrument structure, pricing, lock-up, governance rights
:::

#### Investor Outreach and Roadshow {#s2-33}

The investment banker conducts outreach to target investors, arranging meetings across a structured process: {#s2-34}

| Meeting Type | Purpose | Duration | Typical Count |
|-------------|---------|----------|---------------|
| **Introductory Call** | High-level pitch, gauge interest | 30 minutes | 30-40 |
| **Detailed Presentation** | Full investment memorandum walkthrough, Q&A | 60-90 minutes | 15-25 |
| **Follow-Up / Due Diligence** | Deep-dive on specific areas, term discussion | 45-60 minutes | 8-15 |
{#s2-35}

The roadshow typically spans 3-6 weeks and involves 20-40 meetings total. {#s2-36}

#### DAO-Specific Roadshow Differences {#s2-37}

::: note {#s2-38} Key Differences from a Traditional IPO Roadshow
DAO fundraising roadshows differ from traditional processes in several important ways:

- **Pseudonymous teams** -- Core team members may present under pseudonyms, requiring investors to evaluate reputation through on-chain history and contributions rather than personal credentials
- **On-chain due diligence** -- Investor due diligence focuses heavily on smart contract security audits, governance health metrics, and on-chain performance data
- **Transparent verification** -- The transparency of on-chain data means investors can independently verify many claims (revenue, TVL, user activity), reducing information asymmetry but also eliminating the ability to selectively present data
- **Governance uncertainty** -- Governance approval requirements add uncertainty to the timeline, as investors know the deal requires a community vote even after terms are agreed
:::

### 17.1.3 Phase 3: Negotiation and Structuring (Weeks 8-14) {#s2-39}

Phase 3 overlaps with the later stages of investor engagement as interested parties move from diligence to term negotiation. {#s2-40}

#### Lead Investor Negotiation {#s2-41}

The lead investor typically serves a dual role:
1. **Negotiates terms on behalf of the round** -- Other investors generally accept the terms negotiated by the lead
2. **Commits to the largest allocation** -- The lead's commitment signals confidence and anchors the round
{#s2-42}

The lead investor negotiation establishes the final pricing, lock-up terms, governance rights, and any special provisions that will apply to all round participants. {#s2-43}

#### Allocation Management {#s2-44}

If the round is oversubscribed, the investment banker must manage allocation decisions. Factors for allocation priority: {#s2-45}

| Priority Factor | Rationale |
|----------------|-----------|
| **Strategic value** | Investors who bring partnerships, ecosystem access, or technical expertise beyond capital |
| **Commitment to lock-up terms** | Investors willing to accept longer lock-ups demonstrate long-term alignment |
| **Governance participation commitment** | Investors who commit to active governance participation (delegate roles, voting) |
| **Reputation and track record** | Established investors with strong portfolios provide credibility to the round |
| **Relationship strength** | Existing investors or long-term ecosystem participants who have demonstrated commitment |
{#s2-46}

::: key {#s2-47} Oversubscription Is a Signal, Not a Problem
An oversubscribed round provides the investment banker with leverage to optimize the investor base for strategic value, not just capital. Use oversubscription to select investors who will contribute to the protocol's long-term success beyond their financial commitment.
:::

#### Final Term Sheet {#s2-48}

Negotiate and finalize the term sheet with all participating investors. The final term sheet should reflect any adjustments from the lead investor negotiation and incorporate feedback from due diligence discussions. {#s2-49}

#### Legal Documentation {#s2-50}

The closing documentation package typically includes: {#s2-51}

| Document | Purpose |
|----------|---------|
| **Investment Agreement** | Master agreement between investor and DAO's legal entity (foundation, LLC), with governance authorization referenced |
| **Token Purchase Agreement** | Specific terms for token delivery, pricing, and settlement mechanics |
| **Lock-up Agreement** | Vesting schedule, cliff periods, transfer restrictions, early unlock conditions |
| **Side Letters** | Investor-specific provisions (information rights, board observer seats, co-investment rights) |
{#s2-52}

All agreements are executed between the investor and the DAO's legal entity (foundation or LLC), with the governance authorization referenced as the DAO's approval mechanism. {#s2-53}

### 17.1.4 Phase 4: Governance Approval and Execution (Weeks 12-18) {#s2-54}

The final phase brings the negotiated transaction back to governance for formal approval and executes the settlement. {#s2-55}

#### Final Governance Proposal {#s2-56}

The governance proposal for final approval should include: {#s2-57}

::: note {#s2-58} Final Governance Proposal Components
1. **Complete transaction terms** -- All material terms as negotiated
2. **Investor list** -- If the DAO's culture supports disclosure of investor identities
3. **Use of proceeds** -- Detailed capital deployment plan with milestones
4. **Investment banker's fairness analysis** -- Independent assessment that the terms are fair to the DAO and its token holders
5. **Risk assessment** -- Dilution impact, market impact analysis, governance implications
:::

#### Community Discussion and Voting {#s2-59}

The standard governance process applies: {#s2-60}

| Stage | Duration | Activities |
|-------|----------|-----------|
| **Forum Discussion** | 5-7 days | Community questions, delegate analysis, investment banker responses |
| **Formal Vote** | 3-7 days | On-chain or snapshot vote with defined quorum and approval thresholds |
{#s2-61}

The investment banker plays an active role during this phase: participating in community calls, responding to forum questions, and providing additional analysis as requested by delegates. {#s2-62}

#### Transaction Execution {#s2-63}

Upon governance approval, the transaction executes through smart contracts: {#s2-64}

```text {#s2-65}
Transaction Flow:
1. Smart contracts deployed with lock-up/vesting parameters
2. Investors send stablecoin payment to designated contract/multisig
3. Tokens transferred to vesting contracts (with lock-up enforcement)
4. Confirmation of receipt on both sides
5. Vesting begins per agreed schedule
```

#### Post-Close Communication {#s2-66}

After transaction completion, the investment banker prepares a transaction summary report:
- Confirmation of final terms (size, pricing, lock-up)
- Investor participation summary
- Treasury impact analysis (updated treasury composition, runway extension)
- Next steps for investor relations and reporting cadence
{#s2-67}

::: key {#s2-68} Best Practice: Transparent Post-Close Reporting
Comprehensive post-close communication builds trust with the community and sets expectations for ongoing investor relations. The summary report should be published to the governance forum and shared with all token holders.
:::

### Key Takeaways {#s2-69}

&#x2705; The DAO capital raising process follows four overlapping phases across a 12-18 week timeline: Strategic Preparation, Investor Engagement, Negotiation & Structuring, and Governance Approval & Execution {#s2-70}

&#x2705; Capital needs assessment requires specific use-of-proceeds statements -- vague language weakens governance proposals and investor confidence {#s2-71}

&#x2705; Governance pre-approval must be secured before approaching investors to prevent execution risk and demonstrate decision-making capability {#s2-72}

&#x2705; The investor target list should include 20-50 prospects tiered by strategic value: lead investors ($5M+), strategic investors, and financial investors {#s2-73}

&#x2705; DAO roadshows differ from traditional IPO roadshows due to pseudonymous teams, on-chain due diligence, transparent verification, and governance uncertainty {#s2-74}

&#x2705; Lead investors negotiate terms on behalf of the round and anchor with the largest commitment {#s2-75}

&#x2705; Oversubscribed rounds should be allocated based on strategic value, lock-up commitment, governance participation, reputation, and relationship strength {#s2-76}

&#x2705; Transaction execution uses smart contracts for token delivery with lock-up/vesting enforcement and stablecoin settlement {#s2-77}

&#x2705; Post-close communication with a comprehensive summary report builds community trust and establishes the investor relations cadence {#s2-78}

## 17.2 Capital Markets Advisory {#17-2-capital-markets-advisory}

Beyond discrete capital raising transactions, the investment banker provides ongoing capital markets advisory that helps the DAO maintain optimal capital structure, stay informed on market conditions, and prepare for future financing needs. The best investment bankers function as a continuous strategic resource -- anticipating needs before they become urgent rather than reacting to crises. {#s3-1}

::: note {#s3-2} Learning Objectives
After completing this section, you will be able to:
- Deliver ongoing market intelligence on investor appetite, prevailing multiples, and regulatory developments
- Synthesize investor feedback to help DAOs understand external perception
- Conduct periodic capital structure optimization reviews
- Advise on timing and structure of future capital raises based on market conditions
- Build and maintain a benchmarking database of DAO capital raising transactions
- Apply competitive intelligence across six key benchmarking dimensions
:::

### 17.2.1 Ongoing Capital Markets Advisory {#s3-3}

Ongoing advisory transforms the investment banker from a transactional service provider into a strategic partner. Four core advisory functions provide continuous value between capital raising events. {#s3-4}

#### Market Intelligence {#s3-5}

The investment banker provides regular updates on conditions that affect the DAO's capital markets positioning: {#s3-6}

| Intelligence Category | Content | Frequency |
|----------------------|---------|-----------|
| **Institutional Investor Appetite** | Which funds are actively deploying, sector preferences, check sizes, risk appetite shifts | Monthly |
| **Prevailing Multiples** | Current valuation multiples across protocol categories (DEX, lending, L2, infrastructure) | Monthly |
| **Comparable Transaction Terms** | Recent OTC sales, bond issuances, and other capital raises with term details | As they occur |
| **Regulatory Developments** | New guidance, enforcement actions, or legislative proposals affecting token capital raising | As they occur |
{#s3-7}

::: key {#s3-8} Best Practice: Structured Market Updates
Deliver market intelligence through a standardized monthly report with a consistent format. This allows governance participants and treasury committees to track trends over time rather than processing ad hoc updates. Include a "market conditions summary" with a clear recommendation on whether current conditions favor or disfavor capital raising activity.
:::

#### Investor Feedback {#s3-9}

The investment banker serves as a critical conduit between the institutional investor community and the DAO, synthesizing feedback across three dimensions: {#s3-10}

| Feedback Dimension | What It Reveals | How the DAO Can Respond |
|-------------------|-----------------|------------------------|
| **Protocol Performance** | How investors evaluate on-chain metrics, revenue growth, and competitive positioning | Prioritize metrics that investors track; address underperformance narratives |
| **Governance Health** | Investor perception of governance participation, decision quality, and execution speed | Improve governance reporting, increase transparency, streamline processes |
| **Market Positioning** | How the protocol is perceived relative to competitors in investor portfolios | Sharpen competitive narrative, highlight differentiation, address perception gaps |
{#s3-11}

::: note {#s3-12} Investor Feedback Is a Mirror, Not a Mandate
Investor feedback helps the DAO understand how it is perceived externally, but it should inform strategy rather than dictate it. DAOs that chase investor sentiment at the expense of community values risk alienating their core contributors and users. The investment banker should present feedback with context, distinguishing between actionable insights and noise.
:::

#### Capital Structure Optimization {#s3-13}

Periodic review of the DAO's capital structure ensures it remains appropriate as the protocol evolves and market conditions change: {#s3-14}

**Capital Structure Review Framework:** {#s3-15}

| Review Area | Key Questions | Optimization Actions |
|-------------|--------------|---------------------|
| **Token Supply Dynamics** | How are unlock schedules affecting circulating supply? Is inflation diluting value? | Adjust emission schedules, implement buyback programs, modify staking incentives |
| **Treasury Composition** | Is the treasury appropriately diversified? Is the operating reserve adequate? | Rebalance across the Three-Bucket Model, adjust stablecoin targets |
| **Debt/Equity Mix** | Has the protocol's credit quality improved enough to support debt instruments? | Evaluate bond issuance capacity, consider refinancing existing obligations |
| **Liquidity Position** | Is protocol-owned liquidity sufficient for token stability? | Deploy additional POL, adjust DEX liquidity incentives |
{#s3-16}

```text {#s3-17}
Capital Structure Review Cadence:
  Quarterly:  Treasury composition and runway assessment
  Semi-Annual: Full capital structure review with optimization recommendations
  Annual:     Comprehensive strategic financing plan for upcoming 12-month period
```

#### Strategic Financing Advisory {#s3-18}

Advising on the timing and structure of future capital raises requires anticipating needs before they become urgent: {#s3-19}

::: warn {#s3-20} Critical: Proactive vs. Reactive Capital Raising
DAOs that raise capital proactively -- during favorable market conditions with ample runway remaining -- preserve significantly more value than those forced to raise reactively during bear markets or liquidity crises. Reactive capital raising typically results in:
- **Wider discounts** (25-40% vs. 10-20% in favorable conditions)
- **Shorter lock-ups** demanded by investors (who have more leverage)
- **Weaker governance terms** (investors extract more concessions)
- **Rushed governance process** (increasing community backlash risk)

The best investment bankers anticipate capital needs 6-12 months in advance and recommend action during windows of strength.
:::

**Strategic Financing Advisory Deliverables:** {#s3-21}

| Deliverable | Content | When |
|-------------|---------|------|
| **Market Window Assessment** | Analysis of whether current conditions favor capital raising, with specific timing recommendations | Quarterly or when conditions shift materially |
| **Instrument Recommendation** | Updated analysis of optimal instrument type given current market conditions and protocol maturity | When conditions change or new instruments emerge |
| **Size and Pricing Guidance** | Recommended raise size and expected pricing based on current comparable transactions | Before any capital raise planning begins |
| **Investor Landscape Update** | Which investors are currently active, deploying capital, and interested in the DAO's sector | Quarterly |
{#s3-22}

### 17.2.2 Benchmarking and Competitive Intelligence {#s3-23}

A robust benchmarking practice is the foundation of informed capital markets advisory. The investment banker should maintain a comprehensive database of DAO capital raising transactions -- tracking terms, pricing, investor participation, and outcomes. {#s3-24}

#### Transaction Database {#s3-25}

The benchmarking database should capture every material DAO capital raising transaction with sufficient detail to enable meaningful comparison: {#s3-26}

::: note {#s3-27} Transaction Database Fields
For each recorded transaction, capture:
- **Protocol name and category** (DEX, lending, L2, infrastructure, etc.)
- **Transaction type** (OTC sale, bond, convertible note, revenue share)
- **Size** (USD value and token amount)
- **Pricing** (discount to VWAP, coupon rate, conversion terms)
- **Lock-up/vesting terms** (duration, cliff, schedule)
- **Governance rights granted** (if any)
- **Lead investor(s)** and other participants
- **Market conditions at time of close** (bull/bear, sector sentiment)
- **Post-transaction outcomes** (token price performance, governance participation)
:::

#### Benchmarking Dimensions {#s3-28}

The database enables benchmarking across six key dimensions that inform pricing, structuring, and investor engagement: {#s3-29}

#### 1. OTC Discount Levels {#s3-30}

| Protocol Quality Tier | 6-Month Lock-up | 12-Month Lock-up | 18-Month Lock-up | 24-Month Lock-up |
|----------------------|----------------|-----------------|-----------------|-----------------|
| **Blue-chip** (top protocols by TVL/revenue) | 5-10% | 8-15% | 12-20% | 15-25% |
| **Growth-stage** (established but scaling) | 10-18% | 15-22% | 18-28% | 22-32% |
| **Early-stage** (pre-product-market fit) | 15-25% | 20-30% | 25-35% | 30-40% |
{#s3-31}

#### 2. Bond Coupon Rates {#s3-32}

| Protocol Credit Quality | Coupon Range | Key Determinants |
|------------------------|-------------|------------------|
| **Investment-grade** (Aave, Lido, MakerDAO-tier) | 8-15% | Strong revenue, diversified treasury, governance maturity |
| **Growth-stage** | 15-25% | Growing but variable revenue, moderate treasury |
| **Speculative** | 25%+ or not viable | Insufficient revenue for debt service |
{#s3-33}

#### 3. Convertible Note Terms {#s3-34}

| Parameter | Typical Range | Notes |
|-----------|--------------|-------|
| **Valuation caps** | 20-40% discount to current FDV | Protects investor from overpaying at conversion |
| **Discount rates** | 15-30% | Applied at conversion event |
| **Maturity** | 12-36 months | Longer maturities for earlier-stage protocols |
| **Conversion triggers** | Governance vote, TGE, time-based | Should be clearly defined and measurable |
{#s3-35}

#### 4. Revenue Sharing Multiples {#s3-36}

| Protocol Type | Return Multiple | Typical Duration |
|--------------|----------------|-----------------|
| **High-revenue DeFi** (DEX, lending) | 2-3x | 2-4 years |
| **Moderate-revenue** (infrastructure, middleware) | 3-4x | 3-5 years |
| **Early-revenue** (emerging protocols) | 4-5x | 4-6 years |
{#s3-37}

#### 5. Round Sizes as Percentage of FDV {#s3-38}

```text {#s3-39}
Typical Round Size Benchmarks:
  Blue-chip protocols:   0.5-2% of FDV
  Growth-stage:          2-5% of FDV
  Early-stage:           5-15% of FDV

Exceeding these ranges signals potential over-dilution and may
face governance resistance or investor concerns about cap table quality.
```

#### 6. Investor Participation Patterns {#s3-40}

| Pattern | Intelligence Value |
|---------|-------------------|
| **Most active investors** | Which funds are deploying most frequently in the sector |
| **Typical check sizes** | Expected commitment ranges by fund |
| **Preferred deal terms** | Lock-up preferences, governance participation requirements |
| **Sector preferences** | Which protocol categories each fund favors |
| **Co-investment patterns** | Which funds frequently invest together (syndicate networks) |
{#s3-41}

::: key {#s3-42} Best Practice: Update the Database Continuously
The benchmarking database is only valuable if it reflects current market conditions. Update it with every new transaction that becomes public (many DAO capital raises are disclosed through governance proposals). Cross-reference on-chain data with governance forum disclosures to capture the most complete picture of each transaction.
:::

### Key Takeaways {#s3-43}

&#x2705; Ongoing capital markets advisory transforms the investment banker from a transactional service provider into a strategic partner, providing continuous value between capital raising events {#s3-44}

&#x2705; Four core advisory functions drive ongoing value: market intelligence, investor feedback synthesis, capital structure optimization, and strategic financing advisory {#s3-45}

&#x2705; Market intelligence should be delivered through standardized monthly reports covering investor appetite, prevailing multiples, comparable transactions, and regulatory developments {#s3-46}

&#x2705; Investor feedback helps the DAO understand external perception but should inform strategy rather than dictate it {#s3-47}

&#x2705; Capital structure reviews should occur quarterly (treasury composition), semi-annually (full review), and annually (strategic financing plan) {#s3-48}

&#x2705; Proactive capital raising during favorable conditions preserves significantly more value than reactive raises during crises {#s3-49}

&#x2705; The benchmarking database should capture every material DAO capital raising transaction across six dimensions: OTC discounts, bond coupons, convertible note terms, revenue sharing multiples, round sizes as percentage of FDV, and investor participation patterns {#s3-50}

&#x2705; Continuous database maintenance ensures advisory recommendations reflect current market conditions rather than stale data {#s3-51}

## Practice Exercise 16.1 {#practice-exercise-16-1}

**You have received governance approval for a $20 million OTC token sale for a DAO with the following profile:**
- **Token price:** $5.00 (current market)
- **30-day VWAP:** $4.80
- **Total supply:** 500 million tokens
- **Circulating supply:** 250 million tokens
{#s4-1}

Design the complete capital raise execution including:
1. **One-page term sheet** — all material terms (price, discount, lock-up, vesting, governance rights, anti-dilution, minimum ticket size, closing conditions)
2. **Top 10 target investor list** — investor name/type, rationale for inclusion, estimated ticket size, strategic value beyond capital
3. **Token calculations at multiple discount levels:**
{#s4-2}

| Discount | Price per Token | Tokens Sold | % of Total Supply | % of Circulating | Capital Raised |
|----------|----------------|-------------|-------------------|-----------------|----------------|
| 10% | $4.32 | ? | ? | ? | $20,000,000 |
| 15% | $4.08 | ? | ? | ? | $20,000,000 |
| 20% | $3.84 | ? | ? | ? | $20,000,000 |
{#s4-3}

4. **Governance proposal draft** — full proposal text suitable for on-chain submission, including background, rationale, terms, risk factors, and voting parameters
5. **Post-close treasury impact analysis** — pro forma treasury balance sheet, updated runway calculation, dilution waterfall table
{#s4-4}

**Deliverable format:**
- Term sheet (one page, standard legal formatting)
- Investor pipeline table with scoring matrix
- Token economics sensitivity table (3 discount scenarios)
- Governance proposal (forum-ready markdown)
- Pro forma financial impact analysis
{#s4-5}

::: note {#s4-6} Pricing nuance
The term sheet should use the 30-day VWAP ($4.80), not the spot price ($5.00), as the reference price for discount calculations. VWAP-based pricing is industry standard because it smooths short-term volatility and provides a more defensible reference point for governance approval.
:::

**Required token calculations (VWAP-based):** {#s4-7}

```text {#s4-8}
At 10% discount:  $4.80 x 0.90 = $4.32 → $20M / $4.32 = 4,629,630 tokens (0.93% of supply)
At 15% discount:  $4.80 x 0.85 = $4.08 → $20M / $4.08 = 4,901,961 tokens (0.98% of supply)
At 20% discount:  $4.80 x 0.80 = $3.84 → $20M / $3.84 = 5,208,333 tokens (1.04% of supply)
```

## Review Questions - Part V {#review-questions-part-v}

### Review Questions — Part V: Capital Raising for DAOs {#s5-1}

#### Question 1: Three-Bucket Treasury Allocation {#s5-2}

::: discuss {#s5-3}
**A DAO has a treasury of $30 million in stablecoins, $5 million in ETH, 500 million native tokens (at $2.00 each = $1 billion notional), and monthly operating expenses of $2.5 million. Apply the Three-Bucket Model to design the treasury allocation. How much should be in each bucket? What is the DAO's operational runway?**
:::

::: reveal {#s5-4} Expected answer
**Step 1 — Identify liquid (non-native) treasury assets:**

| Asset | Value | Notes |
|-------|-------|-------|
| Stablecoins (USDC/DAI) | $30,000,000 | Liquid, no market risk |
| ETH | $5,000,000 | Liquid, subject to market volatility |
| **Total non-native treasury** | **$35,000,000** | Excludes native tokens due to reflexivity risk |
| Native tokens | $1,000,000,000 notional | Excluded from allocation model — selling native tokens depresses price; cannot be relied upon for operating expenses |

{% hint style="warning" %}
**Critical concept:** Native tokens should never be counted as part of the liquid treasury for allocation purposes. Their notional value is reflexive — any significant sale would move the market against the DAO. Treasury planning must be based on non-native assets only.
{% endhint %}

**Step 2 — Three-Bucket Allocation:**

| Bucket | Purpose | Target Range | Recommended Allocation | Amount |
|--------|---------|-------------|----------------------|--------|
| **Operating Reserve** | Cover 12-24 months of operating expenses | 12-24 months x monthly burn | 18 months x $2.5M = $45M (target) | $30,000,000 (stablecoins) |
| **Strategic Reserve** | Partnerships, M&A, emergency liquidity | 15-30% of non-native treasury | 20% x $35M | $5,000,000 (ETH) |
| **Growth Portfolio** | Yield generation, DeFi deployments, diversification | Remainder of non-native treasury | $35M - $30M - $5M | $0 |

**Step 3 — Runway analysis:**

```
Stablecoins-only runway:
  $30,000,000 / $2,500,000 per month = 12 months

Total non-native runway:
  $35,000,000 / $2,500,000 per month = 14 months

Target runway (18-24 months):
  18 months x $2,500,000 = $45,000,000
  24 months x $2,500,000 = $60,000,000

Shortfall to 18-month target: $45M - $35M = $10,000,000
Shortfall to 24-month target: $60M - $35M = $25,000,000
```

**Step 4 — Assessment and recommendations:**

| Metric | Current | Target | Status |
|--------|---------|--------|--------|
| Operating runway (stablecoins) | 12 months | 18-24 months | Below target |
| Operating runway (total non-native) | 14 months | 18-24 months | Below target |
| Growth portfolio allocation | $0 (0%) | 10-30% of non-native | No capacity |
| Strategic reserve | $5M (14.3%) | 15-30% of non-native | At lower bound |

**Key finding:** The DAO has a 14-month runway on non-native assets, which falls below the recommended 18-24 month minimum. The entire non-native treasury is consumed by the Operating Reserve and Strategic Reserve, leaving zero capacity for the Growth Portfolio. The DAO should prioritize a capital raise of at least $10-25 million to reach the 18-24 month runway target and fund growth initiatives. Alternatively, the DAO should explore reducing its monthly burn rate or implementing revenue-generating strategies to extend runway.
:::

#### Question 2: Capital Raising Instrument Comparison {#s5-5}

::: discuss {#s5-6}
**Compare OTC token sales, protocol bonds, and convertible notes as capital raising instruments. For each, describe the optimal circumstances for its use, the cost to the DAO (dilution or interest), and the primary risk to the DAO.**
:::

::: reveal {#s5-7} Expected answer
| Dimension | OTC Token Sale | Protocol Bond | Convertible Note |
|-----------|---------------|---------------|-----------------|
| **Mechanism** | Direct sale of native tokens to investors at a negotiated discount to market price, with lock-up and vesting | DAO issues on-chain debt instrument paying fixed coupon in stablecoins or ETH, with principal repayment at maturity | Short-term debt that converts to tokens at a future pricing event (e.g., next round or TGE), typically at a discount |
| **Optimal circumstances** | DAO needs immediate capital; token has established market price and sufficient liquidity; DAO is willing to accept dilution | DAO has predictable revenue streams to service debt; wants to avoid dilution; strong credit fundamentals | Valuation is uncertain or contested; bridge financing needed between milestones; DAO wants to defer pricing to a future event |
| **Cost to DAO** | **Dilution:** Direct supply expansion; typically 2-10% of total supply sold at 10-25% discount to market | **Interest:** Fixed coupon of 8-15% annually; no dilution unless the DAO defaults | **Hybrid:** Discount of 15-25% on future conversion price; dilution occurs at conversion but amount is uncertain until the conversion event |
| **Primary risk to DAO** | Token price decline after sale erodes investor confidence; cliff unlock events create sell pressure; large discounts set unfavorable precedent for future raises | Debt service obligation in bear markets when revenue may decline; covenant violations can trigger accelerated repayment; creates senior claims on treasury | Conversion at unfavorable terms if token price drops; valuation cap may lock in low FDV; uncertainty of final dilution makes treasury planning difficult |
| **Investor profile** | Crypto-native funds, VCs, strategic partners seeking governance influence and token upside | Yield-seeking investors, DeFi treasuries, credit-focused funds | Early-stage investors willing to accept pricing uncertainty for discount protection |
| **Complexity** | Low — standard term sheet, governance vote, escrow execution | Medium — requires coupon payment infrastructure, covenant monitoring, sinking fund | Medium — requires conversion mechanics, cap/discount negotiation, trigger event definition |
| **Time to close** | 2-6 weeks | 4-8 weeks | 2-4 weeks |

**Decision framework:**

```
IF revenue is predictable AND dilution must be avoided:
    → Protocol Bond

IF token has established market price AND immediate capital needed:
    → OTC Token Sale

IF valuation is uncertain OR bridge financing needed:
    → Convertible Note

IF large raise needed (>$50M):
    → Consider combining instruments (e.g., OTC + Bond tranche)
```
:::

#### Question 3: OTC Token Sale Calculation {#s5-8}

::: discuss {#s5-9}
**A DAO proposes to sell 30 million tokens (3% of total supply) through an OTC sale at a 15% discount to the 30-day VWAP of $4.00 per token, with a 12-month lock-up and 6-month vesting thereafter. Calculate the total capital raised, the effective price per token, and the dilution to existing holders. Evaluate whether the terms are fair to existing token holders.**
:::

::: reveal {#s5-10} Expected answer
**Step 1 — Price calculation:**

```
30-day VWAP:           $4.00
Discount:              15%
Effective price:       $4.00 x (1 - 0.15) = $4.00 x 0.85 = $3.40 per token
```

**Step 2 — Capital raised:**

```
Tokens sold:           30,000,000
Price per token:       $3.40
Total capital raised:  30,000,000 x $3.40 = $102,000,000
```

**Step 3 — Dilution analysis:**

| Metric | Before Sale | After Sale |
|--------|------------|------------|
| Total supply | 1,000,000,000 | 1,000,000,000 (no new minting — sold from treasury or authorized supply) |
| Circulating supply (est.) | ~500,000,000 | ~500,000,000 (tokens locked for 12 months) |
| Allocated supply increase | — | +30,000,000 tokens |
| Dilution to existing holders | — | 30M / 1.03B = **~2.91%** |
| Effective FDV at sale price | $4.00 x 1B = $4.0B | $3.40 x 1B = $3.4B (at sale price) |
| Post-sale treasury increase | — | +$102,000,000 in stablecoins |

{% hint style="info" %}
**Note on dilution calculation:** If the tokens are sold from existing treasury allocation (already minted), dilution is measured as the increase in non-DAO-controlled supply relative to total supply. If new tokens are minted, total supply increases. The calculation above assumes tokens are sold from an existing treasury or reserve allocation, so total supply remains at 1 billion but the effective circulating supply increases by 3% upon full unlock.
{% endhint %}

**Step 4 — Fairness evaluation:**

| Factor | Assessment | Fair? |
|--------|-----------|-------|
| **Discount (15%)** | Within standard range of 10-25% for OTC sales; reasonable given 18-month total illiquidity period | Yes |
| **Lock-up (12 months)** | Strong protection — investors cannot sell for a full year, aligning incentives with long-term value creation | Yes |
| **Vesting (6 months post-lock)** | Linear vesting over 6 months after the 12-month lock prevents cliff dump events; 18 months total to full liquidity | Yes |
| **Size (3% of supply)** | Moderate dilution; below the 5% threshold that typically raises concern | Yes |
| **Capital raised ($102M)** | Substantial treasury addition that strengthens operational runway | Yes |
| **Discount vs. lock-up trade-off** | 15% discount for 18 months of illiquidity is reasonable; investors bear significant opportunity cost and market risk | Yes |

**Overall evaluation:** The terms are **fair to existing token holders.** The 15% discount is reasonable compensation for 18 months of total illiquidity (12-month lock + 6-month vest). The 3% dilution is moderate, and the $102 million raised significantly strengthens the DAO's treasury position. The key protection for existing holders is the lock-up structure, which prevents immediate selling pressure and aligns investor incentives with protocol growth.

**Potential improvements:**
- Consider adding performance-based unlock milestones tied to protocol KPIs
- Include anti-dilution provisions if the DAO conducts another raise at a lower implied FDV within 12 months
- Add governance participation requirements during the lock-up period
:::

#### Question 4: Governance Report Template Design {#s5-11}

::: discuss {#s5-12}
**Design a quarterly governance report template for a lending protocol DAO. List all sections that should be included and explain why each section is important for governance transparency and investor confidence.**
:::

::: reveal {#s5-13} Expected answer
**Quarterly Governance Report — Template Structure:**

| # | Section | Key Contents | Why It Matters |
|---|---------|-------------|----------------|
| 1 | **Executive Summary** | Key metrics dashboard: TVL, revenue, expenses, runway, governance participation rate, major decisions | Provides at-a-glance status for time-constrained stakeholders; serves as the "front page" that determines whether readers engage further |
| 2 | **Financial Statements** | Treasury balance sheet (assets by type, liabilities, net position), income statement (revenue, expenses, net burn), cash flow statement | Core financial transparency — allows token holders to assess the DAO's economic health; mirrors TradFi reporting standards for institutional comfort |
| 3 | **Treasury Composition** | Breakdown by asset class (stablecoins, ETH/BTC, native tokens, DeFi positions), concentration risk analysis, changes from prior quarter | Reveals risk exposure; concentrated positions or excessive native token reliance are red flags for sophisticated investors |
| 4 | **Revenue Analysis** | Revenue by source (lending fees, liquidation penalties, interest spread), quarter-over-quarter growth, revenue per unit of TVL | Demonstrates business model sustainability; revenue diversification reduces existential risk from any single source |
| 5 | **Expense Report** | Contributor compensation, infrastructure costs, audit fees, grants, marketing, legal — categorized as essential vs. discretionary | Accountability for spending; allows governance participants to evaluate cost efficiency and identify potential waste |
| 6 | **Operational Runway** | Current runway in months (non-native assets / monthly burn), scenario analysis (base/bear/bull), path to sustainability | Most critical forward-looking metric — runway below 12 months should trigger immediate treasury action |
| 7 | **Risk Management** | Smart contract risk exposure, counterparty risk, oracle dependencies, insurance coverage, recent audit results, active bug bounty stats | Lending protocols face unique systemic risks; transparent risk reporting builds confidence and identifies vulnerabilities before they become exploits |
| 8 | **Governance Activity** | Proposals submitted/passed/rejected, voter participation rates, delegation stats, quorum achievement rates, contentious votes summary | Measures governance health; declining participation may indicate voter apathy or centralization concerns |
| 9 | **Protocol Performance** | TVL trends, utilization rates by market, liquidation volumes, bad debt incurred, new markets added, integration partnerships | Core product metrics — allows assessment of protocol competitiveness and product-market fit |
| 10 | **Strategic Initiatives** | Progress updates on approved roadmap items, new proposals in discussion, partnership pipeline, competitive landscape changes | Forward-looking context; shows the DAO is actively executing strategy, not merely maintaining status quo |
| 11 | **Contributor Update** | Team size changes, key hires/departures, contributor vesting status, organizational structure updates | People are the DAO's most important asset; unexpected departures or team instability are material risks |
| 12 | **Regulatory and Legal** | Jurisdictional developments affecting the protocol, legal entity updates, compliance actions taken, upcoming regulatory milestones | Proactive regulatory transparency reduces surprise risk; institutional investors require this for their own compliance |
| 13 | **Outlook and Guidance** | Next quarter priorities, expected treasury needs, upcoming governance votes, risk factors to monitor | Sets expectations and provides accountability benchmarks for the next reporting period |

{% hint style="info" %}
**Best practice:** Publish the governance report on-chain (IPFS with governance forum link) within 30 days of quarter-end. Include a recorded community call walkthrough and a dedicated Q&A period. Make the raw data available in a public dashboard for independent verification.
{% endhint %}

**Why comprehensive reporting matters for a lending protocol specifically:**
- Lending protocols hold user deposits, creating fiduciary-like obligations for transparency
- Bad debt events can cascade across DeFi — clear risk reporting helps the ecosystem, not just the DAO
- Institutional depositors (other DAO treasuries, funds) require standardized reporting before allocating capital
- Regulatory scrutiny is increasing — proactive reporting demonstrates good faith and operational maturity
:::

#### Question 5: Emergency Treasury Withdrawal Authority {#s5-14}

::: discuss {#s5-15}
**A DAO treasury manager discovers that 25% of the growth portfolio is deployed in a single DeFi protocol that has just disclosed a potential vulnerability. The protocol has not been exploited yet, but the treasury manager believes immediate withdrawal is warranted. Under the treasury governance framework described in this chapter, does the treasury manager have the authority to withdraw? What process should they follow?**
:::

::: reveal {#s5-16} Expected answer
**Authority analysis: YES — the treasury committee has emergency authority to withdraw funds from compromised or at-risk protocols without a full governance vote.**

**Justification:**

| Principle | Application |
|-----------|-------------|
| **Fiduciary duty** | The treasury committee has a fiduciary obligation to protect DAO assets; waiting for a multi-day governance vote while a vulnerability is disclosed would be a breach of that duty |
| **Emergency powers** | The treasury governance framework grants the treasury committee (or designated multi-sig signers) emergency authority for protective actions — specifically withdrawals from protocols with disclosed vulnerabilities, active exploits, or sudden liquidity crises |
| **Scope limitation** | Emergency authority covers **protective withdrawals only** — it does not extend to redeployment into new protocols, which requires standard governance approval |

**Process the treasury manager should follow:**

| Step | Timeframe | Action | Details |
|------|-----------|--------|---------|
| 1 | **Immediate** (T+0) | Assess severity | Evaluate the vulnerability disclosure: is it theoretical, confirmed, or actively exploited? What is the exposure amount? |
| 2 | **Immediate** (T+0 to T+2h) | Execute emergency withdrawal | Initiate withdrawal from the affected protocol using the emergency multi-sig process (e.g., 2-of-3 treasury committee signers) |
| 3 | **Within 24 hours** | Notify governance | Post a public governance forum notification explaining: the vulnerability, the exposure, the action taken, and the current status of withdrawn funds |
| 4 | **Within 48 hours** | Secure withdrawn assets | Park withdrawn assets in the Operating Reserve bucket (stablecoins) or a battle-tested protocol (e.g., Aave, Compound) pending governance direction |
| 5 | **Within 7 days** | Present post-action report | Deliver a formal report to governance covering: timeline of events, decision rationale, funds recovered, any losses incurred, and recommendations for future risk limits |
| 6 | **Within 14 days** | Governance ratification vote | Submit the emergency action for retroactive ratification by governance; include updated risk management policies if needed |

{% hint style="warning" %}
**Key distinction:** Emergency authority is for **withdrawal only** (reducing risk), never for **deployment** (taking new risk). The treasury manager can pull funds out of danger but cannot unilaterally deploy them into a new protocol. Redeployment requires standard governance approval.
{% endhint %}

**Risk management improvements to recommend after the incident:**

1. **Concentration limits:** No single protocol should hold more than 15-20% of the growth portfolio (this allocation was at 25%, already in violation of best practices)
2. **Protocol risk scoring:** Implement a standardized risk scoring framework for all DeFi deployments (audit quality, TVL stability, track record, insurance coverage)
3. **Monitoring alerts:** Establish automated monitoring for governance disclosures, audit findings, and anomalous on-chain activity across all deployed protocols
4. **Insurance coverage:** Evaluate DeFi insurance protocols (Nexus Mutual, Unslashed) for tail-risk protection on significant treasury deployments
:::

#### Question 6: Institutional Capital Raise Structure Design {#s5-17}

::: discuss {#s5-18}
**You are advising a DAO on its first institutional capital raise. The DAO needs $25 million and has 1 billion tokens outstanding with an FDV of $300 million. Design three alternative capital raising structures (OTC sale, bond, convertible note), calculate the key terms for each (price/coupon, dilution, cost of capital), and recommend the optimal structure with supporting analysis.**
:::

::: reveal {#s5-19} Expected answer
**Baseline metrics:**

```
Token price (current):       $300M FDV / 1B tokens = $0.30 per token
Capital needed:              $25,000,000
Total supply:                1,000,000,000 tokens
```

**Structure 1: OTC Token Sale**

| Term | Value | Calculation |
|------|-------|-------------|
| Discount to market | 15% | Standard range for 12-18 month lockup |
| Sale price per token | $0.255 | $0.30 x (1 - 0.15) = $0.255 |
| Tokens sold | 98,039,216 | $25,000,000 / $0.255 |
| % of total supply | ~9.80% | 98.04M / 1B |
| Dilution to existing holders | ~8.93% | 98.04M / (1B + 98.04M) if minted; or 98.04M / 1B = 9.80% if from treasury |
| Lock-up | 12 months | Standard institutional terms |
| Vesting | 6 months linear post-lock | Prevents cliff dump |
| Cost of capital | 15% discount + opportunity cost | One-time dilution event |

**Structure 2: Protocol Bond**

| Term | Value | Calculation |
|------|-------|-------------|
| Principal | $25,000,000 | Face value of bond issuance |
| Coupon rate | 10-12% annually | Market rate for DAO credit; assume 11% |
| Annual interest expense | $2,750,000 | $25M x 11% |
| Maturity | 2 years | Standard DAO bond term |
| Total interest paid | $5,500,000 | $2.75M x 2 years |
| Total cost of capital | $5,500,000 (22% of principal) | Over 2-year life |
| Dilution | 0% | Debt instrument, no token issuance |
| Collateral requirement | 150-200% over-collateralization | Likely in native tokens or stablecoins |
| Revenue coverage ratio | Revenue / Debt service > 2x | DAO must demonstrate sufficient cash flow |

**Structure 3: Convertible Note**

| Term | Value | Calculation |
|------|-------|-------------|
| Principal | $25,000,000 | Note face value |
| Interest rate | 5-8% annually | Lower than bond due to equity upside; assume 6% |
| Conversion discount | 20% | Discount to FDV at next qualifying event |
| Valuation cap | $300,000,000 | Current FDV as cap |
| Conversion price (at cap) | $0.24 | $300M cap / 1B tokens x (1 - 0.20) = $0.24 |
| Tokens on conversion (at cap) | 104,166,667 | $25M / $0.24 |
| Maximum dilution | ~10.42% | If conversion at cap with full discount |
| Maturity (if no conversion) | 18 months | Must be repaid or converted |
| Annual interest expense | $1,500,000 | $25M x 6% |

**Comparative analysis:**

| Factor | OTC Sale | Protocol Bond | Convertible Note |
|--------|---------|---------------|-----------------|
| **Immediate dilution** | ~9.80% | 0% | 0% (deferred) |
| **Maximum dilution** | 9.80% (fixed) | 0% | ~10.42% (variable) |
| **Cash outflow** | None | $2.75M/year | $1.5M/year (pre-conversion) |
| **Complexity** | Low | Medium | Medium |
| **Treasury impact** | +$25M stablecoins, one-time | +$25M now, -$2.75M/year, -$25M at maturity | +$25M now, -$1.5M/year until conversion |
| **Bear market risk** | Low (no ongoing obligations) | High (must service debt regardless of market) | Medium (conversion may not trigger; repayment risk) |
| **Investor appetite** | High (direct token exposure) | Moderate (yield-focused only) | High (downside protection + upside) |
| **Speed to close** | 2-4 weeks | 4-8 weeks | 2-4 weeks |

**Recommendation: OTC Token Sale** (with specific conditions)

**Rationale:**

1. **No ongoing cash obligation:** The DAO avoids committing $2.75M/year (bond) or $1.5M/year (note) from operating cash flow. For a DAO raising its first institutional round, preserving cash flow is paramount.

2. **Certainty of dilution:** The 9.80% dilution is fixed and known at close. The convertible note creates dilution uncertainty (range of 0-10.42%), complicating treasury planning.

3. **Simplicity:** First-time institutional raises benefit from simple structures. OTC sales require standard legal documentation, a governance vote, and escrow execution — minimal infrastructure.

4. **Investor alignment:** Token-based compensation aligns investor incentives with long-term protocol success. Bond investors are incentivized to extract yield, not grow the protocol.

5. **No default risk:** Bond default would be reputationally catastrophic for a first-time issuer. OTC sales carry no default risk.

**Recommended OTC terms:**

```
Tokens:          ~98M tokens (9.8% of supply)
Price:           $0.255 (15% discount to $0.30)
Lock-up:         12 months
Vesting:         6 months linear post-lock
Governance:      Voting rights active during lock-up
Minimum ticket:  $2,000,000 (limit to ~12 investors max)
```

{% hint style="info" %}
**When to choose differently:** If the DAO has strong, predictable revenue (>$5M/year) and wants to avoid any dilution, the protocol bond becomes attractive. If valuation is contentious or the DAO expects a significant FDV increase within 12 months, the convertible note allows deferring the pricing decision.
{% endhint %}
:::

### Practice Exercise 15.1: Treasury Strategy {#s5-20}

**Design a 12-month treasury strategy for a DAO with the following profile:**
- **Native tokens:** 200 million tokens at $3.00 = $600 million notional
- **Stablecoins:** $15 million USDC
- **ETH holdings:** $8 million
- **Monthly burn:** $2.5 million
- **Monthly revenue:** $1.5 million (growing 10% quarter-over-quarter)
- **Existing debt:** None
{#s5-21}

Your strategy should include:
1. **Three-Bucket allocation** — assign all non-native assets to the Operating Reserve, Strategic Reserve, and Growth Portfolio with specific dollar amounts and justification
2. **Diversification plan** — how and when to diversify the treasury over 12 months (native token sales, revenue accumulation, yield strategies)
3. **Yield optimization** — specific protocols and strategies for the Growth Portfolio with expected APY, risk rating, and concentration limits
4. **Risk management framework** — concentration limits, drawdown triggers, rebalancing schedule, and emergency procedures
5. **Capital raising plan (if needed)** — evaluate whether a raise is required, recommend structure and timing, calculate minimum viable raise amount
{#s5-22}

**Present your strategy as a "Treasury Management Proposal" suitable for a governance vote.** {#s5-23}

**Deliverable format:**
- Executive summary with key metrics dashboard
- Current state assessment (strengths, weaknesses, risks)
- Three-Bucket allocation table with justification
- 12-month cash flow projection (monthly, three scenarios: base/bull/bear)
- Yield strategy specification with protocol-level detail
- Risk management policy document
- Capital raise recommendation (if applicable) with term sheet
- Implementation timeline with governance milestones
{#s5-24}

::: note {#s5-25} Evaluation Criteria
Your treasury strategy will be assessed on: mathematical consistency (do the cash flows balance?), risk-adjusted yield optimization (not just highest APY), operational feasibility (can the DAO actually execute this?), and governance clarity (would token holders understand and approve this proposal?).
:::

**Key calculations to include:** {#s5-26}

```text {#s5-27}
Net monthly burn:       $2,500,000 - $1,500,000 = $1,000,000 net
Current runway (gross): ($15M + $8M) / $2.5M = 9.2 months
Current runway (net):   ($15M + $8M) / $1.0M = 23 months
Revenue growth path:    Q1: $1.5M/mo → Q2: $1.65M/mo → Q3: $1.82M/mo → Q4: $2.0M/mo
Breakeven estimate:     ~Month 10-12 (when revenue ≥ expenses)
```

### Practice Exercise 16.1: Capital Raise Execution {#s5-28}

**You have received governance approval for a $20 million OTC token sale for a DAO with the following profile:**
- **Token price:** $5.00 (current market)
- **30-day VWAP:** $4.80
- **Total supply:** 500 million tokens
- **Circulating supply:** 250 million tokens
{#s5-29}

Design the complete capital raise execution including:
1. **One-page term sheet** — all material terms (price, discount, lock-up, vesting, governance rights, anti-dilution, minimum ticket size, closing conditions)
2. **Top 10 target investor list** — investor name/type, rationale for inclusion, estimated ticket size, strategic value beyond capital
3. **Token calculations at multiple discount levels:**
{#s5-30}

| Discount | Price per Token | Tokens Sold | % of Total Supply | % of Circulating | Capital Raised |
|----------|----------------|-------------|-------------------|-----------------|----------------|
| 10% | $4.32 | ? | ? | ? | $20,000,000 |
| 15% | $4.08 | ? | ? | ? | $20,000,000 |
| 20% | $3.84 | ? | ? | ? | $20,000,000 |
{#s5-31}

4. **Governance proposal draft** — full proposal text suitable for on-chain submission, including background, rationale, terms, risk factors, and voting parameters
5. **Post-close treasury impact analysis** — pro forma treasury balance sheet, updated runway calculation, dilution waterfall table
{#s5-32}

**Deliverable format:**
- Term sheet (one page, standard legal formatting)
- Investor pipeline table with scoring matrix
- Token economics sensitivity table (3 discount scenarios)
- Governance proposal (forum-ready markdown)
- Pro forma financial impact analysis
{#s5-33}

::: note {#s5-34} Pricing nuance
The term sheet should use the 30-day VWAP ($4.80), not the spot price ($5.00), as the reference price for discount calculations. VWAP-based pricing is industry standard because it smooths short-term volatility and provides a more defensible reference point for governance approval.
:::

**Required token calculations (VWAP-based):** {#s5-35}

```text {#s5-36}
At 10% discount:  $4.80 x 0.90 = $4.32 → $20M / $4.32 = 4,629,630 tokens (0.93% of supply)
At 15% discount:  $4.80 x 0.85 = $4.08 → $20M / $4.08 = 4,901,961 tokens (0.98% of supply)
At 20% discount:  $4.80 x 0.80 = $3.84 → $20M / $3.84 = 5,208,333 tokens (1.04% of supply)
```

### Self-Assessment Rubric {#s5-37}

#### Mastery Level Indicators {#s5-38}

**Beginner (1-2):**
- Can explain the purpose of the Three-Bucket Model for treasury allocation
- Understands the difference between OTC sales, bonds, and convertible notes at a high level
- Knows why native tokens should be excluded from liquid treasury calculations
- Can identify the basic components of a governance report
{#s5-39}

**Intermediate (3-4):**
- Designs treasury allocations using the Three-Bucket Model with specific dollar amounts
- Calculates OTC sale terms including discount pricing, token amounts, and dilution
- Compares capital raising instruments with trade-offs and optimal use cases
- Designs quarterly governance report templates with appropriate sections
- Understands emergency withdrawal authority and the governance process for treasury actions
{#s5-40}

**Advanced (5-6):**
- Builds complete 12-month treasury strategies with cash flow projections under multiple scenarios
- Designs capital raise structures with full term sheets and investor targeting
- Calculates cost of capital across OTC, bond, and convertible note structures
- Constructs risk management frameworks with concentration limits and rebalancing triggers
- Evaluates fairness of OTC terms from the perspective of existing token holders
- Structures emergency treasury procedures within governance frameworks
{#s5-41}

**Expert (7-8):**
- Advises DAOs on live capital raises with institutional investors
- Designs novel treasury structures combining multiple instruments
- Builds dynamic treasury models that adjust allocation based on market conditions and runway projections
- Structures capital raises that optimize for cost of capital, dilution, and strategic value simultaneously
- Publishes treasury analysis that influences DAO governance decisions and industry best practices
{#s5-42}

#### Assessment Questions {#s5-43}

After completing Part V, you should be able to answer:
1. **Can you explain the Three-Bucket Model and why native tokens are excluded from the allocation?** (Beginner)
2. **Can you calculate an OTC sale price, capital raised, and dilution from a term sheet?** (Intermediate)
3. **Can you compare OTC sales, bonds, and convertible notes with specific trade-offs?** (Intermediate)
4. **Can you design a quarterly governance report template for a specific protocol type?** (Intermediate)
5. **Can you determine when emergency treasury authority applies and outline the required process?** (Intermediate)
6. **Can you design a complete 12-month treasury strategy with cash flow projections?** (Advanced)
7. **Can you structure a capital raise with multiple alternatives and a supported recommendation?** (Advanced)
8. **Can you advise on live institutional capital raise execution across multiple instrument types?** (Expert)
{#s5-44}

#### End of Part V: Capital Raising for DAOs {#s5-45}

## Self-Assessment Rubric {#self-assessment-rubric}

### Mastery Level Indicators {#s6-1}

**Beginner (1-2):**
- Can explain the purpose of the Three-Bucket Model for treasury allocation
- Understands the difference between OTC sales, bonds, and convertible notes at a high level
- Knows why native tokens should be excluded from liquid treasury calculations
- Can identify the basic components of a governance report
{#s6-2}

**Intermediate (3-4):**
- Designs treasury allocations using the Three-Bucket Model with specific dollar amounts
- Calculates OTC sale terms including discount pricing, token amounts, and dilution
- Compares capital raising instruments with trade-offs and optimal use cases
- Designs quarterly governance report templates with appropriate sections
- Understands emergency withdrawal authority and the governance process for treasury actions
{#s6-3}

**Advanced (5-6):**
- Builds complete 12-month treasury strategies with cash flow projections under multiple scenarios
- Designs capital raise structures with full term sheets and investor targeting
- Calculates cost of capital across OTC, bond, and convertible note structures
- Constructs risk management frameworks with concentration limits and rebalancing triggers
- Evaluates fairness of OTC terms from the perspective of existing token holders
- Structures emergency treasury procedures within governance frameworks
{#s6-4}

**Expert (7-8):**
- Advises DAOs on live capital raises with institutional investors
- Designs novel treasury structures combining multiple instruments
- Builds dynamic treasury models that adjust allocation based on market conditions and runway projections
- Structures capital raises that optimize for cost of capital, dilution, and strategic value simultaneously
- Publishes treasury analysis that influences DAO governance decisions and industry best practices
{#s6-5}

### Assessment Questions {#s6-6}

After completing Part V, you should be able to answer:
1. **Can you explain the Three-Bucket Model and why native tokens are excluded from the allocation?** (Beginner)
2. **Can you calculate an OTC sale price, capital raised, and dilution from a term sheet?** (Intermediate)
3. **Can you compare OTC sales, bonds, and convertible notes with specific trade-offs?** (Intermediate)
4. **Can you design a quarterly governance report template for a specific protocol type?** (Intermediate)
5. **Can you determine when emergency treasury authority applies and outline the required process?** (Intermediate)
6. **Can you design a complete 12-month treasury strategy with cash flow projections?** (Advanced)
7. **Can you structure a capital raise with multiple alternatives and a supported recommendation?** (Advanced)
8. **Can you advise on live institutional capital raise execution across multiple instrument types?** (Expert)
{#s6-7}

#### End of Part V: Capital Raising for DAOs {#s6-8}

::: ship {#ship}
Write the capital raise from Practice Exercise 16.1, ready to execute.
:::

::: explain
- Can you structure a capital raise with multiple alternatives and a supported recommendation?
- Can you determine when emergency treasury authority applies and outline the required process?
:::

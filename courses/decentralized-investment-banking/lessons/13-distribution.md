---
id: distribution
course: decentralized-investment-banking
n: 13
week: 13
title: Distribution Strategy and Execution
locale: en
minutes: 10
status: draft
book: true
sources:
  - vanguard-academy/english-book/part-4-token-generation/chapter-13-distribution/README.md
  - vanguard-academy/english-book/part-4-token-generation/chapter-13-distribution/13.1-airdrop-design.md
  - vanguard-academy/english-book/part-4-token-generation/chapter-13-distribution/13.2-mining-private-sales.md
---

## Chapter 13 Overview {#chapter-13-overview}

Distribution strategy determines how tokens reach their intended holders — through airdrops, liquidity mining, and private sales. A well-designed distribution simultaneously rewards early users, creates broad ownership, generates awareness, and establishes market liquidity. {#s1-1}

### Chapter Overview {#s1-2}

This chapter covers the three distribution channels:
- **Airdrop design** — eligibility criteria, distribution formulas, anti-Sybil measures, and a complete case study
- **Liquidity mining** — program design, phased rewards, and mercenary capital mitigation
- **Private sales** — seed, strategic, and pre-TGE round structuring
{#s1-3}

### Key Concepts {#s1-4}

::: note {#s1-5} The Distribution Principle
The most effective token distributions reward genuine protocol usage rather than capital investment. This principle, established in the 2020-2021 airdrop era, remains the foundation of modern distribution strategy.
:::

### Sections {#s1-6}

1. **[13.1 Airdrop Design and Execution](/path/decentralized-investment-banking/distribution/13-1-airdrop-design-and-execution)** — Strategy framework, LendDAO case study, and operational execution
2. **[13.2 Liquidity Mining and Private Sales](/path/decentralized-investment-banking/distribution/13-2-liquidity-mining-and-private-sales)** — Program design, mercenary capital, and investor round structuring
{#s1-7}

### Learning Objectives {#s1-8}

By the end of this chapter, you should be able to:
- Design an airdrop with eligibility criteria, tiered distribution, and Sybil defense
- Calculate expected distribution metrics (average allocation, Gini coefficient)
- Design a phased liquidity mining program with diminishing rewards
- Identify and mitigate mercenary capital risks
- Structure private investor rounds with appropriate valuations and vesting
{#s1-9}

**Time to Complete:** 3-4 hours
**Difficulty:** Advanced
**Prerequisites:** Chapter 12 (Tokenomics Design) {#s1-10}

## 13.1 Airdrop Design and Execution {#13-1-airdrop-design-and-execution}

The airdrop is the primary mechanism for achieving broad initial token distribution. A well-designed airdrop simultaneously rewards early users, creates broad ownership, generates awareness, and establishes initial market liquidity. {#s2-1}

::: note {#s2-2} Learning Objectives
After completing this section, you will be able to:
- Design eligibility criteria that balance rewarding genuine users with practical constraints
- Select and combine distribution formula components (base, tier, duration, value)
- Implement anti-Sybil measures to prevent multi-wallet gaming
- Plan operational execution including snapshot, claims, and deadlines
:::

### 13.1.1 Airdrop Strategy Framework {#s2-3}

#### Eligibility Criteria {#s2-4}

The criteria must balance rewarding genuine users with practical implementation: {#s2-5}

| Criteria Type | What It Targets | Risk |
|--------------|----------------|------|
| **Activity-based** | Users with minimum transactions, deposits, or engagement duration | May exclude new users |
| **Value-based** | Users who contributed minimum TVL, volume, or fees | Creates wealth bias |
| **Loyalty-based** | Users active through adverse conditions (bear markets) | Small eligible pool |
| **Cross-ecosystem** | Users of related protocols or ecosystems | May include non-genuine participants |
{#s2-6}

**Recommended approach:** Combine multiple criteria types to create a holistic eligibility framework that captures different dimensions of genuine engagement. {#s2-7}

#### Anti-Sybil Measures {#s2-8}

Regardless of criteria, Sybil detection is essential:
- **Minimum transaction thresholds** — flag wallets with only small, gas-minimizing transactions
- **Behavioral analysis** — cluster wallets transacting identically in timing and pattern
- **Gitcoin Passport** or similar identity solutions — score reflecting unique human likelihood
- **Graph analysis** — on-chain transaction patterns identifying related wallets
{#s2-9}

#### Distribution Formula {#s2-10}

| Component | Description | Effect |
|-----------|-------------|--------|
| **Flat (base)** | Same amount to every eligible wallet | Maximally egalitarian |
| **Tiered** | Grouped by engagement level; higher tiers get more | Rewards commitment |
| **Proportional** | Proportional to a metric (fees paid, TVL) | Rewards economic contribution |
| **Hybrid (recommended)** | Base + tier + proportional with caps | Broad distribution while rewarding top users |
{#s2-11}

**Recommended formula structure:** {#s2-12}

```text {#s2-13}
Base allocation:       X tokens per eligible address (ensures breadth)
Engagement multiplier: 1.5-3x based on usage intensity tier
Duration bonus:        Y tokens per month of pre-TGE activity
Value bonus:           Z tokens proportional to fees paid (capped to prevent whale domination)
```

### 13.1.2 Case Study: Designing an Airdrop for "LendDAO" {#s2-14}

**Protocol context:** Operating 18 months, preparing for TGE. {#s2-15}

| Parameter | Value |
|-----------|-------|
| Total supply | 1 billion LEND |
| Airdrop allocation | 8% (80 million LEND) |
| Total unique users | 45,000 wallets |
| Likely Sybil wallets | 5,000 (flagged by Gitcoin Passport + behavioral analysis) |
| **Eligible after filtering** | **40,000 wallets** |
{#s2-16}

#### User Segmentation {#s2-17}

| Tier | Criteria | Wallets |
|------|----------|---------|
| **Tier 1 — Whale Users** | >$100K deposited, >12 months active | 500 |
| **Tier 2 — Power Users** | $10K-$100K deposited, >6 months active | 3,000 |
| **Tier 3 — Regular Users** | $1K-$10K deposited, >3 months active | 12,000 |
| **Tier 4 — Casual Users** | <$1K deposited or <3 months active | 24,500 |
{#s2-18}

#### Distribution Calculation {#s2-19}

**Base allocation:** 500 LEND per eligible address {#s2-20}

```text {#s2-21}
40,000 x 500 = 20M LEND (25% of airdrop)
```

**Tier multiplier:** (Tier 1: 8x, Tier 2: 4x, Tier 3: 2x, Tier 4: 1x base) {#s2-22}

```text {#s2-23}
Tier 1: 500 x 8 = 4,000 LEND x 500 wallets  =  2.00M LEND
Tier 2: 500 x 4 = 2,000 LEND x 3,000 wallets =  6.00M LEND
Tier 3: 500 x 2 = 1,000 LEND x 12,000 wallets = 12.00M LEND
Tier 4: 500 x 1 = 500 LEND x 24,500 wallets   = 12.25M LEND
                                          Total:  32.25M LEND
```

**Duration bonus:** 100 LEND per active month, capped at 1,800 (18 months) {#s2-24}

```text {#s2-25}
Estimated total: ~15M LEND
```

**Value bonus:** Proportional to fees paid, capped at 10,000 LEND per wallet {#s2-26}

```text {#s2-27}
Estimated total: ~12.75M LEND
```

#### Total: 20M + 32.25M + 15M + 12.75M = 80M LEND {#s2-28}

#### Distribution Analysis {#s2-29}

| Metric | Value |
|--------|-------|
| Average airdrop per wallet | 2,000 LEND |
| Tier 1 average | ~15,000 LEND (7.5x average) |
| Tier 4 average | ~1,000 LEND (0.5x average) |
| Gini coefficient | ~0.45 (moderate inequality reflecting genuine usage differences) |
{#s2-30}

::: key {#s2-31} This Distribution Achieves
- **Broad reach** — 40,000 recipients
- **Proportional reward** — genuine engagement rewarded without extreme concentration
- **Sybil resistance** — filtered + capped bonuses
- **Market formation** — sufficient initial sell pressure for healthy price discovery
:::

### 13.1.3 Airdrop Operational Execution {#s2-32}

**Snapshot Timing:** Taken before any public announcement to prevent gaming. Best practice: retroactive snapshot (eligibility based on historical activity, announced only at TGE). {#s2-33}

**Claim Mechanism:** Purpose-built web interface. The claim contract must be audited; interface hosted on the official domain with clear security communications to prevent phishing. {#s2-34}

**Claim Deadline:** 90-180 days. Unclaimed tokens revert to treasury or are burned. {#s2-35}

**Tax Considerations:** In many jurisdictions, airdropped tokens constitute taxable income at receipt. Provide recipients with fair market value documentation at time of claim. {#s2-36}

### Key Takeaways {#s2-37}

- Combine multiple eligibility criteria types for holistic genuine-user targeting
- Anti-Sybil measures (behavioral analysis, Gitcoin Passport, graph analysis) are non-negotiable
- Hybrid distribution formula (base + tier + duration + capped value) achieves breadth and proportionality
- Target a Gini coefficient of 0.3-0.5 for the airdrop distribution (moderate inequality)
- Retroactive snapshot prevents gaming; claim deadlines prevent perpetual token float
- The LendDAO case study provides a replicable template for airdrop design
{#s2-38}

## 13.2 Liquidity Mining and Private Sales {#13-2-liquidity-mining-and-private-sales}

Liquidity mining provides the ongoing distribution that complements the one-time airdrop. Private sales fund protocol development and attract strategic partners before the TGE. Together with the airdrop, these three channels form the complete distribution strategy. {#s3-1}

::: note {#s3-2} Learning Objectives
After completing this section, you will be able to:
- Design a phased liquidity mining program with diminishing rewards
- Identify and mitigate mercenary capital risks
- Structure seed, strategic, and pre-TGE investment rounds
- Select investors based on strategic value, not just capital
:::

### 13.2.1 Liquidity Mining Program Design {#s3-3}

**Program Duration:** Defined phases (3-12 months each) with governance-approved renewals. Open-ended programs create permanent inflation pressure. Phased programs allow assessment and adjustment. {#s3-4}

**Target Activities:** {#s3-5}

| Activity | Typical Weight | Purpose |
|----------|---------------|---------|
| Liquidity provision | Highest | Bootstrap core protocol functionality |
| Active usage (borrow, trade) | High | Drive organic economic activity |
| Governance participation | Medium | Incentivize engaged governance |
| Referral | Low | Expand user base |
{#s3-6}

**Diminishing Returns Schedule:** {#s3-7}

```text {#s3-8}
Phase 1 (Months 1-3):  HIGH rewards    → Bootstrap activity
Phase 2 (Months 4-6):  MEDIUM rewards  → Sustain growth
Phase 3 (Months 7-12): LOW rewards     → Transition to organic
Post-Phase 3:          MINIMAL/ZERO    → Protocol sustained by organic demand
```

#### 13.2.2 The Mercenary Capital Problem {#s3-9}

Mercenary capital: participants who provide liquidity solely to farm rewards and sell immediately, providing no lasting value. They inflate TVL during incentive periods, create token selling pressure, and withdraw completely when rewards end. {#s3-10}

::: note {#s3-11} Mitigation Strategies
| Strategy | How It Works | Effectiveness |
|----------|-------------|---------------|
| **Lock-up requirements** | Mined tokens vest over 30-180 days | Most effective; reduces program attractiveness |
| **Boost mechanics** | Higher rewards for governance token holders | Filters pure mercenaries; ties mining to governance |
| **Retroactive distribution** | Rewards based on sustained participation | Full-period participants get full rewards; early leavers get less |
| **Minimum commitment** | 30-day minimum to qualify | Early withdrawal forfeits accumulated rewards |
:::

### 13.3 Private Sales and Strategic Rounds {#s3-12}

#### 13.3.1 Pre-TGE Investor Rounds {#s3-13}

Most protocols raise capital from institutional investors before the TGE. These rounds serve multiple purposes: funding development, attracting strategic partners, establishing a price reference, and building a base of sophisticated long-term holders. {#s3-14}

**Round Structure:** {#s3-15}

| Round | Stage | Typical FDV | Allocation | Vesting |
|-------|-------|-------------|------------|---------|
| **Seed** | Concept / prototype | $5-30M | 5-15% of supply | 4-year, 1-year cliff |
| **Strategic / Series A** | Post-launch, initial traction | $50-300M | 5-10% of supply | 3-4 year, 6-12 month cliff |
| **Pre-TGE** | Immediately before launch | 50-70% of expected TGE FDV | 2-5% of supply | 1-2 year, 3-6 month cliff |
{#s3-16}

#### 13.3.2 Investor Selection Criteria {#s3-17}

Not all capital is equal. Evaluate potential investors on: {#s3-18}

**Strategic value:** Does the investor bring partnerships, technical expertise, or ecosystem connections beyond capital? {#s3-19}

**Reputation:** Association with reputable investors (a16z crypto, Paradigm, Polychain, Framework Ventures) signals quality. Association with controversial investors creates risk. {#s3-20}

**Holding behavior:** Analyze the investor's on-chain behavior from previous investments. Do they hold long-term or sell at the earliest opportunity? {#s3-21}

**Alignment:** Is the investor philosophically aligned with the protocol's mission? Investors who pressure for short-term token price optimization at the expense of long-term health are destructive. {#s3-22}

#### 13.3.3 Valuation for Private Rounds {#s3-23}

Private round valuation typically uses: {#s3-24}

| Method | Approach |
|--------|----------|
| **Comparable analysis** | TGE FDV of comparable protocols, discounted for earlier stage |
| **Revenue/TVL multiples** | If protocol has launched, apply multiples with 30-50% illiquidity discount |
| **Milestone benchmarking** | Assess vs. milestones achieved by comparable protocols at similar funding stages |
| **Negotiation reality** | Supply/demand dynamics — hot protocols in bull markets command premiums |
{#s3-25}

::: note {#s3-26} The Illiquidity Discount
Private round tokens are locked for 2-4 years. This illiquidity justifies a **30-50% discount** to the expected public market valuation. The discount compensates investors for the inability to sell during the lock-up period and the risk of adverse developments before vesting.
:::

### Key Takeaways {#s3-27}

- Liquidity mining programs must be phased (3-12 month intervals) with diminishing rewards
- Mercenary capital is the primary mining risk — mitigate with lock-ups, boosts, retroactive distribution, and minimums
- Three private round types (seed, strategic, pre-TGE) serve different purposes and carry different risk/return profiles
- Investor selection based on strategic value and alignment is as important as capital amount
- Apply 30-50% illiquidity discount for private round valuations relative to expected public market value
- Vesting requirements for investors should equal or exceed team vesting to signal alignment
{#s3-28}

::: ship {#ship}
Design an airdrop for the token in your tokenomics design. Write who is eligible, how much each group gets, and how you keep out one person with a hundred wallets. Your partner tries to cheat it.
:::

::: explain
- Can you design a complete airdrop with Sybil defense?
- Who that deserves tokens does your rule leave out?
:::

---
id: tokenomics
course: decentralized-investment-banking
n: 12
week: 12
title: Tokenomics Design
locale: en
minutes: 18
status: draft
book: true
sources:
  - vanguard-academy/english-book/part-4-token-generation/chapter-12-tokenomics/README.md
  - vanguard-academy/english-book/part-4-token-generation/chapter-12-tokenomics/12.1-supply-allocation.md
  - vanguard-academy/english-book/part-4-token-generation/chapter-12-tokenomics/12.2-value-accrual-governance.md
  - vanguard-academy/english-book/part-4-token-generation/chapter-12-tokenomics/12.3-modeling-simulation.md
  - vanguard-academy/english-book/part-4-token-generation/review-questions.md
---

## Chapter 12 Overview {#chapter-12-overview}

Tokenomics — the economic design of a protocol's token — is the single most important design decision in a TGE. It determines supply dynamics, value accrual, governance characteristics, and long-term economic sustainability. It is the protocol's capital structure, dividend policy, employee compensation plan, and incentive system, all encoded in smart contract logic. {#s1-1}

### Chapter Overview {#s1-2}

This chapter provides the complete tokenomics design framework:
- **Token supply design** — fixed, inflationary, deflationary, and dynamic models
- **Token allocation** — stakeholder categories, benchmarks, and the insider allocation debate
- **Value accrual mechanisms** — practical design for fee distribution, buyback-burn, ve-models, and staking
- **Governance token design** — voting, delegation, quorum, emergency mechanisms
- **Tokenomics modeling** — supply projections, price impact simulation, and agent-based testing
{#s1-3}

### Key Concepts {#s1-4}

::: note {#s1-5} No Template Exists
The investment banker must approach tokenomics with the rigor of a capital structure engineer combined with the creativity of a mechanism designer. Optimal tokenomics depend on the protocol's specific economic function, competitive position, growth stage, and community characteristics.
:::

### Sections {#s1-6}

1. **[12.1 Token Supply and Allocation](/path/decentralized-investment-banking/tokenomics/12-1-token-supply-and-allocation)** — Supply models, genesis supply, emission schedules, allocation benchmarks, and comparative case study
2. **[12.2 Value Accrual and Governance Design](/path/decentralized-investment-banking/tokenomics/12-2-value-accrual-and-governance-design)** — Fee distribution, buyback-burn, ve-models, staking, governance parameters, and emergency mechanisms
3. **[12.3 Tokenomics Modeling and Simulation](/path/decentralized-investment-banking/tokenomics/12-3-tokenomics-modeling-and-simulation)** — Supply models, price impact analysis, and agent-based simulation
{#s1-7}

### Learning Objectives {#s1-8}

By the end of this chapter, you should be able to:
- Select and justify a token supply model (fixed, inflationary, deflationary, dynamic) for a given protocol
- Design a token allocation across four stakeholder categories within industry benchmarks
- Design a value accrual mechanism appropriate to the protocol's economics
- Set governance parameters (quorum, threshold, timelock, delegation) with justification
- Build a 5-10 year token supply projection model
{#s1-9}

**Time to Complete:** 4-5 hours
**Difficulty:** Advanced
**Prerequisites:** Part II (Valuation), Chapter 11 (TGE context) {#s1-10}

## 12.1 Token Supply and Allocation {#12-1-token-supply-and-allocation}

Token supply design and allocation are the foundational decisions of tokenomics. Supply determines scarcity dynamics; allocation determines who benefits from the protocol's success and who has governance power. {#s2-1}

::: note {#s2-2} Learning Objectives
After completing this section, you will be able to:
- Compare fixed, inflationary, deflationary, and dynamic supply models
- Select appropriate genesis supply and emission schedule
- Design token allocation across four stakeholder categories within industry benchmarks
- Analyze the insider allocation tradeoffs and apply lessons from major TGEs
:::

### 12.1.1 Token Supply Models {#s2-3}

#### Fixed Supply {#s2-4}

Total tokens set at genesis; no new tokens can ever be minted. {#s2-5}

| | Advantage | Disadvantage |
|-|-----------|--------------|
| | Simplicity and clarity | Cannot fund future incentives without selling treasury |
| | No dilution to holders | Limited operational flexibility |
| | Scarcity supports value | If treasury depletes, no recovery mechanism |
{#s2-6}

**Best for:** Mature protocols with established revenue that don't need inflationary incentives.
**Examples:** UNI (1B fixed supply, though governance can authorize inflation after 4 years) {#s2-7}

#### Inflationary Supply {#s2-8}

New tokens continuously minted on a defined schedule. {#s2-9}

| | Advantage | Disadvantage |
|-|-----------|--------------|
| | Perpetual source for rewards, compensation, incentives | Dilutes existing holders |
| | Funds operations without depleting treasury | Creates selling pressure from emission recipients |
{#s2-10}

**Best for:** L1/L2 chains (validator rewards), growth-stage protocols needing aggressive user acquisition. {#s2-11}

::: note {#s2-12} Sustainable Inflation Rates
- **Mature protocols:** 1-5% annually
- **Growth-stage protocols:** Up to 10-15%, with clear declining schedule
- **Above 15%:** Generally unsustainable — signals poor tokenomic design
:::

**Examples:** ETH (~0.5-1% issuance, partially offset by burns), MATIC/POL {#s2-13}

#### Deflationary Supply {#s2-14}

Tokens periodically removed from circulation through burns. {#s2-15}

| | Advantage | Disadvantage |
|-|-----------|--------------|
| | Positive price pressure via decreasing supply | Can create hoarding (the "gold bug" problem) |
| | Aligns value with usage (more usage = more burns) | Inflexible — cannot reverse burns |
{#s2-16}

**Best for:** Protocols with sustainable revenue exceeding operational needs.
**Examples:** MKR/SKY (surplus auction burns), BNB (quarterly burns), ETH (net deflationary during high activity) {#s2-17}

#### Dynamic Supply (Recommended) {#s2-18}

Moderately inflationary with revenue-funded burns, converging toward zero or deflationary over time. {#s2-19}

```text {#s2-20}
Dynamic Supply = Moderate Inflation (2-8%, declining over 4-8 years)
               + Revenue-Funded Burns
               → Terminal Rate: 0-2% inflation (or net deflationary)
```

::: key {#s2-21} Why Dynamic Is Best
This model provides operational flexibility during growth while creating a long-term path to deflationary economics as the protocol matures. The investment banker should model expected net supply change (inflation minus burns) under different revenue scenarios.
:::

### 12.1.2 Genesis Supply {#s2-22}

The nominal number of tokens at genesis is economically meaningless — markets value total supply in dollar terms. But practical considerations matter:
- **Convention:** 100 million to 10 billion tokens is standard
- **Recommendation:** 1 billion tokens — accessible unit price, avoids precision issues
- **Psychological anchoring:** A $1 token "feels" more accessible than a $1,000 token, even at the same market cap
{#s2-23}

### 12.1.3 Emission Schedule Patterns {#s2-24}

| Pattern | Description | Best For |
|---------|-------------|----------|
| **Linear** | Constant tokens per period | Simplicity; lacks sophistication |
| **Declining (Halving)** | Emission cut 50% at regular intervals | Predictable scarcity events (Bitcoin model) |
| **Smooth Exponential Decay** | Continuous rate decrease | Avoids halving supply shocks |
| **Demand-Responsive** | Adjusts based on protocol metrics | Most sophisticated; requires careful anti-manipulation design |
| **Governance-Controlled** | Rate set by governance votes | Maximum flexibility; maximum uncertainty |
{#s2-25}

**Recommendation:** Declining emission with governance override within defined bounds (e.g., ±25% of base schedule). Coded base schedule provides predictability; governance override provides flexibility. {#s2-26}

### 12.2 Token Allocation Design {#s2-27}

#### 12.2.1 Stakeholder Categories {#s2-28}

#### Core Team and Contributors (15-25%) {#s2-29}

Primary compensation mechanism. Must attract and retain talent without creating perception of insider extraction. {#s2-30}

**Vesting standard:** 4-year vesting with 1-year cliff. No tokens vest in Year 1; 25% at the 1-year mark; remaining 75% monthly or quarterly over 3 years. Some protocols add a 6-12 month lock-up before vesting begins (effective 5-year timeline). {#s2-31}

#### Investors (10-20%) {#s2-32}

Early-stage investors who funded development. Allocation reflects capital contributed, stage risk, and non-monetary value (strategic guidance, network, technical support). {#s2-33}

**Vesting standard:** 2-4 years with 6-12 month cliff, beginning at TGE. Recent launches trending toward longer lock-ups (up to 18 months before vesting starts). {#s2-34}

#### Community / Ecosystem (25-45%) {#s2-35}

The broadest category: airdrops (5-15%), liquidity mining/rewards (10-25%), and ecosystem grants (5-15%). {#s2-36}

::: key {#s2-37} Regulatory Significance
Broad community distribution is critical for both governance decentralization and regulatory positioning. A broadly distributed governance token with no expectation of profit from the efforts of others is less likely to be classified as a security.
:::

#### DAO Treasury / Protocol Reserve (20-35%) {#s2-38}

Tokens retained for future strategic use — investments, hiring, partnerships, unforeseen needs. Below 20% limits flexibility; above 35% concentrates too many tokens under governance control. {#s2-39}

#### 12.2.2 The Insider Allocation Debate {#s2-40}

Combined team + investor allocation is the most scrutinized TGE metric. {#s2-41}

**Historical evolution:** {#s2-42}

| Era | Typical Insider % | Community Response |
|-----|------------------|-------------------|
| 2017-2018 (ICO) | 40-60% | Tolerated, then rejected |
| 2019-2021 | 30-45% | "Fair launch" movement pushed for lower |
| 2022-Present | **25-40%** | Industry standard with strong vesting |
{#s2-43}

Above 40% faces community resistance. Below 20% raises questions about team alignment. {#s2-44}

#### 12.2.3 Comparative TGE Allocations {#s2-45}

| Metric | Uniswap (2020) | Optimism (2022) | Arbitrum (2023) | Jito (2023) |
|--------|---------------|-----------------|-----------------|-------------|
| **Team** | 21.5% | 19% | 27% | 24.5% |
| **Investors** | 18% | 17% | 17.5% | 16.2% |
| **Community** | 43% | 44% (incl. future airdrops) | 11.6% (airdrop) | 34.3% |
| **Treasury/Ecosystem** | 17.5% | — (ecosystem 25%, RetroPGF 20%) | 42.8% | 25% |
| **Total Insider** | 39.5% | 36% | 44.5% | 40.7% |
| **Vesting** | 4-year continuous | 4-year, 1-year cliff | 4-year, starts 1 yr post-TGE | Standard |
{#s2-46}

::: note {#s2-47} Key Takeaways from Comparative Analysis
- **Optimal insider allocation:** 35-40%
- **Optimal community distribution:** 35-45% via airdrops + incentives
- **Optimal treasury:** 20-35%
- **Vesting standard:** 4 years with 1-year cliff
- Uniswap's retroactive airdrop created enormous goodwill and set the industry standard
- Optimism's multi-airdrop strategy (reserving 14% for future drops) incentivized sustained engagement
- Arbitrum's 44.5% insider allocation was at the edge of community tolerance
:::

### Key Takeaways {#s2-48}

- Dynamic supply (moderate inflation + revenue-funded burns) is the recommended model for most protocols
- 1 billion genesis tokens is the standard starting point
- Declining emission with governance override provides predictability with flexibility
- Team (15-25%) + Investors (10-20%) + Community (25-45%) + Treasury (20-35%) is the allocation framework
- Combined insider allocation should target 35-40% with strong vesting (4 years, 1-year cliff)
- Multi-airdrop strategies incentivize sustained engagement beyond initial claim
{#s2-49}

## 12.2 Value Accrual and Governance Design {#12-2-value-accrual-and-governance-design}

Value accrual mechanism design was introduced conceptually in Part II (Chapter 3). Here we provide the practical design framework for implementing each mechanism, plus the governance token parameters that define how the protocol is governed. {#s3-1}

::: note {#s3-2} Learning Objectives
After completing this section, you will be able to:
- Design fee distribution, buyback-burn, ve-model, and staking mechanisms with specific parameters
- Identify the "liquid wrapper problem" and design responses
- Set governance parameters (voting, delegation, quorum, timelock) with justification
- Design emergency governance mechanisms for crisis response
:::

### 12.3.1 Designing a Fee Distribution Mechanism {#s3-3}

**When to use:** Protocol generates sufficient, sustainable revenue to provide meaningful yield without depleting growth reserves. {#s3-4}

**Design parameters:** {#s3-5}

| Parameter | Recommendation | Rationale |
|-----------|---------------|-----------|
| Distribution % | 20-40% of revenue initially | Retain 60-80% for growth; increase distribution as protocol matures |
| Eligible recipients | Stakers or governance participants | Incentivizes active engagement; reduces free-rider problem |
| Frequency | Weekly or daily (automated) | Smooth yield; smart contract automation favors shorter intervals |
| Denomination | Stablecoins or ETH | Cleaner for tax/accounting than native token distributions |
{#s3-6}

**Implementation example:** Aave's Safety Module — AAVE holders stake in the Safety Module (providing economic security), receiving rewards funded by protocol revenue. This simultaneously provides yield, creates a security backstop, reduces circulating supply, and incentivizes long-term holding. {#s3-7}

### 12.3.2 Designing a Buyback-and-Burn Mechanism {#s3-8}

**When to use:** Return value to all token holders (not just stakers) through supply reduction. {#s3-9}

**Design parameters:** {#s3-10}

| Parameter | Recommendation |
|-----------|---------------|
| Burn trigger | Automatic when revenue exceeds threshold |
| Burn source | Revenue in ETH/stablecoins used to buy tokens on open market |
| Market impact | TWAP execution over hours/days to minimize slippage |
| Transparency | All buybacks publicly trackable on-chain |
{#s3-11}

**Implementation example:** MakerDAO's Surplus Buffer and Flap Auction — DAI surplus above the buffer target buys and burns MKR through on-chain auctions, creating a direct link between profitability and MKR value. {#s3-12}

### 12.3.3 Designing a Vote-Escrow (ve) Mechanism {#s3-13}

**When to use:** Incentivize long-term holding, create governance commitment, and build competitive moats. {#s3-14}

**Design parameters:** {#s3-15}

| Parameter | Recommendation |
|-----------|---------------|
| Lock-up range | 1 week to 4 years maximum |
| Decay function | Linear — veToken balance decreases as lock approaches expiration |
| Boost mechanics | Up to 2.5x yield/governance boost (Curve benchmark) |
| Transfer restrictions | Non-transferable (to prevent circumventing lock-up) |
{#s3-16}

::: note {#s3-17} The Liquid Wrapper Problem
Convex Finance demonstrated that third-party protocols will create liquid wrappers around locked positions, enabling holders to gain ve benefits without personally committing to a lock. This undermines the governance commitment the ve model is designed to create.

**Design responses:** Require periodic on-chain proof of governance participation to maintain ve benefits, or implement designs that are technically difficult to wrap. However, no perfectly wrapper-resistant design has been achieved — advise clients that liquid wrappers will likely emerge.
:::

### 12.3.4 Designing Staking and Security Mechanisms {#s3-18}

**When to use:** Protocol requires economic security — financial guarantees that service providers perform correctly or face penalties (slashing). {#s3-19}

**Design parameters:** {#s3-20}

| Parameter | Recommendation |
|-----------|---------------|
| Staking yield | Must attract adequate stake for security (compare to market required yield) |
| Slashing conditions | Clearly defined, objectively verifiable, proportional |
| Slashing magnitude | Sufficient deterrent without discouraging participation |
| Withdrawal delay | 7-21 days (prevents exit before slashing applied) |
{#s3-21}

**Implementation example:** EigenLayer's restaking model — ETH stakers opt into additional slashing conditions for additional rewards, creating a layered security market where one unit of staked capital secures multiple protocols simultaneously. {#s3-22}

### 12.4 Governance Token Design {#s3-23}

#### 12.4.1 Core Governance Parameters {#s3-24}

**Voting Power:** {#s3-25}

| Model | Description | Best For |
|-------|-------------|----------|
| One-token-one-vote | Simplest; pure plutocracy | Most protocols (well-understood, supported by existing tooling) |
| Quadratic voting | Power = sqrt(tokens); reduces whale dominance | Protocols prioritizing broad participation |
| Conviction voting | Power increases with holding duration | Protocols rewarding persistent preferences |
| Time-weighted | Longer-held tokens get more power | Discouraging short-term governance speculation |
{#s3-26}

**Recommendation:** One-token-one-vote with delegation for most protocols. Well-understood, supported by Compound Governor / OpenZeppelin Governor tooling. {#s3-27}

**Delegation:** Essential at scale. Small holders can assign voting power to representatives without transferring ownership. Consider split delegation (portions to multiple delegates) and topic-specific delegation for sophistication. {#s3-28}

**Quorum Requirements:** {#s3-29}

| Proposal Type | Recommended Quorum |
|--------------|-------------------|
| Standard proposals | 2-10% of total supply |
| Critical proposals (upgrades, large treasury, security parameters) | 10-20% of total supply |
{#s3-30}

**Proposal Threshold:** 0.1-1% of total supply required to submit proposals. Delegation should count toward threshold. {#s3-31}

**Timelock:** {#s3-32}

| Action Type | Recommended Delay |
|------------|------------------|
| Routine parameter changes | 24-48 hours |
| Major upgrades or large treasury disbursements | 7 days |
{#s3-33}

#### 12.4.2 Emergency Governance Mechanisms {#s3-34}

**Guardian Multi-sig:** 5-9 trusted individuals with strictly limited emergency powers:
- Can pause contracts (defensive only — not upgrade)
- Subject to retroactive governance ratification within 72 hours
- Powers limited to defensive actions
{#s3-35}

**Emergency Fast-Track:** Reduced quorum and timelock for proposals tagged as emergencies:
- Clear criteria for what constitutes an emergency
- Automatic retroactive review
- Safeguards against abuse
{#s3-36}

### Key Takeaways {#s3-37}

- Fee distribution (20-40% of revenue to stakers) is the cleanest value accrual mechanism
- Buyback-burn creates value for all holders through supply reduction, executed via TWAP
- Ve-models incentivize long-term commitment but face the liquid wrapper problem
- Staking mechanisms provide economic security with slashing deterrence
- One-token-one-vote with delegation is the standard governance model
- Quorum should scale with proposal importance (2-10% standard, 10-20% critical)
- Emergency mechanisms (guardian multi-sig, fast-track) are essential for crisis response
- All emergency powers must be subject to retroactive governance ratification
{#s3-38}

## 12.3 Tokenomics Modeling and Simulation {#12-3-tokenomics-modeling-and-simulation}

Before finalizing tokenomics, the investment banker should construct comprehensive models projecting token supply, implied value, and system behavior under different scenarios. This section covers the three modeling approaches: supply projection, price impact analysis, and agent-based simulation. {#s4-1}

::: note {#s4-2} Learning Objectives
After completing this section, you will be able to:
- Build a 5-10 year token supply projection model
- Conduct price impact analysis relating revenue growth to supply expansion
- Understand agent-based simulation frameworks for stress-testing tokenomics
:::

### 12.5.1 The Token Supply Model {#s4-3}

Construct a comprehensive projection of circulating supply over a 5-10 year horizon. {#s4-4}

#### Model Inputs {#s4-5}

| Category | Data Required |
|----------|--------------|
| **Genesis** | Total supply, initial circulating % |
| **Team vesting** | Monthly token releases per vesting schedule |
| **Investor vesting** | Monthly releases per investor schedule |
| **Community emissions** | Monthly rewards distribution schedule |
| **Treasury disbursements** | Governance-approved spending rate projections |
| **Inflation** | New minting schedule (if applicable) |
| **Burns** | Revenue-based burn projections (bull/base/bear scenarios) |
{#s4-6}

#### Model Outputs {#s4-7}

- Monthly circulating supply trajectory
- Annual inflation/deflation rate
- Insider ownership % over time (declining as tokens vest)
- Treasury depletion timeline
- Token supply sensitivity to revenue scenarios (via burn impact)
{#s4-8}

::: key {#s4-9} Presentation Standard
Present the model as a visual chart showing projected supply under **base, bull, and bear scenarios**. Token holders should clearly see when major supply events occur:
- Cliff unlocks (investor/team vesting cliffs)
- Emission halvings
- Treasury milestones
- Burn inflection points
:::

### 12.5.2 Token Price Impact Simulation {#s4-10}

::: note {#s4-11} Regulatory Caution
The investment banker should **never guarantee or project token prices** (regulatory and ethical prohibition). However, it is appropriate to model the relationship between protocol metrics and implied token value under different market multiple assumptions.
:::

#### Framework {#s4-12}

At each point in the supply model, calculate: {#s4-13}

```text {#s4-14}
Implied Price = (Protocol Revenue x Revenue Multiple) / Circulating Supply
```

#### Worked Example (Base Case, 20x Revenue Multiple) {#s4-15}

| Year | Revenue | Circulating Supply | Implied Price | Revenue Growth vs. Supply Growth |
|------|---------|-------------------|---------------|--------------------------------|
| 1 | $10M | 200M tokens | $1.00 | — |
| 2 | $25M | 350M tokens | $1.43 | Revenue +150%, Supply +75% |
| 3 | $50M | 500M tokens | $2.00 | Revenue +100%, Supply +43% |
| 5 | $150M | 800M tokens | $3.75 | Revenue +200%, Supply +60% |
{#s4-16}

**The critical insight:** Revenue growth must outpace supply growth for the token to appreciate. If revenue lags supply expansion, holders experience dilution pressure regardless of protocol quality. {#s4-17}

This analysis should be run under multiple scenarios:
- **Bull:** Revenue grows faster than supply (value appreciation)
- **Base:** Revenue growth roughly matches supply growth (value stability)
- **Bear:** Revenue growth lags supply growth (dilution pressure)
{#s4-18}

### 12.5.3 Agent-Based Tokenomics Simulation {#s4-19}

For complex tokenomic designs, agent-based simulation models test how different stakeholder behaviors affect token dynamics. {#s4-20}

#### Framework: cadCAD {#s4-21}

cadCAD (complex adaptive dynamics Computer Aided Design), developed by BlockScience, enables simulation of multi-agent systems: {#s4-22}

| Simulation Question | What It Reveals |
|--------------------|-----------------|
| How do rational stakers respond to changing yields? | Staking equilibrium and yield floor |
| What happens if all investor tokens are sold at the cliff? | Maximum sell pressure scenario |
| How does a 50% TVL decline affect staking economics? | Security degradation under stress |
| What is the impact of hostile governance accumulation? | Governance vulnerability thresholds |
{#s4-23}

::: note {#s4-24} Simulations Are Not Predictions
Agent-based simulations are not predictive — they identify potential **failure modes** and stress-test parameters before they are implemented in immutable smart contracts. The goal is to discover edge cases and vulnerabilities, not to forecast prices.
:::

#### Key Stress Tests {#s4-25}

1. **Cliff unlock stress test:** What happens to price and liquidity if 100% of cliff tokens are sold immediately?
2. **Bear market stress test:** If token price drops 80%, do staking yields remain attractive enough to maintain security?
3. **Governance attack stress test:** At what accumulation threshold can a hostile actor control governance?
4. **Incentive depletion stress test:** When do emission rewards become insufficient to attract users?
5. **Revenue collapse stress test:** If revenue drops 90%, how long can the treasury sustain operations?
{#s4-26}

### Key Takeaways {#s4-27}

- The token supply model is a mandatory deliverable — project 5-10 years under multiple scenarios
- Price impact analysis reveals whether revenue growth outpaces supply expansion (the fundamental value question)
- Never guarantee or project token prices — model the relationships between metrics and implied value
- Agent-based simulation (cadCAD) identifies failure modes before deployment
- Key stress tests: cliff unlock, bear market, governance attack, incentive depletion, revenue collapse
- Present all models with visual charts showing major supply events and scenario comparisons
{#s4-28}

## Practice Exercise 12.1 {#practice-exercise-12-1}

**Design the complete tokenomics for a new liquid staking protocol that has been operating for 12 months with $500 million in TVL and $15 million in annualized revenue.** {#s5-1}

Your design should include:
1. **Total supply and emission schedule** — fixed, inflationary, or dynamic model with justification
2. **Complete allocation** with vesting schedules for each category (team, investors, community, treasury, airdrop)
3. **Value accrual mechanism design** — select and design one or more mechanisms with specific parameters and economic analysis
4. **Governance token design** — voting model, delegation, quorum, timelock, and emergency mechanisms
5. **5-year token supply model** — monthly circulating supply projections under base, bull, and bear scenarios
6. **Market making strategy** — recommended model (loan vs. retainer), proposed terms, and DEX liquidity sizing
{#s5-2}

**Present your tokenomics as a "Tokenomics Paper" suitable for publication to the protocol's community.** {#s5-3}

**Deliverable format:**
- Executive summary (1 page)
- Supply and allocation tables with visual charts
- Value accrual mechanism specification
- Governance parameter table
- 5-year supply projection chart (3 scenarios)
- Market making term sheet
- Risk analysis section
{#s5-4}

::: note {#s5-5} Evaluation Criteria
Your tokenomics paper will be assessed on: internal consistency (do the numbers add up?), alignment with industry benchmarks, protection against known attack vectors (governance attacks, mercenary capital, cliff dump events), and clarity of presentation.
:::

::: ship {#ship}
Write the complete tokenomics design from Practice Exercise 12.1, with the allocation, the vesting and the supply year by year.
:::

::: explain
- Can you design a token allocation within benchmark ranges?
- Can you build a multi-year token supply model?
:::

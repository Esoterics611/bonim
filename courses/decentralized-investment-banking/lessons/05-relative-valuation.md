---
id: relative-valuation
course: decentralized-investment-banking
n: 5
week: 5
title: Relative Valuation
locale: en
minutes: 20
status: draft
book: true
sources:
  - vanguard-academy/english-book/part-2-valuation/chapter-5-relative-valuation/README.md
  - vanguard-academy/english-book/part-2-valuation/chapter-5-relative-valuation/5.1-comparable-framework.md
  - vanguard-academy/english-book/part-2-valuation/chapter-5-relative-valuation/5.2-dex-case-study.md
  - vanguard-academy/english-book/part-2-valuation/chapter-5-relative-valuation/5.3-precedent-transactions.md
  - vanguard-academy/english-book/part-2-valuation/chapter-6-advanced/review-questions.md
---

## Chapter 5 Overview {#chapter-5-overview}

Comparable company analysis values a subject asset by reference to the valuation multiples at which similar assets trade. This chapter adapts the traditional "comps" framework for crypto protocols. {#s1-1}

### Chapter Overview {#s1-2}

You will learn:
- How to construct appropriate **peer groups** for different protocol types
- Which **valuation multiples** are most reliable for DeFi protocols
- How to apply **premiums and discounts** for protocol-specific factors
- How to use **precedent transaction analysis** for DAO M&A scenarios
- Complete **DEX comparable analysis case study**
{#s1-3}

### Key Multiples for DeFi {#s1-4}

| Multiple | Formula | Best Use Case |
|----------|---------|---------------|
| **P/R** | Market Cap / Annual Revenue | Most reliable; works across all protocols |
| **P/E** | Market Cap / Net Income | When expenses are well-documented |
| **EV/R** | Enterprise Value / Revenue | Adjusts for treasury differences |
| **Market Cap / TVL** | FDV / Total Value Locked | Capital efficiency indicator |
| **Revenue / TVL** | Annual Revenue / TVL | Quality metric, not valuation |
{#s1-5}

### Typical P/R Ranges (2024) {#s1-6}

- **Established DEXs:** 10-30x revenue
- **Lending Protocols:** 10-25x revenue
- **Liquid Staking:** 15-40x revenue
- **Oracles/Infrastructure:** 50-100x+ (growth premium)
- **Stablecoin Issuers:** 5-15x revenue (bank-like profile)
{#s1-7}

### Sections {#s1-8}

1. **[5.1 Comparable Company Framework](/path/decentralized-investment-banking/relative-valuation/5-1-comparable-company-framework)** - Peer selection and multiple calculation
2. **[5.2 DEX Valuation Case Study](/path/decentralized-investment-banking/relative-valuation/5-2-dex-valuation-case-study)** - Complete comparable analysis for a DEX protocol
3. **[5.3 Precedent Transactions](/path/decentralized-investment-banking/relative-valuation/5-3-precedent-transactions)** - DAO M&A transaction analysis
{#s1-9}

### Learning Objectives {#s1-10}

By the end of this chapter, you should be able to:
- Construct appropriate peer groups based on economic function, size, and growth
- Calculate P/R, P/E, EV/R, and TVL-based multiples
- Apply the comparable company framework to value a protocol
- Make appropriate adjustments for growth, risk, liquidity, and control
- Analyze precedent DAO transactions and extract implied multiples
- Determine appropriate control premiums for DAO M&A (15-30% vs. 30-50% traditional)
{#s1-11}

**Time to Complete:** 3-4 hours
**Difficulty:** Intermediate
**Prerequisites:** Chapter 4 (DCF Analysis) {#s1-12}

## 5.1 Comparable Company Framework {#5-1-comparable-company-framework}

Comparable company analysis (comps) values a subject asset by reference to the valuation multiples at which similar assets trade. In traditional equity analysis, comps are constructed by identifying a peer group of similar companies, calculating relevant valuation multiples (P/E, EV/EBITDA, EV/Revenue), and applying the peer group's median or mean multiples to the subject company's financial metrics. {#s2-1}

For protocols, the framework is identical in structure but requires adaptation in peer selection criteria and multiple selection. {#s2-2}

### 5.1.1 Peer Group Selection {#s2-3}

Defining an appropriate peer group requires matching on multiple dimensions: {#s2-4}

#### Economic Function {#s2-5}

**The most important dimension.** A DEX should be compared to other DEXs, not to lending protocols. A lending protocol should be compared to other lending protocols, not to oracle networks. {#s2-6}

**Category mapping:**
- **DEX peers:** Uniswap, Curve, SushiSwap, PancakeSwap
- **Lending peers:** Aave, Compound, Euler, Morpho
- **Liquid staking peers:** Lido, Rocket Pool, Frax Ether
{#s2-7}

::: note {#s2-8} Why Economic Function Matters
Protocols in different categories have fundamentally different business models, risk profiles, and value accrual mechanisms. A DEX generates revenue from trading volume, while a lending protocol generates revenue from interest spreads. These cannot be meaningfully compared using the same multiples.
:::

#### Market Position and Size {#s2-9}

A large, dominant protocol should be compared to other large protocols, not to early-stage competitors. Market cap and TVL are useful size screens. {#s2-10}

**Size tiers:**
- **Tier 1:** Market cap > $5B, TVL > $5B (e.g., Uniswap, Lido, Aave)
- **Tier 2:** Market cap $500M-$5B, TVL $1B-$5B
- **Tier 3:** Market cap < $500M, TVL < $1B
{#s2-11}

#### Growth Profile {#s2-12}

High-growth protocols should be compared to other high-growth protocols. Mature, slow-growth protocols should be compared to peers at similar stages. {#s2-13}

**Growth classification:**
- **High growth:** >50% YoY revenue growth
- **Medium growth:** 20-50% YoY revenue growth
- **Mature:** <20% YoY revenue growth
{#s2-14}

#### Chain and Ecosystem {#s2-15}

Multi-chain protocols may warrant different multiples than single-chain protocols. Ethereum-native protocols may trade at premiums to protocols on alternative Layer 1s due to:
- Security benefits
- Liquidity depth
- Ecosystem integration advantages
{#s2-16}

#### Revenue Quality {#s2-17}

Protocols with sustainable, non-incentivized revenue should be distinguished from those whose activity is primarily driven by token incentives. {#s2-18}

::: note {#s2-19} Organic Revenue Assessment
One useful metric is **"organic revenue"**—revenue that would persist if token incentive programs were eliminated. Many protocols report impressive revenue figures that collapse when incentives end.
:::

### 5.1.2 Valuation Multiples for DeFi Protocols {#s2-20}

#### Price-to-Revenue (P/R or Market Cap / Annualized Revenue) {#s2-21}

The most widely used DeFi valuation multiple due to the difficulty of estimating earnings for protocols where expense accounting is non-standardized. {#s2-22}

**Calculation:** {#s2-23}

```text {#s2-24}
P/R = Fully Diluted Valuation / Annualized Protocol Revenue
```

**As of 2024, typical P/R ranges:** {#s2-25}

| Category | P/R Range | Rationale |
|----------|-----------|-----------|
| Established DEXs (Uniswap, Curve) | 10-30x | Mature markets, competitive pressure |
| Lending protocols (Aave, Compound) | 10-25x | Stable revenue, moderate growth |
| Liquid staking (Lido) | 15-40x | High growth, network effects |
| Infrastructure/Oracles (Chainlink) | 50-100x+ | Growth expectations, network premium |
| Stablecoin issuers (MakerDAO/Sky) | 5-15x | Bank-like revenue, regulatory risk |
{#s2-26}

::: key {#s2-27} Why P/R Is the Primary Multiple
Unlike traditional companies with standardized accounting, DeFi protocols lack consistent expense reporting. Many protocols have minimal operating expenses (smart contracts run autonomously), making revenue a more reliable basis for comparison than earnings.
:::

#### Price-to-Earnings (P/E or Market Cap / Net Protocol Income) {#s2-28}

Where net income can be estimated (revenue minus all operating expenses including token-based compensation at fair value), P/E provides a more refined multiple. {#s2-29}

**Limitation:** The lack of standardized expense reporting makes P/E less reliable than P/R for cross-protocol comparison. {#s2-30}

**Typical P/E ranges for profitable protocols:** 15-50x (reflecting high growth expectations and premium for scarcity of profitable DeFi protocols) {#s2-31}

#### Enterprise Value to Revenue (EV/R) {#s2-32}

Enterprise Value for a protocol is calculated as: {#s2-33}

```text {#s2-34}
EV = Market Cap + Debt - Cash and Liquid Treasury Assets (excluding native tokens)
```

This adjusts for treasury holdings and is more appropriate when comparing protocols with very different treasury sizes. {#s2-35}

::: note {#s2-36} When to Use EV/R
Use EV/R when:
- Comparing protocols with materially different treasury sizes
- The protocol has significant debt obligations
- Treasury assets are large relative to market cap
:::

#### Total Value Locked (TVL) Multiples {#s2-37}

**Market Cap / TVL** provides a measure of how efficiently the protocol monetizes its locked capital. {#s2-38}

**Interpretation:**
- **Lower ratios:** Suggest either undervaluation or low capital efficiency
- **Higher ratios:** Suggest premium valuation or superior monetization
{#s2-39}

::: note {#s2-40} TVL Multiple Limitations
This metric is most useful within homogeneous categories (comparing lending protocol to lending protocol). Do not compare TVL multiples across different protocol types—a DEX and a lending protocol use TVL completely differently.
:::

#### Revenue/TVL (Capital Efficiency Ratio) {#s2-41}

This is not a valuation multiple per se but a **quality metric** that helps justify premium or discount multiples. {#s2-42}

**Principle:** Protocols that generate more revenue per unit of TVL are more capital-efficient and deserve higher valuation multiples. {#s2-43}

**Example:**
- Protocol A: $100M revenue, $2B TVL → 5% Revenue/TVL
- Protocol B: $100M revenue, $5B TVL → 2% Revenue/TVL
{#s2-44}

Protocol A is more capital-efficient and should trade at a premium to Protocol B. {#s2-45}

#### Fee Generation Rate {#s2-46}

**For DEXs:** The ratio of trading fees to trading volume indicates pricing power. {#s2-47}

**For lending protocols:** The ratio of protocol revenue to outstanding borrows indicates margin. {#s2-48}

These efficiency metrics help explain multiple differentials within peer groups. {#s2-49}

### Key Takeaways {#s2-50}

1. **Peer group selection is critical** - Match on economic function first, then size, growth, chain, and revenue quality
2. **P/R is the primary multiple** for DeFi protocols due to lack of standardized expense accounting
3. **TVL multiples must be used carefully** - Only compare within homogeneous protocol categories
4. **Capital efficiency metrics** (Revenue/TVL) justify premium or discount valuations
5. **Multiple ranges vary significantly** by protocol category - Infrastructure commands highest multiples, stablecoins lowest
{#s2-51}

## 5.2 DEX Valuation Case Study {#5-2-dex-valuation-case-study}

Let us construct a complete comparable analysis for valuing a hypothetical mid-tier DEX protocol, **"Protocol X,"** which generates $30 million in annualized revenue, has $500 million in TVL, and processes $15 billion in annual trading volume. {#s3-1}

### 5.2.1 Peer Group Construction {#s3-2}

#### Uniswap {#s3-3}

| Metric | Value |
|--------|-------|
| Market Cap (FDV) | ~$8 billion |
| Revenue (annualized) | ~$500 million (gross to LPs) |
| Revenue to protocol | $0 (fee switch off) |
| Potential protocol revenue | $50-100M (with fee switch) |
| TVL | ~$5 billion |
| Volume (annualized) | ~$500 billion |
| P/R multiple | N/A (no protocol revenue) |
{#s3-4}

::: note {#s3-5} Uniswap Valuation Complexity
Uniswap's valuation entirely reflects **governance/optionality value** since no revenue accrues to token holders. This makes Uniswap a poor direct comp for revenue-based multiples but an important reference for governance premium analysis.

UNI trades at a substantial premium despite zero revenue capture—the market is pricing the **option value** of the fee switch.
:::

#### Curve Finance {#s3-6}

| Metric | Value |
|--------|-------|
| Market Cap (FDV) | ~$1.5 billion |
| Revenue (to protocol) | ~$30-40 million annualized |
| TVL | ~$2 billion |
| Volume (annualized) | ~$30 billion |
| **P/R multiple** | **40-50x** |
| Revenue/TVL | 1.5-2.0% |
{#s3-7}

**Characteristics:**
- Specialized in stablecoin trading
- Strong ve-tokenomics model
- High capital efficiency in its niche
{#s3-8}

#### SushiSwap {#s3-9}

| Metric | Value |
|--------|-------|
| Market Cap (FDV) | ~$300-500 million |
| Revenue (to protocol) | ~$15-25 million annualized |
| TVL | ~$500 million |
| Volume (annualized) | ~$10 billion |
| **P/R multiple** | **15-25x** |
| Revenue/TVL | 3-5% |
{#s3-10}

**Characteristics:**
- Multi-chain deployment
- Competitive positioning challenges
- Lower multiple reflects execution risk
{#s3-11}

#### PancakeSwap {#s3-12}

| Metric | Value |
|--------|-------|
| Market Cap (FDV) | ~$1.5-2 billion |
| Revenue (to protocol) | ~$80-120 million annualized |
| TVL | ~$2 billion |
| Volume (annualized) | ~$150 billion |
| **P/R multiple** | **15-20x** |
| Revenue/TVL | 4-6% |
{#s3-13}

**Characteristics:**
- BNB Chain dominance
- High transaction throughput
- Gaming/NFT integration
{#s3-14}

### 5.2.2 Peer Group Analysis {#s3-15}

#### Multiple Range Summary {#s3-16}

| Metric | Range | Median |
|--------|-------|--------|
| P/R Multiple | 15-50x | 20-25x |
| Revenue/TVL | 1.5-6% | 3-4% |
| Market Cap/TVL | 0.3-0.8x | 0.5x |
{#s3-17}

The wide P/R range (15-50x) reflects differences in:
- Growth expectations
- Competitive positioning
- Ecosystem quality
- Token economics design
{#s3-18}

::: note {#s3-19} Multiple Selection Drivers
**High-end multiples (30-50x):** Reserved for protocols with:
- Dominant market position
- Strong network effects
- Sustainable competitive advantages
- High growth trajectory

**Low-end multiples (15-20x):** Applied to protocols with:
- Execution challenges
- Competitive threats
- Mature/declining growth
- Single-chain concentration risk
:::

### 5.2.3 Applying Multiples to Protocol X {#s3-20}

#### Protocol X Baseline Metrics {#s3-21}

```text {#s3-22}
Revenue (annualized):    $30 million
TVL:                     $500 million
Volume (annualized):     $15 billion
Revenue/TVL:             6% (high efficiency)
```

#### Valuation Scenarios {#s3-23}

#### Scenario 1: Low Multiple (15x) {#s3-24}

```text {#s3-25}
Valuation = $30M × 15 = $450 million
```

**Justification:** Mature protocol with stable but not growing market share {#s3-26}

#### Scenario 2: Mid-Low Multiple (20x) {#s3-27}

```text {#s3-28}
Valuation = $30M × 20 = $600 million
```

**Justification:** Solid competitive positioning, moderate growth prospects {#s3-29}

#### Scenario 3: Mid-High Multiple (25x) {#s3-30}

```text {#s3-31}
Valuation = $30M × 25 = $750 million
```

**Justification:** Strong growth trajectory, improving market share {#s3-32}

#### Scenario 4: High Multiple (30x) {#s3-33}

```text {#s3-34}
Valuation = $30M × 30 = $900 million
```

**Justification:** Exceptional competitive positioning, rapid growth, strong innovation pipeline {#s3-35}

#### Multiple Selection Framework {#s3-36}

Multiple selection requires qualitative judgment based on: {#s3-37}

#### 1. Competitive Positioning {#s3-38}

- **Strong:** Premium multiple (25-30x)
- **Stable:** Mid-range (20-25x)
- **Weak:** Discount multiple (15-20x)
{#s3-39}

#### 2. Growth Trajectory {#s3-40}

- **Accelerating growth:** +5-10 points
- **Stable growth:** Base multiple
- **Declining growth:** -5-10 points
{#s3-41}

#### 3. Capital Efficiency {#s3-42}

Protocol X has 6% Revenue/TVL—**significantly higher** than peer median of 3-4%. This suggests:
- Superior monetization
- Efficient capital utilization
- Justifies premium to peer group median
{#s3-43}

#### 4. Risk Factors {#s3-44}

Consider:
- Smart contract risk exposure
- Chain concentration risk
- Regulatory exposure
- Team execution capability
{#s3-45}

### 5.2.4 Final Valuation Range {#s3-46}

#### Base Comparable Valuation {#s3-47}

**Implied valuation range:** $450 million to $900 million {#s3-48}

**Central estimate:** $600-750 million (20-25x multiple) {#s3-49}

::: key {#s3-50} Capital Efficiency Premium
Protocol X's superior Revenue/TVL ratio (6% vs. peer median of 3-4%) justifies a valuation toward the **higher end of the range** ($700-750 million).

This assumes Protocol X maintains its capital efficiency advantage through:
- Superior product design
- Better user experience
- More favorable fee structure
- Strategic market positioning
:::

#### Adjustments to Base Valuation {#s3-51}

After establishing base valuation, consider:
1. **Growth Premium/Discount:** ±15-25% for every 10pp growth differential
2. **Treasury Premium:** Add excess treasury value (excluding native tokens)
3. **Risk Discount:** -10-30% for elevated smart contract or governance risk
4. **Liquidity Discount:** -10-25% for lower token liquidity vs. peers
5. **Control Premium:** +20-40% if valuing for acquisition context
{#s3-52}

### 5.2.5 Sensitivity Analysis {#s3-53}

#### Revenue Growth Sensitivity {#s3-54}

| Revenue Growth | Multiple | Valuation |
|----------------|----------|-----------|
| -10% | 18x | $486M |
| Base | 22x | $660M |
| +10% | 26x | $858M |
| +25% | 30x | $1,125M |
{#s3-55}

#### Multiple Sensitivity {#s3-56}

| Multiple | Valuation | Implied Price/Token (100M supply) |
|----------|-----------|-----------------------------------|
| 15x | $450M | $4.50 |
| 20x | $600M | $6.00 |
| 25x | $750M | $7.50 |
| 30x | $900M | $9.00 |
{#s3-57}

### Key Takeaways {#s3-58}

1. **Multiple ranges are wide** - DEX protocols trade at 15-50x revenue depending on positioning
2. **Capital efficiency drives premium** - Higher Revenue/TVL justifies higher multiples
3. **Qualitative factors matter** - Growth, competitive position, and risk profile determine multiple selection
4. **Central tendency is 20-25x** - For established DEXs with stable market share
5. **Option value adds premium** - Protocols with fee switch options (like Uniswap) trade above revenue-based fundamentals
{#s3-59}

## 5.3 Precedent Transactions {#5-3-precedent-transactions}

Precedent transaction analysis values a protocol by reference to the valuations implied by comparable transactions—mergers, acquisitions, token sales, and treasury diversification deals. {#s4-1}

### 5.3.1 Building the Precedent Transaction Database {#s4-2}

The DAO M&A market is young, but a growing number of precedent transactions provide valuable reference points. {#s4-3}

#### Fei Protocol / Rari Capital Merger (2021) {#s4-4}

**Transaction Structure:**
- Fei Protocol and Rari Capital merged their treasuries and governance
- Structured as governance token swap reflecting relative treasury values and protocol fundamentals
- One of the first significant DAO-to-DAO mergers
{#s4-5}

**Key Precedent Established:**
- Governance token exchange mechanics
- Treasury-based valuation methodology
- Multi-DAO governance integration
{#s4-6}

::: note {#s4-7} Critical Due Diligence Lesson
The merger was subsequently impacted by the **Fei/Rari exploit**, where a vulnerability in Rari's Fuse lending pools resulted in approximately $80 million in losses.

**Implications:**
- Smart contract due diligence is **critical** in DAO M&A
- Historical code audits do not guarantee future security
- Acquirers must perform comprehensive technical review
- This topic is covered extensively in Part III
:::

#### Gnosis / xDAI Merger (2021) {#s4-8}

**Transaction Structure:**
- Gnosis and xDAI merged
- xDAI token holders received GNOSIS tokens
- Exchange ratio determined by relative market capitalizations adjusted for treasury values
{#s4-9}

**Strategic Rationale:**
- Combined Gnosis's decentralized applications with xDAI's sidechain infrastructure
- Infrastructure + application layer integration
{#s4-10}

**Implied Valuation Metrics:**
- Approximately **15-20x revenue** for xDAI's bridge and chain operations
- Premium for infrastructure assets
- Reflects strategic value of chain operations
{#s4-11}

#### Kraken Acquisition of Staked (2021) {#s4-12}

**Transaction Details:**
- Kraken (centralized exchange) acquired Staked (institutional staking provider)
- Reported value: Estimated in the low hundreds of millions
- CeFi-acquires-DeFi-infrastructure transaction
{#s4-13}

**Market Implications:**
- Demonstrates traditional acquirer interest in DeFi service providers
- Infrastructure assets command premium valuations
- Institutional staking services seen as strategic
{#s4-14}

#### Uniswap Acquisition of Genie (2022) {#s4-15}

**Transaction Details:**
- Uniswap Labs (the company, not the DAO) acquired NFT marketplace aggregator Genie
- Strategic acquisition to expand into NFT aggregation
{#s4-16}

**Note:** While the DAO did not directly execute this transaction, it illustrates how protocol-adjacent entities pursue strategic acquisitions. {#s4-17}

#### OTC Token Sales & Treasury Diversification Deals {#s4-18}

Institutional OTC purchases of governance tokens from DAO treasuries provide precedent transaction data: {#s4-19}

#### a16z Investments {#s4-20}

- Various protocol token investments at negotiated valuations
- Typically structured with lock-up periods
- Premium for strategic partnership value
{#s4-21}

#### Paradigm Strategic Token Purchases {#s4-22}

- Direct token purchases from treasuries
- Often includes governance participation rights
- Valuation based on fundamental analysis + strategic premium
{#s4-23}

#### Common OTC Discount Structure {#s4-24}

**Typical terms:**
- **Discount:** 10-30% below market price
- **Lock-up period:** 1-3 years
- **Vesting:** Linear or cliff vesting
- **Governance rights:** Often retained during lock-up
{#s4-25}

::: note {#s4-26} OTC Valuation Reference
OTC transactions provide valuable data points for **private market valuations** and help calibrate public market multiples. The discount reflects:
- Illiquidity during lock-up period
- Market risk during vesting
- Strategic value to the DAO (treasury diversification)
:::

### 5.3.2 Applying Precedent Multiples {#s4-27}

#### Control Premiums in Traditional M&A {#s4-28}

In traditional M&A, acquirers typically pay a **30-50% premium** over trading prices because:
- Acquirers gain **control** of the company
- Strategic synergies justify premium pricing
- Competitive bidding dynamics drive up prices
- Ability to extract full value from the business
{#s4-29}

#### Control Premiums in DAO Transactions {#s4-30}

For DAO transactions, control premiums are generally **smaller** than traditional M&A: {#s4-31}

**Recommended range: 15-30%** (vs. 30-50% in traditional M&A) {#s4-32}

#### Why Lower Control Premiums? {#s4-33}

**1. Limited Control Rights**
- Acquiring majority of governance tokens ≠ acquiring a company
- Other token holders retain participation rights
- Cannot unilaterally change protocol direction
- Governance is more distributed and resistant to change
{#s4-34}

**2. Fork Risk**
- Open-source nature means value can be "forked away"
- If acquirer's direction is unpopular, community can fork
- Token holders have credible exit option
- Limits acquirer's ability to extract value
{#s4-35}

**3. Governance Inertia**
- Protocol governance can be more resistant to change than corporate governance
- Requires community consensus for major changes
- Technical changes require developer buy-in
- Slower decision-making process
{#s4-36}

**4. Limited Synergy Capture**
- Harder to realize synergies in decentralized context
- Cannot simply "merge operations"
- Integration requires community approval
- Execution risk is higher
{#s4-37}

::: key {#s4-38} When Higher Control Premiums Apply
Higher control premiums (25-40%) may be justified when:
- Strong strategic synergies are clearly achievable
- Target protocol has governance structure enabling decisive action
- Acquirer has clear plan for value creation
- Competitive bidding situation exists
- Target has unique technical assets or intellectual property
:::

### 5.3.3 Transaction Multiple Framework {#s4-39}

#### Precedent Transaction Multiple Calculation {#s4-40}

```text {#s4-41}
Transaction Value = Trading Price × (1 + Control Premium)

Then calculate:
P/R Multiple = Transaction Value / Annual Revenue
```

**Example:**
- Protocol trading at $500M market cap
- Annual revenue: $25M
- Trading multiple: 20x
- Control premium: 25%
- Transaction value: $500M × 1.25 = $625M
- Transaction multiple: 25x revenue
{#s4-42}

#### Applying to Target Protocol {#s4-43}

**Step 1:** Identify comparable precedent transactions
- Similar economic function
- Similar size and stage
- Similar strategic rationale
{#s4-44}

**Step 2:** Calculate transaction multiples
- Revenue multiples from precedent deals
- Adjust for market conditions (bull/bear market)
- Consider time elapsed since transaction
{#s4-45}

**Step 3:** Select appropriate multiple range
- Consider target's strategic value
- Assess synergy potential
- Evaluate competitive dynamics
{#s4-46}

**Step 4:** Apply control premium
- 15-20% for standard DAO transaction
- 20-30% for strategic acquisition with clear synergies
- Adjust based on governance structure
{#s4-47}

### 5.3.4 Case Example: Valuing Protocol for Acquisition {#s4-48}

#### Target Protocol: Mid-Tier Lending Protocol {#s4-49}

**Metrics:**
- Current market cap: $400M
- Annual revenue: $20M
- Current P/R multiple: 20x
- Peer trading multiples: 18-25x
{#s4-50}

**Precedent Transactions:**
- Similar lending protocol acquired at 22x (including 20% premium)
- Another lending protocol merged at 24x (including 25% premium)
{#s4-51}

**Strategic Synergy Analysis:**
- Acquirer can integrate lending markets
- Reduce infrastructure redundancy
- Cross-sell to existing user base
- Estimated synergy value: $75M
{#s4-52}

#### Valuation Calculation {#s4-53}

#### Method 1: Precedent Multiple {#s4-54}

```text {#s4-55}
Median precedent multiple: 23x
Valuation = $20M × 23 = $460M
```

#### Method 2: Trading Multiple + Control Premium {#s4-56}

```text {#s4-57}
Trading value: $400M
Control premium: 25%
Valuation = $400M × 1.25 = $500M
```

#### Method 3: DCF + Synergies {#s4-58}

```text {#s4-59}
Standalone DCF value: $450M
Synergy value: $75M
Total value to acquirer: $525M
```

#### Valuation Range {#s4-60}

#### Precedent transaction analysis suggests: $460-525M {#s4-61}

#### Price negotiation likely occurs in: $475-500M range {#s4-62}

::: note {#s4-63} Negotiation Dynamics
Target wants valuation at high end (near $500M) based on strategic synergies.

Acquirer wants valuation at low end (near $460M) based on standalone precedent multiples.

Final price typically reflects **relative negotiating power** and competitive dynamics (other bidders present).
:::

### Key Takeaways {#s4-64}

1. **Precedent transactions provide real-world validation** of valuation multiples
2. **DAO control premiums are lower** (15-30%) than traditional M&A (30-50%)
3. **Fork risk limits control value** - Open-source protocols can be forked if governance goes wrong
4. **OTC deals provide private market benchmarks** - Typically 10-30% discount to public markets
5. **Strategic synergies matter** - But harder to realize in decentralized context
6. **Smart contract due diligence is critical** - Technical risk can destroy transaction value
{#s4-65}

## Practice Exercise 5.1 {#practice-exercise-5-1}

**Construct a comprehensive comparable analysis for the liquid staking sector.** {#s5-1}

**Protocols to include:**
- Lido
- Rocket Pool
- Frax Ether
- Coinbase cbETH
- Any other relevant protocols
{#s5-2}

**Calculate for each comparable:**
1. **P/R (Price-to-Revenue) multiple**
   ```
   P/R = Fully Diluted Market Cap / Annualized Protocol Revenue
   ```
2. **Market Cap/TVL ratio**
   ```
   MC/TVL = Market Cap / Total Value Locked
   ```
3. **Revenue/TVL (capital efficiency)**
   ```
   Rev/TVL = Annual Revenue / TVL
   ```
4. **Token unlock schedule assessment**
   - Float ratio
   - Major upcoming unlocks
{#s5-3}

**Then:** {#s5-4}

Identify the appropriate multiple range for a new liquid staking protocol entering the market with:
- $500 million TVL
- $15 million in annualized revenue
- 3% commission rate (competitive with Lido)
- Multi-chain deployment (Ethereum + 2 L2s)
{#s5-5}

**Justify your multiple selection based on:**
- Position within peer group distribution
- Growth expectations vs. peers
- Capital efficiency comparison
- Risk factors (new entrant, execution risk)
- Competitive positioning
{#s5-6}

**Deliverable format:**
- Comparable company table with all metrics
- Distribution analysis (25th, 50th, 75th percentile)
- Multiple selection rationale
- Implied valuation range for target protocol
- Investment recommendation
{#s5-7}

::: ship {#ship}
Write the comparable company analysis from Practice Exercise 5.1, with the peer group and why each peer is in it.
:::

::: explain
- Can you construct a peer group and apply multiples?
- Which protocol did you leave out of the peer group, and what would have changed if it were in?
:::

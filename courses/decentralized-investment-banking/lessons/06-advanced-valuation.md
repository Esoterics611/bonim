---
id: advanced-valuation
course: decentralized-investment-banking
n: 6
week: 6
title: Advanced Valuation Frameworks
locale: en
minutes: 56
status: draft
book: true
sources:
  - vanguard-academy/english-book/part-2-valuation/chapter-6-advanced/README.md
  - vanguard-academy/english-book/part-2-valuation/chapter-6-advanced/6.1-network-value-models.md
  - vanguard-academy/english-book/part-2-valuation/chapter-6-advanced/6.2-real-options.md
  - vanguard-academy/english-book/part-2-valuation/chapter-6-advanced/6.3-sotp-valuation.md
  - vanguard-academy/english-book/part-2-valuation/chapter-6-advanced/6.4-triangulation.md
  - vanguard-academy/english-book/part-2-valuation/chapter-6-advanced/6.5-common-pitfalls.md
  - vanguard-academy/english-book/part-2-valuation/chapter-6-advanced/review-questions.md
---

## Chapter 6 Overview {#chapter-6-overview}

This chapter covers sophisticated valuation methodologies that go beyond traditional DCF and comparable company analysis. These frameworks are particularly important for protocols where value derives from network effects, strategic optionality, or multiple distinct business lines. {#s1-1}

### Chapter Overview {#s1-2}

#### 6.1 Network Value Models {#s1-3}

- Metcalfe's Law and token valuation
- NVT Ratio (Network Value to Transactions)
- Token velocity problem and Quantity Theory of Money
- When network models apply vs. cash flow models
{#s1-4}

#### 6.2 Real Options Analysis {#s1-5}

- Protocols as portfolios of real options
- Fee switch options, chain expansion options, product extensions
- Black-Scholes adaptation for protocol options
- Decision tree analysis for strategic choices
{#s1-6}

#### 6.3 Sum-of-the-Parts Valuation {#s1-7}

- When SOTP is appropriate
- Case study: MakerDAO/Sky multi-business valuation
- Valuing distinct protocol components independently
- Aggregating component values
{#s1-8}

#### 6.4 Triangulation and the Football Field Chart {#s1-9}

- Combining multiple valuation methodologies
- Presenting valuation ranges professionally
- Interpreting divergence across methods
- Building conviction in valuation conclusions
{#s1-10}

#### 6.5 Common Valuation Pitfalls {#s1-11}

- The FDV trap
- TVL valuation fallacy
- Circular valuation from token incentives
- Narrative premium problem
- Token unlock schedule blindness
{#s1-12}

### Why Advanced Frameworks Matter {#s1-13}

Traditional valuation methods (DCF, comps) work well for cash-flow-generating protocols with clear financial profiles. However, many protocols derive significant value from sources that traditional frameworks struggle to capture: {#s1-14}

**Network effects:** Layer 1 blockchains, communication protocols, and social networks derive value from user base size and growth dynamics. {#s1-15}

**Strategic optionality:** Protocols with unused capabilities (fee switches, multi-chain expansion potential, product extensions) have real options that traditional DCF undervalues. {#s1-16}

**Multiple business lines:** Protocols operating several distinct businesses (like MakerDAO with crypto lending, RWA, stablecoin, and SubDAOs) require sum-of-the-parts analysis. {#s1-17}

**Future capabilities:** Many protocols are valued on what they *could become* rather than current cash flows—requiring option-based frameworks. {#s1-18}

### Learning Objectives {#s1-19}

By the end of this chapter, you will be able to:
1. Apply network value models (Metcalfe's Law, NVT) to infrastructure protocols
2. Value protocol optionality using real options frameworks
3. Construct sum-of-the-parts valuations for multi-business protocols
4. Create professional football field charts combining multiple methodologies
5. Identify and avoid common valuation pitfalls in crypto
6. Determine which valuation methodology is most appropriate for different protocol types
{#s1-20}

### Framework Selection Guide {#s1-21}

| Protocol Type | Primary Method | Secondary Methods |
|--------------|----------------|-------------------|
| Cash-flow protocols (DEX, lending) | DCF, Comps | SOTP if multi-product |
| Infrastructure (L1, L2) | Network models | DCF for fee revenue, Options |
| Early-stage protocols | Comps, Options | DCF with high discount rate |
| Multi-business protocols | SOTP | DCF for each component |
| Optionality-rich protocols | Real options | DCF for base case + options |
{#s1-22}

::: note {#s1-23} Triangulation is Key
Professional valuations rarely rely on a single method. The most credible analyses present multiple approaches and explain why they converge (or diverge). The football field chart is the standard presentation format.
:::

### Chapter Structure {#s1-24}

Each section provides:
- Theoretical framework and mathematical foundation
- Practical application examples with real protocols
- Step-by-step calculation methodologies
- Limitations and appropriate use cases
- Case studies demonstrating application
{#s1-25}

## 6.1 Network Value Models {#6-1-network-value-models}

Some protocols derive their value primarily from **network effects** rather than direct cash flow generation. For these protocols, network value models provide an important complementary valuation approach. {#s2-1}

### 6.1.1 Metcalfe's Law and Token Valuation {#s2-2}

#### The Law {#s2-3}

**Metcalfe's Law** states that the value of a network is proportional to the square of the number of connected users: {#s2-4}

```text {#s2-5}
V ∝ n²
```

Where:
- V = Network value
- n = Number of network participants
{#s2-6}

#### Theoretical Foundation {#s2-7}

The logic: If a network has *n* users, the number of potential connections is approximately n(n-1)/2, which grows quadratically with n. Each connection has value, so total network value grows with the square of users. {#s2-8}

#### Empirical Research {#s2-9}

**Alabi (2017):** Found that Bitcoin and Ethereum market values were reasonably well-explained by Metcalfe's Law using daily active addresses as the network size metric. {#s2-10}

**Peterson (2018):** Extended this analysis and found that a **generalized Metcalfe model** (V ∝ n^1.5, a modified exponent) provided the best fit for Bitcoin's historical valuation. {#s2-11}

::: note {#s2-12} Modified Exponents
Research suggests the pure quadratic relationship (n²) may be too strong. Modified exponents between 1.5 and 2.0 often provide better empirical fits:

- **n^1.5:** Best fit for Bitcoin (Peterson)
- **n^1.7:** Good fit for social networks
- **n^2.0:** Theoretical Metcalfe maximum
:::

#### Practical Application Framework {#s2-13}

#### Step 1: Historical Regression {#s2-14}

Regress historical token price against network size metrics:
- Daily active addresses
- Weekly active addresses
- Unique wallet addresses
- Transaction count
{#s2-15}

```text {#s2-16}
ln(Price) = α + β × ln(Active Addresses) + ε
```

The coefficient β tells you the elasticity—if β ≈ 2, Metcalfe's Law holds; if β ≈ 1.5, a modified version applies. {#s2-17}

#### Step 2: Network Growth Projection {#s2-18}

Project future network growth based on:
- User acquisition trends
- Market penetration estimates
- Competitive dynamics
- Ecosystem development roadmap
{#s2-19}

#### Step 3: Value Projection {#s2-20}

Apply the estimated relationship to project future token value: {#s2-21}

```text {#s2-22}
Future Value = Current Value × (Future Users / Current Users)^β
```

#### Example: Layer 1 Protocol Valuation {#s2-23}

**Current metrics:**
- Market cap: $5 billion
- Daily active addresses: 100,000
- Historical β (elasticity): 1.6
{#s2-24}

**Projected growth:**
- Daily active addresses in 3 years: 400,000 (4x growth)
{#s2-25}

**Value projection:** {#s2-26}

```text {#s2-27}
Future Value = $5B × (400,000 / 100,000)^1.6
             = $5B × 4^1.6
             = $5B × 9.19
             = $45.95 billion
```

**Implied CAGR:** 109% per year {#s2-28}

::: note {#s2-29} Reality Check Required
Network growth projections must be realistic. A 4x increase in active users over 3 years is aggressive and requires:
- Clear user acquisition strategy
- Competitive advantages
- Market expansion opportunity
- Ecosystem development

Always sanity-check network projections against comparable protocol growth rates.
:::

### 6.1.2 Limitations of Metcalfe's Law for Protocols {#s2-30}

Metcalfe's Law is **best suited for:**
- **Layer 1 blockchains** (Bitcoin, Ethereum, Solana)
- **Layer 2 networks**
- **Communication protocols** where primary value is connecting participants
{#s2-31}

Metcalfe's Law is **less appropriate for:**
- **Application-layer protocols** (DEXs, lending markets)
- **Protocols with direct revenue models**
- **Protocols where users don't interact with each other**
{#s2-32}

::: key {#s2-33} When to Use Network Models
Use network value models for protocols where:
1. Network effects are the primary value driver
2. User growth is measurable and predictable
3. Users interact with each other (not just with the protocol)
4. Cash flows are minimal or difficult to project

For application-layer protocols, **direct cash flow valuation** is generally more appropriate, with network effects captured through growth rate assumptions.
:::

### 6.1.3 NVT Ratio (Network Value to Transactions) {#s2-34}

#### Definition {#s2-35}

The **NVT Ratio**, proposed by Willy Woo in 2017, is the crypto analog of the P/E ratio: {#s2-36}

```text {#s2-37}
NVT = Network Value (Market Cap) / Daily Transaction Volume (USD)
```

Or annualized: {#s2-38}

```text {#s2-39}
NVT = Market Cap / (Daily Transaction Volume × 365)
```

#### Interpretation {#s2-40}

**High NVT:** Network is overvalued relative to transaction activity (or investors are pricing in future growth) {#s2-41}

**Low NVT:** Network is undervalued, or being used primarily for transactions rather than store of value {#s2-42}

#### NVT Signal {#s2-43}

A **smoothed variant** using 90-day moving average of transaction volume: {#s2-44}

```text {#s2-45}
NVT Signal = Market Cap / MA90(Daily Transaction Volume × 365)
```

**Research finding:** NVT Signal is a useful indicator of market cycle positioning:
- **High NVT Signal** → Correlates with market tops
- **Low NVT Signal** → Correlates with market bottoms
{#s2-46}

#### Protocol-Specific NVT Application {#s2-47}

For protocol-specific valuation, calculate NVT using **protocol-specific transaction volume**: {#s2-48}

**DEX protocol:** {#s2-49}

```text {#s2-50}
NVT = Market Cap / Annual Trading Volume
```

**Lending protocol:** {#s2-51}

```text {#s2-52}
NVT = Market Cap / Annual Lending Volume
```

This provides a protocol-specific valuation signal that can be:
- Compared across peers
- Tracked over time
- Used to identify relative over/undervaluation
{#s2-53}

#### Example: DEX Protocol NVT Analysis {#s2-54}

**Protocol A:**
- Market cap: $800M
- Annual trading volume: $50B
- NVT: 0.016
{#s2-55}

**Protocol B:**
- Market cap: $600M
- Annual trading volume: $20B
- NVT: 0.030
{#s2-56}

**Interpretation:** Protocol B has a higher NVT—either it's overvalued relative to its transaction activity, or the market expects Protocol B to grow faster than Protocol A. {#s2-57}

::: note {#s2-58} Using NVT in Comparable Analysis
NVT ratios help identify which protocols in a peer group are trading at premium or discount valuations relative to their transaction activity. Combine with revenue multiples for comprehensive analysis.
:::

### 6.1.4 The Token Velocity Problem {#s2-59}

#### Quantity Theory of Money for Tokens {#s2-60}

The **Quantity Theory of Money** (MV = PQ) has been adapted to token valuation by Chris Burniske: {#s2-61}

```text {#s2-62}
M × V = P × Q
```

Where:
- **M** = Token market capitalization (money supply)
- **V** = Token velocity (how quickly tokens change hands)
- **P** = Price of the digital resource
- **Q** = Quantity of the digital resource provisioned
{#s2-63}

Rearranging: {#s2-64}

```text {#s2-65}
M = PQ / V
```

#### The Velocity Problem {#s2-66}

For a given level of economic activity (PQ), **higher token velocity reduces required token market cap**. {#s2-67}

**Implication:** If tokens circulate rapidly (high V), each token does not need to be worth very much to support a given level of economic activity. {#s2-68}

**Example:**
- Protocol has $1B annual transaction volume (PQ)
- Token velocity = 10 (each token used 10x per year)
- Required market cap: $1B / 10 = $100M
{#s2-69}

If velocity increases to 20:
- Required market cap: $1B / 20 = $50M
{#s2-70}

**Token price drops by 50% even though economic activity is unchanged!** {#s2-71}

#### Implications for Token Design {#s2-72}

Tokens with mechanisms that **reduce velocity** should command higher valuations:
1. **Staking requirements** - Lock tokens to participate in consensus
2. **Lock-up periods** - ve-tokenomics (vote-escrow model)
3. **Governance participation incentives** - Reward long-term holding
4. **Utility requirements** - Must hold tokens to access services
5. **Yield generation** - Tokens earn yield when held
{#s2-73}

::: key {#s2-74} The ve-Tokenomics Solution
The **ve (vote-escrow) model** pioneered by Curve is an economic justification for higher valuations:

By locking tokens for extended periods (up to 4 years), velocity is dramatically reduced, and the required market cap for a given level of economic activity increases.

**Example:**
- Average lock period: 2 years
- Effective velocity: ~0.5 (tokens turn over every 2 years)
- Required market cap increases by 20x vs. velocity of 10
:::

### 6.1.5 Practical Valuation Using Velocity {#s2-75}

#### Framework for Utility Token Valuation {#s2-76}

For a **utility token** (consumed or staked to access protocol services): {#s2-77}

#### Step 1: Estimate Annual Economic Throughput {#s2-78}

```text {#s2-79}
PQ = Annual fees paid, service volume, transaction value
```

#### Step 2: Estimate Token Velocity {#s2-80}

Based on:
- On-chain data (how frequently tokens change wallets)
- Comparable protocols with similar token mechanics
- Staking/lock-up participation rates
{#s2-81}

#### Step 3: Calculate Implied Market Cap {#s2-82}

```text {#s2-83}
M = PQ / V
```

#### Step 4: Per-Token Value {#s2-84}

```text {#s2-85}
Token Value = M / Circulating Supply
```

#### Example: Data Oracle Network {#s2-86}

**Assumptions:**
- Annual data request value: $500M (PQ)
- Oracle token has velocity of 5 (each token used 5x/year)
- Circulating supply: 1 billion tokens
{#s2-87}

**Calculation:** {#s2-88}

```text {#s2-89}
Implied market cap = $500M / 5 = $100M
Per-token value = $100M / 1B = $0.10
```

**Sensitivity to velocity:** {#s2-90}

| Velocity | Market Cap | Per-Token Value |
|----------|------------|-----------------|
| 2 | $250M | $0.25 |
| 5 | $100M | $0.10 |
| 10 | $50M | $0.05 |
| 20 | $25M | $0.025 |
{#s2-91}

::: note {#s2-92} Velocity Is Hard to Predict
Token velocity is one of the most difficult parameters to estimate:
- User behavior changes over time
- Token mechanics evolve
- Market conditions affect holding patterns

Always run sensitivity analysis across velocity assumptions. Small changes in velocity can have large impacts on valuation.
:::

### 6.1.6 Combining Network Models with Cash Flow Analysis {#s2-93}

Best practice: **Use network models as a complement** to cash flow analysis, not a replacement. {#s2-94}

#### Integrated Framework {#s2-95}

1. **Base case:** DCF valuation using projected cash flows
2. **Network validation:** Check if implied growth rates are consistent with network growth projections
3. **Relative valuation:** Use NVT to assess valuation vs. peers
4. **Velocity analysis:** Ensure token velocity assumptions are realistic
{#s2-96}

If network models and cash flow models diverge significantly, investigate:
- Are growth assumptions too aggressive/conservative?
- Is revenue monetization improving/declining?
- Are network effects being properly captured in cash flow projections?
{#s2-97}

### Key Takeaways {#s2-98}

1. **Metcalfe's Law applies best to infrastructure protocols** where network effects dominate value creation
2. **Modified exponents (1.5-1.7) fit better empirically** than pure quadratic (2.0)
3. **NVT ratio is crypto's P/E analog** - High NVT suggests overvaluation or growth expectations
4. **Token velocity problem is fundamental** - High velocity destroys token value
5. **ve-tokenomics and staking reduce velocity** - Justifies higher valuations
6. **Network models complement DCF** - Use both for comprehensive analysis
{#s2-99}

## 6.2 Real Options Analysis {#6-2-real-options-analysis}

Many protocols have significant value embedded in **options they have not yet exercised**. Real options analysis provides a framework for valuing these strategic possibilities. {#s3-1}

### 6.2.1 Protocols as Portfolios of Real Options {#s3-2}

#### What Are Real Options? {#s3-3}

**Real options** are strategic choices that give protocols the right, but not the obligation, to take specific actions in the future. Unlike financial options on securities, real options involve operational decisions about:
- Product launches
- Market expansion
- Technology investments
- Strategic pivots
{#s3-4}

#### Common Real Options in DeFi {#s3-5}

#### 1. Fee Switch Option {#s3-6}

**Definition:** The option to activate protocol revenue capture. {#s3-7}

**Canonical Example:** Uniswap's fee switch {#s3-8}

**Option Characteristics:**
- **Underlying asset:** Future fee revenue stream
- **Exercise price:** Competitive cost of activation (LP attrition, regulatory risk)
- **Exercise decision:** Governance vote to activate
- **Expiration:** Does not expire (perpetual option)
{#s3-9}

**Value drivers:**
- Magnitude of potential fee revenue
- Probability of activation
- Timing of activation
- Competitive impact (will fees drive liquidity away?)
{#s3-10}

::: note {#s3-11} Why Uniswap Trades at Premium
UNI's market cap has historically been $4-10 billion despite capturing **zero protocol revenue**. The market is pricing the **option value** of future fee capture.

This explains the puzzle: How can a "zero-revenue governance token" have multi-billion dollar valuation? Answer: Optionality.
:::

#### 2. Chain Expansion Option {#s3-12}

**Definition:** The option to deploy the protocol on additional blockchains. {#s3-13}

**Economics:**
- **Exercise price:** Development resources required for deployment
- **Payoff:** Access to new user base and liquidity pool
- **Value drivers:** Growth potential of target chain, deployment cost, competitive dynamics
{#s3-14}

**Example:** Aave deploying to Polygon, Avalanche, Arbitrum, etc. {#s3-15}

Each new chain is a separate option with independent value. The protocol holds a **portfolio of chain expansion options**. {#s3-16}

#### 3. Product Extension Option {#s3-17}

**Definition:** The option to launch new products leveraging existing user base and technology. {#s3-18}

**Example:** Aave's launch of GHO (stablecoin)
- Leveraged existing lending infrastructure
- Entered stablecoin market
- Monetized existing user relationships
{#s3-19}

**Value drivers:**
- Size of addressable market for new product
- Synergies with existing products
- Competitive positioning in new market
- Development costs
{#s3-20}

#### 4. Acquisition Option {#s3-21}

**Definition:** The option to acquire other protocols or strategic assets using treasury resources. {#s3-22}

**Characteristics:**
- DAOs with large treasuries hold portfolios of acquisition options
- Value depends on availability and pricing of attractive targets
- Strategic value from technology, users, or market position
{#s3-23}

#### Why Traditional DCF Undervalues Options {#s3-24}

Traditional DCF assumes a **single predetermined path**. It cannot capture:
- Value of **flexibility** to change course
- Value of **waiting** for information before deciding
- Value of **multiple strategic paths** the protocol could pursue
{#s3-25}

Real options analysis addresses this limitation. {#s3-26}

### 6.2.2 Black-Scholes Adapted for Protocol Options {#s3-27}

While full real options modeling is complex, a **simplified Black-Scholes framework** can provide order-of-magnitude estimates for specific protocol options. {#s3-28}

#### Black-Scholes for Financial Options {#s3-29}

The Black-Scholes formula values European call options: {#s3-30}

```text {#s3-31}
C = S × N(d₁) - K × e^(-rT) × N(d₂)
```

Where:
- C = Call option value
- S = Current stock price
- K = Strike price
- r = Risk-free rate
- T = Time to expiration
- N(d) = Cumulative normal distribution
{#s3-32}

#### Adapting for Real Options {#s3-33}

Map real option parameters to Black-Scholes inputs: {#s3-34}

| Financial Option | Real Option (Protocol) |
|------------------|------------------------|
| Stock price (S) | PV of project cash flows |
| Strike price (K) | Investment required to exercise |
| Time to expiration (T) | Time until option expires |
| Volatility (σ) | Uncertainty in project value |
| Risk-free rate (r) | Treasury rate |
{#s3-35}

### 6.2.3 Case Study: Valuing Uniswap's Fee Switch Option {#s3-36}

#### Setup {#s3-37}

**Option characteristics:**
- Protocol can activate fee switch at any time (American option, but model as perpetual)
- Activation redirects portion of trading fees to UNI holders
{#s3-38}

#### Inputs {#s3-39}

**S (Current value of underlying asset):** {#s3-40}

```text {#s3-41}
Current trading fees: $500M annually
Protocol take rate if activated: 15%
Protocol revenue: $500M × 15% = $75M annually
Revenue multiple: 15x
PV of fee stream: $75M × 15 = $1,125M
```

**K (Exercise price):** {#s3-42}

```text {#s3-43}
Competitive cost of activation:
- Expected LP attrition: -20% TVL
- Market cap impact: ~$300-500M
- Regulatory risk premium: included in volatility

Estimated K: $400M
```

**T (Time horizon):** {#s3-44}

```text {#s3-45}
Option does not expire; use 5 years as analytical horizon
```

**r (Risk-free rate):** {#s3-46}

```text {#s3-47}
4% (current Treasury rate)
```

**σ (Volatility):** {#s3-48}

```text {#s3-49}
80% (reflecting high uncertainty in future fee revenue)
- Trading volume volatility
- Competitive dynamics
- Regulatory uncertainty
- Market cycles
```

#### Simplified Calculation {#s3-50}

Using Black-Scholes with these parameters: {#s3-51}

```text {#s3-52}
Call option value ≈ $700-900 million
```

This represents the value of optionality alone—before considering any current cash flows. {#s3-53}

#### Interpretation {#s3-54}

::: key {#s3-55} Option Value Explains UNI Valuation
This analysis shows why UNI's market cap can rationally be $4-10 billion:
- Base governance value: ~$1-2B
- Fee switch option value: ~$0.7-0.9B
- Other optionality (product extensions, acquisitions): ~$0.5-1B
- Network effects and ecosystem positioning: ~$1-5B

**Total: $3.2-8.9B** ✓

The market is **not irrational**—it's pricing multiple sources of value beyond current cash flows.
:::

#### Sensitivity Analysis {#s3-56}

| Parameter | Low | Base | High |
|-----------|-----|------|------|
| S (PV fees) | $800M | $1,125M | $1,500M |
| K (Exercise cost) | $300M | $400M | $500M |
| σ (Volatility) | 60% | 80% | 100% |
| **Option Value** | **$500M** | **$800M** | **$1,100M** |
{#s3-57}

Higher volatility **increases** option value (unlike stock price, where volatility is bad)—this is a key property of options. {#s3-58}

### 6.2.4 Decision Trees for Strategic Optionality {#s3-59}

When the protocol faces a **discrete set of strategic choices**, decision tree analysis provides a more intuitive framework than Black-Scholes. {#s3-60}

#### Framework Structure {#s3-61}

**Decision nodes** (squares): Points where protocol chooses action
**Uncertainty nodes** (circles): Points where outcomes are probabilistic {#s3-62}

#### Example: Lending Protocol Launching Stablecoin {#s3-63}

#### Decision Node 1: Launch stablecoin? {#s3-64}

**Option A: Do not launch**
- Protocol value remains at base case: **$500M**
- No upside, no downside
{#s3-65}

**Option B: Launch stablecoin**
- Proceed to uncertainty node
- Development cost: $20M
{#s3-66}

#### Uncertainty Node: Stablecoin adoption outcome {#s3-67}

**Success (40% probability):**
- Stablecoin reaches $3B supply
- Annual revenue: $90M (3% of supply)
- Incremental value: $90M × 15x = $1,350M
- **Total value: $1,850M**
{#s3-68}

**Moderate success (35% probability):**
- Stablecoin reaches $500M supply
- Annual revenue: $15M
- Incremental value: $15M × 15x = $225M
- **Total value: $725M**
{#s3-69}

**Failure (25% probability):**
- Stablecoin fails to gain traction
- Development costs wasted: -$20M
- **Total value: $480M**
{#s3-70}

#### Expected Value Calculation {#s3-71}

**Expected Value of Launch:** {#s3-72}

```text {#s3-73}
EV = (0.40 × $1,850M) + (0.35 × $725M) + (0.25 × $480M)
   = $740M + $253.75M + $120M
   = $1,113.75M
```

**Expected Value of No Launch:** {#s3-74}

```text {#s3-75}
EV = $500M
```

**Net Value of Option:** {#s3-76}

```text {#s3-77}
Option Value = $1,113.75M - $500M = $613.75M
```

::: key {#s3-78} Decision: Launch the stablecoin
Expected value is $1,113.75M vs. $500M base case.

Even with 25% probability of failure, the positive scenarios have sufficiently high payoffs to justify the investment.
:::

#### Sensitivity to Success Probability {#s3-79}

| Success Probability | EV (Launch) | Decision |
|---------------------|-------------|----------|
| 20% | $936M | Launch |
| 30% | $1,025M | Launch |
| 40% | $1,114M | Launch |
| 50% | $1,202M | Launch |
{#s3-80}

Launch is justified unless success probability falls below ~15%. {#s3-81}

### 6.2.5 Multi-Stage Decision Trees (Compound Options) {#s3-82}

Real power comes from modeling **sequential decisions**—where exercising one option creates additional options. {#s3-83}

#### Example: Stablecoin → Multi-Chain → Collateral Expansion {#s3-84}

**Stage 1: Launch stablecoin** (as above) {#s3-85}

**Stage 2 (conditional on success): Expand to new chains**
- If stablecoin succeeds, option to deploy to Polygon, Arbitrum, etc.
- Each chain deployment is additional option
- Value: $200-400M in NPV
{#s3-86}

**Stage 3 (conditional on Stage 2): Add alternative collateral**
- If multi-chain succeeds, option to support additional collateral types
- Expand market size
- Value: $300-600M in NPV
{#s3-87}

**Total compound option value:** {#s3-88}

```text {#s3-89}
Base + Stage 1 + Stage 2 + Stage 3
$500M + $614M + $300M + $450M = $1,864M
```

This **compound option value** can be much larger than the value of any individual option, because success at each stage creates valuable future options. {#s3-90}

::: note {#s3-91} Real Options Capture Strategic Platforms
Protocols designed as **strategic platforms** with multiple expansion paths have much higher real options value than single-product protocols.

This explains why investors value protocols with:
- Strong technical teams (capable of executing multiple options)
- Large treasuries (can fund option exercise)
- Flexible architectures (easier to extend)
- Network effects (make extensions more valuable)
:::

### 6.2.6 When to Use Real Options Analysis {#s3-92}

#### Appropriate Use Cases {#s3-93}

✅ **Use real options when:**
- Protocol has clear strategic choices to make
- Outcomes are uncertain but can be modeled probabilistically
- Flexibility and timing have significant value
- Traditional DCF undervalues strategic optionality
{#s3-94}

#### Not Appropriate When: {#s3-95}

❌ **Avoid real options when:**
- Options are too vague to quantify
- Exercise timing is entirely unclear
- Probability distributions cannot be reasonably estimated
- Complexity obscures rather than illuminates
{#s3-96}

#### Integration with Other Methods {#s3-97}

Best practice: Use real options to **supplement DCF**, not replace it:
1. **Base case DCF:** Value protocol assuming current strategy continues
2. **Real options analysis:** Value specific strategic options separately
3. **Total value:** Sum of base case + option values
4. **Triangulation:** Compare to comparable multiples and market prices
{#s3-98}

### Key Takeaways {#s3-99}

1. **Protocols are portfolios of real options** - Fee switches, chain expansions, product extensions, acquisitions
2. **Traditional DCF undervalues flexibility** - Real options capture value of strategic choices
3. **Black-Scholes can estimate option values** - Adapted framework provides order-of-magnitude valuations
4. **Decision trees are intuitive** - Better than Black-Scholes for discrete strategic choices
5. **Compound options are valuable** - Sequential options create platform value
6. **Integrate with DCF** - Use options to supplement, not replace, cash flow analysis
{#s3-100}

## 6.3 Sum-of-the-Parts Valuation {#6-3-sum-of-the-parts-valuation}

Sum-of-the-parts (SOTP) valuation is appropriate when a protocol operates **multiple distinct business lines** that have different risk/return profiles and could theoretically be valued independently. {#s4-1}

### 6.3.1 When SOTP Is Appropriate {#s4-2}

#### Ideal Candidates for SOTP {#s4-3}

**Multi-product protocols** where:
1. Business lines serve different markets or customers
2. Revenue streams have different growth rates and risk profiles
3. Each component could theoretically operate independently
4. Components use different economic models
{#s4-4}

#### Examples of SOTP Candidates {#s4-5}

**MakerDAO/Sky with SubDAO structure:**
- Each SubDAO (Spark, farming strategies, RWA allocation) operates semi-independently
- Different risk profiles: crypto collateral vs. RWA vs. stablecoin operations
- Can be valued using methodology appropriate to each business model
{#s4-6}

**Multi-product protocols like Aave:**
- Core lending markets (established, stable growth)
- GHO stablecoin (early stage, high growth potential)
- Governance and protocol services
- Each generates different revenue with different characteristics
{#s4-7}

**Layer 2 ecosystems like Optimism:**
- Sequencer revenue (infrastructure business)
- Governance token value (ecosystem coordination)
- Ecosystem grants and development (strategic value)
{#s4-8}

::: note {#s4-9} SOTP vs. Consolidated Valuation
**Use consolidated DCF when:**
- Single business model
- Integrated operations
- Unified revenue stream

**Use SOTP when:**
- Multiple distinct businesses
- Different growth/risk profiles
- Components could be separated or sold independently
:::

### 6.3.2 SOTP Methodology {#s4-10}

#### Step 1: Segment the Business {#s4-11}

Identify distinct business components:
- What economic function does each serve?
- What are the revenue drivers?
- Could this component operate independently?
{#s4-12}

#### Step 2: Value Each Component {#s4-13}

Apply the **most appropriate valuation method** for each component:
- **Mature, cash-generating:** DCF or revenue multiples
- **Growth stage:** Comparable company multiples
- **RWA/treasury:** Mark-to-market or discounted cash flow
- **Strategic/ecosystem:** Real options or market benchmarks
{#s4-14}

#### Step 3: Sum Component Values {#s4-15}

```text {#s4-16}
Protocol Value = Σ(Component Values) + Treasury + Adjustments
```

#### Step 4: Apply Adjustments {#s4-17}

Consider:
- **Conglomerate discount:** -10-20% if components lack synergies
- **Integration premium:** +10-20% if components have strong synergies
- **Corporate costs:** Subtract shared overhead not allocated to components
{#s4-18}

### 6.3.3 Case Study: MakerDAO/Sky Sum-of-the-Parts {#s4-19}

MakerDAO (rebranded as Sky) operates multiple distinct business lines, making it an ideal SOTP candidate. {#s4-20}

#### Component 1: Crypto-Collateralized Lending {#s4-21}

**Business description:**
- Traditional DeFi lending: users deposit crypto (ETH, stETH, etc.) as collateral
- Borrow DAI/USDS stablecoin
- Earn stability fees (interest)
{#s4-22}

**Financial metrics:**
- Estimated annual revenue: **$50 million**
- Growth rate: Low (mature market, declining share)
- Risk profile: Medium (smart contract risk, collateral volatility)
{#s4-23}

**Valuation approach:**
- **Multiple:** 12-15x revenue (mature, lower-growth business line)
- **Rationale:** Comparable to mature lending protocols
- **Value range:** **$600-750 million**
{#s4-24}

#### Component 2: Real-World Asset (RWA) Revenue {#s4-25}

**Business description:**
- Collateral backed by traditional financial assets
- US Treasury bills, corporate bonds, other RWAs
- Generates yield from traditional finance
{#s4-26}

**Financial metrics:**
- Estimated annual revenue: **$150 million**
- Growth rate: Medium (expanding RWA allocation)
- Risk profile: Lower (backed by traditional assets, but regulatory risk)
{#s4-27}

**Valuation approach:**
- **Multiple:** 8-12x revenue
- **Rationale:** Lower than pure DeFi (more predictable, but faces TradFi competition and regulatory risk)
- **Value range:** **$1,200-1,800 million**
{#s4-28}

::: key {#s4-29} Why Lower Multiple for RWA?
RWA business lines trade at lower multiples than pure DeFi because:
- More predictable (less upside)
- Compete with traditional finance (lower margins)
- Regulatory risk (more scrutiny)
- Less "pure crypto" premium

But they're more stable and institutional-friendly.
:::

#### Component 3: Spark Protocol (Lending Market) {#s4-30}

**Business description:**
- Fork of Aave, operated as SubDAO
- Full-featured lending market
- Integrated with MakerDAO ecosystem
{#s4-31}

**Financial metrics:**
- Estimated annual revenue: **$30 million**
- Growth rate: High (growth-stage protocol)
- Risk profile: Medium (newer protocol, but proven technology)
{#s4-32}

**Valuation approach:**
- **Multiple:** 15-20x revenue
- **Rationale:** Growth-stage lending protocol with MakerDAO support
- **Value range:** **$450-600 million**
{#s4-33}

#### Component 4: DSR/SSR Revenue (Savings Rate) {#s4-34}

**Business description:**
- DAI/USDS Savings Rate: interest paid to stablecoin holders
- Revenue = spread between yield earned on reserves and rate paid out
- May be positive or negative depending on competitive environment
{#s4-35}

**Financial metrics:**
- Estimated net contribution: **$20-50 million**
- Highly variable based on market conditions
{#s4-36}

**Valuation approach:**
- **Multiple:** 10x (moderate quality, cyclical)
- **Value range:** **$200-500 million**
{#s4-37}

::: note {#s4-38} DSR Can Be Negative
When competing for stablecoin market share, MakerDAO may pay more in DSR than it earns on deployed capital. This component could be a **cost center** rather than revenue generator.

In competitive environments (high DeFi yields), DSR is negative. In calm markets (low competing yields), DSR is positive.
:::

#### Component 5: Treasury Value {#s4-39}

**Holdings:**
- Stablecoins (USDC, USDT)
- ETH
- Protocol-owned liquidity
- Other assets
{#s4-40}

**Valuation:**
- **Mark-to-market:** Current market value
- Exclude MKR/SKY tokens (not liquid, circular)
- **Estimated value:** **$200-400 million**
{#s4-41}

#### Component 6: Brand and Ecosystem Value {#s4-42}

**Intangible assets:**
- MakerDAO/Sky brand value
- Regulatory positioning (one of oldest, most established)
- Ecosystem partnerships
- Developer mindshare
{#s4-43}

**Valuation approach:**
- Difficult to quantify directly
- **Captured implicitly** through premium multiples on revenue-generating components
- Or added as separate premium: $100-300M
{#s4-44}

### 6.3.4 SOTP Valuation Summary {#s4-45}

#### Component Value Aggregation {#s4-46}

| Component | Low Estimate | High Estimate | Midpoint |
|-----------|-------------|---------------|----------|
| Crypto lending | $600M | $750M | $675M |
| RWA revenue | $1,200M | $1,800M | $1,500M |
| Spark Protocol | $450M | $600M | $525M |
| DSR/SSR | $200M | $500M | $350M |
| Treasury | $200M | $400M | $300M |
| **Total** | **$2,650M** | **$4,050M** | **$3,350M** |
{#s4-47}

#### Per-Token Valuation {#s4-48}

**Token supply:** ~900,000 MKR outstanding (after burns) {#s4-49}

| Scenario | Total Value | Per MKR Token |
|----------|-------------|---------------|
| Low | $2,650M | $2,944 |
| Mid | $3,350M | $3,722 |
| High | $4,050M | $4,500 |
{#s4-50}

::: note {#s4-51} SOTP Reveals Diversification Value
This analysis demonstrates the value of MakerDAO's **diversified business model**:
- Not dependent on single revenue stream
- RWA provides stability
- Crypto lending provides DeFi exposure
- Spark provides growth optionality

The market should value this diversification positively (lower risk) or negatively (conglomerate discount), depending on execution.
:::

### 6.3.5 SOTP Adjustments {#s4-52}

#### Synergy Premium {#s4-53}

If components work better together than separately, add **synergy premium:** {#s4-54}

**Positive synergies:**
- Shared liquidity (DAI used across all components)
- Brand halo effect
- Integrated user experience
- Technical infrastructure sharing
{#s4-55}

**Estimated synergy value:** +10-15% premium {#s4-56}

#### Conglomerate Discount {#s4-57}

If components are unrelated or poorly integrated, apply **conglomerate discount:** {#s4-58}

**Reasons for discount:**
- Management complexity
- Diluted strategic focus
- Investors prefer pure-play exposure
- Integration overhead
{#s4-59}

**Typical discount:** -10-20% {#s4-60}

#### MakerDAO Assessment {#s4-61}

**Verdict:** Slight premium justified (+5-10%) {#s4-62}

**Rationale:**
- Components share DAI stablecoin (strong integration)
- SubDAO structure allows specialized management
- Diversification reduces risk
- Brand value applies across components
{#s4-63}

### 6.3.6 Comparing SOTP to Market Price {#s4-64}

#### Market Price Analysis (Example) {#s4-65}

Assume MKR trades at **$2,800** with 900,000 tokens: {#s4-66}

```text {#s4-67}
Market cap = $2,800 × 900,000 = $2,520 million
```

#### SOTP vs. Market {#s4-68}

| Method | Value | Per Token |
|--------|-------|-----------|
| SOTP Low | $2,650M | $2,944 |
| SOTP Mid | $3,350M | $3,722 |
| SOTP High | $4,050M | $4,500 |
| **Market Price** | **$2,520M** | **$2,800** |
{#s4-69}

**Interpretation:** Market is trading **below SOTP low estimate** {#s4-70}

**Possible explanations:**
1. Market applies conglomerate discount we didn't
2. Market is more pessimistic on revenue estimates
3. Market sees execution risk in SubDAO structure
4. Market assigns lower multiples across the board
5. **Potential undervaluation opportunity**
{#s4-71}

::: key {#s4-72} Investment Implications
If you have confidence in:
- Revenue estimates
- Multiple selection
- Component valuations

Then SOTP suggests MKR is **undervalued at $2,800**.

Fair value: **$3,300-3,700** (midpoint range)
**Upside:** 18-32%
:::

### 6.3.7 SOTP Best Practices {#s4-73}

#### Do's {#s4-74}

✅ **Use appropriate methodology for each component**
- Don't force all components into same valuation approach
- Match method to component characteristics
{#s4-75}

✅ **Be granular in segmentation**
- Break down to meaningful business units
- But don't over-segment (diminishing returns)
{#s4-76}

✅ **Consider synergies and discounts**
- Integration value matters
- Don't just mechanically sum components
{#s4-77}

#### Don'ts {#s4-78}

❌ **Don't use SOTP for integrated businesses**
- If operations can't be separated, use consolidated approach
{#s4-79}

❌ **Don't double-count value**
- Treasury shouldn't be included in component valuations AND added separately
- Shared infrastructure costs should be allocated, not ignored
{#s4-80}

❌ **Don't ignore execution risk**
- Managing multiple businesses is harder
- May justify discount even if components are valuable
{#s4-81}

### Key Takeaways {#s4-82}

1. **SOTP is for multi-business protocols** - Different revenue streams, risk profiles, and growth rates
2. **Value each component independently** - Use methodology appropriate to that component
3. **MakerDAO is ideal SOTP candidate** - Crypto lending, RWA, Spark, DSR are distinct businesses
4. **Sum components and adjust** - Add synergy premium or conglomerate discount
5. **Compare to market price** - SOTP can reveal under/overvaluation
6. **Integration matters** - Synergies justify premium; poor integration justifies discount
{#s4-83}

## 6.4 Triangulation & Football Field {#6-4-triangulation-and-football-field}

The DAO investment banker's valuation conclusion should **never rest on a single methodology**. Best practice is to present a "football field" chart showing the value range implied by each methodology. {#s5-1}

### 6.4.1 Why Triangulation Matters {#s5-2}

#### The Problem with Single-Method Valuation {#s5-3}

Any single valuation methodology has limitations: {#s5-4}

**DCF:**
- Highly sensitive to assumptions
- Terminal value dominates (often 60-80% of total value)
- Growth and discount rates are uncertain
{#s5-5}

**Comparable Company Analysis:**
- Peer selection is subjective
- Multiple selection requires judgment
- Market multiples reflect current sentiment
{#s5-6}

**Precedent Transactions:**
- Limited transaction data
- Deals may be outliers
- Market conditions differ
{#s5-7}

::: key {#s5-8} Triangulation Builds Confidence
When multiple independent methodologies converge on similar values, confidence increases.

When methods diverge significantly, investigation is needed:
- Are assumptions inconsistent?
- Is one method inappropriate for this protocol?
- Does divergence reveal market mispricing?
:::

#### Professional Standards {#s5-9}

Investment banking valuation presentations **always** include multiple methodologies:
1. **DCF analysis** (multiple scenarios)
2. **Comparable company analysis**
3. **Precedent transaction analysis**
4. **52-week trading range** (market reference)
5. **Specialized methods** (network models, real options, SOTP as appropriate)
{#s5-10}

### 6.4.2 The Football Field Chart {#s5-11}

The **football field chart** is the standard visualization for presenting multiple valuation methodologies side by side. {#s5-12}

#### Why "Football Field"? {#s5-13}

The chart resembles an American football field:
- Horizontal bars represent value ranges
- Bars are stacked vertically (one per methodology)
- Hash marks show key reference points
- Current market price shown as vertical line
{#s5-14}

#### Structure {#s5-15}

```text {#s5-16}
                 Valuation Range ($ millions)
Method           |--------[======]--------|
                 Low    Range    High
                       Median

DCF              |----[========]---------|
Comps            |------[====]-----------|
Precedent Tx     |--------[======]-------|
NVT              |----[======]-----------|
Trading Range    |--[==============]-----|
                 |         |             |
                $0      $2,000       $4,000
                         ↑
                   Current Price
```

### 6.4.3 Case Study: Aave Valuation Football Field {#s5-17}

Let's construct a complete football field chart for Aave (using the earlier case study data). {#s5-18}

#### Method 1: DCF Analysis {#s5-19}

**Assumptions:**
- Base case growth, 30% cost of equity, 3% terminal growth
{#s5-20}

**Results:** {#s5-21}

| Scenario | Value | Per Token (16M supply) |
|----------|-------|------------------------|
| Bear | $500M | $31 |
| Base | $1,500M | $94 |
| Bull | $3,500M | $219 |
{#s5-22}

**Football field entry:**
- Low: $500M
- Mid: $1,500M
- High: $3,500M
{#s5-23}

#### Method 2: Comparable Company Analysis {#s5-24}

**Peer group P/R multiples:** 15-30x
**Aave revenue:** ~$150M annualized {#s5-25}

**Calculation:** {#s5-26}

| Multiple | Valuation | Per Token |
|----------|-----------|-----------|
| Low (15x) | $2,250M | $141 |
| Mid (20x) | $3,000M | $188 |
| High (30x) | $4,500M | $281 |
{#s5-27}

**Football field entry:**
- Low: $2,250M
- Mid: $3,000M
- High: $4,500M
{#s5-28}

#### Method 3: Precedent Transaction Analysis {#s5-29}

**Transaction multiples:** 18-25x with control premiums {#s5-30}

**Calculation:** {#s5-31}

| Scenario | Multiple | Premium | Valuation |
|----------|----------|---------|-----------|
| Low | 15x | 0% | $2,250M |
| Mid | 20x | 20% | $3,600M |
| High | 25x | 30% | $4,875M |
{#s5-32}

**Football field entry:**
- Low: $2,250M
- Mid: $3,600M
- High: $4,875M
{#s5-33}

#### Method 4: Network Value to Transactions (NVT) {#s5-34}

**Approach:** Compare Aave's NVT ratio to peer group {#s5-35}

**Benchmark:** Peer lending protocols trade at NVT of 0.015-0.030
**Aave transaction volume:** ~$100B annually {#s5-36}

**Implied valuation:** {#s5-37}

| NVT | Calculation | Valuation |
|-----|-------------|-----------|
| 0.015 | $100B × 0.015 | $1,500M |
| 0.020 | $100B × 0.020 | $2,000M |
| 0.030 | $100B × 0.030 | $3,000M |
{#s5-38}

**Football field entry:**
- Low: $1,500M
- Mid: $2,250M
- High: $3,000M
{#s5-39}

**Note:** NVT methodology is less precise for lending protocols (better for infrastructure); use as supporting reference only. {#s5-40}

#### Method 5: 52-Week Trading Range {#s5-41}

**Historical range:**
- 52-week low: ~$1,200M (~$75/token)
- 52-week high: ~$3,200M (~$200/token)
- Current: ~$2,400M (~$150/token)
{#s5-42}

**Football field entry:**
- Low: $1,200M
- High: $3,200M
- Midpoint: $2,200M
{#s5-43}

### 6.4.4 Complete Football Field Visualization {#s5-44}

#### Aave Valuation Summary {#s5-45}

| Method | Low ($M) | Mid ($M) | High ($M) | Range Width |
|--------|----------|----------|-----------|-------------|
| DCF | 500 | 1,500 | 3,500 | $3,000M |
| Comparable Companies | 2,250 | 3,000 | 4,500 | $2,250M |
| Precedent Transactions | 2,250 | 3,600 | 4,875 | $2,625M |
| NVT Analysis | 1,500 | 2,250 | 3,000 | $1,500M |
| 52-Week Trading | 1,200 | 2,200 | 3,200 | $2,000M |
| **Current Market Price** | | **$2,400M** | | |
{#s5-46}

#### Visual Representation {#s5-47}

```text {#s5-48}
Valuation Method                    Valuation Range
                     $0    $1B    $2B    $3B    $4B    $5B
                     |      |      |      |      |      |
DCF Analysis         [--------Base----Bull----------]
                          Bear

Comparable Comps                [-----Mid-----High----]
                                    Low

Precedent Tx                    [----Mid------High----]
                                    Low

NVT Analysis              [---Mid---High]
                             Low

52-Week Trading      [--------Mid---------High]
                       Low

Current Price: ─────────────────↑
                              $2.4B
```

::: note {#s5-49} Reading the Football Field
**Convergence:** Comps, Precedent Tx, and trading range all suggest $2.2-3.2B

**Outlier:** DCF bear case at $500M is outlier (likely too conservative)

**Current market:** $2.4B falls within the convergence zone

**Conclusion:** Current price appears **fairly valued** based on fundamental analysis
:::

### 6.4.5 Interpreting Divergence {#s5-50}

#### Case 1: DCF Below Market Methods {#s5-51}

**DCF: $500-1,500M**
**Comps/Precedent: $2,250-4,500M** {#s5-52}

**Possible explanations:**
1. DCF assumptions too conservative (growth too low)
2. Terminal value calculation too conservative
3. Discount rate too high
4. Market multiples reflect optionality not captured in DCF
5. Comparables are overvalued (market bubble)
{#s5-53}

**Investigation needed:**
- Review DCF growth assumptions against peer growth rates
- Check if discount rate is appropriate for protocol risk
- Consider whether real options value should be added to DCF
{#s5-54}

#### Case 2: Comps Above DCF {#s5-55}

**DCF: $1,500M**
**Comps: $3,000-4,500M** {#s5-56}

**Possible explanations:**
1. Peer multiples reflect growth expectations not in base DCF
2. Market is assigning premium for competitive position
3. Comparables include option value
4. **Potential overvaluation** if fundamentals don't support multiples
{#s5-57}

#### Case 3: Current Price Outside Range {#s5-58}

**Valuation range: $2,250-3,600M**
**Current price: $4,500M** {#s5-59}

**Implications:**
- Market may be pricing factors not captured in analysis
- Narrative premium (hype cycle)
- Liquidity premium (high trading volume)
- **Potential overvaluation** - consider sell recommendation
{#s5-60}

::: note {#s5-61} When Methods Disagree
Divergence is a **signal to investigate**, not ignore:

1. Check assumptions for consistency across methods
2. Consider if one method is inappropriate for this protocol
3. Investigate whether market has information you don't
4. Assess whether divergence represents mispricing opportunity
:::

### 6.4.6 Building Your Valuation Opinion {#s5-62}

#### Step 1: Identify Primary Methods {#s5-63}

For most protocols, **two methods are primary:**
1. **DCF** (fundamental intrinsic value)
2. **Comparable company analysis** (market-based validation)
{#s5-64}

#### Step 2: Use Supporting Methods {#s5-65}

Additional methods provide validation:
- Precedent transactions (for M&A context)
- NVT/network models (for infrastructure protocols)
- SOTP (for multi-business protocols)
- Trading range (market sentiment check)
{#s5-66}

#### Step 3: Weight the Methods {#s5-67}

Assign weights based on reliability: {#s5-68}

**Example weighting:**
- DCF: 40%
- Comparable companies: 30%
- Precedent transactions: 15%
- Network models: 10%
- Trading range: 5%
{#s5-69}

**Weighted average calculation:** {#s5-70}

```text {#s5-71}
Fair Value = (DCF × 0.40) + (Comps × 0.30) + (Precedent × 0.15)
           + (Network × 0.10) + (Trading × 0.05)
```

#### Step 4: Establish Fair Value Range {#s5-72}

**Conservative approach:**
- Low: 25th percentile across all methods
- Mid: Weighted average
- High: 75th percentile across all methods
{#s5-73}

**Aggressive approach:**
- Focus on methods most favorable to investment thesis
- Discount methods that don't support thesis
{#s5-74}

::: key {#s5-75} Professional Standards
In client-facing work:
- Present ALL methodologies transparently
- Explain rationale for weighting
- Show sensitivity to key assumptions
- Don't cherry-pick methods that support desired conclusion
:::

### 6.4.7 Investment Recommendation Framework {#s5-76}

#### Recommendation Based on Current Price vs. Fair Value {#s5-77}

**Strong Buy:** Current price <60% of fair value midpoint
**Buy:** Current price 60-85% of fair value
**Hold:** Current price 85-115% of fair value
**Sell:** Current price 115-140% of fair value
**Strong Sell:** Current price >140% of fair value {#s5-78}

#### Example: Aave Recommendation {#s5-79}

**Fair value range:** $2,250-3,600M (midpoint: $2,925M)
**Current price:** $2,400M {#s5-80}

**Calculation:** {#s5-81}

```text {#s5-82}
Current / Midpoint = $2,400M / $2,925M = 82%
```

**Recommendation:** **BUY** {#s5-83}

**Rationale:** Trading at 18% discount to fair value midpoint, with multiple methodologies supporting upside to $2,900-3,000M range. {#s5-84}

**Price target:** $3,000M (12-month)
**Implied upside:** 25% {#s5-85}

### Key Takeaways {#s5-86}

1. **Never rely on single method** - Professional valuation uses multiple approaches
2. **Football field chart is standard** - Presents all methodologies side-by-side
3. **Convergence builds confidence** - When methods agree, conviction increases
4. **Divergence requires investigation** - Disagreement signals assumptions to review
5. **Weight methods by reliability** - Not all methods equally appropriate for all protocols
6. **Current price vs. fair value** drives recommendation - Systematic framework for buy/sell/hold
{#s5-87}

## 6.5 Common Valuation Pitfalls {#6-5-common-valuation-pitfalls}

Even experienced analysts can fall into systematic valuation traps that are unique to crypto protocols. This section identifies the most common pitfalls and how to avoid them. {#s6-1}

### 6.5.1 The Fully Diluted Valuation (FDV) Trap {#s6-2}

#### The Problem {#s6-3}

**FDV (Fully Diluted Valuation)** = Token Price × Total Maximum Supply {#s6-4}

FDV is widely cited in crypto but **frequently misleading**. {#s6-5}

#### Why FDV Is Problematic {#s6-6}

Tokens that are locked, vesting, or held in treasury do **not** create the same selling pressure as freely circulating tokens. {#s6-7}

**Example comparison:** {#s6-8}

**Protocol A:**
- Price: $10
- Circulating supply: 10M tokens (10% of total)
- Total supply: 100M tokens
- Market cap: $100M
- **FDV: $1 billion**
{#s6-9}

**Protocol B:**
- Price: $1.11
- Circulating supply: 90M tokens (90% of total)
- Total supply: 100M tokens
- Market cap: $100M
- **FDV: $111M**
{#s6-10}

Both have **identical circulating market cap** ($100M), but Protocol A has 9x higher FDV! {#s6-11}

::: note {#s6-12} The FDV Illusion
Protocol A with $1B FDV and 10% float is **fundamentally different** from Protocol B with $111M FDV and 90% float:

**Protocol A faces:**
- Massive future dilution (90% of tokens still to unlock)
- Potential 90% price decline as tokens vest
- High-risk investment (early unlock recipients will sell)

**Protocol B has:**
- Minimal dilution risk (90% already circulating)
- More stable token price dynamics
- Lower dilution risk

**Don't be fooled by comparing FDVs across protocols with different float ratios!**
:::

#### Correct Approach {#s6-13}

1. **Use circulating supply for market cap** calculations
2. **Use FDV only as measure of maximum potential dilution**
3. **Calculate float ratio:** Market Cap / FDV
4. **Analyze unlock schedule** to assess dilution timing
{#s6-14}

#### Float Ratio Analysis {#s6-15}

```text {#s6-16}
Float Ratio = Circulating Market Cap / FDV
```

| Float Ratio | Interpretation | Risk Level |
|-------------|----------------|------------|
| >80% | Low dilution risk | Low |
| 50-80% | Moderate dilution | Medium |
| 20-50% | High dilution risk | High |
| <20% | **Extreme dilution risk** | **Very High** |
{#s6-17}

**Investment implication:** Protocols with float ratio <30% should trade at **significant discount** to fair value to compensate for future dilution. {#s6-18}

### 6.5.2 The TVL Valuation Fallacy {#s6-19}

#### The Error {#s6-20}

**Valuing protocols as a multiple of TVL** without regard to how efficiently the protocol monetizes that TVL. {#s6-21}

#### The Problem {#s6-22}

TVL measures capital **locked**, not capital **productively deployed**. {#s6-23}

**Example:** {#s6-24}

**Protocol A:**
- TVL: $1B
- Revenue: $100M
- Revenue/TVL: 10%
- Market cap: $1.5B
- Market Cap/TVL: 1.5x
{#s6-25}

**Protocol B:**
- TVL: $1B
- Revenue: $10M
- Revenue/TVL: 1%
- Market cap: $1.5B
- Market Cap/TVL: 1.5x
{#s6-26}

Both have **identical Market Cap/TVL ratio** (1.5x), but Protocol A generates **10x more revenue** per dollar of TVL! {#s6-27}

::: warn {#s6-28} TVL Is Not Revenue
High TVL does NOT automatically mean high value. What matters is:
- **Revenue/TVL ratio** (capital efficiency)
- **Revenue growth**
- **Sustainability of TVL** (organic vs. incentivized)

Always value based on **revenue or cash flow**, using TVL only as a **supporting quality metric**.
:::

#### Correct Approach {#s6-29}

1. **Primary metric:** Revenue multiples (P/R)
2. **Supporting metric:** Revenue/TVL (capital efficiency)
3. **TVL multiple:** Use only for peer comparison within homogeneous categories
{#s6-30}

**Capital Efficiency Premium:** {#s6-31}

Protocols with higher Revenue/TVL deserve **higher valuation multiples**: {#s6-32}

| Revenue/TVL | Quality | Multiple Adjustment |
|-------------|---------|---------------------|
| >8% | Excellent | +20-30% premium |
| 5-8% | Good | +10-20% premium |
| 3-5% | Average | Baseline |
| 1-3% | Below Average | -10-20% discount |
| <1% | Poor | -20-30% discount |
{#s6-33}

### 6.5.3 Circular Valuation from Token Incentives {#s6-34}

#### The Problem {#s6-35}

Many protocols bootstrap activity through **token incentive programs**—distributing governance tokens to users who deposit assets, trade, or provide liquidity. {#s6-36}

This creates **circularity:**
1. Protocol's TVL and revenue are inflated by incentives
2. Incentives are funded by the protocol's own token
3. Token value depends on the TVL and revenue it inflates
{#s6-37}

**When incentives end, activity collapses.** {#s6-38}

#### Real-World Example: Liquidity Mining Collapses {#s6-39}

Historical data shows **80-90% TVL declines** when incentive programs end: {#s6-40}

**Typical pattern:**
- Launch with high APY (100-500% from token rewards)
- TVL surges to $1-2B
- Reported revenue looks strong
- Incentives taper
- **TVL crashes by 80-90%**
- Revenue collapses proportionally
{#s6-41}

::: note {#s6-42} Incentivized Activity ≠ Organic Activity
**Organic activity:** Activity that would occur without incentive programs. This is sustainable and valuable.

**Incentivized activity:** Activity that depends on continued token distributions. This evaporates when incentives end.

**Only organic activity creates sustainable protocol value.**
:::

#### The Incentive-Adjusted Revenue Metric {#s6-43}

Strip out the cost of incentive programs: {#s6-44}

```text {#s6-45}
Incentive-Adjusted Revenue = Gross Protocol Revenue
                            - Fair Value of Token Incentives Distributed
```

**Example:** {#s6-46}

**Protocol reports:**
- Trading volume: $10B
- Gross fees: $50M (0.5% fee)
- Looks profitable!
{#s6-47}

**Reality:**
- Token incentives distributed: $80M (at fair value)
- **Incentive-adjusted revenue: -$30M**
- Protocol is **paying users** to use it
{#s6-48}

#### Investment Decision Framework {#s6-49}

| Incentive-Adjusted Revenue | Interpretation | Action |
|----------------------------|----------------|--------|
| Strongly positive | Sustainable business | ✅ Consider investing |
| Slightly positive | Marginal sustainability | ⚠️ Monitor closely |
| Break-even | Burning capital to grow | ⚠️ Requires path to profitability |
| Negative | Unsustainable | ❌ Avoid investment |
{#s6-50}

#### Path to Sustainability {#s6-51}

For protocols with negative incentive-adjusted revenue, ask:
1. **What is the plan to reduce incentive dependency?**
2. **At what TVL/volume does the protocol become profitable?**
3. **How much organic activity exists today?**
4. **What % of users will remain when incentives end?**
{#s6-52}

### 6.5.4 The Narrative Premium Problem {#s6-53}

#### The Phenomenon {#s6-54}

Crypto markets frequently assign **premium valuations based on narrative** rather than fundamentals. {#s6-55}

**Hot narratives (2024-2025):**
- AI + Crypto
- Real World Assets (RWA)
- Decentralized Physical Infrastructure (DePin)
- Restaking / LRT
- Bitcoin Layer 2s
{#s6-56}

Tokens associated with popular narratives may trade at **multiples disconnected from economic reality**. {#s6-57}

#### Example: Narrative vs. Fundamentals {#s6-58}

**AI + Crypto Protocol:**
- Revenue: $5M annually
- Comparable non-AI protocols: 20x revenue → $100M valuation
- **Actual valuation: $500M** (narrative premium = 5x)
{#s6-59}

**Is this justified?** {#s6-60}

::: note {#s6-61} When Narrative Premiums Are Rational
Narrative premiums CAN be justified if:
1. Protocol has genuine technological advantage in narrative space
2. Narrative represents real market opportunity
3. Protocol is positioned to capture significant market share
4. Growth trajectory supports premium multiple

Narrative premiums are **NOT justified** when:
1. Connection to narrative is superficial
2. No clear path to monetizing narrative
3. "Narrative" is just marketing, not substance
:::

#### The Analyst's Approach {#s6-62}

**Acknowledge narrative premiums** as a market reality affecting trading multiples. {#s6-63}

**Do NOT incorporate them** into intrinsic value estimates. {#s6-64}

**Framework:**
1. **Intrinsic value:** Based on fundamentals (cash flows, growth, risk)
2. **Market price:** May include narrative premium
3. **Investment decision:** Compare current price to intrinsic value
{#s6-65}

**If narrative premium = 3x and market price = intrinsic value × 3:**
- Current price may be "fair" in the sense that it reflects market consensus
- But intrinsic value suggests significant downside if narrative fades
- **Risk assessment:** High risk due to narrative dependency
{#s6-66}

#### Professional Standards {#s6-67}

::: key {#s6-68} The Analyst's Job
Your job is to determine **what the protocol is worth**, not **what the market will pay for it tomorrow**.

- Maintain discipline around fundamental frameworks
- Acknowledge narrative premiums in your analysis
- Don't let narrative enthusiasm inflate your fair value estimate
- Assess **downside risk** if narrative premium evaporates
:::

### 6.5.5 Ignoring Token Unlock Schedules {#s6-69}

#### The Problem {#s6-70}

A protocol may appear undervalued on a **circulating supply basis**, but massive upcoming token unlocks can significantly impair token value. {#s6-71}

#### Real-World Pattern {#s6-72}

**Numerous protocols launched 2021-2022:**
- Launched at high valuations
- Low initial float (10-20%)
- Aggressive unlock schedules
- **70-90% token price declines** as unlocks flood market
{#s6-73}

#### Why Unlocks Matter {#s6-74}

**Supply and demand:**
- New supply from unlocks
- If demand doesn't increase proportionally
- Price declines to find new equilibrium
{#s6-75}

**Typical unlock recipients:**
- Early investors (often have profits, willing to sell)
- Team members (want liquidity)
- Foundation reserves (may sell for development funding)
{#s6-76}

**Many recipients sell immediately upon unlock.** {#s6-77}

::: warn {#s6-78} Unlock Cliff Events
Pay special attention to **cliff unlocks**—large amounts unlocking simultaneously:

**Example:**
- Protocol has 50M tokens circulating
- Cliff unlock: 200M tokens (4x circulating supply)
- Unlock recipients are early investors at 80% profit
- **Likely outcome:** Massive selling pressure, 50-70% price decline

The protocol might be fundamentally sound, but token price gets crushed by unlock dynamics.
:::

#### Required Analysis {#s6-79}

**The analyst must always:**
1. **Model full unlock schedule**
   - Date and size of each unlock
   - Total dilution over time
2. **Assess recipient behavior**
   - Who receives unlocked tokens?
   - What are their cost bases?
   - Are they likely to sell or hold?
3. **Evaluate market absorption capacity**
   - Can market absorb new supply at current prices?
   - What price level would clear the new supply?
4. **Adjust valuation for dilution**
   - Use weighted average shares outstanding
   - Discount near-term fair value for upcoming unlocks
{#s6-80}

#### Unlock-Adjusted Valuation Framework {#s6-81}

#### Step 1: Calculate fully diluted fair value {#s6-82}

```text {#s6-83}
FD Fair Value = DCF Value (assuming all tokens outstanding)
```

#### Step 2: Project unlocks over investment horizon {#s6-84}

```text {#s6-85}
Weighted Avg Supply = (Current Supply × Time 1) + (Future Supply × Time 2)
                    / Total Time
```

#### Step 3: Adjust per-token value {#s6-86}

```text {#s6-87}
Unlock-Adjusted Price = FD Fair Value / Weighted Avg Supply
```

**Step 4: Apply liquidity discount for major unlocks**
- 10-20% discount for normal vesting schedules
- 20-40% discount for cliff unlocks >50% of circulating supply
- 30-50% discount for extreme unlocks (>100% of circulating)
{#s6-88}

#### Investment Timing {#s6-89}

::: key {#s6-90} Strategic Timing Around Unlocks
**Before major unlock:**
- Avoid or reduce position
- Market often prices in unlock pressure in advance

**After major unlock:**
- Wait for selling pressure to exhaust
- Look for buying opportunities post-unlock
- Many protocols recover 3-6 months after major unlocks

**Best entry point:** Often 1-3 months after major unlock cliff completes.
:::

### Key Takeaways {#s6-91}

1. **FDV is misleading** - Use circulating market cap; monitor float ratio for dilution risk
2. **TVL ≠ Value** - Value based on revenue, use TVL only as efficiency metric (Revenue/TVL)
3. **Incentive-adjusted revenue matters** - Strip out token incentive costs to find true economics
4. **Narrative premiums are real but risky** - Don't incorporate into intrinsic value; acknowledge market reality
5. **Unlocks destroy value** - Always model unlock schedules; adjust valuation for dilution
6. **Maintain fundamental discipline** - Market may be irrational short-term; fundamentals win long-term
{#s6-92}

### Pitfall Checklist for Every Valuation {#s6-93}

Before finalizing any protocol valuation, verify:
- Used circulating supply, not FDV, for market cap
- Calculated float ratio and assessed dilution risk
- Valued based on revenue/cash flow, not TVL multiples
- Checked Revenue/TVL efficiency ratio
- Calculated incentive-adjusted revenue
- Identified % of organic vs. incentivized activity
- Assessed narrative premium vs. fundamental value
- Modeled complete token unlock schedule
- Adjusted valuation for near-term dilution
- Considered unlock timing for investment recommendation
{#s6-94}

## Additional Challenge {#additional-challenge}

**Build a complete SOTP valuation for MakerDAO/Sky using current data:** {#s7-1}

**Required components:**
1. Crypto-collateralized lending
2. Real-World Asset (RWA) revenue
3. Spark Protocol
4. DSR/SSR spread
5. Treasury value
6. Brand/ecosystem value (if quantifiable)
{#s7-2}

**For each component:**
- Estimate current annual revenue
- Select appropriate valuation multiple with justification
- Calculate component value
- Identify key risks and sensitivities
{#s7-3}

**Then:**
- Sum all component values
- Apply synergy premium or conglomerate discount (justify)
- Calculate per-MKR/SKY token value
- Compare to current market price
- Present in professional format with football field chart
{#s7-4}

## Review Questions - Part II {#review-questions-part-ii}

### Review Questions — Part II: Valuation {#s8-1}

#### Question 1: Four Layers of Protocol Value {#s8-2}

::: discuss {#s8-3}
**Explain the four layers of protocol value. For each layer, identify which valuation methodology is best suited to capture it, and give an example of a protocol where that layer represents a significant portion of total value.**
:::

::: reveal {#s8-4} Expected answer structure
- Layer 1: Cash flow value → DCF methodology → Example protocol
- Layer 2: Governance/strategic value → Real options, precedent transactions → Example protocol
- Layer 3: Network/ecosystem value → Network models (Metcalfe's Law, NVT) → Example protocol
- Layer 4: Optionality value → Real options analysis → Example protocol

**Evaluation criteria:**
- Understanding of distinct value layers
- Appropriate methodology matching
- Relevant protocol examples
- Explanation of why each layer dominates for chosen protocols
:::

#### Question 2: DEX Protocol Valuation {#s8-5}

::: discuss {#s8-6}
**You are valuing a DEX protocol that generates $40 million in annualized revenue, has a treasury with $25 million in stablecoins and $100 million in native tokens, and has 50 million tokens outstanding. The comparable peer group trades at 15-25x revenue.**

**Calculate:**
a) The implied valuation range
b) Per-token valuation
c) Explain what qualitative factors would push you toward the high or low end of the range
:::

::: reveal {#s8-7} Solution framework
```
Low estimate: $40M × 15 = $600M
High estimate: $40M × 25 = $1,000M

Add liquid treasury (exclude native tokens):
Low: $600M + $25M = $625M
High: $1,000M + $25M = $1,025M

Per-token valuation:
Low: $625M / 50M = $12.50
High: $1,025M / 50M = $20.50
```

**Qualitative factors:**
- High end: Strong growth, competitive moats, capital efficiency, multi-chain presence
- Low end: Competitive threats, declining market share, execution risk, regulatory concerns
:::

#### Question 3: Lending Protocol DCF Model {#s8-8}

::: discuss {#s8-9}
**Build a simplified DCF model for a lending protocol with the following assumptions:**
- Year 1 revenue: $100M
- Revenue growth: 25% annually for 5 years
- Operating expenses: Start at $30M, grow at 15% annually
- Cost of equity: 30%
- Terminal growth rate: 3%
- Tokens outstanding: 200 million

**Calculate:**
a) Protocol Free Cash Flow for each year
b) Present value of projected cash flows
c) Terminal value
d) Enterprise value
e) Per-token intrinsic value
:::

::: reveal {#s8-10} Solution approach
**Year-by-year cash flows:**
| Year | Revenue | Expenses | PFCF | Discount Factor | PV |
|------|---------|----------|------|----------------|-----|
| 1 | $100M | $30M | $70M | 0.769 | $53.8M |
| 2 | $125M | $34.5M | $90.5M | 0.592 | $53.6M |
| 3 | $156M | $39.7M | $116.3M | 0.455 | $52.9M |
| 4 | $195M | $45.7M | $149.3M | 0.350 | $52.3M |
| 5 | $244M | $52.5M | $191.5M | 0.269 | $51.5M |

**PV of projected cash flows:** $264.1M

**Terminal value:**
```
TV = PFCF₅ × (1 + g) / (r - g)
   = $191.5M × 1.03 / (0.30 - 0.03)
   = $197.2M / 0.27
   = $730.4M

PV(TV) = $730.4M × 0.269 = $196.5M
```

**Enterprise value:** $264.1M + $196.5M = **$460.6M**

**Per-token value:** $460.6M / 200M = **$2.30**
:::

#### Question 4: Token Velocity Problem {#s8-11}

::: discuss {#s8-12}
**Explain the token velocity problem and describe three token design mechanisms that reduce velocity and support valuation. For each mechanism, identify a real protocol that implements it.**
:::

::: reveal {#s8-13} Expected answer
**The problem:**
From MV = PQ, token market cap M = PQ/V. Higher velocity V reduces required market cap for given economic activity PQ.

**Three mechanisms:**

1. **Staking requirements**
   - Locks tokens to participate in consensus or governance
   - Example: Ethereum (ETH staking)
   - Effect: Reduces circulating supply, lowers velocity

2. **Vote-escrow (ve) tokenomics**
   - Lock tokens for extended periods (up to 4 years) to gain voting power
   - Example: Curve (veCRV)
   - Effect: Dramatically reduces velocity (can approach 0.25-0.5)

3. **Utility requirements + yield**
   - Must hold tokens to access services; tokens earn yield when held
   - Example: GMX (esGMX vesting, fee distribution)
   - Effect: Incentivizes long-term holding, reduces velocity
:::

#### Question 5: Incentive-Adjusted Revenue {#s8-14}

::: discuss {#s8-15}
**A protocol has $200 million in annualized revenue driven by a token incentive program that distributes $250 million in tokens annually.**

**Calculate:**
a) The incentive-adjusted revenue
b) Would you invest in this protocol based on its current economics?
c) What conditions would need to change for the protocol to be sustainably valuable?
:::

::: reveal {#s8-16} Solution
**a) Incentive-adjusted revenue:**
```
Incentive-Adjusted Revenue = Gross Revenue - Token Incentives
                          = $200M - $250M
                          = -$50M
```

**b) Investment decision:**
**No, do not invest.** Protocol is paying users $250M to generate $200M in revenue—it loses $50M annually. This is unsustainable.

**c) Conditions for sustainability:**
1. **Reduce incentives to below revenue** → Achieve positive incentive-adjusted revenue
2. **Grow organic usage** → Prove activity persists without incentives
3. **Path to profitability** → Clear plan to eliminate incentive dependency
4. **Reasonable user retention** → Evidence that >30-40% of users remain post-incentives
5. **Strategic rationale** → If burning capital for growth, must show path to market dominance

**Benchmark:** Protocol needs to reach at least break-even incentive-adjusted revenue (ideally +$50M positive) before being investable.
:::

#### Question 6: Fee Switch Real Options Analysis {#s8-17}

::: discuss {#s8-18}
**You are advising a DAO on whether to activate its fee switch. The protocol generates $300 million in annual gross fees to service providers. A 10% fee switch would redirect $30 million to the treasury.**

**Using real options analysis, estimate the value of the fee switch option given the following assumptions:**
- 60% probability of activation within 2 years
- 20% probability of negative competitive impact reducing volume by 25%
- Protocol trades at 20x revenue

**Calculate:**
a) Expected value of fee revenue if switch activated
b) Expected cost of competitive impact
c) Net expected value of the option
d) Compare option value to cost of potential volume loss
:::

::: reveal {#s8-19} Solution
**a) Expected fee revenue:**
```
Annual protocol revenue = $300M × 10% = $30M
Valuation at 20x = $30M × 20 = $600M
Probability-adjusted value = $600M × 60% = $360M
```

**b) Expected cost of competitive impact:**
```
Volume reduction scenario:
- 25% volume loss → 25% revenue loss
- Lost revenue: $30M × 25% = $7.5M annually
- Lost value: $7.5M × 20x = $150M
- Probability-adjusted: $150M × 20% = $30M
```

**c) Net expected value:**
```
Net EV = Expected benefit - Expected cost
       = $360M - $30M
       = $330M
```

**d) Comparison to volume loss risk:**
```
Full downside if volume collapse: $150M (20% probability)
Expected upside: $600M (60% probability)

Risk-adjusted payoff: ($600M × 0.6) - ($150M × 0.2) = $360M - $30M = $330M
```

**Recommendation:** **Activate fee switch.** Expected value is strongly positive ($330M), and even in downside scenario (20% probability), the loss ($150M) is smaller than the upside in success scenario ($600M).
:::

### Practice Exercise 4.1: Complete Protocol DCF {#s8-20}

**Select one of the following protocols and build a complete 5-year DCF model using real on-chain data:**
- Compound
- Curve Finance
- GMX
- Lido Finance
{#s8-21}

**Your model should include:** {#s8-22}

a) **Historical revenue analysis** (trailing 12 months minimum)
   - Source: Token Terminal, DefiLlama, protocol dashboards
   - Document revenue sources and methodology
{#s8-23}

b) **Revenue projection** with clearly stated assumptions
   - Growth drivers
   - Market share assumptions
   - Competitive dynamics
   - Macro environment
{#s8-24}

c) **Operating expense projection**
   - Contributor costs
   - Infrastructure
   - Development CapEx
   - Grant programs
{#s8-25}

d) **Protocol Free Cash Flow calculation**
   - PFCF = Revenue - Expenses - CapEx - Treasury Reserve
{#s8-26}

e) **Discount rate selection with justification**
   - Cost of equity: 25-40% range
   - Protocol-specific risk factors
   - Comparable protocols for reference
{#s8-27}

f) **Terminal value estimation** using both methods
   - Perpetuity growth method (1-3% terminal growth)
   - Exit multiple method (15-25x revenue)
   - Compare and explain preference
{#s8-28}

g) **Sensitivity analysis** across discount rates and growth assumptions
   - Discount rate: ±5pp
   - Terminal growth: ±1pp
   - Revenue CAGR: ±10pp
{#s8-29}

h) **Per-token value calculation** with dilution adjustment
   - Current circulating supply
   - Future dilution from unlocks
   - Weighted average shares
{#s8-30}

i) **Comparison to current market price** with a buy/sell/hold recommendation
   - Football field chart
   - Investment thesis
   - Risk factors
{#s8-31}

**Present your analysis in a format suitable for inclusion in an advisory pitch book.** {#s8-32}

### Practice Exercise 5.1: Comparable Company Analysis {#s8-33}

**Construct a comprehensive comparable analysis for the liquid staking sector.** {#s8-34}

**Protocols to include:**
- Lido
- Rocket Pool
- Frax Ether
- Coinbase cbETH
- Any other relevant protocols
{#s8-35}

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
{#s8-36}

**Then:** {#s8-37}

Identify the appropriate multiple range for a new liquid staking protocol entering the market with:
- $500 million TVL
- $15 million in annualized revenue
- 3% commission rate (competitive with Lido)
- Multi-chain deployment (Ethereum + 2 L2s)
{#s8-38}

**Justify your multiple selection based on:**
- Position within peer group distribution
- Growth expectations vs. peers
- Capital efficiency comparison
- Risk factors (new entrant, execution risk)
- Competitive positioning
{#s8-39}

**Deliverable format:**
- Comparable company table with all metrics
- Distribution analysis (25th, 50th, 75th percentile)
- Multiple selection rationale
- Implied valuation range for target protocol
- Investment recommendation
{#s8-40}

### Additional Challenge: MakerDAO Sum-of-the-Parts {#s8-41}

**Build a complete SOTP valuation for MakerDAO/Sky using current data:** {#s8-42}

**Required components:**
1. Crypto-collateralized lending
2. Real-World Asset (RWA) revenue
3. Spark Protocol
4. DSR/SSR spread
5. Treasury value
6. Brand/ecosystem value (if quantifiable)
{#s8-43}

**For each component:**
- Estimate current annual revenue
- Select appropriate valuation multiple with justification
- Calculate component value
- Identify key risks and sensitivities
{#s8-44}

**Then:**
- Sum all component values
- Apply synergy premium or conglomerate discount (justify)
- Calculate per-MKR/SKY token value
- Compare to current market price
- Present in professional format with football field chart
{#s8-45}

### Self-Assessment Rubric {#s8-46}

#### Mastery Level Indicators {#s8-47}

**Beginner (1-2):**
- Can calculate basic valuation metrics
- Understands DCF structure
- Knows standard multiples
{#s8-48}

**Intermediate (3-4):**
- Builds complete DCF models
- Constructs comparable company analyses
- Interprets valuation ranges
- Identifies major risk factors
{#s8-49}

**Advanced (5-6):**
- Integrates multiple valuation methodologies
- Applies real options frameworks
- Builds SOTP valuations
- Creates professional pitch materials
- Defends valuation assumptions under scrutiny
{#s8-50}

**Expert (7-8):**
- Designs custom valuation frameworks for novel protocols
- Triangulates across 5+ methodologies
- Identifies market mispricing opportunities
- Advises DAOs on strategic transactions
- Publishes credible research that moves markets
{#s8-51}

#### Assessment Questions {#s8-52}

After completing Part II, you should be able to answer:
1. **Can you build a 5-year DCF model from scratch?** (Intermediate)
2. **Can you construct a peer group and apply multiples?** (Intermediate)
3. **Can you value strategic options using real options frameworks?** (Advanced)
4. **Can you create a football field chart integrating 4+ methods?** (Advanced)
5. **Can you identify the 5 common pitfalls in live protocol valuations?** (Intermediate)
6. **Can you present a valuation to a DAO governance forum?** (Advanced)
7. **Can you defend your assumptions against skilled critics?** (Expert)
{#s8-53}

#### End of Part II: Protocol Valuation {#s8-54}

## Self-Assessment Rubric {#self-assessment-rubric}

### Mastery Level Indicators {#s9-1}

**Beginner (1-2):**
- Can calculate basic valuation metrics
- Understands DCF structure
- Knows standard multiples
{#s9-2}

**Intermediate (3-4):**
- Builds complete DCF models
- Constructs comparable company analyses
- Interprets valuation ranges
- Identifies major risk factors
{#s9-3}

**Advanced (5-6):**
- Integrates multiple valuation methodologies
- Applies real options frameworks
- Builds SOTP valuations
- Creates professional pitch materials
- Defends valuation assumptions under scrutiny
{#s9-4}

**Expert (7-8):**
- Designs custom valuation frameworks for novel protocols
- Triangulates across 5+ methodologies
- Identifies market mispricing opportunities
- Advises DAOs on strategic transactions
- Publishes credible research that moves markets
{#s9-5}

### Assessment Questions {#s9-6}

After completing Part II, you should be able to answer:
1. **Can you build a 5-year DCF model from scratch?** (Intermediate)
2. **Can you construct a peer group and apply multiples?** (Intermediate)
3. **Can you value strategic options using real options frameworks?** (Advanced)
4. **Can you create a football field chart integrating 4+ methods?** (Advanced)
5. **Can you identify the 5 common pitfalls in live protocol valuations?** (Intermediate)
6. **Can you present a valuation to a DAO governance forum?** (Advanced)
7. **Can you defend your assumptions against skilled critics?** (Expert)
{#s9-7}

#### End of Part II: Protocol Valuation {#s9-8}

::: ship {#ship}
Bring your DCF, your comparables and at least one more method together on one football field for the same protocol. Say which method you trust most here, and why they disagree.
:::

::: explain
- Can you create a football field chart integrating 4+ methods?
- Can you identify the 5 common pitfalls in live protocol valuations? Which of them is closest to your own work?
- Can you present a valuation to a DAO governance forum?
:::

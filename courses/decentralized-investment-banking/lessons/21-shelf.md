---
id: shelf
course: decentralized-investment-banking
n: 21
week: 1
title: Glossary and Appendices
locale: en
minutes: 28
status: draft
book: true
shelf: true
sources:
  - vanguard-academy/english-book/GLOSSARY.md
  - vanguard-academy/english-book/appendices/formula-reference.md
  - vanguard-academy/english-book/appendices/tool-setup-guide.md
  - vanguard-academy/english-book/appendices/valuation-templates.md
  - vanguard-academy/english-book/appendices/data-sources.md
  - vanguard-academy/english-book/appendices/recommended-reading.md
---

## Glossary {#glossary}

A comprehensive reference of key terms used throughout this handbook. Terms are organized alphabetically. {#s1-1}

### A {#s1-2}

**Agent-Based Simulation (cadCAD)**: A computational modeling technique using complex adaptive dynamics Computer Aided Design to simulate multi-agent systems. Used to stress-test tokenomics designs by modeling how different stakeholder behaviors (rational stakers, mercenary capital, governance attackers) affect token dynamics before deployment in immutable smart contracts. {#s1-3}

**Airdrop**: A token distribution mechanism where tokens are granted to existing users or community members, typically based on historical protocol usage. Designed to achieve broad token ownership, reward early adopters, and bootstrap governance participation. Key design variables include eligibility criteria, distribution formula, and anti-Sybil measures. {#s1-4}

**AML (Anti-Money Laundering)**: Regulatory framework requiring financial service providers to verify client identities, monitor transactions, and report suspicious activity. Applies to DAO investment bankers who facilitate token sales or treasury management. {#s1-5}

**AUM (Assets Under Management)**: Total market value of assets managed on behalf of clients. In the DAO context, analogous to the total value of DAO treasuries under advisory management. {#s1-6}

**Advisory Services**: Investment banking counsel on strategic transactions including mergers, acquisitions, divestitures, and restructurings. In the DAO context, advice delivered through governance proposals and published analysis. {#s1-7}

### B {#s1-8}

**Buyback-and-Burn**: A value accrual mechanism where protocol revenue (in ETH or stablecoins) is used to purchase native tokens on the open market and permanently destroy them. Reduces circulating supply, benefiting all token holders equally. MakerDAO's Surplus Buffer and Flap Auction is the canonical implementation. {#s1-9}

**Basis Point (bps)**: One hundredth of a percentage point (0.01%). 50 basis points = 0.50%. Used to express small differences in rates and fees. {#s1-10}

**Block Explorer**: A tool (like Etherscan) for viewing transaction-level blockchain data, contract code, token holder information, and treasury wallet contents. {#s1-11}

### C {#s1-12}

**Call Option (Market Maker)**: A contract provision in token loan agreements giving the market maker the right to purchase tokens at a predetermined strike price. If the strike is set significantly below expected market value, it functions as hidden compensation — a major red flag in market maker negotiations. {#s1-13}

**Capital Efficiency**: Revenue generated per dollar of capital deployed. Calculated as Protocol Revenue / TVL. Higher ratios indicate a protocol extracts more value from its locked capital. {#s1-14}

**Chinese Wall**: An information barrier within a financial services firm preventing conflicts of interest between advisory and trading functions. In DAO IB, enforced through disclosure and recusal policies. {#s1-15}

**Competitive Moat**: A sustainable competitive advantage that protects a protocol from competitors. Sources include network effects, switching costs, brand recognition, and integration density. {#s1-16}

**Cliff (Vesting)**: A period during which no tokens vest, followed by a large unlock. Team cliffs are typically 12 months; investor cliffs 6-12 months. Cliff unlock events create concentrated sell pressure and must be modeled in supply projections. {#s1-17}

**Concentrated Liquidity**: A DEX liquidity provision model (pioneered by Uniswap V3) where liquidity providers allocate capital within specific price ranges. More capital-efficient than full-range positions but requires active management. Protocol-owned concentrated liquidity typically requires $5-20M in paired assets. {#s1-18}

**Contingent Liability**: A potential obligation depending on an uncertain future event — such as losses from smart contract exploits, regulatory actions, or litigation. {#s1-19}

### D {#s1-20}

**DAO (Decentralized Autonomous Organization)**: A digitally-native organization whose governance rules are encoded in smart contracts, whose membership is represented by cryptographic tokens, and whose operations are coordinated through on-chain governance. {#s1-21}

**DAU (Daily Active Users)**: Unique wallet addresses interacting with a protocol per day. Directional trends are meaningful despite limitations (multiple wallets per person, bot activity). {#s1-22}

**DCF (Discounted Cash Flow)**: A valuation method that estimates present value by discounting projected future cash flows. Adapted for DAOs in Part II. {#s1-23}

**DefiLlama**: An aggregator of TVL, protocol revenue, and standardized DeFi metrics across the ecosystem. The starting point for competitive analysis and market sizing. {#s1-24}

**Dune Analytics**: A platform for writing SQL queries against indexed blockchain data. The primary tool for custom on-chain protocol analysis. Proficiency is non-negotiable for DAO investment bankers. {#s1-25}

### E {#s1-26}

**Emission Schedule**: The predetermined rate at which new tokens are released into circulation over time. May be front-loaded (higher early emissions declining over time), linear, or halving-based. Emission rate must be balanced against revenue growth to avoid dilution pressure. {#s1-27}

**Earnout**: A deal structure where a portion of acquisition consideration is contingent on post-merger performance milestones. In DAO M&A, implemented via smart contracts that release tokens when on-chain verifiable conditions (TVL, revenue, user targets) are met. {#s1-28}

**Engagement Letter**: The formal agreement between an investment bank and its client defining scope, deliverables, fees, and terms. In DAOs, replaced or supplemented by governance proposals. {#s1-29}

**Exchange Ratio**: The number of acquirer tokens received for each target token in a token-swap merger. The central negotiating point of any DAO M&A transaction, reflecting standalone valuations, synergy allocation, and market price premiums. {#s1-30}

### F {#s1-31}

**Fairness Opinion**: An independent assessment that a proposed transaction price is fair, from a financial point of view, to token holders. In DAO M&A, not legally required but practically critical for increasing governance approval probability. Uses DCF, comparable, and precedent transaction analysis. {#s1-32}

**Fork Risk**: The risk that disaffected community members replicate the protocol's open-source code and create a competing entity. Unique to DAO M&A — has no equivalent in traditional corporate transactions. Makes community integration existentially important. {#s1-33}

**FATF (Financial Action Task Force)**: The intergovernmental body that sets global AML standards. Has issued guidance on DAO activities and virtual asset service providers. {#s1-34}

**Fee Pool**: The aggregate fees available in a market segment. Used to size the DAO IB market opportunity. {#s1-35}

**Fee Switch**: A governance-controlled mechanism to redirect a portion of protocol fees from service providers (e.g., liquidity providers) to the DAO treasury or token holders. {#s1-36}

**Fiduciary Duty**: The legal and ethical obligation to act in the best interest of clients, placing their interests above your own. In DAO IB, owed to the protocol and its entire community. {#s1-37}

### G {#s1-38}

**Genesis Supply**: The total number of tokens created at TGE. Includes all tokens whether immediately circulating or locked in vesting contracts, treasury, or emission reserves. {#s1-39}

**Gini Coefficient**: A measure of distribution inequality (0 = perfect equality, 1 = perfect inequality). Applied to token holdings to assess governance centralization risk. {#s1-40}

**Governance Token**: A cryptographic token that confers voting rights over a DAO's decisions. May or may not carry economic rights (fee capture, staking rewards, etc.). {#s1-41}

**Gross Protocol Revenue**: Total fees generated by a protocol's economic activity, before any distribution to service providers, the treasury, or token holders. {#s1-42}

### G (continued) {#s1-43}

**Governance Takeover**: The acquisition of sufficient governance tokens to control a DAO's decision-making without community cooperation. May require only a fraction of total supply if governance participation is low (e.g., 3% of supply to control a DAO with 5% voter turnout). {#s1-44}

### H {#s1-45}

**Howey Test**: The U.S. legal framework defining an investment contract (security) based on four prongs: (1) investment of money, (2) common enterprise, (3) expectation of profits, (4) derived from the efforts of others. The primary regulatory constraint on TGE design. Tokens designed to minimize Howey risk emphasize governance utility over profit rights, operational protocols over promises, and genuine decentralization. {#s1-46}

**Hostile Acquisition**: A governance takeover attempted without the cooperation of the target DAO's existing governance community. The DAO equivalent of a hostile takeover bid in traditional M&A. {#s1-47}

**100-Day Plan**: A structured post-merger integration playbook spanning three phases: Foundation (Days 1-30), Integration (Days 31-60), and Optimization (Days 61-100). Adapted from management consulting PMI methodology. {#s1-48}

### I {#s1-49}

**IDO (Initial DEX Offering)**: A token launch conducted on a decentralized exchange as the primary venue for initial price discovery, before or instead of centralized exchange listings. Avoids exchange fees and gatekeeping; aligns with decentralized ethos but provides less orderly price discovery. {#s1-50}

**Integration Density**: The number and quality of other protocols and applications that integrate with a given protocol. Creates network effects and switching costs. {#s1-51}

**Integration Steering Committee**: A cross-community committee with governance-granted authority to make operational integration decisions without requiring a governance vote for each decision. Essential for efficient post-merger execution. {#s1-52}

### K {#s1-53}

**KYC (Know Your Customer)**: Regulatory requirement to verify client identity before providing financial services. Part of the AML framework. {#s1-54}

### L {#s1-55}

**Liquid Wrapper**: A third-party protocol that creates transferable representations of locked token positions (e.g., Convex's cvxCRV for locked veCRV). Undermines the governance commitment that vote-escrow models are designed to create by allowing holders to gain ve benefits without personally committing to a lock-up. {#s1-56}

**Liquidity Mining**: A token distribution mechanism where tokens are awarded to users who provide liquidity or engage in protocol activities. Designed in 3-6 month phases with declining emission rates. Key risk: mercenary capital that farms rewards and exits immediately. {#s1-57}

**Liquidity Discount**: A reduction applied to asset values reflecting the market impact of selling large positions. Applied to native token holdings on DAO balance sheets (typically 30-70%). {#s1-58}

### M {#s1-59}

**MAC Clause (Material Adverse Change)**: A deal protection provision specifying conditions under which a merger can be terminated — such as smart contract exploits, regulatory action, or token price collapse beyond a threshold. Adapted from traditional M&A for DAO governance context. {#s1-60}

**Market Making**: Providing liquidity by posting bid and ask prices. In DeFi, this includes managing AMM positions and facilitating OTC token transactions. {#s1-61}

**MEV (Maximal Extractable Value)**: Value that can be captured by reordering, inserting, or censoring transactions within a blockchain block. {#s1-62}

**Mercenary Capital**: Liquidity or staking participation attracted solely by token incentives, with no long-term commitment to the protocol. Mercenary capital farms rewards and exits as soon as incentives decline. Mitigation strategies include time-weighted rewards, lock-up requirements, and declining emission schedules. {#s1-63}

**MiCA (Markets in Crypto-Assets)**: The EU's comprehensive regulatory framework for crypto-assets, indirectly affecting DAO operations and advisory services. {#s1-64}

**MNPI (Material Non-Public Information)**: Information that would affect an investment decision and is not yet publicly available. In DAOs, includes pre-publication governance proposals and treasury decisions. {#s1-65}

### N {#s1-66}

**Net Deployable Treasury**: Liquid treasury assets minus outstanding commitments minus a 12-month operating reserve. Represents the capital actually available for strategic deployment in M&A transactions. {#s1-67}

**Net Protocol Revenue**: Fees actually accruing to the DAO treasury or token holders after distribution to service providers. Often much less than gross protocol revenue. {#s1-68}

**Non-Forkable Assets**: The components of a DAO that cannot be replicated by forking the open-source code: team institutional knowledge, user base, liquidity, brand equity, integration network, and governance community. The acquisition premium over the cost of forking represents the value of these assets — the DAO equivalent of goodwill. {#s1-69}

### O {#s1-70}

**OTC (Over-the-Counter)**: Negotiated transactions conducted directly between parties rather than through a public exchange. DAOs often sell treasury tokens OTC to institutional investors at a discount. {#s1-71}

### P {#s1-72}

**Protocol-Owned Liquidity (POL)**: DEX liquidity deployed from the protocol's own treasury (native tokens paired with stablecoins or ETH). Creates permanent, protocol-controlled liquidity independent of third-party market makers or mining incentives. Typical sizing: $5-20M in paired assets for $500K-$2M daily volume with <2% slippage. {#s1-73}

**PCV (Protocol-Controlled Value)**: Assets deployed in DeFi protocols (LP positions, lending positions, yield farming strategies) controlled by the DAO treasury. {#s1-74}

**Protocol Deep Dive**: A comprehensive 7-section analysis establishing the factual foundation for advisory work. Covers: overview, smart contracts, tokenomics, financials, governance, competition, and risks. {#s1-75}

**Protocol Revenue**: Fees generated by a protocol's core economic function. Examples: trading fees (DEX), interest spread (lending), staking commission (liquid staking), stability fees (stablecoin issuer). {#s1-76}

### R {#s1-77}

**Residual Claim**: In traditional finance, an equity holder's claim on assets and cash flows after all obligations (debt, expenses) are met. Governance tokens may or may not confer equivalent rights. {#s1-78}

**Runway**: The number of months a DAO can sustain operations from its liquid treasury. Calculated as: Liquid Treasury Assets / Monthly Net Operating Cash Outflow. {#s1-79}

### R (continued) {#s1-80}

**Risk-Adjusted Valuation**: A valuation method that modifies standalone DCF value by subtracting probability-weighted risks (smart contract, regulatory, key person, governance, integration) and adding probability-weighted synergy and optionality values. Represents the maximum price an acquirer should pay. {#s1-81}

### S {#s1-82}

**Sybil Attack**: The creation of multiple fake identities (wallet addresses) to exploit distribution mechanisms like airdrops. Defense measures include cluster analysis (identifying wallets funded from the same source), minimum activity thresholds, and proof-of-personhood systems. {#s1-83}

**SubDAO**: A subsidiary entity created within a DAO's governance structure to house a specific business line or function. Analogous to a corporate subsidiary or spin-off. MakerDAO's Endgame plan (creating SubDAOs for lending, farming, ecosystem development) is the most ambitious example. {#s1-84}

**Switching Costs**: The costs (financial, time, or effort) a user incurs when moving from one protocol to a competitor. Higher switching costs strengthen competitive positioning. {#s1-85}

**Synergy (Revenue/Cost)**: Value created by combining two entities. Revenue synergies (cross-selling, combined liquidity) typically take 12-24 months to materialize. Cost synergies (eliminated duplicates, shared infrastructure) typically realize within 6-12 months. Net synergy value = PV(revenue) + PV(cost) - integration costs - PV(dis-synergies). {#s1-86}

### T {#s1-87}

**TAM (Total Addressable Market)**: The total revenue opportunity available if a service achieves 100% market share in its target market. {#s1-88}

**TGE (Token Generation Event)**: The initial creation and distribution of a protocol's token. The DAO equivalent of an IPO. {#s1-89}

**Token Float**: The percentage of total token supply that is freely tradable (not locked in vesting, team allocations, or treasury). Low float indicates future dilution pressure. {#s1-90}

**Token Terminal**: A platform that standardizes protocol financial data into formats familiar to traditional analysts (P/E ratios, revenue multiples, etc.). {#s1-91}

**Token Loan Model**: The standard market maker agreement structure where a protocol lends tokens (2-5% of supply) for 12-24 months. The market maker uses these plus their own capital for liquidity provision. Critical negotiation points: loan size, call option strike price, performance requirements, and clawback mechanisms. {#s1-92}

**Token Velocity**: The rate at which tokens change hands. High velocity may indicate tokens are being traded rather than used for governance. {#s1-93}

**Token-Based Compensation**: Payment to contributors in native tokens rather than stablecoins. Represents a real economic cost (dilution) and a non-cash expense. {#s1-94}

**Token Swap (M&A)**: The most common DAO M&A execution mechanism — a smart contract allowing target token holders to deposit target tokens and receive acquirer tokens at a specified exchange ratio. Should be non-custodial, audited, and include a deadline and claim mechanism. {#s1-95}

**Treasury Paradox**: The state where a DAO is wealthy in notional token value but cash-poor in actually deployable capital, because selling native tokens would destroy their value. {#s1-96}

**TVL (Total Value Locked)**: Total value of assets deposited in a protocol's smart contracts. Widely cited but has significant limitations as a standalone metric. {#s1-97}

### U {#s1-98}

**Underwriting**: The process of facilitating the issuance of securities (or tokens) to raise capital. Includes pricing, book building, allocation, and aftermarket support. {#s1-99}

### V {#s1-100}

**Vote-Escrow (ve) Model**: A value accrual and governance mechanism where token holders lock tokens for a specified period (typically up to 4 years) in exchange for boosted governance power and yield. veToken balance decays linearly as the lock approaches expiration. Pioneered by Curve Finance (veCRV). Vulnerability: liquid wrappers (e.g., Convex) can circumvent lock-up commitment. {#s1-101}

**VASP (Virtual Asset Service Provider)**: Any entity that facilitates virtual asset transactions. A FATF classification that may trigger AML/KYC obligations for DAO investment bankers. {#s1-102}

**Vesting Schedule**: A timeline defining when locked tokens become freely available. Large unlock events create selling pressure and must be modeled in financial analysis. {#s1-103}

**Vertical Integration (DAO)**: A merger between protocols occupying different positions in the DeFi stack — such as a lending protocol acquiring an oracle network, or a stablecoin issuer acquiring a lending market. Reduces dependency on third parties and captures more of the value chain. {#s1-104}

**VWAP (Volume-Weighted Average Price)**: The average price of a token weighted by trading volume over a specified period. Commonly used as a reference for OTC transactions. Standard reference periods: 7-day, 14-day, or 30-day. {#s1-105}

### W {#s1-106}

**Winner-Take-Most Dynamics**: Competitive dynamics where network effects create outcomes in which the leading protocol in each category captures a disproportionate share of activity. The gap between first and second place is enormous, intensifying competitive rivalry. {#s1-107}

### Part V & VI Terms {#s1-108}

### C (continued) {#s1-109}

**Cap Table (DAO)**: A record tracking token ownership across all stakeholder categories — foundation/team, investors, community, and treasury — along with vesting schedules, lock-up provisions, and effective cost basis for each category. {#s1-110}

**Concentration Risk**: The risk arising from excessive exposure to any single asset, protocol, chain, or counterparty. Recommended limits: no single non-native asset exceeding 20% of deployable treasury, no single DeFi protocol exceeding 10%, no single chain (excluding home chain) exceeding 25%. {#s1-111}

**Convertible Note (Protocol)**: A hybrid instrument combining debt and equity elements. The investor provides capital for a note that accrues interest and converts to governance tokens under specified conditions (time, price, or event triggers) at a predetermined discount or valuation cap. {#s1-112}

**Covenant (Protocol Bond)**: Governance-enforceable commitments made by a DAO to bondholders. Examples include minimum treasury balance maintenance, maximum additional debt limits, and revenue coverage ratios. {#s1-113}

### D (continued) {#s1-114}

**Delegate Relations**: The practice of identifying, engaging, incentivizing, and tracking accountability of governance delegates — individuals or entities controlling significant delegated voting power. {#s1-115}

**Dilution Analysis**: The calculation of how a capital raising event reduces each existing token holder's percentage ownership. Pre-money ownership minus post-money ownership equals dilution. {#s1-116}

### F (continued) {#s1-117}

**Flywheel Model**: A self-reinforcing growth cycle where each element strengthens the others. DEX example: more liquidity leads to better execution, more traders, more fees, higher LP returns, and more liquidity. {#s1-118}

### G (continued) {#s1-119}

**Growth Matrix (Protocol)**: An adaptation of the Ansoff Growth Matrix to protocols. Four strategies: market penetration (existing product, existing market), market extension (existing product, new market), product extension (new product, existing market), and diversification (new product, new market). {#s1-120}

**GTM Canvas (Protocol)**: A go-to-market planning framework with eight components: target users, value proposition, discovery channels, conversion mechanism, retention strategy, growth metrics, competitive response, and timeline/milestones. {#s1-121}

### I (continued) {#s1-122}

**Investment Memorandum (DAO)**: A comprehensive document prepared for institutional investors covering protocol overview, financial performance, tokenomics analysis, governance health, treasury status, use of proceeds, risk factors, and transaction terms. {#s1-123}

**Investor Relations (DAO)**: The function managing communication and relationships between a DAO and its token holder constituency. Core activities include regular financial reporting, governance communication, strategic updates, investor engagement, and crisis communication. {#s1-124}

### O (continued) {#s1-125}

**Operating Reserve**: The first bucket in the Three-Bucket Treasury Model. Target: 12-24 months of operating expenses in 100% stablecoins, immediately accessible. The DAO's survival guarantee. {#s1-126}

### P (continued) {#s1-127}

**Porter's Five Forces (DeFi)**: An adaptation of Michael Porter's competitive analysis framework for DeFi: threat of new entrants, bargaining power of suppliers (LPs, validators, developers), bargaining power of buyers (users), threat of substitutes (CeFi, TradFi), and competitive rivalry. {#s1-128}

**Protocol Bond**: A debt instrument allowing DAOs to raise capital without selling governance tokens. The DAO receives capital upfront and commits to repaying principal plus interest (coupon) from future protocol revenue. Expected coupon rates: 8-15% for investment-grade protocols, 15-25% for growth-stage. {#s1-129}

**Protocol Competitive Matrix**: A framework comparing a protocol against 5-10 competitors across 10 dimensions (market position, product quality, liquidity, security, governance, financial strength, ecosystem integration, team, regulatory positioning, community/brand), scored 1-5 and visualized as a radar chart. {#s1-130}

**Protocol Positioning Statement**: A statement answering four questions that define a protocol's market identity: For whom (target user), What (function), Unlike (differentiation), Because (credibility). {#s1-131}

### R (continued) {#s1-132}

**Revenue Sharing Agreement**: A capital raising instrument where the DAO sells a percentage of future revenue for upfront capital. The investor receives protocol revenue until a specified return multiple (typically 2-5x) is achieved. {#s1-133}

**RWA (Real-World Assets)**: Traditional financial assets — primarily U.S. Treasury bills and fixed-income instruments — accessed through tokenized wrappers for DAO treasury allocation. MakerDAO pioneered this trend with over $1 billion in T-bill allocations. {#s1-134}

### S (continued) {#s1-135}

**Strategic Pitch Book**: The primary deliverable of a strategic advisory engagement. A 30-50 page document covering situation assessment, competitive analysis, strategic options, recommended strategy, financial impact analysis, risk analysis, and implementation plan. {#s1-136}

**Strategic Reserve**: The second bucket in the Three-Bucket Treasury Model. Target: 15-30% of non-native-token treasury, diversified across stablecoins (40-60%), ETH (20-30%), and DeFi yield (10-20%). Accessible within 1-7 days. {#s1-137}

**Stress Testing (Treasury)**: Quarterly evaluation of treasury performance under adverse scenarios including crypto winter (ETH -70%, native token -85%), smart contract exploits, regulatory shocks, and CeFi contagion events. {#s1-138}

### T (continued) {#s1-139}

**Three-Bucket Treasury Model**: A framework for organizing DAO treasury assets into three buckets based on purpose: Operating Reserve (survival), Strategic Reserve (opportunities), and Growth Portfolio (returns). Each bucket has distinct asset composition, risk tolerance, and liquidity requirements. {#s1-140}

**Treasury Management Committee**: A dedicated governance body with 5-7 elected members and delegated authority for day-to-day treasury operations within approved parameters. May take emergency action (withdraw from compromised protocols) without a full governance vote. {#s1-141}

**Treasury Risk Dashboard**: A real-time monitoring tool providing governance with visibility into treasury risk. Components: total value breakdown, asset allocation vs. targets, concentration analysis, smart contract exposure, liquidity analysis, market risk metrics (VaR), and performance attribution. {#s1-142}

## Formula Reference {#formula-reference}

A consolidated list of key formulas from the handbook, organized by chapter. {#s2-1}

### Chapter 2: Financial Analysis Frameworks {#s2-2}

#### Revenue Formulas {#s2-3}

**DEX Protocol Revenue:** {#s2-4}

```text {#s2-5}
Protocol Revenue = Trading Volume × Fee Rate × Protocol Take Rate
```

**Lending Protocol Revenue:** {#s2-6}

```text {#s2-7}
Protocol Revenue = Active Loans × Average Interest Rate × Protocol Take Rate
```

**Liquid Staking Protocol Revenue:** {#s2-8}

```text {#s2-9}
Protocol Revenue = Total Staked Value × Staking Yield × Commission Rate
```

**Stablecoin Issuer Revenue:** {#s2-10}

```text {#s2-11}
Protocol Revenue = Outstanding Supply × Stability Fee Rate + Liquidation Penalties
```

#### Balance Sheet Formulas {#s2-12}

**Liquidity-Adjusted Native Token Value:** {#s2-13}

```text {#s2-14}
Adjusted Value = Notional Value × (1 - Liquidity Discount)
```

*Typical liquidity discount: 30-70% depending on token market depth* {#s2-15}

#### Cash Flow Formulas {#s2-16}

**DAO Runway:** {#s2-17}

```text {#s2-18}
Runway (months) = Liquid Treasury Assets / Monthly Net Operating Cash Outflow
```

| Runway | Assessment |
|--------|-----------|
| < 12 months | Existential pressure |
| 12-24 months | Caution zone |
| 24-36 months | Healthy |
| 36+ months | Strong strategic flexibility |
{#s2-19}

**Operating Cash Flow:** {#s2-20}

```text {#s2-21}
Net Operating Cash Flow = Protocol Revenue - Contributor Compensation - Grants - Infrastructure Costs
```

#### KPI Formulas {#s2-22}

**Capital Efficiency:** {#s2-23}

```text {#s2-24}
Capital Efficiency = Annual Protocol Revenue / TVL
```

**Token Float:** {#s2-25}

```text {#s2-26}
Float % = Freely Tradable Supply / Total Supply × 100
```

**Governance Participation Rate:** {#s2-27}

```text {#s2-28}
Participation Rate = Tokens Voting / Total Supply × 100
```

### Part II Formulas {#s2-29}

*Will be added when Part II content is published.* {#s2-30}

*This reference is updated as new chapters are added. For derivations and worked examples, refer to the relevant chapter sections.* {#s2-31}

## Tool Setup Guide {#tool-setup-guide}

This guide walks you through setting up the data platforms you'll need for the analytical exercises in this handbook. {#s3-1}

### Dune Analytics {#s3-2}

**What it is:** A platform for writing SQL queries against indexed blockchain data. {#s3-3}

**Why you need it:** Custom on-chain analysis is the core analytical competency of DAO investment banking. Dune lets you query raw blockchain data to extract protocol-specific metrics that don't exist on any dashboard. {#s3-4}

**Setup:**
1. Go to [dune.com](https://dune.com) and create a free account
2. Explore existing dashboards to understand the interface
3. Start with the SQL editor — write simple queries against token transfer tables
4. Build toward custom protocol revenue and treasury tracking queries
{#s3-5}

**Key tables to know:**
- `ethereum.transactions` — all Ethereum transactions
- `erc20_ethereum.evt_Transfer` — ERC-20 token transfers
- `prices.usd` — historical token prices
- `dex.trades` — aggregated DEX trading data
{#s3-6}

::: note {#s3-7} Tip
Start by forking existing queries related to your target protocol. Modify them to understand how they work, then build your own from scratch.
:::

### DefiLlama {#s3-8}

**What it is:** An aggregator of TVL, protocol revenue, and standardized DeFi metrics. {#s3-9}

**Why you need it:** The starting point for competitive analysis, market sizing, and quick financial overviews. {#s3-10}

**Setup:**
1. Go to [defillama.com](https://defillama.com) — no account needed
2. Explore the Protocols, Chains, and Fees sections
3. Use the Compare feature to build peer comparison tables
4. The API is free and well-documented for programmatic access
{#s3-11}

**Key sections:**
- **Overview** — TVL by chain and protocol
- **Fees/Revenue** — Protocol fee generation data
- **Stablecoins** — Supply and peg tracking
- **Yields** — Pool and vault yield data
{#s3-12}

### Token Terminal {#s3-13}

**What it is:** Protocol financial data standardized into formats familiar to traditional analysts. {#s3-14}

**Why you need it:** Quick access to P/E ratios, P/S ratios, revenue multiples, and other traditional financial metrics applied to protocols. {#s3-15}

**Setup:**
1. Go to [tokenterminal.com](https://tokenterminal.com) and create an account (free tier available)
2. Explore the Dashboard and Data Tables sections
3. Use the Peer Groups feature for comparable analysis
{#s3-16}

### Etherscan (and other Block Explorers) {#s3-17}

**What it is:** A tool for viewing transaction-level blockchain data. {#s3-18}

**Why you need it:** Verifying on-chain claims, monitoring treasury wallets, reviewing smart contract code, checking token holder distributions. {#s3-19}

**Setup:**
1. Go to [etherscan.io](https://etherscan.io) — no account needed for basic use
2. Create a free API account if you need programmatic access
3. Bookmark the addresses of the protocols you're analyzing (treasury wallets, contract addresses)
{#s3-20}

**For other chains:**
- Arbitrum: [arbiscan.io](https://arbiscan.io)
- Optimism: [optimistic.etherscan.io](https://optimistic.etherscan.io)
- Base: [basescan.org](https://basescan.org)
- Polygon: [polygonscan.com](https://polygonscan.com)
{#s3-21}

### Governance Platforms {#s3-22}

**Snapshot** — Off-chain governance voting
- [snapshot.org](https://snapshot.org)
- Search for your target protocol's space to see proposals and voting history
{#s3-23}

**Tally** — On-chain governance tracking
- [tally.xyz](https://tally.xyz)
- Tracks on-chain governance proposals, delegate activity, and voting power distribution
{#s3-24}

**Governance Forums** — Each major protocol has its own forum:
- Usually hosted on Discourse or Commonwealth
- Search "[Protocol Name] governance forum" to find it
- This is where proposals are discussed before going to a vote
{#s3-25}

### GitHub {#s3-26}

**Why you need it:** Developer activity is a key health metric. GitHub reveals commit frequency, contributor count, code quality, and roadmap execution. {#s3-27}

**What to check:**
- Commit frequency (daily/weekly trends)
- Number of active contributors
- Open issues and PR velocity
- Last meaningful code update
{#s3-28}

::: key {#s3-29} Getting Started Checklist
- [ ] Dune Analytics account created
- [ ] DefiLlama bookmarked and explored
- [ ] Token Terminal account created
- [ ] Etherscan bookmarked with key protocol addresses
- [ ] Governance forums identified for your target protocol
- [ ] Protocol GitHub repositories bookmarked
:::

## Valuation Model Templates {#valuation-model-templates}

The following template structures should be used for the valuation and financial modeling exercises throughout this handbook. Detailed Excel/spreadsheet implementations are available separately. {#s4-1}

### Template 1: Protocol DCF Model {#s4-2}

**Inputs:**
- Historical revenue (12-24 months)
- Revenue drivers by source
- Operating expense breakdown
- Token supply schedule
- Discount rate assumptions
{#s4-3}

**Forecast:**
- 5-year annual projections of revenue, expenses, PFCF
- Quarterly granularity for Year 1
{#s4-4}

**Terminal Value:**
- Both perpetuity growth and exit multiple methods
{#s4-5}

**Output:**
- Intrinsic protocol value
- Per-token value
- Sensitivity tables
- Scenario analysis (bull/base/bear)
{#s4-6}

### Template 2: Comparable Company Analysis {#s4-7}

**Inputs:**
- Peer group identification (5-10 protocols)
- Financial metrics for each peer (revenue, TVL, users, growth rate)
{#s4-8}

**Multiples:**
- P/R, P/E (where calculable), EV/R, Market Cap/TVL, Revenue/TVL
{#s4-9}

**Output:**
- Implied valuation range for subject protocol
- Premium/discount analysis
{#s4-10}

### Template 3: M&A Transaction Model {#s4-11}

**Inputs:**
- Standalone valuations of acquirer and target
- Synergy projections
- Transaction terms (exchange ratio, consideration mix, lock-up)
{#s4-12}

**Analysis:**
- Accretion/dilution analysis
- Pro forma ownership
- Synergy realization timeline
{#s4-13}

**Output:**
- Recommended exchange ratio with sensitivity analysis
- Fairness assessment
{#s4-14}

### Template 4: Token Supply Model {#s4-15}

**Inputs:**
- Genesis supply
- Allocation by category
- Vesting schedules
- Emission schedule
- Burn projections
{#s4-16}

**Output:**
- Monthly circulating supply over 5 years
- Annual inflation/deflation rate
- Insider ownership trajectory
- Treasury depletion timeline
{#s4-17}

### Template 5: Treasury Management Model {#s4-18}

**Inputs:**
- Current treasury composition
- Monthly burn rate
- Revenue projections
- Asset allocation targets
{#s4-19}

**Output:**
- Runway analysis
- Monthly treasury balance projections
- Stress test results
- Risk metrics (VaR, concentration)
{#s4-20}

## Key Data Sources {#key-data-sources}

A comprehensive reference of the tools and data platforms used throughout this handbook. {#s5-1}

### On-Chain Analytics {#s5-2}

| Platform | URL | Use Case |
|----------|-----|----------|
| **Dune Analytics** | dune.com | Custom SQL queries on indexed blockchain data |
| **DefiLlama** | defillama.com | TVL, revenue, and protocol metrics aggregation |
| **Token Terminal** | tokenterminal.com | Standardized protocol financial data |
| **Etherscan / Block Explorers** | etherscan.io | Transaction-level data and contract verification |
| **Arkham Intelligence** | arkhamintelligence.com | Wallet identification and entity tracking |
| **Nansen** | nansen.ai | Smart money tracking and token holder analytics |
{#s5-3}

### Governance Tools {#s5-4}

| Platform | URL | Use Case |
|----------|-----|----------|
| **Tally** | tally.xyz | On-chain governance tracking and delegate analytics |
| **Snapshot** | snapshot.org | Off-chain governance voting platform |
| **Boardroom** | boardroom.io | Governance aggregation and analytics |
{#s5-5}

### Financial Modeling {#s5-6}

| Tool | Use Case |
|------|----------|
| **Custom spreadsheets** | Token supply modeling, DCF analysis, cap table projections |
| **cadCAD (BlockScience)** | Agent-based tokenomics simulation |
| **Gauntlet** | DeFi risk modeling and simulation |
{#s5-7}

### Market Data {#s5-8}

| Platform | URL | Use Case |
|----------|-----|----------|
| **CoinGecko / CoinMarketCap** | coingecko.com | Token price and market data |
| **Kaiko** | kaiko.com | Institutional-grade market data and analytics |
| **TradingView** | tradingview.com | Technical analysis and charting |
{#s5-9}

### Legal and Regulatory {#s5-10}

| Source | Use Case |
|--------|----------|
| **SEC EDGAR** | U.S. securities filings and enforcement actions |
| **FATF Publications** | International AML/CFT guidance |
| **EU MiCA Documentation** | European regulatory framework for crypto-assets |
{#s5-11}

### Vesting and Cap Table Tools {#s5-12}

| Platform | Use Case |
|----------|----------|
| **Sablier** | On-chain token vesting streams |
| **Superfluid** | Real-time token streaming and vesting |
| **LlamaPay** | Token payment and vesting infrastructure |
{#s5-13}

## Recommended Reading {#recommended-reading}

Supplementary resources for deepening your understanding of the concepts in this handbook. {#s6-1}

### Foundational Finance {#s6-2}

**Valuation & Corporate Finance:**
- Aswath Damodaran, *Investment Valuation* — the definitive guide to valuation frameworks. Essential for adapting DCF and comparable analysis to DAOs.
- Berk & DeMarzo, *Corporate Finance* — comprehensive corporate finance textbook covering capital structure, payout policy, and M&A.
- McKinsey & Company, *Valuation: Measuring and Managing the Value of Companies* — practitioner-oriented valuation methodology.
{#s6-3}

**Investment Banking:**
- Joshua Rosenbaum & Joshua Pearl, *Investment Banking: Valuation, LBOs, M&A, and IPOs* — the standard IB training manual. Many frameworks in this handbook are adapted from Rosenbaum & Pearl.
{#s6-4}

**Ethics & Professional Standards:**
- CFA Institute, *Standards of Practice Handbook* — the ethical framework adapted in Chapter 1.
{#s6-5}

### DeFi & Crypto Economics {#s6-6}

**Protocol Analysis:**
- Campbell Harvey, Ashwin Ramachandran, Joey Santoro, *DeFi and the Future of Finance* — academic treatment of DeFi protocols and their economic mechanics.
{#s6-7}

**Tokenomics:**
- Yos Riady, *Tokenomics* — practical guide to token design, distribution, and economics.
{#s6-8}

**Network Value Theory:**
- Chris Burniske, Jack Tatar, *Cryptoassets: The Innovative Investor's Guide* — introduces the quantity theory of money (MV=PQ) applied to crypto assets.
{#s6-9}

### Key Research Papers {#s6-10}

- **Alabi (2017)** — "Digital Token Valuation" — early framework for applying Metcalfe's Law to crypto network valuation.
- **Peterson (2018)** — "Metcalfe's Law as a Model for Bitcoin's Value" — empirical analysis of network value models.
- **Xu, Chen, & Kou (2019)** — "A Systematic Review of DeFi Protocols" — comprehensive survey of protocol categories and mechanisms.
{#s6-11}

### Data & Analytics {#s6-12}

- **Dune Analytics Documentation** — [dune.com/docs](https://dune.com/docs) — essential for learning the SQL query syntax and available data tables.
- **DefiLlama API Documentation** — programmatic access to TVL, revenue, and fee data.
- **Electric Capital Developer Report** — annual survey of developer activity across crypto ecosystems. Key source for developer metrics in competitive analysis.
{#s6-13}

### Governance & Mechanism Design {#s6-14}

- **Vitalik Buterin** — "Moving Beyond Coin Voting Governance" (2021) — foundational critique of token-weighted governance and exploration of alternatives.
- **Vitalik Buterin** — Various research posts on governance, mechanism design, and Ethereum economics — vitalik.eth.limo
- **Tim Roughgarden** — *Foundations and Frontiers of Blockchain Research* (lectures) — academic rigor applied to mechanism design.
- **BlockScience** — cadCAD documentation and tokenomics research — agent-based simulation frameworks.
- **Optimism Collective** — Governance documentation and design principles — innovative two-house governance model.
- **a16z crypto** — Governance research and frameworks — practical governance design resources.
{#s6-15}

### Industry Data & Analysis {#s6-16}

- **Messari** — Research reports and data analytics
- **The Block Research** — Industry analysis and quantitative data
- **Placeholder VC** — Research on crypto network valuation frameworks
{#s6-17}

### Legal & Regulatory {#s6-18}

- **FATF Updated Guidance for a Risk-Based Approach to Virtual Assets and VASPs (2021)** — the global standard for AML/KYC in crypto.
- **CFTC v. Ooki DAO (2022)** — landmark case establishing DAO liability as unincorporated associations.
- **EU MiCA Regulation** — comprehensive European framework for crypto-asset regulation.
- **Wyoming DAO LLC Act** — pioneering US state-level DAO legal framework.
{#s6-19}

::: note {#s6-20} How to use this list
You don't need to read everything here before starting the handbook. Use it as a reference — when a section cites a concept or framework, come back here for deeper reading on that specific topic.
:::

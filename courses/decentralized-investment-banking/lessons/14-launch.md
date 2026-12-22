---
id: launch
course: decentralized-investment-banking
n: 14
week: 14
title: Market Making, Listings, and Launch
locale: en
minutes: 28
status: draft
book: true
sources:
  - vanguard-academy/english-book/part-4-token-generation/chapter-14-launch/README.md
  - vanguard-academy/english-book/part-4-token-generation/chapter-14-launch/14.1-market-making.md
  - vanguard-academy/english-book/part-4-token-generation/chapter-14-launch/14.2-listings-regulatory.md
  - vanguard-academy/english-book/part-4-token-generation/review-questions.md
---

## Chapter 14 Overview {#chapter-14-overview}

Market making ensures orderly price discovery and trading liquidity. Exchange listings provide access to the largest pools of trading volume. Launch execution coordinates the operational complexity of a TGE across multiple venues and stakeholders — all while navigating a complex regulatory landscape. {#s1-1}

### Chapter Overview {#s1-2}

This chapter covers the final TGE workstreams:
- **Market maker selection and agreements** — token loan vs. retainer models, red flags, and DEX strategy
- **Exchange listing strategy** — Tier 1/2 prioritization, requirements, and timelines
- **Regulatory considerations** — Howey test analysis, international landscape, geographic restrictions
- **Launch communication and execution** — pre-launch through T+1 week playbook
{#s1-3}

### Key Concepts {#s1-4}

::: note {#s1-5} Market Maker Red Flags
The crypto market making industry has been plagued by conflicts of interest and manipulative practices. The investment banker must vet market makers carefully and negotiate agreements that protect the protocol from hidden costs — particularly call options and excessive token loans.
:::

### Sections {#s1-6}

1. **[14.1 Market Making and DEX Liquidity](/path/decentralized-investment-banking/launch/14-1-market-making-and-dex-liquidity)** — Market maker role, selection, agreement structures, and protocol-owned liquidity
2. **[14.2 Exchange Listings and Regulatory Considerations](/path/decentralized-investment-banking/launch/14-2-exchange-listings-and-regulatory-considerations)** — CEX strategy, Howey test analysis, international landscape, and launch coordination
{#s1-7}

### Learning Objectives {#s1-8}

By the end of this chapter, you should be able to:
- Evaluate market maker proposals and identify unfavorable terms
- Design a protocol-owned DEX liquidity strategy
- Prioritize exchange listings by tier and timeline
- Analyze securities classification risk under the Howey test
- Coordinate a launch day across exchanges, market makers, and community channels
{#s1-9}

**Time to Complete:** 3-4 hours
**Difficulty:** Advanced
**Prerequisites:** Chapters 11-13 (TGE context, tokenomics, distribution) {#s1-10}

## 14.1 Market Making and DEX Liquidity {#14-1-market-making-and-dex-liquidity}

A market maker provides liquidity by continuously posting buy and sell orders, ensuring traders can execute without excessive slippage. For a new token launch, the market maker's role is critical: facilitating price discovery, providing order book depth and stability, and supporting orderly aftermarket trading. {#s2-1}

::: note {#s2-2} Learning Objectives
After completing this section, you will be able to:
- Explain the market maker's role in token launches (price discovery, depth, aftermarket)
- Evaluate market maker proposals using selection criteria
- Negotiate token loan agreements and identify red flags
- Design a protocol-owned DEX liquidity strategy
:::

### 14.1.1 The Role of the Market Maker {#s2-3}

| Function | Description | IPO Equivalent |
|----------|-------------|---------------|
| **Price Discovery** | Facilitates the market's determination of fair value | Opening price stabilization |
| **Depth and Stability** | Significant orders near current price, reducing trade impact | Underwriter book support |
| **Aftermarket Support** | Ongoing liquidity maintenance post-launch | Stabilization period |
{#s2-4}

### 14.1.2 Market Maker Selection {#s2-5}

Major crypto market makers include Wintermute, GSR, DWF Labs, Jump Crypto, Cumberland, and Keyrock. {#s2-6}

**Selection criteria:** {#s2-7}

| Criterion | What to Evaluate |
|-----------|-----------------|
| **Track record** | How many launches supported? Outcomes (initial performance, sustained liquidity)? |
| **Capital commitment** | How much capital deployed? Larger = deeper liquidity |
| **Market coverage** | Which exchanges (CEX + DEX)? Ideally both |
| **Reputation and ethics** | History of front-running, price manipulation, or wash trading? |
{#s2-8}

::: warn {#s2-9} Vet Carefully
The crypto market making industry has been plagued by conflicts of interest. Avoid market makers with histories of front-running client orders, manipulating prices, or wash trading. The collapse of Alameda Research serves as the ultimate cautionary tale.
:::

### 14.1.3 Market Making Agreement Structures {#s2-10}

#### Token Loan Model {#s2-11}

The protocol lends tokens (typically 2-5% of total supply) for 12-24 months. The market maker uses these plus their own capital for liquidity. At term end, tokens are returned (minus agreed compensation). {#s2-12}

**Key negotiation terms:** {#s2-13}

| Term | Standard | Watch For |
|------|----------|-----------|
| Loan size | 2-5% of supply | Excessive sizes (more than needed for liquidity) |
| Duration | 12-24 months with renewal option | No return mechanism |
| Performance metrics | 1-2% spread within $50K depth; uptime requirements | No minimum performance requirements |
| Call option | Strike at or above TGE price | Strike significantly below expected market (hidden compensation) |
| Reporting | Regular performance, inventory, and trading reports | No transparency obligations |
{#s2-14}

::: warn {#s2-15} Red Flags in Market Maker Agreements
- **Call option strike significantly below expected market value** — the market maker extracts value through the option rather than genuine market making
- **No minimum performance requirements** — tokens received with no obligation to provide liquidity
- **Excessive loan sizes** — more tokens than necessary for liquidity provision
- **No clawback or return mechanism** — effectively a token grant disguised as a loan
:::

#### Retainer Model {#s2-16}

The protocol pays a monthly retainer ($50,000-$200,000) plus performance bonuses. No tokens are lent — market maker uses own capital. {#s2-17}

**Cleaner** (no lending complications) but **more expensive** in cash and may not be feasible for protocols with limited stablecoin treasury. {#s2-18}

### 14.1.4 DEX Liquidity Strategy {#s2-19}

#### Protocol-Owned Liquidity (POL) {#s2-20}

The protocol deploys its own tokens paired with stablecoins or ETH into DEX pools. This creates permanent, protocol-controlled liquidity independent of third-party market makers or mining incentives. {#s2-21}

**Sizing:** Sufficient for $500K-$2M daily volume with <2% slippage. On Uniswap V3 or similar concentrated liquidity DEXs, typically requires **$5-20 million** in paired liquidity. {#s2-22}

**Pool configuration:**
- **Concentrated ranges** — better capital efficiency but require active management
- **Full-range positions** — require more capital but need less monitoring
{#s2-23}

#### Initial DEX Offering (IDO) {#s2-24}

Some protocols launch on a DEX before CEX listings, using the DEX as the primary venue for initial price discovery. Avoids exchange fees and gatekeeping; aligns with decentralized ethos. However, provides less orderly price discovery and may limit initial volume. {#s2-25}

### Key Takeaways {#s2-26}

- Market makers serve three functions: price discovery, depth/stability, and aftermarket support
- Token loan model is standard but must be carefully negotiated — especially the call option
- Red flags: below-market call strikes, no performance minimums, excessive loan sizes, no clawback
- Retainer model is cleaner but more expensive in cash
- Protocol-owned DEX liquidity ($5-20M paired) provides permanent, independent liquidity
- Concentrated liquidity requires active management; full-range is simpler but less capital efficient
{#s2-27}

## 14.2 Exchange Listings and Regulatory Considerations {#14-2-exchange-listings-and-regulatory-considerations}

Exchange listings provide access to the largest pools of trading liquidity. Regulatory compliance is the critical constraint on TGE design. Launch day coordination brings all workstreams together in a precisely timed execution. {#s3-1}

::: note {#s3-2} Learning Objectives
After completing this section, you will be able to:
- Prioritize exchange listings by tier with appropriate timelines
- Analyze securities classification risk under the Howey test
- Navigate the international regulatory landscape (MiCA, FCA, MAS, FINMA)
- Coordinate a launch day across multiple venues and stakeholders
- Design pre-launch and post-launch communication strategies
:::

### 14.2.1 Centralized Exchange (CEX) Listing Strategy {#s3-3}

#### Exchange Tiers {#s3-4}

| Tier | Examples | Characteristics |
|------|----------|----------------|
| **Tier 1** | Binance, Coinbase, Kraken, OKX, Bybit | Highest liquidity, broadest user base, strongest credibility signal |
| **Tier 2** | KuCoin, Gate.io, Bitfinex, MEXC | Good liquidity, significant users, lower listing barriers |
{#s3-5}

**Listing fees:** Tier 1 ranges from $0 (highly anticipated tokens driving exchange volume) to $500K-$2M (less differentiated tokens). Begin discussions **3-6 months** before planned TGE. {#s3-6}

#### CEX Listing Requirements (Typical) {#s3-7}

- Legal opinion regarding token classification
- Complete tokenomics documentation
- Audit reports for all smart contracts
- KYC/AML documentation for team members
- Technical integration specifications
- Community and social media metrics demonstrating genuine demand
- Committed market making arrangements
{#s3-8}

### 14.3 Regulatory Considerations {#s3-9}

#### 14.3.1 Securities Law — The Howey Test {#s3-10}

The overarching concern: is the token a security? Under U.S. law, the **Howey Test** defines an investment contract as: {#s3-11}

| Prong | Test | Application to Governance Tokens |
|-------|------|--------------------------------|
| **1. Investment of money** | Did the holder pay capital? | Satisfied for private sale buyers; **uncertain** for free airdrop recipients |
| **2. Common enterprise** | Is value correlated with protocol performance? | Generally satisfied |
| **3. Expectation of profits** | Does holder expect price appreciation? | Key battleground — governance-only positioning helps |
| **4. Efforts of others** | Does success depend on the founding team? | "Sufficient decentralization" argument — less team dependency = weaker prong |
{#s3-12}

::: note {#s3-13} Practical TGE Design for Regulatory Risk Minimization
- Ensure the protocol is **operational before TGE** (not selling promises)
- **Avoid marketing** the token as an investment opportunity
- Ensure **genuine decentralization** of governance and operations
- Distribute tokens as **rewards for usage** rather than selling for capital
- Implement **governance rights** (not profit rights) as primary utility
- **Minimize founding team control** post-TGE
- Obtain **qualified legal counsel** in every relevant jurisdiction

The investment banker is not a lawyer and should not provide legal advice. However, understanding the landscape is essential for designing compatible tokenomics.
:::

#### 14.3.2 International Regulatory Landscape {#s3-14}

| Jurisdiction | Framework | Key Considerations |
|-------------|-----------|-------------------|
| **EU (MiCA)** | Markets in Crypto-Assets Regulation (2024) | Whitepaper required; marketing rules; most regulatory clarity |
| **UK (FCA)** | Specified investments framework | Governance tokens may fall outside regulated perimeter if no economic rights |
| **Singapore (MAS)** | Payment Services Act + Securities and Futures Act | Utility tokens may be excluded from securities regulation |
| **Japan (FSA)** | Crypto asset exchange registration | Mature, well-defined framework |
| **Switzerland (FINMA)** | Payment / utility / asset token classification | Pure governance tokens may qualify as utility tokens |
{#s3-15}

**Geographic Restrictions:** Most TGEs implement restrictions excluding certain jurisdictions from token sales or claims. The U.S. is most commonly restricted for sales, though airdrop distributions may have different treatment. {#s3-16}

### 14.4 Launch Execution {#s3-17}

#### 14.4.1 Launch Day Coordination {#s3-18}

| Timing | Action |
|--------|--------|
| **T-72 hours** | Final confirmation with exchanges and market makers. Smart contracts deployed and verified. Claim interface tested. |
| **T-24 hours** | Market maker positions established. DEX liquidity deployed (not yet active). CEX deposits enabled (trading not live). Communications queued. |
| **T-0 (Launch Hour)** | CEX trading activated simultaneously. DEX trading enabled. Airdrop claims go live. Press release and social media published. Community channels staffed. |
| **T+1 to T+24 hours** | Monitor for anomalies. Track market maker performance. Address technical issues. Community updates. |
| **T+1 week** | First post-launch report: distribution stats, volume, market maker performance, issues encountered. |
{#s3-19}

#### 14.4.2 Communication Strategy {#s3-20}

**Pre-Launch Timeline:** {#s3-21}

| Timing | Communication |
|--------|-------------- |
| **T-3 months** | Publish governance framework. Begin community discussion about governance and utility. |
| **T-6 weeks** | Announce TGE timeline and structure. Publish tokenomics paper. Begin exchange announcements. |
| **T-2 weeks** | Publish airdrop criteria and checker tool. Final audit reports. Detailed claim documentation. |
| **T-3 days** | Final readiness announcement. Confirm listings. **Security advisory** (warning about phishing and scams). |
{#s3-22}

#### 14.4.3 Anti-Scam Communication {#s3-23}

Token launches attract scammers. Proactive defense:
- **Official channel verification** — clearly communicate official website, social media, and contract addresses
- **Phishing site monitoring** — report fake websites to domain registrars and browser safe-browsing lists
- **Contract address publication** — publish official token contract prominently; instruct users to verify
- **Community education** — common scam tactics (fake claims, impersonation, "limited time" urgency)
{#s3-24}

#### 14.4.4 Post-Launch Reporting {#s3-25}

| Report | Timing | Content |
|--------|--------|---------|
| **Day 1 Report** | Launch + 24h | Claims processed, trading volume, liquidity deployed, community growth |
| **Week 1 Report** | Launch + 7d | Distribution stats, market maker performance, governance activation, sentiment |
| **Monthly Reports** | Ongoing | Token metrics, governance activity, development progress, financial performance |
{#s3-26}

::: key {#s3-27} Governance Activation
Within the first 30 days, submit substantive governance proposals to demonstrate the token serves a genuine governance purpose. Early governance activity — even on minor decisions — establishes the precedent that the token is a functional governance instrument, not merely a speculative asset.
:::

### Key Takeaways {#s3-28}

- Begin Tier 1 exchange discussions 3-6 months before TGE; expect 2-4 month due diligence
- Securities classification risk under Howey is the primary regulatory constraint
- Minimize Howey risk: operational protocol, no investment marketing, genuine decentralization, governance-only utility
- International landscape (MiCA, FCA, MAS, FINMA) provides varying levels of clarity
- Launch day requires precise T-72h through T+1w coordination across venues, market makers, and community
- Anti-scam communication is a critical launch workstream — phishing attacks are guaranteed
- Early governance activation within 30 days establishes the token as a governance instrument
{#s3-29}

## Practice Exercise 13.1 {#practice-exercise-13-1}

**You are the lead investment banker on a TGE for a cross-chain bridge protocol. The protocol has raised $30 million from investors at a $150 million FDV and expects to launch with a $400 million FDV.** {#s4-1}

Design the complete TGE execution plan including:
1. **Airdrop design** — eligibility criteria (considering bridge-specific user behavior), distribution formula, Sybil defense measures, and expected Gini coefficient
2. **Private sale terms** for a final pre-TGE round — pricing, allocation, vesting, investor selection criteria
3. **Market maker selection** — evaluation criteria, proposed agreement terms (loan model vs. retainer), and red flags to watch for
4. **Exchange listing strategy** — which exchanges (Tier 1 and Tier 2), in what order, with what timeline relative to TGE
5. **Launch day coordination timeline** — T-72h through T+1 week detailed playbook
6. **Regulatory risk mitigation** — Howey test analysis for this specific token, geographic restrictions, and structural recommendations
{#s4-2}

**Present your work as a "TGE Execution Plan" suitable for presentation to the protocol's governance council.** {#s4-3}

**Deliverable format:**
- TGE readiness assessment summary
- Airdrop specification with eligibility table and distribution formula
- Private sale term sheet
- Market maker comparison matrix and proposed terms
- Exchange listing timeline (Gantt-style)
- Launch day coordination table (T-72h to T+1w)
- Regulatory risk matrix with mitigation strategies
{#s4-4}

::: note {#s4-5} Bridge-Specific Considerations
Cross-chain bridges have unique characteristics that affect TGE design: user behavior is transactional (bridge and leave), Sybil farming is particularly prevalent, and security risk is elevated (bridges have been the largest exploit targets in DeFi history). Your design should address these specific challenges.
:::

## Review Questions - Part IV {#review-questions-part-iv}

### Review Questions — Part IV: Token Generation Events {#s5-1}

#### Question 1: TGE Readiness Assessment {#s5-2}

::: discuss {#s5-3}
**You are advising a DeFi lending protocol on TGE timing. The protocol has $200 million in TVL, $10 million in annualized revenue, a completed audit from one reputable firm, and an active community of 8,000 Discord members. Apply the TGE Readiness Checklist and identify any areas where the protocol may not be ready. What steps would you recommend before proceeding?**
:::

::: reveal {#s5-4} Expected answer
| Dimension | Status | Assessment |
|-----------|--------|------------|
| **Product-Market Fit** | Likely ready | $200M TVL and $10M revenue demonstrate real usage and organic demand |
| **Technical Maturity** | Needs work | Only one audit — industry standard is 2-3 from different firms; no mention of formal verification or bug bounty program |
| **Team Stability** | Insufficient data | No information provided on contributor tenure or retention |
| **Legal Preparedness** | Insufficient data | No mention of legal counsel, entity structure, or regulatory analysis |
| **Community Engagement** | Borderline | 8,000 Discord members is moderate; need to assess governance forum activity, contributor pipeline, and engagement quality (not just count) |
| **Treasury Runway** | Insufficient data | No information on existing treasury or post-TGE operating budget |

**Recommendations before proceeding:**
1. Commission a second smart contract audit from a different top-tier firm
2. Establish a bug bounty program with meaningful rewards ($500K+)
3. Engage qualified legal counsel in relevant jurisdictions for securities analysis
4. Assess team stability — ensure key contributors have 2+ year vesting commitments
5. Build governance infrastructure — launch governance forum, conduct test votes
6. Model post-TGE treasury runway to ensure 18-24 months of operating expenses
7. Consider formal verification for critical lending and liquidation logic
:::

#### Question 2: Token Allocation Design {#s5-5}

::: discuss {#s5-6}
**Design a complete token allocation for a new DEX protocol. Total supply is 1 billion tokens. The protocol has raised $20 million in a seed round ($50M FDV) and $40 million in a Series A ($200M FDV). The team consists of 15 core contributors. Justify each allocation percentage with reference to industry benchmarks.**
:::

::: reveal {#s5-7} Expected answer
| Category | Allocation | Tokens | Vesting | Justification |
|----------|-----------|--------|---------|---------------|
| **Community & Ecosystem** | 35% | 350M | 4-year emission schedule, front-loaded Year 1 | Industry benchmark: 25-40%; largest allocation to ensure broad distribution |
| **Core Team** | 18% | 180M | 1-year cliff + 3-year linear vest | Industry benchmark: 15-25%; 12M tokens per contributor, competitive retention |
| **Seed Investors** | 10% | 100M | 1-year cliff + 2-year linear vest | $20M at $50M FDV = 40% of supply at FDV pricing; actual allocation 10% reflects standard discount |
| **Series A Investors** | 15% | 150M | 6-month cliff + 18-month linear vest | $40M at $200M FDV = 20% of supply at FDV pricing; actual allocation 15% |
| **Treasury** | 15% | 150M | Governance-controlled, no automatic vesting | Operations, grants, future hires, strategic partnerships |
| **Airdrop** | 7% | 70M | Immediate distribution at TGE | Reward early users and bootstrap governance participation |

**Key design choices to justify:**
- Team vesting (4-year total) aligns with industry standard and signals long-term commitment
- Investor vesting shorter than team (demonstrates team's longer-term alignment)
- Community allocation is the single largest category
- Treasury controlled by governance, not team multi-sig
- Initial circulating supply at TGE: ~10-15% (airdrop + partial ecosystem emissions)

**Verification checks:**
```
Total: 35% + 18% + 10% + 15% + 15% + 7% = 100%
Initial float (TGE): ~7% airdrop + ~3% ecosystem = ~10%
Year 1 insider unlock: 0% (all cliffs > 6 months)
```
:::

#### Question 3: Value Accrual Mechanism Comparison {#s5-8}

::: discuss {#s5-9}
**Compare the value accrual properties of fee distribution, buyback-and-burn, and vote-escrow mechanisms. For each mechanism, describe the conditions under which it would be the optimal choice and a real-world protocol that implements it effectively.**
:::

::: reveal {#s5-10} Expected answer
| Mechanism | How Value Accrues | Optimal Conditions | Real-World Example |
|-----------|------------------|-------------------|-------------------|
| **Fee Distribution** | Direct yield to stakers/holders from protocol revenue | Sustainable, predictable revenue; mature protocol with established cash flows | Aave Safety Module — AAVE stakers receive rewards funded by protocol revenue while providing economic security |
| **Buyback-and-Burn** | Supply reduction increases value per remaining token | Variable revenue (burn scales automatically); desire to benefit all holders equally (not just stakers) | MakerDAO Surplus Buffer — DAI surplus buys and burns MKR through on-chain auctions |
| **Vote-Escrow (ve)** | Lock-up reduces circulating supply; locked holders receive boosted yields and governance power | Need to incentivize long-term commitment; competitive dynamics where governance power has tangible value (e.g., directing emissions) | Curve Finance — veCRV holders direct CRV emissions to liquidity pools, creating the "Curve Wars" competitive dynamic |

**Deeper analysis:**

- **Fee distribution** is cleanest when revenue is stable and sufficient to provide meaningful yield (APR > risk-free rate). Tax clarity is better when distributed in stablecoins/ETH. Weakness: requires staking, creating a two-tier holder base.

- **Buyback-burn** is fairest (all holders benefit equally) and simplest. Works well with variable revenue since burns scale naturally. Weakness: no governance engagement incentive; value accrual is indirect.

- **Ve-model** is most powerful for governance engagement but most complex. Creates deep moats through competitive locking dynamics. Weakness: the liquid wrapper problem (Convex) undermines lock-up commitment. No design has been fully wrapper-resistant.
:::

#### Question 4: Airdrop Design with Sybil Defense {#s5-11}

::: discuss {#s5-12}
**You are designing an airdrop for a protocol with 50,000 unique users. The Sybil analysis identifies 12,000 likely Sybil wallets. Design the eligibility criteria, distribution formula, and anti-Sybil measures. Calculate the expected Gini coefficient of the airdrop distribution and discuss whether it is appropriately balanced.**
:::

::: reveal {#s5-13} Expected answer
**Step 1 — Eligibility criteria:**

| Criterion | Threshold | Weight |
|-----------|----------|--------|
| Transaction count | Minimum 5 transactions | Binary gate (pass/fail) |
| Activity duration | Active in 3+ distinct months | Binary gate |
| Volume transacted | Tiered: $1K-$10K (1x), $10K-$100K (2x), $100K+ (3x) | Weighted multiplier |
| Governance participation | Voted on 1+ proposal | 1.5x bonus multiplier |
| Early user bonus | First 6 months of protocol existence | 1.25x bonus multiplier |

**Step 2 — Sybil defense:**
- Remove 12,000 identified Sybil wallets (cluster analysis, shared funding sources)
- Remaining eligible: ~38,000 wallets (50,000 - 12,000)
- Apply minimum activity thresholds to filter an additional ~8,000 low-activity wallets
- Final eligible set: ~30,000 wallets

**Step 3 — Distribution formula:**
```
Base allocation = Total airdrop pool / Number of eligible wallets
Individual allocation = Base × Volume multiplier × Governance bonus × Early bonus
Cap: Maximum 0.1% of airdrop pool per wallet (prevents whale concentration)
Floor: Minimum allocation must exceed gas costs by 10x
```

**Step 4 — Gini coefficient analysis:**
- With volume-weighted tiers (1x/2x/3x) and a hard cap, expect Gini ~0.40-0.50
- Target: 0.40-0.55 (below 0.40 may be too flat to reward genuine power users; above 0.55 concentrates too much in few wallets)
- Compare to benchmarks: Uniswap UNI airdrop Gini ~0.35 (very flat), Optimism OP ~0.50 (moderately concentrated)

**Discussion:** A Gini of ~0.45 represents a reasonable balance — genuine heavy users receive meaningfully more, but the distribution is broad enough to create a diverse governance base.
:::

#### Question 5: Market Maker Agreement Evaluation {#s5-14}

::: discuss {#s5-15}
**A market maker proposes the following terms: 3% of total supply token loan for 24 months, with a call option at 50% of estimated TGE price. Evaluate whether these terms are favorable, neutral, or unfavorable for the protocol. What counterterms would you propose?**
:::

::: reveal {#s5-16} Expected answer
**Evaluation:**

| Term | Assessment | Reasoning |
|------|-----------|-----------|
| **3% token loan** | Borderline high | Standard range is 2-5%; 3% is within range but on the higher side for protocols that don't require extraordinary liquidity depth |
| **24-month duration** | Standard | Within the 12-24 month range; acceptable |
| **Call option at 50% of TGE price** | Unfavorable (red flag) | Strike significantly below expected market value — this is a major red flag identified in Section 14.1. The market maker extracts value through the option rather than through genuine market making |

**Overall assessment: Unfavorable.** The call option at 50% of TGE price is the critical problem. If the token appreciates (the expected scenario for a successful launch), the market maker can exercise the option and receive tokens at half the launch price — effectively receiving a massive hidden discount. This makes the market maker's real compensation far exceed what appears on the surface.

**Proposed counterterms:**

| Term | Counterproposal | Rationale |
|------|-----------------|-----------|
| **Loan size** | 2% of supply | Sufficient for liquidity on 2-3 exchanges with concentrated positions |
| **Duration** | 12 months with mutual renewal option | Shorter initial commitment; renewal demonstrates mutual satisfaction |
| **Call option** | Strike at 110% of TGE price (at-the-money or above) | Option only has value if market maker helps create genuine price appreciation |
| **Performance requirements** | Maximum 1.5% spread, minimum $100K depth on each side, 95% uptime | Ensures actual liquidity provision, not just token hoarding |
| **Reporting** | Weekly inventory reports, monthly performance dashboards | Transparency obligation |
| **Clawback** | Return mechanism if performance thresholds not met for 30 consecutive days | Protects against non-performance |
:::

#### Question 6: Howey Test Analysis {#s5-17}

::: discuss {#s5-18}
**Analyze the securities classification risk under the Howey Test for a governance token with the following characteristics: (a) distributed via airdrop to past users with no purchase price, (b) confers voting rights over protocol parameters, (c) includes a fee distribution mechanism sharing 20% of protocol revenue with token holders, and (d) the protocol development is managed by a foundation with 15 employees. Which Howey prongs are satisfied? What modifications would reduce classification risk?**
:::

::: reveal {#s5-19} Expected answer
| Howey Prong | Analysis | Risk Level |
|-------------|----------|-----------|
| **1. Investment of money** | Airdrop recipients paid no capital — weakest prong. However, secondary market purchasers did invest money. Mixed analysis. | **Moderate** — weak for airdrop recipients, strong for secondary buyers |
| **2. Common enterprise** | Token value correlates with protocol performance; all holders share in the same revenue pool. This prong is likely satisfied. | **High** — clearly a common enterprise |
| **3. Expectation of profits** | **Critical issue.** The 20% fee distribution creates a direct expectation of financial returns. This is the strongest indicator of security classification. | **Very High** — fee distribution creates clear profit expectation |
| **4. Efforts of others** | A foundation with 15 employees managing development strongly suggests success depends on the efforts of an identifiable team. | **High** — concentrated development team |

**Overall risk: HIGH.** Prongs 2, 3, and 4 are likely satisfied. Prong 1 is mixed but courts may find it satisfied for secondary market purchasers.

**Modifications to reduce classification risk:**

1. **Fee distribution (Prong 3 mitigation):** Replace passive fee distribution with a mechanism requiring active governance participation to receive rewards. Alternatively, redirect all revenue to treasury (governed by token holders) rather than distributing directly — this reframes the economic right as governance over a collective resource rather than passive income.

2. **Foundation staffing (Prong 4 mitigation):** Establish a credible decentralization roadmap — transition development authority from the foundation to independent contributor teams. Set a target date for foundation dissolution or transition to a pure grant-making body.

3. **Governance utility emphasis:** Ensure the token's primary marketed utility is governance, not financial return. All communications should emphasize voting rights and protocol stewardship.

4. **Progressive decentralization:** Reduce foundation control over time with measurable milestones (e.g., foundation holds < 10% of voting power within 2 years).

5. **Legal counsel:** Engage securities counsel in the U.S. and all target jurisdictions before implementation. The investment banker should identify these risks but defer to qualified legal professionals for definitive classification.
:::

### Practice Exercise 12.1: Complete Tokenomics Design {#s5-20}

**Design the complete tokenomics for a new liquid staking protocol that has been operating for 12 months with $500 million in TVL and $15 million in annualized revenue.** {#s5-21}

Your design should include:
1. **Total supply and emission schedule** — fixed, inflationary, or dynamic model with justification
2. **Complete allocation** with vesting schedules for each category (team, investors, community, treasury, airdrop)
3. **Value accrual mechanism design** — select and design one or more mechanisms with specific parameters and economic analysis
4. **Governance token design** — voting model, delegation, quorum, timelock, and emergency mechanisms
5. **5-year token supply model** — monthly circulating supply projections under base, bull, and bear scenarios
6. **Market making strategy** — recommended model (loan vs. retainer), proposed terms, and DEX liquidity sizing
{#s5-22}

**Present your tokenomics as a "Tokenomics Paper" suitable for publication to the protocol's community.** {#s5-23}

**Deliverable format:**
- Executive summary (1 page)
- Supply and allocation tables with visual charts
- Value accrual mechanism specification
- Governance parameter table
- 5-year supply projection chart (3 scenarios)
- Market making term sheet
- Risk analysis section
{#s5-24}

::: note {#s5-25} Evaluation Criteria
Your tokenomics paper will be assessed on: internal consistency (do the numbers add up?), alignment with industry benchmarks, protection against known attack vectors (governance attacks, mercenary capital, cliff dump events), and clarity of presentation.
:::

### Practice Exercise 13.1: TGE Execution Plan {#s5-26}

**You are the lead investment banker on a TGE for a cross-chain bridge protocol. The protocol has raised $30 million from investors at a $150 million FDV and expects to launch with a $400 million FDV.** {#s5-27}

Design the complete TGE execution plan including:
1. **Airdrop design** — eligibility criteria (considering bridge-specific user behavior), distribution formula, Sybil defense measures, and expected Gini coefficient
2. **Private sale terms** for a final pre-TGE round — pricing, allocation, vesting, investor selection criteria
3. **Market maker selection** — evaluation criteria, proposed agreement terms (loan model vs. retainer), and red flags to watch for
4. **Exchange listing strategy** — which exchanges (Tier 1 and Tier 2), in what order, with what timeline relative to TGE
5. **Launch day coordination timeline** — T-72h through T+1 week detailed playbook
6. **Regulatory risk mitigation** — Howey test analysis for this specific token, geographic restrictions, and structural recommendations
{#s5-28}

**Present your work as a "TGE Execution Plan" suitable for presentation to the protocol's governance council.** {#s5-29}

**Deliverable format:**
- TGE readiness assessment summary
- Airdrop specification with eligibility table and distribution formula
- Private sale term sheet
- Market maker comparison matrix and proposed terms
- Exchange listing timeline (Gantt-style)
- Launch day coordination table (T-72h to T+1w)
- Regulatory risk matrix with mitigation strategies
{#s5-30}

::: note {#s5-31} Bridge-Specific Considerations
Cross-chain bridges have unique characteristics that affect TGE design: user behavior is transactional (bridge and leave), Sybil farming is particularly prevalent, and security risk is elevated (bridges have been the largest exploit targets in DeFi history). Your design should address these specific challenges.
:::

### Self-Assessment Rubric {#s5-32}

#### Mastery Level Indicators {#s5-33}

**Beginner (1-2):**
- Can explain the purpose of a TGE and its key workstreams
- Understands basic token allocation categories and vesting concepts
- Knows the Howey test prongs at a high level
{#s5-34}

**Intermediate (3-4):**
- Designs token allocations within industry benchmark ranges
- Compares value accrual mechanisms with trade-offs
- Evaluates market maker proposals and identifies red flags
- Applies the Howey test to specific token designs
- Calculates basic airdrop distributions
{#s5-35}

**Advanced (5-6):**
- Designs complete tokenomics with internally consistent parameters
- Constructs 5-year supply models under multiple scenarios
- Designs airdrop programs with Sybil defense and Gini analysis
- Negotiates market maker terms protecting protocol interests
- Coordinates multi-venue launch execution plans
- Navigates international regulatory considerations
{#s5-36}

**Expert (7-8):**
- Advises protocols on live TGE execution
- Designs novel value accrual mechanisms addressing known limitations
- Conducts agent-based simulations to stress-test tokenomics
- Structures TGEs that minimize regulatory risk across multiple jurisdictions
- Publishes tokenomics analysis that influences protocol design decisions
{#s5-37}

#### Assessment Questions {#s5-38}

After completing Part IV, you should be able to answer:
1. **Can you explain the six TGE advisory workstreams?** (Beginner)
2. **Can you design a token allocation within benchmark ranges?** (Intermediate)
3. **Can you evaluate a market maker proposal for red flags?** (Intermediate)
4. **Can you analyze a token under the Howey test?** (Intermediate)
5. **Can you design a complete airdrop with Sybil defense?** (Advanced)
6. **Can you build a multi-year token supply model?** (Advanced)
7. **Can you coordinate a multi-venue TGE launch?** (Advanced)
8. **Can you advise on live TGE execution across jurisdictions?** (Expert)
{#s5-39}

#### End of Part IV: Token Generation Events {#s5-40}

## Self-Assessment Rubric {#self-assessment-rubric}

### Mastery Level Indicators {#s6-1}

**Beginner (1-2):**
- Can explain the purpose of a TGE and its key workstreams
- Understands basic token allocation categories and vesting concepts
- Knows the Howey test prongs at a high level
{#s6-2}

**Intermediate (3-4):**
- Designs token allocations within industry benchmark ranges
- Compares value accrual mechanisms with trade-offs
- Evaluates market maker proposals and identifies red flags
- Applies the Howey test to specific token designs
- Calculates basic airdrop distributions
{#s6-3}

**Advanced (5-6):**
- Designs complete tokenomics with internally consistent parameters
- Constructs 5-year supply models under multiple scenarios
- Designs airdrop programs with Sybil defense and Gini analysis
- Negotiates market maker terms protecting protocol interests
- Coordinates multi-venue launch execution plans
- Navigates international regulatory considerations
{#s6-4}

**Expert (7-8):**
- Advises protocols on live TGE execution
- Designs novel value accrual mechanisms addressing known limitations
- Conducts agent-based simulations to stress-test tokenomics
- Structures TGEs that minimize regulatory risk across multiple jurisdictions
- Publishes tokenomics analysis that influences protocol design decisions
{#s6-5}

### Assessment Questions {#s6-6}

After completing Part IV, you should be able to answer:
1. **Can you explain the six TGE advisory workstreams?** (Beginner)
2. **Can you design a token allocation within benchmark ranges?** (Intermediate)
3. **Can you evaluate a market maker proposal for red flags?** (Intermediate)
4. **Can you analyze a token under the Howey test?** (Intermediate)
5. **Can you design a complete airdrop with Sybil defense?** (Advanced)
6. **Can you build a multi-year token supply model?** (Advanced)
7. **Can you coordinate a multi-venue TGE launch?** (Advanced)
8. **Can you advise on live TGE execution across jurisdictions?** (Expert)
{#s6-7}

#### End of Part IV: Token Generation Events {#s6-8}

::: ship {#ship}
Write the TGE execution plan from Practice Exercise 13.1, from the first working group to the week after launch.
:::

::: explain
- Can you evaluate a market maker proposal for red flags?
- Can you analyze a token under the Howey test? What is the weakest point in yours?
- Can you coordinate a multi-venue TGE launch?
:::

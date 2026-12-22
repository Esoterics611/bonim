---
id: capital-raising
course: decentralized-investment-banking
n: 16
week: 16
title: Capital Raising Strategies
locale: en
minutes: 45
status: draft
book: true
sources:
  - vanguard-academy/english-book/part-5-capital-raising/chapter-16-capital-raising/README.md
  - vanguard-academy/english-book/part-5-capital-raising/chapter-16-capital-raising/16.1-capital-needs-instruments.md
  - vanguard-academy/english-book/part-5-capital-raising/chapter-16-capital-raising/16.2-structuring-capital-raises.md
  - vanguard-academy/english-book/part-5-capital-raising/chapter-16-capital-raising/16.3-investor-relations.md
  - vanguard-academy/english-book/part-5-capital-raising/chapter-16-capital-raising/16.4-cap-table-design.md
---

## Chapter 16 Overview {#chapter-16-overview}

Unlike traditional companies that routinely access public capital markets through equity offerings and debt issuance, DAOs have historically relied on two primary capital sources: protocol revenue and native token sales. This limited toolkit constrains the DAO's ability to fund growth, execute acquisitions, invest in strategic initiatives, and maintain competitive positioning. The investment banker's role is to expand this toolkit -- providing DAOs with access to a broader range of capital sources and structuring raises that minimize dilution while meeting funding needs. {#s1-1}

### Chapter Overview {#s1-2}

This chapter covers the full capital raising lifecycle for DAO investment bankers:
- **Capital needs assessment** -- identifying and categorizing a DAO's funding requirements across growth, strategic, defensive, and working capital
- **Capital raising instruments** -- OTC token sales, protocol bonds, convertible notes, revenue sharing agreements, strategic token swaps, and grant funding
- **OTC sale structuring** -- pricing against VWAP, discount benchmarks by lock-up period, vesting schedules, and governance rights
- **Protocol bond design** -- coupon rates, maturity, collateral, covenants, and smart contract implementation with a full case study
- **Convertible note design** -- conversion triggers, valuation caps, discount mechanics, and dilution analysis
- **Investor relations** -- the quarterly governance report, delegate mapping and engagement, crisis communication
- **Cap table design** -- ownership tracking across stakeholder classes, dilution analysis formulas, and dynamic modeling over 3-5 year horizons
{#s1-3}

### Key Concepts {#s1-4}

::: note {#s1-5} Capital Structure Constraints in DAOs
DAOs cannot simply issue new equity classes or access traditional debt markets. Every capital raise involves trade-offs between dilution, cost of capital, governance implications, and community sentiment. The investment banker must navigate these constraints while structuring instruments that institutional investors recognize and trust -- bridging decentralized governance with institutional capital markets.
:::

### Sections {#s1-6}

1. **[16.1 Capital Needs and Instruments](/path/decentralized-investment-banking/capital-raising/16-1-capital-needs-and-instruments)** -- When and why DAOs raise capital, the four categories of capital needs, and the complete menu of capital raising options available to DAOs
2. **[16.2 Structuring Capital Raises](/path/decentralized-investment-banking/capital-raising/16-2-structuring-capital-raises)** -- OTC token sale structuring with discount benchmarks, protocol bond design with a lending protocol case study, and convertible note mechanics with valuation cap examples
3. **[16.3 Investor Relations for DAOs](/path/decentralized-investment-banking/capital-raising/16-3-investor-relations)** -- The DAO IR function, quarterly governance report template, delegate relations strategy, and crisis communication
4. **[16.4 Cap Table Design for DAOs](/path/decentralized-investment-banking/capital-raising/16-4-cap-table-design)** -- The DAO cap table concept, stakeholder components, management tools, dilution analysis with formulas, and dynamic modeling over time
{#s1-7}

### Learning Objectives {#s1-8}

By the end of this chapter, you should be able to:
- Conduct a capital needs assessment across the four capital categories (growth, strategic, defensive, working)
- Compare and evaluate capital raising instruments by dilution, cost, and risk profile
- Structure an OTC token sale with appropriate pricing, lock-up, vesting, and governance terms
- Design a protocol bond with coupon, maturity, collateral, and covenant provisions
- Analyze convertible note economics including valuation caps and conversion discounts
- Build a quarterly governance report covering financials, operations, governance, and strategy
- Map and engage key governance delegates for investor relations
- Construct a DAO cap table tracking ownership across stakeholder classes
- Calculate pre-money and post-money dilution from a capital raise
- Model cap table evolution over a 3-5 year horizon incorporating vesting, burns, and new raises
{#s1-9}

**Time to Complete:** 4-5 hours
**Difficulty:** Advanced
**Prerequisites:** Parts I-IV completion, Chapter 15 (Treasury Management), familiarity with traditional capital markets instruments {#s1-10}

## 16.1 Capital Needs and Instruments {#16-1-capital-needs-and-instruments}

Unlike traditional companies that routinely access public capital markets through equity offerings and debt issuance, DAOs have historically relied on two primary capital sources: protocol revenue and native token sales. This limited capital structure toolkit constrains the DAO's ability to fund growth, execute acquisitions, invest in strategic initiatives, and maintain competitive positioning. The investment banker's role in DAO capital raising is to expand this toolkit -- providing the DAO with access to a broader range of capital sources and structuring capital raises that minimize dilution while meeting the DAO's funding needs. {#s2-1}

::: note {#s2-2} Learning Objectives
After completing this section, you will be able to:
- Conduct a capital needs assessment across four capital categories
- Identify when and why a DAO should raise external capital
- Evaluate the full menu of capital raising instruments available to DAOs
- Compare instruments by dilution impact, cost, risk profile, and best use case
:::

### 16.1.1 Capital Needs Assessment {#s2-3}

The capital needs assessment answers three fundamental questions:
1. **How much capital does the DAO need?**
2. **For what purpose?**
3. **Over what timeframe?**
{#s2-4}

These questions map to four distinct capital categories, each with different urgency, size, and structuring implications. {#s2-5}

#### Growth Capital {#s2-6}

Funding for scaling the protocol -- hiring additional contributors, expanding to new chains, launching new products, and increasing marketing and business development efforts. {#s2-7}

Growth capital needs are typically:
- **Predictable** -- tied to a roadmap or strategic plan
- **Flexible in timing** -- can be staged over multiple quarters
- **Moderate in size** -- 5-15% of treasury value per year
{#s2-8}

::: note {#s2-9} Growth Capital Examples
- Hiring 20 additional protocol engineers ($3-5M annually)
- Multi-chain deployment across 4 new L2s ($2-4M for audits, deployment, liquidity)
- Marketing and BD expansion into institutional markets ($1-2M)
- New product development (lending module, derivatives, RWA integration)
:::

#### Strategic Capital {#s2-10}

Funding for specific strategic initiatives -- acquisitions, large partnership commitments, protocol-owned liquidity deployment, or ecosystem incentive programs. These needs are event-driven and often time-sensitive. {#s2-11}

Strategic capital needs are typically:
- **Lumpy** -- large, one-time commitments
- **Time-sensitive** -- competitive dynamics require speed
- **Significant in size** -- often 10-30% of treasury value
{#s2-12}

#### Defensive Capital {#s2-13}

Building the treasury war chest to survive adverse market conditions -- bear markets, competitive attacks, or regulatory challenges. {#s2-14}

Defensive capital needs are typically:
- **Proactive** -- best raised before the crisis arrives
- **Counter-cyclical** -- hardest to raise when most needed
- **Sized to runway** -- targeting 18-24+ months of operating expenses in stablecoins
{#s2-15}

::: note {#s2-16} The Timing Paradox
Defensive capital is most valuable when raised proactively during bull markets. DAOs that wait until bear markets face wider discounts, reduced investor appetite, and depressed token prices -- exactly when they need capital most. The investment banker should advocate for building defensive reserves during periods of strength.
:::

#### Working Capital {#s2-17}

Ensuring the DAO has sufficient liquid assets to meet ongoing operational obligations. If the operating reserve falls below the minimum threshold (12 months of expenses), replenishment is a priority. {#s2-18}

Working capital needs are typically:
- **Continuous** -- monitored monthly against threshold targets
- **Non-negotiable** -- falling below minimum threatens operations
- **Moderate in size** -- calibrated to monthly burn rate
{#s2-19}

#### Capital Needs Summary {#s2-20}

| Category | Timing | Typical Size | Urgency | Best Instruments |
|----------|--------|-------------|---------|------------------|
| **Growth** | Planned, staged | 5-15% of treasury/year | Medium | OTC sales, grants |
| **Strategic** | Event-driven | 10-30% of treasury | High | OTC sales, bonds, token swaps |
| **Defensive** | Proactive | 18-24 months runway | Low (if proactive) | OTC sales, bonds |
| **Working** | Continuous | Monthly burn x 12 | Critical if below threshold | Revenue, small OTC sales |
{#s2-21}

### 16.1.2 Capital Raising Options for DAOs {#s2-22}

The DAO investment banker has seven primary instruments available, each with distinct trade-offs across dilution, cost, complexity, and suitability. {#s2-23}

#### Treasury Token Sales (OTC) {#s2-24}

Selling native tokens from the treasury to institutional investors through negotiated OTC (over-the-counter) transactions. This is the **most common** capital raising mechanism for DAOs. {#s2-25}

**How it works:** The DAO governance approves the sale of a defined number of treasury tokens to one or more institutional buyers at a negotiated discount to market price, subject to lock-up and vesting restrictions. {#s2-26}

| Attribute | Detail |
|-----------|--------|
| **Dilution** | Direct -- typically 1-3% of total supply per round |
| **Cost** | 10-25% discount to VWAP (varies by lock-up) |
| **Complexity** | Moderate -- requires governance approval, legal structuring |
| **Best for** | Most capital needs; building institutional relationships |
| **Risk to DAO** | Selling pressure post-unlock; community sentiment backlash |
{#s2-27}

#### Revenue Bonds / Protocol Bonds {#s2-28}

Issuing debt instruments backed by the protocol's future revenue. The DAO receives capital upfront and commits to repaying the principal plus interest from future protocol revenue. {#s2-29}

**How it works:** The DAO issues on-chain bonds with defined principal, coupon rate, maturity, and collateral. Smart contracts automate coupon payments from protocol revenue. {#s2-30}

| Attribute | Detail |
|-----------|--------|
| **Dilution** | None -- pure debt instrument |
| **Cost** | 8-15% coupon (investment-grade); 15-25% (growth-stage) |
| **Complexity** | High -- requires revenue history, smart contract implementation |
| **Best for** | Established protocols with predictable revenue streams |
| **Risk to DAO** | Fixed obligation regardless of revenue fluctuations |
{#s2-31}

#### Convertible Notes {#s2-32}

Hybrid instruments combining debt and equity characteristics. The investor provides capital for a note that accrues interest and can be converted to governance tokens at a predetermined rate or discount. {#s2-33}

**How it works:** The investor lends capital at a stated interest rate. At maturity or upon trigger events, the note converts to governance tokens at a discount to market price, subject to a valuation cap. {#s2-34}

| Attribute | Detail |
|-----------|--------|
| **Dilution** | Deferred -- occurs at conversion, not issuance |
| **Cost** | 15-30% conversion discount plus interest accrual |
| **Complexity** | High -- conversion mechanics, cap calculations |
| **Best for** | Pre-revenue or growth-stage protocols; bridge financing |
| **Risk to DAO** | Dilution at potentially unfavorable terms if token price appreciates significantly |
{#s2-35}

#### Revenue Sharing Agreements {#s2-36}

The DAO sells a percentage of future revenue for upfront capital. Similar to revenue-based financing in traditional markets. The investor receives a share of protocol revenue until achieving a 2-5x return on their investment. {#s2-37}

| Attribute | Detail |
|-----------|--------|
| **Dilution** | None -- no token issuance |
| **Cost** | 2-5x return multiple on invested capital |
| **Complexity** | Moderate -- revenue oracle integration, payment automation |
| **Best for** | Protocols with predictable, growing revenue |
| **Risk to DAO** | Long-term revenue commitment; reduces treasury inflows |
{#s2-38}

#### Strategic Token Swaps {#s2-39}

Exchanging native tokens with another DAO to create mutual economic alignment. Both DAOs gain governance participation and economic exposure to the partner protocol. {#s2-40}

| Attribute | Detail |
|-----------|--------|
| **Dilution** | Mutual -- both parties exchange tokens |
| **Cost** | Opportunity cost of tokens exchanged |
| **Complexity** | Moderate -- bilateral negotiation, governance approval on both sides |
| **Best for** | Building strategic partnerships and ecosystem alignment |
| **Risk to DAO** | Partner protocol performance; governance participation complexity |
{#s2-41}

#### Grant Funding {#s2-42}

Applying for grants from larger ecosystem funds (Ethereum Foundation, Optimism RetroPGF, Arbitrum ecosystem grants). Completely non-dilutive. {#s2-43}

| Attribute | Detail |
|-----------|--------|
| **Dilution** | None |
| **Cost** | Application effort; milestone compliance |
| **Complexity** | Low-moderate -- application and reporting requirements |
| **Best for** | Public goods, ecosystem tooling, early-stage protocols |
| **Risk to DAO** | Uncertain timing; may come with usage restrictions |
{#s2-44}

#### Protocol-Owned Liquidity Revenue {#s2-45}

Deploying POL positions that generate trading fee revenue. While not a traditional capital raise, POL can generate significant ongoing revenue that reduces the need for external capital. {#s2-46}

| Attribute | Detail |
|-----------|--------|
| **Dilution** | None -- uses existing treasury assets |
| **Cost** | Impermanent loss risk; opportunity cost of deployed capital |
| **Complexity** | Moderate -- requires active position management |
| **Best for** | Supplementing treasury revenue; reducing reliance on external capital |
| **Risk to DAO** | IL in volatile markets; smart contract risk of LP venues |
{#s2-47}

### Capital Raising Instruments Comparison {#s2-48}

::: key {#s2-49} Instrument Selection Framework
When advising a DAO on capital raising, the investment banker should evaluate instruments across five dimensions:

1. **Dilution impact** -- How much ownership do existing holders give up?
2. **Cost of capital** -- What is the all-in cost (discount, coupon, multiple)?
3. **Execution complexity** -- How difficult is governance approval, legal structuring, and implementation?
4. **Strategic value** -- Does the instrument bring non-capital benefits (partnerships, expertise, governance engagement)?
5. **Market conditions** -- Which instruments are most favorable given current sentiment and liquidity?
:::

| Instrument | Dilution | Cost of Capital | Complexity | Non-Capital Benefits | Market Sensitivity |
|-----------|----------|----------------|-----------|---------------------|-------------------|
| **OTC Token Sale** | High (direct) | Moderate (10-25% discount) | Moderate | Institutional relationships | High |
| **Protocol Bond** | None | Moderate (8-25% coupon) | High | Credibility signal | Moderate |
| **Convertible Note** | Deferred | High (discount + interest) | High | Flexible terms | Moderate |
| **Revenue Sharing** | None | High (2-5x multiple) | Moderate | Aligned incentives | Low |
| **Token Swap** | Mutual | Low (opportunity cost) | Moderate | Strategic partnership | Moderate |
| **Grant Funding** | None | Very Low | Low-Moderate | Ecosystem support | Low |
| **POL Revenue** | None | Variable (IL risk) | Moderate | Permanent liquidity | High |
{#s2-50}

::: note {#s2-51} Practical Guidance
Most DAO capital raises use a combination of instruments. A typical approach might combine an OTC token sale (for immediate capital) with a protocol bond (for non-dilutive financing) and a strategic token swap (for partnership alignment). The investment banker's value lies in designing the optimal mix for the DAO's specific needs and market conditions.
:::

### Key Takeaways {#s2-52}

- The capital needs assessment categorizes funding requirements into four types: growth, strategic, defensive, and working capital -- each with distinct urgency, sizing, and instrument implications
- DAOs have seven primary capital raising instruments, ranging from dilutive (OTC token sales) to non-dilutive (bonds, grants, POL revenue)
- The most common mechanism is the OTC token sale, but sophisticated DAOs increasingly use protocol bonds and convertible notes to reduce dilution costs
- Defensive capital is best raised proactively during bull markets -- waiting until bear markets produces worse terms and may not be feasible at all
- The investment banker's role is to design the optimal instrument mix based on the DAO's capital needs, cost sensitivity, dilution tolerance, and market conditions
{#s2-53}

## 16.2 Structuring Capital Raises {#16-2-structuring-capital-raises}

Structuring a DAO capital raise requires translating traditional capital markets concepts -- pricing, lock-ups, covenants, conversion mechanics -- into the on-chain governance context. This section provides the detailed structuring frameworks for the three most important DAO capital raising instruments: OTC token sales, protocol bonds, and convertible notes. {#s3-1}

::: note {#s3-2} Learning Objectives
After completing this section, you will be able to:
- Structure an OTC token sale with appropriate size, pricing, lock-up, and governance terms
- Apply discount benchmarks calibrated to lock-up periods and market conditions
- Design a protocol bond with coupon, maturity, collateral, and covenant provisions
- Analyze bond economics relative to equity cost of capital
- Structure a convertible note with conversion triggers, discounts, and valuation caps
- Calculate conversion economics under different FDV scenarios
:::

### 16.2.1 OTC Token Sale Structuring {#s3-3}

The OTC token sale is the most common DAO capital raising mechanism. The investment banker structures the sale across four key parameters: size, pricing, lock-up/vesting, and governance rights. {#s3-4}

#### Sale Parameters {#s3-5}

#### Size {#s3-6}

Limit any single OTC round to **1-3% of total token supply**. Larger rounds risk excessive dilution, community backlash, and concentrated governance power in a single investor. {#s3-7}

::: note {#s3-8} Sizing Discipline
Exceeding 3% of supply in a single round creates multiple risks:
- **Governance concentration** -- a single investor with 3%+ voting power can influence proposals unilaterally
- **Market overhang** -- large blocks coming out of lock-up depress prices
- **Community sentiment** -- perceived "sell-out" to institutional interests
- **Precedent** -- sets expectations for future rounds at unfavorable sizes

If the DAO needs more capital than 3% provides, structure as multiple sequential rounds with different investors.
:::

#### Pricing {#s3-9}

Price OTC sales at a **discount to trailing VWAP** (volume-weighted average price). The VWAP window is typically 7-day, 14-day, or 30-day, with longer windows providing more stable (and generally higher) reference prices. {#s3-10}

```text {#s3-11}
OTC Sale Price = VWAP(window) x (1 - Discount%)

Example:
  30-day VWAP = $5.00
  Discount = 15%
  OTC Price = $5.00 x (1 - 0.15) = $4.25 per token
```

#### Discount Benchmarks {#s3-12}

Discounts compensate investors for illiquidity during the lock-up period. Longer lock-ups command larger discounts. {#s3-13}

| Lock-up Period | Discount to VWAP | Rationale |
|---------------|------------------|-----------|
| **6 months** | 5-15% | Short lock; limited illiquidity risk |
| **12 months** | 10-20% | Standard institutional lock; moderate risk |
| **18 months** | 15-25% | Extended lock; significant illiquidity premium |
| **24 months** | 20-30% | Full cycle exposure; highest illiquidity premium |
{#s3-14}

::: note {#s3-15} Market Cycle Adjustment
In **bull markets**, discounts compress toward the lower end of each range -- investors accept smaller discounts because they expect continued price appreciation. In **bear markets**, discounts widen toward the upper end -- investors demand larger discounts to compensate for downside risk and reduced liquidity.

The investment banker should benchmark against recent comparable OTC deals (check Nansen, Arkham, and governance forum disclosures) and adjust for current market conditions.
:::

#### Lock-up and Vesting {#s3-16}

**Recommended structure:** 6-12 month hard lock-up, followed by 6-12 months of linear vesting. Total lock-up plus vesting period: 12-24 months. {#s3-17}

| Phase | Duration | Mechanism | Purpose |
|-------|----------|-----------|---------|
| **Hard Lock-up** | 6-12 months | No transfers, no sales | Ensures long-term alignment |
| **Linear Vesting** | 6-12 months | Tokens unlock proportionally (e.g., monthly or daily) | Prevents sudden supply shock |
| **Full Unlock** | End of vesting | All tokens transferable | Investor realizes full liquidity |
{#s3-18}

```text {#s3-19}
Example: 12-month lock + 12-month linear vest
  Months 0-12:   0% unlocked (hard lock)
  Month 13:      ~8.3% unlocked (1/12 of total)
  Month 14:      ~16.7% unlocked (2/12 of total)
  ...
  Month 24:      100% unlocked
```

::: key {#s3-20} Smart Contract Enforcement
Lock-up and vesting should be enforced on-chain through vesting contracts (Sablier, Superfluid, or custom implementations). On-chain enforcement is:
- **Trustless** -- neither party can violate the terms
- **Transparent** -- community can verify compliance
- **Automatic** -- no manual token releases required

Never rely on off-chain agreements alone for lock-up enforcement.
:::

#### Governance Rights During Lock-up {#s3-21}

**Recommended:** Allow governance voting during lock-up to align incentives and encourage engagement. {#s3-22}

| Approach | Pros | Cons |
|----------|------|------|
| **Full voting during lock-up** | Aligns incentives; encourages engagement; investor adds governance value | Governance influence before economic commitment proven |
| **No voting during lock-up** | Prevents governance capture by locked investors | Misaligned incentives; investor has no influence over capital deployment |
| **Delegated voting** | Compromise; investor delegates to approved delegate | Adds complexity; may reduce investor engagement |
{#s3-23}

::: note {#s3-24} Best Practice
Most well-structured OTC deals grant full governance rights during lock-up. This encourages investors to participate constructively in governance rather than passively waiting for unlock. The investor has a strong economic interest in good governance outcomes -- denying voting rights wastes this alignment.
:::

### 16.2.2 Protocol Bond Design {#s3-25}

Protocol bonds are debt instruments backed by the protocol's future revenue. They provide **non-dilutive capital** -- the DAO raises funds without selling governance tokens. For established protocols with predictable revenue streams, bonds can be significantly cheaper than equity (token sales). {#s3-26}

#### Bond Structure Parameters {#s3-27}

| Parameter | Description | Typical Range |
|-----------|-------------|---------------|
| **Principal** | Amount raised in stablecoins or ETH | $5M-$50M |
| **Coupon** | Annual interest rate | 8-15% (investment-grade); 15-25% (growth-stage) |
| **Maturity** | Bond term until principal repayment | 1-3 years |
| **Collateral** | Assets securing the bond | Treasury assets, revenue, native tokens |
| **Covenants** | Protective conditions | Min treasury balance, max debt, revenue coverage |
| **Implementation** | Execution mechanism | On-chain smart contract with automatic coupon payments |
{#s3-28}

#### Coupon Rate Benchmarks {#s3-29}

The coupon rate reflects the protocol's credit quality -- its ability to generate sufficient revenue to service the debt. {#s3-30}

| Protocol Tier | Examples | Coupon Range | Revenue Coverage Required |
|--------------|----------|-------------|--------------------------|
| **Investment-grade** | Aave, Lido, MakerDAO-tier | 8-15% | 3x+ annual coupon from net income |
| **Growth-stage** | Newer protocols with revenue | 15-25% | 2x+ annual coupon from revenue |
| **Early-stage** | Pre-revenue or minimal revenue | Generally not suitable for bonds | N/A |
{#s3-31}

#### Collateral and Security {#s3-32}

| Security Level | Description | Coupon Impact |
|---------------|-------------|--------------|
| **Fully secured** | Specific treasury assets pledged (1.5x+ collateral ratio) | Lower coupon |
| **Partially secured** | Revenue pledge plus partial treasury backing | Moderate coupon |
| **Unsecured** | Backed only by protocol creditworthiness | Higher coupon |
{#s3-33}

#### Covenant Design {#s3-34}

Covenants protect bondholders by requiring the DAO to maintain minimum financial health standards. {#s3-35}

| Covenant Type | Example | Trigger |
|--------------|---------|---------|
| **Minimum treasury balance** | Treasury must stay above $50M | Below threshold triggers accelerated repayment |
| **Maximum debt limit** | Total debt cannot exceed 30% of treasury | Prevents over-leveraging |
| **Revenue coverage ratio** | Revenue must cover coupon by 2x+ | Below ratio restricts new debt |
| **Governance approval** | Material changes require bondholder consent | Protects against adverse governance actions |
{#s3-36}

#### Case Study: Hypothetical Bond Issuance for a Major Lending Protocol {#s3-37}

::: note {#s3-38} Protocol Profile
| Metric | Value |
|--------|-------|
| Total Value Locked (TVL) | $500M |
| Annual Revenue | $60M |
| Net Income | $40M |
| Stablecoin Treasury | $100M |
| Credit Quality | Investment-grade |
:::

**Proposed Bond Terms:** {#s3-39}

| Parameter | Value |
|-----------|-------|
| **Principal** | $20M USDC |
| **Coupon** | 10% annual (paid quarterly) |
| **Maturity** | 2 years |
| **Collateral** | $30M stablecoin collateral (1.5x coverage) |
| **Covenants** | Min $50M treasury; Min 2x revenue-to-coupon ratio |
| **Implementation** | On-chain with automatic quarterly coupon payments |
{#s3-40}

**Economic Analysis:** {#s3-41}

```text {#s3-42}
Annual Coupon Payment:
  $20M x 10% = $2M per year
  Quarterly payment = $500K

Coupon as % of Revenue:
  $2M / $60M = 3.3% of annual revenue

Coupon as % of Net Income:
  $2M / $40M = 5.0% of net income

Revenue Coverage Ratio:
  $60M / $2M = 30x  (well above 2x covenant)

Net Income Coverage Ratio:
  $40M / $2M = 20x  (comfortably serviceable)
```

::: key {#s3-43} Debt vs. Equity Cost Comparison
The 10% bond coupon is substantially cheaper than the implied cost of equity for most protocols:

| Capital Source | Cost | Dilution |
|---------------|------|----------|
| **Protocol bond (10% coupon)** | $2M/year for 2 years | None |
| **OTC token sale (20% discount)** | 20% of sold tokens' value | 1-3% of supply |
| **Implied cost of equity** | 25-40% for most protocols | Direct ownership transfer |

For established protocols with strong revenue, **debt is almost always cheaper than equity**. The investment banker should present this analysis to governance when recommending bond issuance.
:::

### 16.2.3 Convertible Note Design {#s3-44}

Convertible notes are hybrid instruments that combine debt characteristics (principal, interest) with equity optionality (conversion to governance tokens). They are particularly useful for growth-stage protocols that may not yet have sufficient revenue to support bonds, but where investors believe in future value appreciation. {#s3-45}

#### Conversion Triggers {#s3-46}

Conversion from debt to tokens can be triggered by three mechanisms: {#s3-47}

| Trigger Type | Description | When Used |
|-------------|-------------|-----------|
| **Time-based** | Converts at maturity date | Default mechanism; simple and predictable |
| **Price-based** | Converts when token price hits threshold | Aligns conversion with value creation milestones |
| **Event-based** | Converts upon specific events (new funding round, TGE, listing) | Common for pre-token protocols |
{#s3-48}

#### Conversion Terms {#s3-49}

Two key parameters protect both the investor and the DAO from adverse conversion outcomes: {#s3-50}

**Conversion Discount:** The investor converts at a discount to market price at the time of conversion, compensating for early-stage risk. {#s3-51}

```text {#s3-52}
Conversion Price = Market Price at Conversion x (1 - Discount%)

Typical range: 15-30% discount
```

**Valuation Cap:** A maximum valuation at which conversion occurs, protecting the investor if the protocol appreciates significantly before conversion. {#s3-53}

```text {#s3-54}
Conversion at Cap = Investment Amount / Valuation Cap
```

The investor receives whichever conversion rate is more favorable (more tokens). {#s3-55}

#### Worked Example: Convertible Note with Valuation Cap {#s3-56}

::: note {#s3-57} Note Terms
| Parameter | Value |
|-----------|-------|
| **Principal** | $5M |
| **Valuation Cap** | $100M FDV |
| **Conversion Discount** | 20% |
| **Maturity** | 2 years |
:::

#### Scenario: FDV at maturity = $500M {#s3-58}

```text {#s3-59}
Conversion at Cap:
  $5M / $100M = 5.0% of token supply

Conversion at Discount:
  Effective FDV = $500M x (1 - 0.20) = $400M
  $5M / $400M = 1.25% of token supply

Investor takes the better rate (cap): 5.0% of supply
```

#### Scenario: FDV at maturity = $80M {#s3-60}

```text {#s3-61}
Conversion at Cap:
  $5M / $100M = 5.0% of token supply

Conversion at Discount:
  Effective FDV = $80M x (1 - 0.20) = $64M
  $5M / $64M = 7.81% of token supply

Investor takes the better rate (discount): 7.81% of supply
```

::: warn {#s3-62} Dilution Risk from Convertible Notes
The scenarios above illustrate the dilution risk. If the token price declines significantly, the discount-based conversion can result in substantial dilution (7.81% in the bear case vs. 1.25% if the protocol appreciates). The investment banker must model multiple scenarios and ensure governance understands the worst-case dilution outcomes before approving convertible note terms.

**Mitigation:** Set a conversion floor (minimum FDV for conversion) to prevent extreme dilution in adverse scenarios. If the floor is breached, the note repays as straight debt.
:::

#### Convertible Note Summary {#s3-63}

| Parameter | Typical Range | Negotiation Guidance |
|-----------|--------------|---------------------|
| **Principal** | $1M-$20M | Size to bridge to next milestone |
| **Interest Rate** | 5-10% annually | Lower for stronger protocols |
| **Conversion Discount** | 15-30% | Benchmark against OTC discounts |
| **Valuation Cap** | 2-5x current FDV | Protect against excessive dilution |
| **Maturity** | 1-2 years | Align with milestone timeline |
| **Conversion Floor** | 0.5-0.75x current FDV | Prevent extreme bear case dilution |
{#s3-64}

### Key Takeaways {#s3-65}

- OTC token sales should be limited to 1-3% of supply per round, priced at a discount to VWAP benchmarked against lock-up period (5-30% depending on duration)
- Lock-up and vesting should total 12-24 months, enforced on-chain through smart contracts -- never rely on off-chain agreements alone
- Protocol bonds provide non-dilutive capital at 8-15% coupon for investment-grade protocols -- substantially cheaper than the 25-40% implied cost of equity
- Bond covenants (minimum treasury, debt limits, revenue coverage) protect bondholders while maintaining DAO operational flexibility
- Convertible notes defer dilution but create uncertainty -- the investment banker must model best-case, base-case, and worst-case conversion scenarios
- A conversion floor protects the DAO from extreme dilution in bear market scenarios where discount-based conversion would be most punitive
{#s3-66}

## 16.3 Investor Relations {#16-3-investor-relations}

Investor relations (IR) in a DAO context is fundamentally broader than its traditional counterpart. While a public company's IR function communicates primarily with equity analysts and institutional shareholders, a DAO's IR function must engage a diverse constituency: token holders, governance delegates, institutional investors, ecosystem partners, contributors, and the broader community. The investment banker advising a DAO must help build this function from the ground up, establishing the reporting standards, communication cadence, and stakeholder engagement practices that institutional capital expects. {#s4-1}

::: note {#s4-2} Learning Objectives
After completing this section, you will be able to:
- Define the DAO IR function and its broader constituency compared to traditional IR
- Identify the five core activities of DAO investor relations
- Build a quarterly governance report covering financial, operational, governance, and strategic metrics
- Design a delegate relations strategy with mapping, engagement, and accountability components
- Implement crisis communication protocols for adverse events
:::

### 16.3.1 The DAO IR Function {#s4-3}

#### Broader Constituency {#s4-4}

Traditional public company IR focuses on a narrow audience: institutional shareholders, sell-side analysts, and rating agencies. DAO IR must serve a much wider set of stakeholders, each with different information needs and communication preferences. {#s4-5}

| Stakeholder | Information Needs | Communication Channel |
|-------------|------------------|----------------------|
| **Token holders** | Financial performance, token value drivers, dilution events | Forum posts, governance calls, dashboards |
| **Governance delegates** | Proposal context, strategic rationale, vote implications | Direct outreach, delegate calls, briefing docs |
| **Institutional investors** | Financial statements, KPIs, risk factors, strategic outlook | Quarterly reports, investor calls, 1:1 meetings |
| **Ecosystem partners** | Integration roadmap, partnership opportunities, technical updates | Partner channels, BD meetings |
| **Contributors** | Compensation, runway, org health, strategic priorities | Internal comms, town halls |
| **Community (users)** | Product updates, security, governance participation | Discord, Twitter/X, forum, blog |
{#s4-6}

#### Core IR Activities {#s4-7}

The DAO IR function encompasses five core activities: {#s4-8}

#### 1. Regular Financial Reporting {#s4-9}

Producing standardized financial reports on a consistent schedule -- monthly summaries, quarterly deep dives, and annual reviews. Reports should follow the financial statement frameworks from Chapter 2. {#s4-10}

::: key {#s4-11} Reporting Cadence
| Report | Frequency | Audience | Depth |
|--------|-----------|----------|-------|
| **Treasury Dashboard** | Real-time | All stakeholders | Balances, allocations, runway |
| **Monthly Summary** | Monthly | Community, token holders | Key metrics, notable events |
| **Quarterly Governance Report** | Quarterly | Institutional investors, delegates | Comprehensive (see 16.3.2) |
| **Annual Review** | Annually | All stakeholders | Year-in-review, forward strategy |

Consistency is more important than perfection. A DAO that publishes a reliable monthly update builds more credibility than one that produces sporadic but detailed reports.
:::

#### 2. Governance Communication {#s4-12}

Providing context and analysis for governance proposals -- especially those with financial implications. Token holders and delegates need clear explanations of what is being proposed, why it matters, and what the trade-offs are. {#s4-13}

#### 3. Strategic Updates {#s4-14}

Communicating the DAO's strategic direction, competitive positioning, and key milestones. These updates help investors and delegates evaluate whether the DAO is executing against its stated priorities. {#s4-15}

#### 4. Investor Engagement {#s4-16}

Proactive outreach to existing and prospective institutional investors -- 1:1 meetings, investor calls, conference presentations, and relationship maintenance. This is the closest analog to traditional IR. {#s4-17}

#### 5. Crisis Communication {#s4-18}

Rapid, transparent communication during adverse events -- exploits, governance attacks, regulatory actions, or market dislocations. The speed and quality of crisis communication directly impacts the DAO's credibility and recovery trajectory. {#s4-19}

::: warn {#s4-20} Crisis Communication Protocol
When an adverse event occurs:

1. **Acknowledge immediately** (within 1 hour) -- confirm awareness, state what is known
2. **Provide regular updates** (every 2-4 hours) -- new information, actions taken, expected timeline
3. **Deliver root cause analysis** (within 1-2 weeks) -- what happened, why, what changes will prevent recurrence
4. **Follow up on remediation** (ongoing) -- status updates on corrective actions

**Never** minimize the severity, speculate without evidence, or go silent during a crisis. Transparency builds trust; silence destroys it.
:::

### 16.3.2 The Quarterly Governance Report {#s4-21}

The quarterly governance report is the flagship IR document -- the DAO equivalent of a public company's 10-Q filing. It provides institutional-grade reporting across four sections: financial, operational, governance, and strategic outlook. {#s4-22}

#### Section 1: Financial Summary {#s4-23}

| Metric | Current Quarter | Prior Quarter | YoY Change |
|--------|----------------|---------------|------------|
| **Protocol Revenue** | $ | $ | % |
| **Operating Expenses** | $ | $ | % |
| **Net Income** | $ | $ | % |
| **Treasury Balance (Total)** | $ | $ | % |
| **Treasury Balance (Stablecoins)** | $ | $ | % |
| **Runway (months)** | # | # | +/- |
{#s4-24}

**Additional financial disclosures:**
- Revenue breakdown by source (trading fees, interest, liquidations, etc.)
- Expense breakdown by category (contributors, grants, infrastructure, legal)
- Treasury composition (pie chart: stablecoins, ETH, native token, other)
- Any capital raises or disbursements during the quarter
{#s4-25}

#### Section 2: Operational Summary {#s4-26}

| Metric | Current Quarter | Prior Quarter | QoQ Change |
|--------|----------------|---------------|------------|
| **Total Value Locked (TVL)** | $ | $ | % |
| **Trading Volume** | $ | $ | % |
| **Active Users (monthly)** | # | # | % |
| **Transactions** | # | # | % |
{#s4-27}

**Additional operational disclosures:**
- Key milestones achieved (product launches, chain deployments, partnerships)
- Security posture (audits completed, bug bounty activity, incidents)
- Contributor headcount and key hires/departures
- Technical performance metrics (uptime, latency, throughput)
{#s4-28}

#### Section 3: Governance Summary {#s4-29}

| Metric | Current Quarter | Prior Quarter | QoQ Change |
|--------|----------------|---------------|------------|
| **Proposals Submitted** | # | # | +/- |
| **Proposals Passed** | # | # | +/- |
| **Average Voter Participation** | % | % | +/- |
| **Unique Voters** | # | # | +/- |
{#s4-30}

**Additional governance disclosures:**
- Summary of material governance decisions and their rationale
- Delegation changes (new delegates, delegation shifts, concentration metrics)
- Governance process improvements implemented
- Upcoming proposals in discussion
{#s4-31}

#### Section 4: Strategic Outlook {#s4-32}

- **Market environment** -- macro trends, competitive landscape, sector dynamics
- **Competitive positioning** -- market share, differentiation, moat assessment
- **Strategic priorities** for the next quarter -- top 3-5 focus areas with measurable targets
- **Risk factors** -- key risks and mitigation strategies
{#s4-33}

::: key {#s4-34} Report Best Practices
- **Standardize the format** -- use the same template every quarter for comparability
- **Include both absolute numbers and trends** -- stakeholders need both current state and trajectory
- **Be candid about setbacks** -- acknowledge what did not go well and what the DAO is doing about it
- **Link to on-chain data sources** -- provide Dune dashboard links, Etherscan addresses, and governance platform URLs for verification
- **Publish on a consistent date** -- e.g., the 15th of the month following quarter-end
:::

### 16.3.3 Delegate Relations {#s4-35}

In DAOs with significant delegation, a small number of delegates often control a disproportionate share of voting power. Effective delegate relations are essential for governance alignment, proposal passage, and institutional credibility. {#s4-36}

#### Delegate Mapping {#s4-37}

Identify and categorize all delegates with meaningful governance influence. {#s4-38}

| Category | Voting Power | Engagement Level | Priority |
|----------|-------------|-----------------|----------|
| **Tier 1 (Key)** | >0.5% of total voting power | High -- regular 1:1 conversations | Highest |
| **Tier 2 (Important)** | 0.1-0.5% of total voting power | Moderate -- quarterly check-ins | High |
| **Tier 3 (Emerging)** | <0.1% but active and growing | Periodic -- monitor delegation trends | Medium |
{#s4-39}

::: note {#s4-40} Mapping Exercise
For each Tier 1 delegate, document:
- **Delegate address** and governance platform profile
- **Current voting power** (owned + delegated) and trend
- **Voting history** on material proposals (supportive, opposing, abstaining)
- **Public positions** on key issues (e.g., treasury management, contributor compensation)
- **Communication preferences** (governance calls, 1:1s, forum engagement)
- **Delegators** -- who delegates to them and why

This mapping should be updated quarterly alongside the governance report.
:::

#### Delegate Engagement {#s4-41}

Regular, proactive engagement with key delegates builds trust, surfaces concerns early, and improves proposal outcomes. {#s4-42}

| Activity | Frequency | Format | Purpose |
|----------|-----------|--------|---------|
| **1:1 meetings** | Monthly (Tier 1) | Video call or in-person | Relationship building, feedback, alignment |
| **Delegate briefings** | Before major proposals | Written brief + call | Ensure delegates understand context before voting |
| **Governance calls** | Bi-weekly or monthly | Open community call | Broad delegate and community engagement |
| **Conference engagement** | Major events | In-person meetings | Deepen relationships, recruit new delegates |
{#s4-43}

#### Delegate Incentivization {#s4-44}

Governance participation requires meaningful time and expertise. Incentivizing delegates ensures sustained, high-quality engagement. {#s4-45}

| Mechanism | Description | Typical Range |
|-----------|-------------|---------------|
| **Delegate stipends** | Fixed monthly compensation for active governance participation | $2,000-$10,000/month |
| **Performance grants** | Grants tied to participation metrics (proposals reviewed, votes cast) | $5,000-$25,000/quarter |
| **Retroactive rewards** | Recognition and compensation for exceptional governance contributions | Variable |
{#s4-46}

::: note {#s4-47} Incentive Design Pitfalls
- **Avoid pure vote-count incentives** -- rewarding votes without quality assessment encourages rubber-stamping
- **Require written rationales** -- tie incentives to publishing voting rationales, not just casting votes
- **Monitor concentration** -- ensure incentive programs do not further concentrate governance power
- **Sunset provisions** -- include regular review periods to ensure the program remains effective
:::

#### Delegate Accountability {#s4-48}

Tracking and publishing delegate voting records creates transparency and accountability. {#s4-49}

**Key metrics to track:** {#s4-50}

| Metric | Description | Benchmark |
|--------|-------------|-----------|
| **Participation rate** | % of proposals voted on | >80% for stipend recipients |
| **Rationale publication** | % of votes with published rationale | >50% for Tier 1 delegates |
| **Delegation retention** | Change in delegated voting power over time | Stable or growing |
| **Forum engagement** | Posts, comments, and proposal discussions | Regular activity |
{#s4-51}

::: note {#s4-52} Tools for Delegate Tracking
- **Tally** -- comprehensive governance analytics and delegate profiles
- **Boardroom** -- cross-protocol governance data and delegate rankings
- **Snapshot** -- off-chain voting with delegate tracking
- **Karma** -- delegate reputation and activity scoring
:::

### Key Takeaways {#s4-53}

- DAO IR serves a broader constituency than traditional IR -- token holders, delegates, institutional investors, partners, contributors, and community
- The five core IR activities are financial reporting, governance communication, strategic updates, investor engagement, and crisis communication
- The quarterly governance report is the flagship document -- covering financials, operations, governance, and strategic outlook in a standardized, comparable format
- Delegate relations require systematic mapping (prioritized by voting power), proactive engagement (regular 1:1s and briefings), appropriate incentivization (stipends tied to quality, not quantity), and accountability (published voting records and participation metrics)
- Crisis communication demands speed and transparency -- acknowledge immediately, update regularly, deliver root cause analysis, and follow up on remediation
- Consistency and candor are the foundations of credible IR -- a DAO that publishes reliable reports and acknowledges setbacks honestly builds more institutional trust than one that publishes only positive updates sporadically
{#s4-54}

## 16.4 Cap Table Design {#16-4-cap-table-design}

DAOs do not have traditional capitalization tables in the equity sense -- there are no share classes, preferred stock, or option pools. A DAO typically has a single governance token class where every token carries identical rights. Yet the cap table concept remains critically relevant because different stakeholders acquired tokens at different prices, with different vesting schedules, lock-up periods, and liquidity profiles. Understanding who owns what, at what cost basis, and when they can sell is essential for the investment banker advising on capital raises, M&A transactions, and treasury management. {#s5-1}

::: note {#s5-2} Learning Objectives
After completing this section, you will be able to:
- Explain why cap table analysis matters for a single-token-class DAO
- Identify the five components of a DAO cap table
- Use on-chain and off-chain tools for cap table tracking
- Calculate pre-money and post-money dilution from a capital raise
- Model cap table evolution over a 3-5 year horizon
:::

### 16.4.1 The DAO Cap Table Concept {#s5-3}

#### Why Cap Tables Matter for DAOs {#s5-4}

Despite the single token class, DAO cap table analysis serves several critical functions: {#s5-5}

| Function | Description |
|----------|-------------|
| **Dilution analysis** | Quantifying the ownership impact of new token issuances on existing holders |
| **Governance power mapping** | Understanding voting power concentration and dynamics |
| **Investor relations** | Tracking institutional positions, cost bases, and unlock schedules |
| **Capital raise pricing** | Benchmarking new sale terms against prior rounds |
| **Sell pressure forecasting** | Predicting future selling based on unlock schedules and cost bases |
{#s5-6}

::: note {#s5-7} The On-Chain Transparency Advantage
Unlike traditional cap tables (maintained privately by company counsel), DAO cap tables are largely reconstructible from on-chain data. Token transfers, vesting contracts, and governance delegation are all publicly visible. This transparency is both an advantage (comprehensive data) and a challenge (requires sophisticated analytics to synthesize).
:::

#### Cap Table vs. Token Distribution {#s5-8}

The cap table goes beyond a simple snapshot of current token balances. It incorporates historical context and forward-looking dynamics: {#s5-9}

| Dimension | Token Distribution (Snapshot) | Cap Table (Full Analysis) |
|-----------|------------------------------|--------------------------|
| **What it shows** | Current token balances by address | Ownership by stakeholder class with full context |
| **Cost basis** | Not captured | Acquisition price per token for each cohort |
| **Vesting status** | Not captured | Locked, vesting, and fully unlocked positions |
| **Governance power** | Raw balance only | Delegated voting power and influence mapping |
| **Future dynamics** | Static | Projects unlock schedules, dilution, burns |
{#s5-10}

### 16.4.2 Cap Table Components {#s5-11}

A comprehensive DAO cap table breaks ownership into five stakeholder categories, each with distinct characteristics. {#s5-12}

#### 1. Foundation / Team Holdings {#s5-13}

Tokens allocated to the founding team, core contributors, and the protocol foundation or development company. {#s5-14}

| Attribute | Typical Profile |
|-----------|----------------|
| **Allocation** | 15-25% of total supply |
| **Vesting** | 3-4 year vesting with 1-year cliff |
| **Cost basis** | Near-zero (allocated, not purchased) |
| **Governance role** | Often significant voting power; may self-delegate or abstain |
| **Sell pressure risk** | High post-cliff; concentrated positions |
{#s5-15}

#### 2. Investor Holdings {#s5-16}

Tokens purchased by venture capital firms, funds, and institutional investors across seed, private, and OTC rounds. {#s5-17}

| Attribute | Typical Profile |
|-----------|----------------|
| **Allocation** | 10-20% of total supply across rounds |
| **Vesting** | Round-specific; typically 1-2 year lock + 1-2 year vest |
| **Cost basis** | Varies by round (seed lowest, OTC highest) |
| **Governance role** | Active delegation or direct voting; often Tier 1 delegates |
| **Sell pressure risk** | Moderate; fund lifecycles may force exits |
{#s5-18}

#### 3. Community Holdings {#s5-19}

Tokens distributed to the community through airdrops, liquidity mining, contributor grants, bounties, and open market purchases. {#s5-20}

| Attribute | Typical Profile |
|-----------|----------------|
| **Allocation** | 30-50% of total supply |
| **Vesting** | Generally fully liquid (airdrops) or short vesting (grants) |
| **Cost basis** | Highly variable (free for airdrop, market price for buyers) |
| **Governance role** | Diffuse; most holders do not actively govern |
| **Sell pressure risk** | Highest for airdrop recipients; lowest for long-term holders |
{#s5-21}

#### 4. Treasury Holdings {#s5-22}

Tokens retained in the DAO treasury for future use -- capital raises, contributor compensation, ecosystem grants, and strategic initiatives. {#s5-23}

| Attribute | Typical Profile |
|-----------|----------------|
| **Allocation** | 20-40% of total supply at TGE; decreases over time |
| **Vesting** | Controlled by governance; no automatic unlock |
| **Cost basis** | N/A (DAO's own tokens) |
| **Governance role** | Typically non-voting to prevent self-dealing |
| **Sell pressure risk** | Governance-controlled; represents future dilution potential |
{#s5-24}

::: note {#s5-25} Treasury Non-Voting Convention
Most well-governed DAOs exclude treasury tokens from voting power calculations. If the DAO could vote its own tokens, governance would be self-referential -- the DAO could approve proposals to benefit its own treasury without genuine stakeholder consensus. Some protocols enforce this at the smart contract level; others rely on convention.
:::

#### 5. Circulating Supply Analysis {#s5-26}

Understanding the relationship between total supply, circulating supply, and liquid supply. {#s5-27}

```text {#s5-28}
Total Supply:        All tokens that exist (minted)
Circulating Supply:  Total supply - Treasury - Locked/Vesting tokens
Liquid Supply:       Circulating supply actually available for trading
Float:               Liquid supply / Total supply
```

| Metric | Formula | Significance |
|--------|---------|-------------|
| **Circulating Supply** | Total - Treasury - Locked | Relevant for market cap calculations |
| **Float** | Liquid Supply / Total Supply | Low float = higher price impact from trades |
| **Insider Ownership** | (Team + Investors) / Total | Concentration risk indicator |
| **Community Ownership** | Community / Total | Decentralization metric |
{#s5-29}

### 16.4.3 Cap Table Management Tools {#s5-30}

The investment banker uses a combination of on-chain analytics and governance platforms to maintain and analyze the DAO cap table. {#s5-31}

#### On-Chain Analytics {#s5-32}

| Tool | Primary Function | Cap Table Use |
|------|-----------------|---------------|
| **Dune Analytics** | Custom SQL queries on blockchain data | Build custom cap table dashboards; track token flows by cohort |
| **Nansen** | Labeled address analytics | Identify institutional wallets; track smart money flows |
| **Arkham** | Entity-level blockchain intelligence | Map related addresses to single entities; identify investor positions |
| **Etherscan / Block Explorers** | Transaction-level data | Verify specific transfers; audit vesting contract states |
{#s5-33}

#### Vesting and Payment Tracking {#s5-34}

| Tool | Function | Cap Table Use |
|------|----------|---------------|
| **Sablier** | Token streaming and vesting | Track real-time vesting status for team and investors |
| **Superfluid** | Continuous payment streams | Monitor ongoing contributor compensation flows |
| **LlamaPay** | Multi-chain streaming payments | Track cross-chain vesting and payment schedules |
{#s5-35}

#### Governance and Delegation {#s5-36}

| Tool | Function | Cap Table Use |
|------|----------|---------------|
| **Tally** | On-chain governance analytics | Map voting power distribution and delegation patterns |
| **Boardroom** | Cross-protocol governance data | Compare governance concentration across protocols |
| **Snapshot** | Off-chain voting | Track off-chain delegation and proposal participation |
{#s5-37}

::: key {#s5-38} Building the Cap Table Dashboard
The most effective approach is a **Dune Analytics dashboard** that combines:

1. **Token distribution pie chart** -- Team, Investors, Community, Treasury percentages
2. **Vesting schedule timeline** -- Upcoming unlocks by cohort (bar chart, monthly)
3. **Top holder table** -- Largest addresses with labels, balances, and % of supply
4. **Governance power heatmap** -- Voting power concentration by delegate
5. **Historical flows** -- Net accumulation/distribution by cohort over time

This dashboard should be updated automatically and linked in the quarterly governance report.
:::

### 16.4.4 Dilution Analysis {#s5-39}

Dilution analysis quantifies the ownership impact of issuing new tokens. Every token sale, contributor grant, and incentive emission dilutes existing holders. {#s5-40}

#### Dilution Formulas {#s5-41}

```text {#s5-42}
Pre-Money Ownership:
  Pre-money % = Holder's Tokens / Pre-Raise Total Supply

Post-Money Ownership:
  Post-money % = Holder's Tokens / (Pre-Raise Supply + New Tokens Issued)

Dilution (absolute):
  Dilution = Pre-money % - Post-money %

Dilution (relative):
  Relative Dilution % = (Pre-money % - Post-money %) / Pre-money % x 100
```

#### Worked Example {#s5-43}

::: note {#s5-44} Scenario
| Parameter | Value |
|-----------|-------|
| Pre-raise total supply | 1,000,000,000 tokens |
| New tokens sold (OTC) | 50,000,000 tokens (5% of pre-raise supply) |
| Holder's position | 10,000,000 tokens |
:::

```text {#s5-45}
Pre-Money Ownership:
  10,000,000 / 1,000,000,000 = 1.000%

Post-Money Ownership:
  10,000,000 / (1,000,000,000 + 50,000,000)
  10,000,000 / 1,050,000,000 = 0.952%

Absolute Dilution:
  1.000% - 0.952% = 0.048 percentage points

Relative Dilution:
  (1.000% - 0.952%) / 1.000% x 100 = 4.76%
```

#### Framing Dilution for Governance {#s5-46}

::: key {#s5-47} Dilution Communication Framework
When presenting a capital raise to governance, frame dilution in terms of value exchange:

> "This raise dilutes all token holders by approximately 4.8%. In exchange, the DAO receives $X million in stablecoins, extending the operating runway by Y months and funding [specific strategic initiative]."

Always pair dilution with the **concrete benefit** the capital provides. Governance is far more likely to approve a raise when they understand the value trade-off, not just the cost.
:::

#### Anti-Dilution in DAOs {#s5-48}

Unlike traditional venture capital, where preferred shareholders often have anti-dilution protection (ratchets, weighted average adjustments), DAOs typically do not provide anti-dilution provisions. All token holders are diluted equally by new issuances. {#s5-49}

However, sophisticated institutional investors may negotiate side agreements: {#s5-50}

| Mechanism | Description | DAO Considerations |
|-----------|-------------|-------------------|
| **Pro-rata rights** | Right to participate in future rounds to maintain ownership % | Reasonable; aligns incentives for follow-on |
| **Price protection** | Discount adjustment if subsequent round occurs at lower price | Risky; creates complex obligations |
| **Token grants** | Additional tokens issued if dilution exceeds threshold | Unusual; creates circular dilution risk |
{#s5-51}

::: note {#s5-52} Avoid Price Protection Clauses
Price protection (anti-dilution ratchets) creates dangerous dynamics in DAO governance. If the DAO raises a subsequent round at a lower valuation, triggering additional token issuance to the protected investor, it creates a reflexive spiral: more tokens issued lowers the per-token value, potentially triggering further adjustments. The investment banker should strongly advise against price protection provisions.
:::

### 16.4.5 Modeling the Cap Table Over Time {#s5-53}

A static cap table snapshot is useful but insufficient. The investment banker should build a **dynamic 3-5 year model** that projects cap table evolution incorporating all known and planned token flows. {#s5-54}

#### Model Inputs {#s5-55}

| Input Category | Specific Items |
|---------------|---------------|
| **Team vesting** | Cliff dates, vesting schedules, and expected forfeitures |
| **Investor vesting** | Round-specific lock-up expirations and vesting cadence |
| **Community distributions** | Planned airdrops, incentive programs, and grant budgets |
| **Treasury disbursements** | Budgeted contributor compensation, ecosystem grants, operational spending |
| **New capital raises** | Planned OTC sales, bond issuances, or convertible note conversions |
| **Token burns** | Fee burns, buyback programs, or deflationary mechanics |
| **Inflation / Emissions** | Scheduled token emissions (if inflationary model) |
{#s5-56}

#### Model Structure {#s5-57}

```text {#s5-58}
For each period (quarterly, 3-5 years):

  Beginning Supply
  + New Emissions (inflation schedule)
  + Convertible Note Conversions (if triggered)
  - Token Burns (fee burns, buybacks)
  = End-of-Period Total Supply

  By Stakeholder:
    Team:       Beginning + Newly Vested - Sold/Transferred
    Investors:  Beginning + Newly Unlocked - Sold/Transferred
    Community:  Beginning + Airdrops + Mining Rewards + Purchases - Sales
    Treasury:   Beginning - Grants - Compensation - OTC Sales - Burns
    Circulating: Total - Treasury - Locked
```

#### Example: 3-Year Cap Table Projection {#s5-59}

| Component | Year 0 (Current) | Year 1 | Year 2 | Year 3 |
|-----------|-----------------|--------|--------|--------|
| **Total Supply** | 1,000M | 1,020M | 1,040M | 1,050M |
| **Team (locked)** | 150M | 100M | 50M | 0M |
| **Team (unlocked)** | 50M | 100M | 150M | 200M |
| **Investors (locked)** | 100M | 60M | 20M | 0M |
| **Investors (unlocked)** | 50M | 90M | 130M | 150M |
| **Community** | 300M | 340M | 370M | 390M |
| **Treasury** | 350M | 310M | 280M | 260M |
| **Circulating Supply** | 400M | 530M | 650M | 740M |
| **Float %** | 40.0% | 52.0% | 62.5% | 70.5% |
{#s5-60}

::: note {#s5-61} Key Insights from Dynamic Modeling
The model above reveals several important dynamics:

1. **Float increases significantly** (40% to 70.5%) as vesting completes -- expect increased sell pressure
2. **Treasury decreases** (350M to 260M) from operational spending -- monitor runway
3. **Team unlock cliff** (Year 1-2) creates potential concentrated selling periods
4. **Community share grows** (30% to 37%) indicating healthy decentralization trend

These projections inform capital raise timing -- raising capital before major unlock events avoids competing with insider selling for market absorption.
:::

#### Scenario Analysis {#s5-62}

The dynamic model should include multiple scenarios to stress-test the cap table: {#s5-63}

| Scenario | Assumptions | Impact |
|----------|-------------|--------|
| **Base case** | Planned raises, normal burn, scheduled emissions | Reference projection |
| **Bull case** | Accelerated burns, token appreciation reduces need for new raises | Lower dilution, higher float value |
| **Bear case** | Additional emergency raises, reduced burns, extended contributor vesting | Higher dilution, faster treasury depletion |
| **M&A scenario** | Token swap or acquisition adding new token holders | Significant cap table restructuring |
{#s5-64}

```text {#s5-65}
Key Metrics to Track Across Scenarios:

  Treasury Runway (months) = Stablecoin Treasury / Monthly Burn Rate
  Dilution per Year (%) = New Tokens / Beginning Supply
  Float Growth Rate = Change in Circulating / Change in Total Supply
  Insider Ownership Decline = (Team + Investor %) Year 0 vs. Year N
```

::: key {#s5-66} Presenting the Cap Table Model to Governance
The dynamic cap table model should be presented to governance alongside any capital raise proposal. Include:

1. **Current state** -- who owns what today
2. **Post-raise state** -- immediate dilution from the proposed raise
3. **3-year projection** -- how the cap table evolves with the raise vs. without
4. **Scenario analysis** -- dilution under bull, base, and bear market conditions
5. **Key trade-offs** -- dilution cost vs. capital benefit, clearly quantified

This comprehensive presentation enables informed governance decision-making and demonstrates the investment banker's analytical rigor.
:::

### Key Takeaways {#s5-67}

- DAO cap tables matter despite single token classes -- different stakeholders have different cost bases, vesting schedules, and liquidity profiles that drive governance power dynamics and sell pressure
- The five cap table components (team, investors, community, treasury, circulating supply) each have distinct characteristics that the investment banker must track and analyze
- On-chain analytics tools (Dune, Nansen, Arkham) combined with governance platforms (Tally, Boardroom) enable comprehensive cap table reconstruction from public data
- Dilution analysis should always be framed as a value exchange -- quantify both the dilution cost and the capital benefit to governance
- Anti-dilution ratchets and price protection clauses should be avoided in DAO capital raises due to reflexive spiral risk
- Dynamic 3-5 year cap table models with scenario analysis are essential for capital raise planning, timing investor lock-up expirations, and forecasting governance power shifts
{#s5-68}

::: ship {#ship}
Set out two ways for your protocol to raise the same amount. For each, the price, the dilution and who ends up holding what. Recommend one.
:::

::: explain
- Can you calculate an OTC sale price, capital raised, and dilution from a term sheet?
- Can you compare OTC sales, bonds, and convertible notes with specific trade-offs?
:::

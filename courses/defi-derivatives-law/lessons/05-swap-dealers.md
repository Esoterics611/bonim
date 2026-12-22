---
id: swap-dealers
course: defi-derivatives-law
n: 5
week: 5
title: Swap Dealers & Major Swap Participants
locale: en
minutes: 33
status: draft
book: true
sources:
  - defi-derivatives-law/docs/part-2-swap-regulation/chapter-5-dealers-participants/README.md
  - defi-derivatives-law/docs/part-2-swap-regulation/chapter-5-dealers-participants/5.1-swap-dealer-registration.md
  - defi-derivatives-law/docs/part-2-swap-regulation/chapter-5-dealers-participants/5.2-major-swap-participant.md
  - defi-derivatives-law/docs/part-2-swap-regulation/chapter-5-dealers-participants/5.3-business-conduct.md
  - defi-derivatives-law/docs/part-2-swap-regulation/chapter-5-dealers-participants/5.4-capital-margin.md
  - defi-derivatives-law/docs/part-2-swap-regulation/chapter-5-dealers-participants/5.5-recordkeeping.md
  - defi-derivatives-law/docs/part-2-swap-regulation/chapter-5-dealers-participants/case-study-archegos.md
  - defi-derivatives-law/docs/part-2-swap-regulation/chapter-5-dealers-participants/review-questions.md
---

## Chapter 5 Overview {#chapter-5-overview}

::: note {#s1-1} Learning Objectives
After completing this chapter, you will be able to:
- Apply the four-prong swap dealer test and calculate de minimis threshold exposure
- Distinguish swap dealer (SD) from major swap participant (MSP) designation
- Enumerate the business conduct, capital, margin, and recordkeeping obligations that attach to registration
- Analyze when DeFi protocol operators, market makers, or large participants might trigger registration requirements
- Use AI to model threshold exposure and identify registration tripwires
:::

::: note {#s1-2} Key Terms
- **Swap Dealer (SD)**: Any person who holds itself out as a dealer in swaps, makes a market in swaps, regularly enters swaps with counterparties as an ordinary course of business, or is commonly known as a dealer in swaps
- **Major Swap Participant (MSP)**: A non-dealer entity that maintains a "substantial position" in swaps, whose positions create substantial counterparty exposure, or that is a highly leveraged financial entity not subject to bank capital requirements
- **De Minimis Threshold**: The notional value below which an entity is exempt from SD registration — currently $8 billion in aggregate gross notional over the preceding 12 months
- **NFA (National Futures Association)**: The self-regulatory organization through which swap dealers must register and maintain membership
- **Business Conduct Standards**: CFTC rules governing how swap dealers interact with counterparties, manage risk, and operate internally (17 C.F.R. Part 23)
:::

### Introduction: The Registration Tripwire {#s1-3}

If your entity triggers swap dealer or major swap participant registration, the compliance burden is **transformative**. SD registration triggers dozens of CFTC regulations covering capital requirements, margin collection, business conduct standards, risk management programs, chief compliance officer mandates, recordkeeping obligations, and reporting duties. Compliance costs for a registered swap dealer are estimated at **$10-50 million annually** for a mid-sized firm. {#s1-4}

This is not a minor regulatory formality. This is the difference between operating freely and operating under one of the most intensive regulatory regimes in financial services. {#s1-5}

For DeFi, the question is immediate and practical: when does operating a derivatives protocol, providing liquidity, or market-making in DeFi derivatives cross the line into swap dealer territory? The CFTC has not yet brought an enforcement action specifically for failure to register as a swap dealer in DeFi — but the Ooki DAO action demonstrates the CFTC's willingness to apply traditional derivatives regulation to decentralized protocols. {#s1-6}

::: warn {#s1-7} The Stakes
Operating as an unregistered swap dealer is a **federal violation** under CEA §4s. The penalty is not just a fine — it's an enforcement action that can include injunctions, civil monetary penalties (up to the greater of $1 million or triple the monetary gain per violation), and disgorgement of profits. For a DeFi protocol processing significant volume, the exposure is existential.
:::

### Section Summary {#s1-8}

- SD and MSP registration triggers extensive CFTC compliance obligations
- Annual compliance costs for registered swap dealers: $10-50 million
- The de minimis threshold ($8 billion notional) is the primary safe harbor
- DeFi protocol operators and liquidity providers face unresolved registration questions
{#s1-9}

## 5.1 Swap Dealer Registration & De Minimis Threshold {#5-1-swap-dealer-registration-and-de-minimis-threshold}

::: note {#s2-1} Learning Objectives
After completing this section, you will be able to:
- Apply the four-prong swap dealer test to any entity
- Calculate whether an entity exceeds the de minimis threshold
- Explain what counts (and what doesn't) toward the de minimis calculation
- Analyze when DeFi market makers or protocol treasury operations might trigger SD registration
:::

### The Four-Prong Swap Dealer Test {#s2-2}

Under CEA §1a(49) and CFTC Regulation 1.3, an entity is a "swap dealer" if it meets **any one** of four tests: {#s2-3}

#### Prong 1: Holds Itself Out as a Dealer {#s2-4}

The entity represents to the market that it is available to enter swaps on demand. This includes advertising swap-making services, publishing indicative swap quotes, or positioning itself as a provider of swap liquidity. {#s2-5}

**DeFi question:** Does a DeFi protocol that publishes available liquidity and pricing for derivatives positions "hold itself out" as a dealer? The protocol's smart contract is continuously available to counterparties, publishes pricing, and accepts trades on demand — structurally similar to how a traditional swap dealer operates. {#s2-6}

#### Prong 2: Makes a Market in Swaps {#s2-7}

The entity routinely makes itself available to enter swaps at quoted prices or on request, providing two-sided liquidity (willing to take both sides of the trade). {#s2-8}

**DeFi question:** An AMM-based perpetual futures protocol provides two-sided liquidity by design — liquidity providers collectively make a market. Does the protocol (or its liquidity providers) satisfy this prong? {#s2-9}

#### Prong 3: Regularly Enters Swaps as Ordinary Course of Business {#s2-10}

The entity enters swaps with counterparties as a regular business activity, not as an occasional participant. This is the broadest prong and the one most likely to capture active DeFi participants. {#s2-11}

#### Prong 4: Commonly Known as a Dealer {#s2-12}

An entity that the market recognizes as a swap dealer, regardless of whether it formally describes itself as one. {#s2-13}

::: note {#s2-14} The "Dealing" vs. "Trading" Distinction
Not everyone who enters swaps is a dealer. The CFTC distinguishes between **dealing** (entering swaps to accommodate counterparty demand, earning bid-ask spread) and **trading** (entering swaps to express a view or hedge, earning from position returns). Dealing = swap dealer. Trading = not a swap dealer, regardless of volume.

The key factors for distinguishing dealing from trading:
- Does the entity profit primarily from bid-ask spread or from position appreciation?
- Does the entity accommodate the counterparty's needs or pursue its own objectives?
- Does the entity routinely stand ready to enter transactions or enter selectively?
- Does the entity provide liquidity to the market or consume it?
:::

### The De Minimis Threshold {#s2-15}

Even if an entity meets one of the four prongs, it is exempt from registration if its swap dealing activity falls below the **de minimis threshold**: {#s2-16}

| Parameter | Current Rule |
|-----------|-------------|
| Threshold level | **$8 billion** aggregate gross notional amount |
| Measurement period | Preceding 12 months |
| Scope | All swaps where the entity acts in a dealing capacity |
| Originally set at | $3 billion (raised to $8 billion by CFTC order, made permanent in 2018) |
{#s2-17}

#### What Counts Toward De Minimis {#s2-18}

The calculation includes the **aggregate gross notional amount** of all swaps in which the entity acts as a dealer. Key counting rules: {#s2-19}

| Included in Calculation | Excluded from Calculation |
|------------------------|--------------------------|
| All swaps entered in a dealing capacity | Swaps entered for hedging own risk |
| Swaps with non-affiliated counterparties | Swaps between affiliates under common control |
| Swaps in all asset classes | Security-based swaps (SEC jurisdiction) |
| Both cleared and uncleared swaps | Physical forward contracts (excluded from swap definition) |
{#s2-20}

::: key {#s2-21} Worked Example
A crypto market-making firm provides OTC derivative quotes to institutional clients:
- Q1: $500M notional in BTC options, $200M in ETH perpetual equivalents
- Q2: $600M notional in BTC options, $300M in stablecoin interest rate swaps
- Q3: $700M notional in BTC options, $400M in ETH options
- Q4: $800M notional in BTC options, $500M in structured products

**12-month total:** $500M + $200M + $600M + $300M + $700M + $400M + $800M + $500M = **$4.0 billion**

This is **below** the $8 billion threshold. The firm is currently exempt from SD registration — but if volume grows 50% next year, it will cross the threshold and must register.
:::

### The Registration Process {#s2-22}

If the de minimis threshold is exceeded, the entity must:
1. **File CFTC Form 7-R** with the NFA (online registration)
2. **Join the NFA** as a swap dealer member (annual dues, examination fees)
3. **Designate a Chief Compliance Officer** (17 C.F.R. §3.3)
4. **Implement all Part 23 requirements** within the compliance timeline
5. **File annual compliance report** signed by the CCO
{#s2-23}

| Registration Requirement | Timeline | Estimated Cost |
|-------------------------|----------|----------------|
| NFA membership application | 60–90 days | $5,000–10,000 |
| Initial compliance build-out | 6–12 months | $2–10 million |
| Annual compliance operations | Ongoing | $10–50 million/year |
| Annual CCO report | Annual | Internal cost (significant) |
{#s2-24}

::: note {#s2-25} AI Practitioner Note
Use AI to monitor de minimis threshold exposure across a portfolio of DeFi protocol interactions:

*"I am a market-making firm that provides liquidity across the following DeFi derivatives protocols: [list protocols, estimated monthly notional on each]. Calculate my aggregate gross notional dealing exposure over the trailing 12 months. Flag if I am within 50% of the $8 billion de minimis threshold. For each protocol interaction, analyze whether my activity constitutes 'dealing' or 'trading' under CFTC interpretive guidance — specifically, am I accommodating counterparty demand (dealing) or expressing my own directional views (trading)?"*

**What to verify:** AI will calculate the arithmetic correctly but may struggle with the dealing vs. trading classification. Always independently assess whether your activity looks like market-making (dealing) or position-taking (trading) — this distinction determines whether the notional counts toward your threshold.
:::

### Section Summary {#s2-26}

- The four-prong SD test captures entities that hold out, make markets, regularly deal, or are commonly known as dealers
- The dealing vs. trading distinction is critical — only dealing activity triggers registration
- The $8 billion de minimis threshold provides a safe harbor for smaller participants
- DeFi protocol operators and large liquidity providers face unresolved questions under all four prongs
- Registration costs $10-50 million annually in compliance — a potentially existential burden for DeFi entities
{#s2-27}

## 5.2 Major Swap Participant Designation {#5-2-major-swap-participant-designation}

::: note {#s3-1} Learning Objectives
After completing this section, you will be able to:
- Define the three categories of major swap participant under the CEA
- Apply the "substantial position" thresholds to assess MSP risk
- Explain why MSP designation is rare but devastating when triggered
- Analyze whether large DeFi whale positions could trigger MSP status
:::

### The Three MSP Categories {#s3-2}

Under CEA §1a(33), an entity that is not a swap dealer qualifies as a Major Swap Participant if it meets any one of three tests: {#s3-3}

#### Category 1: Substantial Position {#s3-4}

The entity maintains a "substantial position" in any of the five major swap categories (rate, credit, equity, commodity, FX), excluding positions held for hedging or mitigating commercial risk and positions maintained by employee benefit plans for hedging. {#s3-5}

The CFTC defined "substantial position" using two alternative thresholds: {#s3-6}

| Swap Category | Current Exposure Threshold | Potential Future Exposure Threshold |
|--------------|---------------------------|-------------------------------------|
| Rate swaps | $3 billion daily average (current) | $6 billion (current + potential) |
| Credit swaps | $1 billion | $2 billion |
| Equity swaps | $1 billion | $2 billion |
| Commodity swaps | $1 billion | $2 billion |
| FX swaps | $3 billion | $6 billion |
{#s3-7}

"Current exposure" is the mark-to-market value of the entity's swap portfolio (what it would owe if all positions were closed today). "Potential future exposure" adds a factor for how much the exposure could grow before the next margin exchange. {#s3-8}

#### Category 2: Substantial Counterparty Exposure {#s3-9}

The entity's outstanding swap positions create **substantial counterparty exposure** that could have serious adverse effects on the financial stability of the U.S. banking system or financial markets. This is measured at $5 billion in current uncollateralized exposure plus potential future exposure, or $8 billion with collateral netting. {#s3-10}

#### Category 3: Highly Leveraged Financial Entity {#s3-11}

Any financial entity that is **highly leveraged** relative to its capital, is not subject to federal banking capital requirements, and maintains a substantial position in any major swap category. This category was designed to capture the "shadow banking" entities — hedge funds, finance companies, and special purpose vehicles — that accumulated dangerous swap exposure before 2008. {#s3-12}

::: warn {#s3-13} Why MSP Designation Is Devastating
MSP designation triggers nearly the same regulatory obligations as swap dealer registration: capital requirements, margin rules, business conduct standards, reporting, and recordkeeping. But unlike swap dealers — who at least earn revenue from dealing activity to offset compliance costs — MSPs are **end-users** whose swap positions happen to be large enough to pose systemic risk. The compliance burden is all cost, no revenue.

As of 2025, **zero entities** have registered as MSPs with the CFTC. The thresholds are high enough that most large swap users restructure their activity to avoid triggering them. But the designation exists as a regulatory backstop — if a DeFi whale or DAO treasury accumulated sufficient swap exposure, the MSP framework could theoretically apply.
:::

### The DeFi Whale Question {#s3-14}

Could a large DeFi participant — a whale with hundreds of millions in perpetual futures positions, or a DAO treasury running large derivatives strategies — trigger MSP designation? {#s3-15}

The analysis depends on three factors: {#s3-16}

**Scale:** The $1-3 billion thresholds are high but not unreachable for the largest DeFi participants. A single entity with $2 billion in cross-protocol perpetual futures positions could approach the commodity swap threshold. {#s3-17}

**Hedging exemption:** Positions held for "hedging or mitigating commercial risk" are excluded from the substantial position calculation. If the entity can demonstrate its derivatives positions hedge commercial activity (e.g., a stablecoin issuer hedging interest rate risk), the exemption applies. {#s3-18}

**Identity:** MSP designation requires identifying a "person" — which brings back the DAO liability questions from Chapter 11 (Part III). If no identifiable person controls the positions, enforcement of MSP designation is practically difficult. {#s3-19}

### Section Summary {#s3-20}

- MSP designation triggers near-identical obligations to swap dealer registration
- Three categories: substantial position, substantial counterparty exposure, and highly leveraged financial entity
- Zero entities have ever registered as MSPs — the thresholds are designed as a backstop
- Large DeFi participants could theoretically trigger MSP thresholds, though the hedging exemption and DAO identity questions complicate enforcement
{#s3-21}

## 5.3 Business Conduct Standards (External & Internal) {#5-3-business-conduct-standards-external-and-internal}

::: note {#s4-1} Learning Objectives
After completing this section, you will be able to:
- Distinguish between external business conduct standards (counterparty-facing) and internal standards (organizational)
- Explain the heightened "Special Entity" protections and who qualifies
- Identify which business conduct requirements are structurally impossible to satisfy in permissionless DeFi
:::

### External Business Conduct Standards {#s4-2}

CFTC Part 23, Subpart H (§§23.400–23.451) governs how swap dealers interact with counterparties. These rules establish a **relationship-based regulatory framework** — the dealer owes specific obligations to each counterparty depending on the counterparty's sophistication and status. {#s4-3}

#### Core Obligations {#s4-4}

| Requirement | CFTC Rule | What It Requires |
|------------|-----------|-----------------|
| **Verification of counterparty eligibility** | §23.430 | SD must verify the counterparty is an Eligible Contract Participant (ECP) before entering a swap |
| **Disclosure of material risks** | §23.431 | SD must disclose material risks, characteristics, and incentives of each swap |
| **Disclosure of material information** | §23.431(a)(3) | SD must disclose any material conflicts of interest |
| **Communication in fair and balanced manner** | §23.433 | Communications must not be misleading |
| **Institutional suitability** | §23.434 | SD must have a reasonable basis for recommending a swap (unless counterparty is using an independent representative) |
| **Daily marks** | §23.431(d) | SD must provide daily mid-market marks to counterparty upon request |
{#s4-5}

::: warn {#s4-6} The Eligible Contract Participant (ECP) Requirement
This is the single most consequential business conduct requirement for DeFi. Under CEA §2(e), it is **unlawful** to enter a swap with a person who is not an ECP unless the swap is traded on a DCM. An ECP is generally an entity or individual with:
- Total assets exceeding $10 million, or
- Net worth exceeding $1 million if the swap is entered to manage risk, or
- A regulated financial institution

Retail individuals with less than $1 million net worth are **not ECPs**. A DeFi protocol that allows any wallet to enter derivatives positions — without verifying ECP status — is facilitating illegal transactions under §2(e) if any counterparty fails the ECP test. This was one of the violations in the Ooki DAO enforcement action.
:::

#### Special Entity Protections {#s4-7}

"Special Entities" receive heightened protections. A swap dealer dealing with a Special Entity must:
- Act as a **fiduciary** or use an independent representative for the Special Entity
- Not recommend swaps that are not in the Special Entity's best interests
- Satisfy more rigorous suitability and fair pricing obligations
{#s4-8}

| Special Entity Category | Examples |
|------------------------|---------|
| Federal agencies | Government departments, agencies |
| State and local governments | Municipal pension funds, state investment pools |
| Employee benefit plans | ERISA-governed pension funds |
| Governmental plans | State and local government employee retirement systems |
| Endowments | University endowments, foundation investment accounts |
{#s4-9}

### Internal Business Conduct Standards {#s4-10}

CFTC Part 23, Subpart J (§§23.600–23.609) requires swap dealers to establish and maintain internal organizational standards: {#s4-11}

| Requirement | CFTC Rule | Substance |
|------------|-----------|-----------|
| **Risk management program** | §23.600 | Written policies for market, credit, liquidity, operational, and legal risk |
| **Chief Compliance Officer** | §23.603 | Designated CCO with independence, authority, and annual reporting obligation |
| **Conflicts of interest** | §23.605 | Written policies for identifying and managing conflicts |
| **Supervision** | §23.602 | Diligent supervision of all swap activities |
| **Business continuity** | §23.603 | Disaster recovery and continuity planning |
{#s4-12}

### The DeFi Gap Analysis {#s4-13}

| Requirement | TradFi Compliance | DeFi Reality |
|---|---|---|
| **Counterparty Eligibility Verification (ECP)** | Dealer verifies counterparty identity and ECP status via KYC documentation before onboarding | Permissionless protocols accept any wallet — no identity verification, no ECP check. **Structurally impossible** to comply without KYC gating. |
| **Pre-Trade Risk Disclosure** | Dealer provides written disclosure of material risks, scenario analyses, and worst-case outcomes before trade execution | Terms of service and documentation may exist, but no mechanism to verify counterparty received and understood disclosures before transacting |
| **Daily Mid-Market Marks** | Dealer provides mark-to-market valuations to counterparty on each business day | On-chain positions are **continuously** marked to market via oracle prices — arguably exceeding the TradFi requirement. This is one area where DeFi surpasses traditional compliance. |
| **Chief Compliance Officer** | Named individual with independence, authority, and personal liability for annual compliance report | No identified individual in many DAOs. DAO governance votes are not equivalent to CCO oversight. This requirement is **incompatible** with fully decentralized governance. |
{#s4-14}

### Section Summary {#s4-15}

- External business conduct standards impose counterparty-facing obligations: eligibility verification, risk disclosure, suitability, and daily marks
- The ECP requirement makes it illegal to enter swaps with retail individuals — a direct challenge to permissionless DeFi
- Special Entity protections create fiduciary duties toward pension funds, municipalities, and endowments
- Internal standards require risk management programs, a CCO, and conflict management
- Several requirements are structurally incompatible with permissionless, decentralized protocols
{#s4-16}

## 5.4 Capital, Margin & Segregation Requirements {#5-4-capital-margin-and-segregation-requirements}

::: note {#s5-1} Learning Objectives
After completing this section, you will be able to:
- Distinguish between capital requirements for bank and non-bank swap dealers
- Explain initial margin (IM), variation margin (VM), and the Uncleared Margin Rules (UMR)
- Compare TradFi margin frameworks to DeFi over-collateralization and liquidation mechanics
- Use AI to model margin requirements and identify where DeFi collateral systems diverge from regulatory expectations
:::

### Capital Requirements for Swap Dealers {#s5-2}

Swap dealers must maintain minimum capital to absorb potential losses. The CFTC's capital rules (finalized 2020, compliance required by 2024) establish different frameworks depending on the type of entity: {#s5-3}

| SD Type | Capital Framework | Minimum Capital |
|---------|------------------|-----------------|
| **Bank SD** | Bank capital rules (OCC, Federal Reserve, FDIC) | Tier 1 capital ratios per Basel III |
| **Non-bank SD (net liquid assets approach)** | CFTC §23.101(a)(1)(i) | Greater of $20 million or 8% of uncleared swap margin |
| **Non-bank SD (tangible net worth approach)** | §23.101(a)(1)(ii) | Greater of $20 million or 8% of uncleared swap margin |
| **Non-bank SD (bank-based approach)** | §23.101(a)(2) | Basel III-like risk-weighted capital ratios |
{#s5-4}

::: note {#s5-5} For DeFi Entities
If a DeFi protocol operator or DAO were required to register as a swap dealer, it would need to demonstrate capital adequacy under one of these approaches. For most DeFi entities, this would require maintaining $20+ million in identifiable, encumbered capital — a requirement that is structurally difficult for entities whose "capital" consists of volatile governance tokens or pooled liquidity.
:::

### Margin Requirements: The Post-2008 Safeguard {#s5-6}

Margin is the collateral posted by swap counterparties to cover potential losses. Dodd-Frank mandated margin for both cleared and uncleared swaps — the most significant change in counterparty risk management since the 2008 crisis. {#s5-7}

#### Cleared Swaps {#s5-8}

For swaps cleared through a DCO, the clearinghouse sets margin requirements:
- **Initial margin (IM):** Posted at trade inception; covers potential loss during the close-out period (typically 5-day liquidation horizon for cleared swaps)
- **Variation margin (VM):** Daily mark-to-market settlement; the losing party posts cash to the winning party every business day
{#s5-9}

#### Uncleared Swaps: The Margin Rules {#s5-10}

For swaps that are not cleared (still roughly 40% of the market by notional), CFTC Regulation §23.150–23.161 imposes margin requirements on swap dealers: {#s5-11}

| Margin Type | When Collected | How Calculated | Acceptable Collateral |
|------------|---------------|----------------|----------------------|
| **Initial Margin (IM)** | At trade inception, adjusted periodically | Standardized schedule or approved internal model (10-day, 99% confidence VaR) | Cash, government securities, certain corporate bonds, equities (with haircuts) |
| **Variation Margin (VM)** | Daily | Mark-to-market of outstanding positions | Cash only (for Phase 1-5 entities) |
{#s5-12}

#### Uncleared Margin Rules (UMR) Phase-In {#s5-13}

The UMR were phased in from 2016 through 2022, progressively lowering the threshold of aggregate average notional amount (AANA) that triggers IM requirements: {#s5-14}

| Phase | Compliance Date | AANA Threshold |
|-------|----------------|----------------|
| Phase 1 | Sept 2016 | $3 trillion |
| Phase 2 | Sept 2017 | $2.25 trillion |
| Phase 3 | Sept 2018 | $1.5 trillion |
| Phase 4 | Sept 2019 | $750 billion |
| Phase 5 | Sept 2021 | $50 billion |
| Phase 6 | Sept 2022 | $8 billion |
{#s5-15}

Phase 6 brought hundreds of additional entities into scope — including smaller funds, insurance companies, and corporate end-users. {#s5-16}

#### The IM Model {#s5-17}

Under the standardized schedule (CFTC §23.154), IM is calculated as a percentage of notional: {#s5-18}

| Asset Class | IM as % of Notional |
|------------|-------------------|
| Credit (0-2 year) | 2% |
| Credit (2-5 year) | 5% |
| Credit (5+ year) | 10% |
| Commodity | 15% |
| Equity | 15% |
| FX | 6% |
| Interest rate (0-2 year) | 1% |
| Interest rate (2-5 year) | 2% |
| Interest rate (5+ year) | 4% |
| Other | 15% |
{#s5-19}

Many large dealers use the **ISDA SIMM** (Standard Initial Margin Model) as an approved internal model, which typically produces lower IM requirements than the standardized schedule by recognizing portfolio-level diversification. {#s5-20}

### DeFi Collateral: Parallel Architecture, Different Rules {#s5-21}

DeFi has independently developed collateral and margin systems that serve the same economic function as TradFi margin — but with different mechanics: {#s5-22}

| Feature | TradFi Margin | DeFi Collateral |
|---------|--------------|-----------------|
| Who sets requirements | Regulator (CFTC) or clearinghouse | Protocol (governance or algorithm) |
| Collateral types | Cash, government bonds, approved securities | Native tokens, stablecoins, yield-bearing assets |
| Margin calls | Daily bilateral exchange | Continuous, automated via oracle price feeds |
| Close-out process | 5-10 day negotiated liquidation period | Instant liquidation via liquidation bots |
| Segregation | Required — customer margin in segregated accounts | Pool-based — collateral typically commingled |
| Haircuts | Standardized (CFTC schedule or internal model) | Protocol-specific liquidation thresholds |
{#s5-23}

::: key {#s5-24} Key Insight
DeFi's collateral systems are in some ways **more conservative** than TradFi margin: over-collateralization ratios of 150-200% are common (vs. 2-15% IM in TradFi), and liquidation is instant rather than delayed. But they lack the regulatory structure of segregation requirements, approved collateral schedules, and portfolio-level margin models that TradFi has developed over decades.
:::

::: note {#s5-25} AI Practitioner Note
Margin calculation is an excellent AI use case:

*"Calculate the standardized initial margin requirement for the following uncleared swap portfolio: (1) 5-year interest rate swap, $100M notional, (2) 3-year commodity swap, $50M notional, (3) 2-year equity index swap, $75M notional. Use the CFTC standardized schedule (§23.154). Then calculate the net IM after applying the 60% diversification offset for non-correlated asset classes."*

**What to verify:** AI handles the per-category calculation well but often misapplies the diversification offset. The CFTC allows a net-to-gross ratio adjustment for portfolios spanning multiple asset classes, but the specific methodology varies by model approval. Always check whether the AI is applying the correct offset methodology.
:::

### Section Summary {#s5-26}

- Bank and non-bank SDs face different capital frameworks; minimum $20M for non-bank SDs
- Initial margin covers potential loss; variation margin settles daily mark-to-market changes
- UMR Phases 1-6 (2016-2022) progressively expanded margin requirements to smaller entities
- DeFi collateral systems serve the same function but differ in structure: higher ratios, instant liquidation, no segregation
- Standardized IM schedule ranges from 1% (short-dated rates) to 15% (commodity, equity, other)
{#s5-27}

## 5.5 Recordkeeping & Reporting Obligations {#5-5-recordkeeping-and-reporting-obligations}

::: note {#s6-1} Learning Objectives
After completing this section, you will be able to:
- Enumerate the recordkeeping requirements for registered swap dealers
- Explain the distinction between real-time public reporting and regulatory reporting
- Analyze whether blockchain records satisfy CFTC recordkeeping requirements
:::

### Swap Dealer Recordkeeping Requirements {#s6-2}

CFTC Regulation §23.201-23.205 imposes comprehensive recordkeeping obligations on registered swap dealers: {#s6-3}

#### What Must Be Recorded {#s6-4}

| Record Category | CFTC Rule | Retention Period |
|----------------|-----------|-----------------|
| **Full transaction records** for every swap | §23.202(a) | 5 years from termination |
| **Daily trading records** including all communications related to swap activity | §23.202(a)(1) | 5 years |
| **Pre-trade communications** (emails, chats, phone calls that precede a swap transaction) | §23.202(b) | 5 years |
| **Voice recordings** for all telephone lines used for swap trading | §23.202(b)(3) | 1 year |
| **Complaints** from counterparties | §23.201(b)(4) | 5 years |
| **Compliance records** including policies, procedures, training | §23.201(b) | 5 years |
| **Financial records** sufficient to demonstrate capital compliance | §23.201(a) | 5 years |
{#s6-5}

::: note {#s6-6} The Voice Recording Requirement
Swap dealers must record all telephone conversations on lines used for swap trading. This requirement, modeled on broker-dealer rules, was designed to provide an audit trail for trade disputes and manipulation investigations. For DeFi, there is obviously no voice trading — but the underlying principle (complete communication audit trail) raises questions about Discord, Telegram, and governance forum records.
:::

#### Record Format & Accessibility {#s6-7}

Records must be:
- **Readily accessible** for the first 2 years
- **Available for inspection** by the CFTC or DOJ upon request
- Maintained in a manner that is **searchable by transaction** and **identifiable by counterparty**
- Stored in a non-alterable format (WORM compliance for electronic records)
{#s6-8}

### Blockchain as Recordkeeping Infrastructure {#s6-9}

The question of whether blockchain records satisfy CFTC recordkeeping requirements is one of the most interesting regulatory technology questions in derivatives law: {#s6-10}

| CFTC Requirement | Blockchain Capability | Gap? |
|-----------------|----------------------|------|
| Complete transaction records | Every on-chain swap transaction is permanently recorded | **Likely satisfied** |
| 5-year retention | Blockchain is permanent (exceeds 5 years) | **Exceeded** |
| Non-alterable format | Blockchain immutability (far exceeds WORM) | **Exceeded** |
| Searchable by transaction | Block explorers, indexers, analytics platforms | **Likely satisfied** |
| Identifiable by counterparty | Wallet addresses, but not real-world identity | **Gap** — pseudonymous addresses don't satisfy counterparty identification |
| Pre-trade communications | Not on-chain (Discord, Telegram not captured) | **Significant gap** |
| Voice recordings | N/A for DeFi | Not applicable |
{#s6-11}

::: key {#s6-12} Key Insight
Blockchain technology actually **exceeds** several CFTC recordkeeping requirements — immutability, permanence, completeness of on-chain transaction records. But it **fails** on counterparty identification (pseudonymous wallets) and pre-trade communications (off-chain governance and coordination). A compliant DeFi swap dealer would need to supplement blockchain records with traditional KYC and communication archiving systems.
:::

### Section Summary {#s6-13}

- Swap dealers must maintain 5-year records of all transactions, communications, and compliance documentation
- Voice recording requirements apply to all telephone lines used for swap trading
- Blockchain records exceed several CFTC requirements (immutability, permanence, completeness) but fail on counterparty identification and off-chain communication capture
- A compliant DeFi entity would need hybrid recordkeeping: blockchain + traditional KYC + communication archiving
{#s6-14}

## Case Study: Archegos & the Total Return Swap Blow-Up {#case-study-archegos-and-the-total-return-swap-blow-up}

::: warn {#s7-1} Why This Case Matters
The Archegos collapse in March 2021 demonstrated that total return swaps can be used to build massive concentrated positions invisible to regulators, counterparties, and the market. It produced over **$10 billion in losses** across its prime brokers and led directly to regulatory proposals for swap position disclosure. For DeFi, it illustrates both the power of synthetic leverage and the catastrophic risks of hidden concentration.
:::

### The Setup: $36 Billion of Capital, Many Times Over in Swaps {#s7-2}

Archegos Capital Management was a family office run by Bill Hwang, a former Tiger Management protégé whose earlier fund, Tiger Asia Management, pleaded guilty to wire fraud in an insider trading case in 2012. {#s7-3}

By early 2021, Archegos's capital had grown to roughly **$36 billion**, and it had magnified that capital several times over through total return swaps with at least nine banks. The positions were concentrated in a handful of stocks, including ViacomCBS, Discovery, Baidu, Tencent Music and GSX Techedu. Because the exposure was held through TRS, Archegos never owned the shares directly. {#s7-4}

#### The Leverage Structure {#s7-5}

| Parameter | Archegos Structure |
|-----------|-------------------|
| Capital at peak | ~$36 billion |
| Economic exposure | Several times capital, held through total return swaps |
| Margin posted | Set bank by bank; each bank saw only its own book |
| Counterparties | At least nine banks, including Goldman Sachs, Morgan Stanley, Credit Suisse, Nomura, UBS, Deutsche Bank, Wells Fargo and Mizuho |
{#s7-6}

The critical failure: **no prime broker knew the full picture.** Each broker saw only its own TRS positions with Archegos. Because TRS positions were not reportable as beneficial ownership (under then-current 13D rules), and because Archegos split its business across many counterparties, the aggregate concentration was invisible to everyone — including each individual bank. {#s7-7}

### The Collapse: March 22-29, 2021 {#s7-8}

On March 22, ViacomCBS announced a $3 billion stock offering. Its shares fell sharply over the next two days, triggering margin calls on Archegos's TRS positions at every bank at once. {#s7-9}

Archegos could not meet the margin calls. The timeline: {#s7-10}

| Date | Event |
|------|-------|
| March 22 | ViacomCBS announces a stock offering; shares fall sharply on March 23–24 |
| March 24-25 | Archegos fails to post additional margin |
| March 26 (Friday) | Goldman Sachs and Morgan Stanley begin liquidating Archegos positions via block trades |
| March 26-29 | Credit Suisse, Nomura, others attempt to liquidate but are behind Goldman/Morgan |
| Late March | Fire sale drives ViacomCBS down 60%, Discovery down 60% |
{#s7-11}

#### The Losses {#s7-12}

| Prime Broker | Estimated Loss | Response |
|-------------|---------------|----------|
| Credit Suisse | **$5.5 billion** | Fired executives, wound down prime brokerage unit, ultimately acquired by UBS |
| Nomura | **$2.9 billion** | Major management restructuring |
| Morgan Stanley | **$911 million** | Acted early, limited damage |
| UBS | **$861 million** | Moderate impact |
| Goldman Sachs | Minimal | Liquidated first, avoided major loss |
| Others | ~$500 million combined | Various impacts |
{#s7-13}

### The Regulatory Failure {#s7-14}

The Archegos collapse exposed a critical gap in the swap disclosure framework: {#s7-15}

**Pre-Archegos rule:** Beneficial ownership disclosure under Exchange Act §13(d) required reporting when a person acquired more than 5% of a company's shares. But TRS positions were **not** counted as beneficial ownership because the TRS receiver does not technically own the shares — the prime broker holds the shares as a hedge. {#s7-16}

**Post-Archegos responses:** In December 2021 the SEC proposed Rule 10B-1 (Release No. 34-93784), which would require public reporting of large security-based swap positions. In October 2023 it adopted amendments to the beneficial ownership rules that shortened the 13D filing deadline and gave guidance on when holders of cash-settled derivatives count as beneficial owners. The swap position reporting rule had not been adopted as of this writing. {#s7-17}

**Criminal outcome:** In July 2024 a federal jury convicted Hwang of fraud and market manipulation, and in November 2024 he was sentenced to 18 years in prison. {#s7-18}

::: key {#s7-19}
**Key Point**: Archegos demonstrated that the swap regulatory framework, despite its post-Dodd-Frank comprehensiveness, had a disclosure blind spot. TRS created synthetic ownership without triggering any disclosure obligation — allowing a single family office to build concentrated equity exposure several times its $36 billion of capital with no public visibility.
:::

### The DeFi Lesson {#s7-20}

The Archegos parallel is directly relevant to DeFi: {#s7-21}

| Archegos Risk | DeFi Equivalent |
|--------------|-----------------|
| Hidden leverage via TRS | Leveraged perp positions across multiple protocols |
| Concentration across multiple counterparties | Same wallet using GMX, dYdX, Hyperliquid simultaneously |
| No aggregate position visibility | Cross-protocol position monitoring is primitive |
| Margin call cascade | Multi-protocol liquidation cascade |
| First-mover advantage in liquidation | MEV bots front-running liquidations |
{#s7-22}

::: note {#s7-23} AI Practitioner Note
The Archegos case is an excellent test of AI's ability to analyze derivatives failures. Use this prompt:

*"Analyze the Archegos Capital Management collapse of March 2021. Explain: (1) the specific swap structures used, (2) the regulatory disclosure gaps that allowed position concealment, (3) the prime broker risk management failures, and (4) the proposed regulatory changes. Then identify which of these risks exist in current DeFi leveraged derivatives markets and which are mitigated by on-chain transparency."*

**What to verify:** AI provides strong narrative analysis but sometimes conflates TRS mechanics with prime brokerage margin lending. Verify that the AI correctly identifies TRS (not margin loans) as the primary instrument, and that it accurately describes the 13D disclosure gap (ownership reporting, not position reporting) as the specific regulatory failure.
:::

### Section Summary {#s7-24}

- Archegos built swap exposure several times its ~$36 billion of capital across at least nine banks, with no aggregate position visibility
- The March 2021 margin call cascade produced $10+ billion in losses
- The regulatory gap was beneficial ownership disclosure — TRS positions did not count as ownership
- The SEC proposed swap position reporting (Rule 10B-1) and tightened 13D reporting in 2023
- DeFi faces parallel risks: cross-protocol leverage, no aggregate position monitoring, and liquidation cascades
{#s7-25}

## Review Questions {#review-questions}

::: note {#s8-1} Instructions
These questions test both conceptual understanding and applied analysis. Questions marked with 🤖 are designed to be completed using AI assistance.
:::

### Conceptual Questions {#s8-2}

::: discuss {#s8-3}
**1.** Explain the four-prong swap dealer test. For each prong, provide one example of a traditional finance entity that would satisfy it and one hypothetical DeFi entity or protocol that might satisfy it.
:::

::: discuss {#s8-4}
**2.** What is the distinction between "dealing" (entering swaps to accommodate counterparty demand) and "trading" (entering swaps for one's own account)? Why is this distinction critical for the de minimis threshold calculation?
:::

::: discuss {#s8-5}
**3.** The Eligible Contract Participant (ECP) requirement makes it illegal for non-ECPs to enter swaps off-exchange. Explain why this requirement is particularly problematic for permissionless DeFi protocols. What is the minimum net worth for an individual to qualify as an ECP?
:::

::: discuss {#s8-6}
**4.** Compare the CFTC's margin framework for uncleared swaps (IM + VM) with a typical DeFi perpetual futures protocol's collateral and liquidation system. In what ways does DeFi exceed the TradFi framework, and in what ways does it fall short?
:::

::: discuss {#s8-7}
**5.** Why have zero entities registered as Major Swap Participants despite the designation existing since 2012? What does this tell you about the effectiveness of threshold-based regulation?
:::

### Applied Analysis {#s8-8}

::: discuss {#s8-9}
**6.** A crypto-native trading firm provides continuous two-sided quotes in BTC and ETH derivatives through bilateral OTC agreements with institutional counterparties. Over the past 12 months, the firm has entered derivatives with $6.5 billion in aggregate gross notional. Analyze: (a) which prong(s) of the swap dealer test this firm likely satisfies, (b) whether it exceeds the de minimis threshold, (c) what happens if its volume increases 30% next year.
:::

::: discuss {#s8-10}
**7.** A DeFi perpetual futures protocol operates as follows: users deposit collateral, take leveraged long/short positions, and the protocol's liquidity pool serves as counterparty. The protocol processes $500 million in notional volume daily. Analyze which CFTC business conduct requirements from Section 5.3 the protocol could theoretically satisfy, which it cannot, and what structural changes would be needed for compliance.
:::

::: discuss {#s8-11}
**8.** A DAO treasury holds $200 million in assets and has entered $1.5 billion in notional swap-equivalent positions across various DeFi protocols to hedge its token exposure and generate yield. Analyze whether the DAO could trigger MSP designation under Category 1 (substantial position). Which swap category(ies) would apply? Does the hedging exemption help?
:::

### 🤖 AI-Assisted Questions {#s8-12}

::: discuss {#s8-13}
**9.** 🤖 Prompt an AI to draft a **compliance checklist** for a newly registered non-bank swap dealer. The checklist should cover: (a) NFA membership, (b) capital requirements, (c) margin rules, (d) business conduct standards (external and internal), (e) recordkeeping, (f) reporting, and (g) CCO designation. Verify each item against the CFTC rules cited in this chapter. Identify any requirements the AI missed and any it fabricated.
:::

::: discuss {#s8-14}
**10.** 🤖 Provide an AI with the Archegos scenario: *"A single entity has $10 billion in equity and has accumulated total return swap positions with 6 different prime brokers, with aggregate notional of $36 billion concentrated in 5 stocks. No prime broker knows about the positions with the others."* Ask the AI to: (a) identify all regulatory violations or gaps, (b) propose specific regulatory reforms, and (c) analyze whether DeFi's on-chain transparency would have prevented this outcome. Evaluate whether the AI's proposed reforms match the actual SEC/CFTC proposals that followed the real Archegos collapse.

!!! warning "AI Verification Focus"
    For question 9, the most common AI errors are: (1) citing outdated capital requirements, (2) confusing bank SD and non-bank SD rules, (3) omitting the voice recording requirement, and (4) stating incorrect de minimis thresholds. Use the specific rules and thresholds from this chapter to verify.
:::

::: ship {#ship}
**Review Question 7**

A DeFi perpetual futures protocol operates as follows: users deposit collateral, take leveraged long/short positions, and the protocol's liquidity pool serves as counterparty. The protocol processes $500 million in notional volume daily. Analyze which CFTC business conduct requirements from Section 5.3 the protocol could theoretically satisfy, which it cannot, and what structural changes would be needed for compliance.
:::

::: explain
- The Eligible Contract Participant (ECP) requirement makes it illegal for non-ECPs to enter swaps off-exchange. Explain why this requirement is particularly problematic for permissionless DeFi protocols. What is the minimum net worth for an individual to qualify as an ECP?
- Why have zero entities registered as Major Swap Participants despite the designation existing since 2012? What does this tell you about the effectiveness of threshold-based regulation?
:::

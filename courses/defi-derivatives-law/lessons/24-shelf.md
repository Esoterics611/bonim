---
id: shelf
course: defi-derivatives-law
n: 24
week: 1
title: Glossary and Appendices
locale: en
minutes: 49
status: draft
book: true
shelf: true
sources:
  - defi-derivatives-law/docs/GLOSSARY.md
  - defi-derivatives-law/docs/appendices/cftc-rule-reference.md
  - defi-derivatives-law/docs/appendices/isda-templates.md
  - defi-derivatives-law/docs/appendices/ai-prompt-library.md
  - defi-derivatives-law/docs/appendices/defi-classification-matrix.md
  - defi-derivatives-law/docs/appendices/enforcement-digest.md
  - defi-derivatives-law/docs/appendices/recommended-reading.md
---

## Glossary {#glossary}

Comprehensive glossary of terms used throughout *The DeFi Derivatives Lawyer*. Terms span all six parts: regulatory architecture, swap regulation, DeFi derivatives, contract structures, compliance and enforcement, and AI-augmented practice. {#s1-1}

### A {#s1-2}

**Adequate Assurance of Margin**: The obligation of a futures commission merchant (FCM) to ensure that sufficient margin is available before accepting a customer order. *Central to customer protection under CEA § 4d and CFTC Part 1 rules.* {#s1-3}

**Adversarial Reviewer**: An AI prompt pattern where a second AI instance critiques the output of a first, specifically looking for errors, unsupported claims, and fabricated citations. *A key quality control mechanism in AI-augmented legal workflows (Chapter 22).* {#s1-4}

**AI Legal Agent**: An autonomous AI system configured with legal domain knowledge, tool access, and structured workflows to execute specific legal practice functions. *Distinguished from simple prompt-response interactions by multi-step execution and tool use.* {#s1-5}

**AMM (Automated Market Maker)**: A smart contract mechanism that provides liquidity using algorithmic pricing formulas (e.g., constant product x*y=k) instead of traditional order books. *Functionally equivalent to market-making in traditional derivatives markets (Chapter 8).* {#s1-6}

**Anti-Manipulation (CEA)**: Provisions of the Commodity Exchange Act prohibiting price manipulation (§ 9(a)(2)), fraud-based manipulation (§ 6(c)(1)), and spoofing (§ 4c(a)(5)). *Supplemented by CFTC Rules 180.1 and 180.2.* {#s1-7}

### B {#s1-8}

**Bankruptcy Safe Harbor**: Provisions in the US Bankruptcy Code (§§ 362, 546, 556, 560, 561) that exempt swap and derivatives counterparties from the automatic stay, permitting immediate close-out and netting upon a counterparty's bankruptcy filing. *Critical for enforceability of ISDA close-out netting (Chapter 14).* {#s1-9}

**Binary Option**: A derivative that pays a fixed amount if a specified condition is met and zero otherwise. *The CFTC classifies binary options as swaps under CEA § 1a(47); Polymarket was sanctioned for offering unregistered binary options.* {#s1-10}

**Block Trade**: A swap or futures transaction that meets minimum notional thresholds and is executed away from the central order book, subject to delayed public reporting under CFTC Part 43 rules. *Relevant to SEF execution requirements.* {#s1-11}

### C {#s1-12}

**CCO (Chief Compliance Officer)**: Required for registered swap dealers, major swap participants, SEFs, DCOs, and SDRs under Dodd-Frank. Responsible for establishing and administering compliance policies and procedures. *Annual compliance report required under 17 CFR § 23.603 (Chapter 16).* {#s1-13}

**CDM (Common Domain Model)**: ISDA's open-source standard for representing derivatives trade lifecycle events as structured digital data. *Enables machine-readable derivatives documentation and AI integration (Chapter 12).* {#s1-14}

**CEA (Commodity Exchange Act)**: The foundational federal statute (7 U.S.C. §§ 1-27f) governing futures, options, and swaps markets in the United States. *Originally enacted in 1936, substantially amended by Dodd-Frank in 2010.* {#s1-15}

**CFTC (Commodity Futures Trading Commission)**: The independent federal agency that regulates US derivatives markets including futures, options, and swaps. *Created in 1974; jurisdiction expanded to swaps by Dodd-Frank Title VII.* {#s1-16}

**Circuit Breaker**: A control mechanism in multi-agent AI workflows that halts processing when error indicators exceed defined thresholds. *Prevents error propagation across agents in legal analysis pipelines (Chapter 22).* {#s1-17}

**Close-Out Netting**: The process of terminating all outstanding transactions under an ISDA Master Agreement upon a default event, calculating a single net amount owed. *Governed by ISDA Master Agreement § 6(e) (Chapter 14).* {#s1-18}

**Compliance Oracle**: A proposed on-chain service that attests to regulatory compliance, enabling smart contracts to enforce regulatory requirements at the transaction level. *Analogous to price oracles but for compliance data (Chapter 23).* {#s1-19}

**Confirmation**: A document that records the specific terms of an individual derivatives transaction under the governing ISDA Master Agreement. *References applicable Definitions booklets and specifies notional, dates, rates, and payment terms.* {#s1-20}

**Credit Support Annex (CSA)**: An annex to the ISDA Master Agreement that establishes collateral arrangements — eligible collateral types, thresholds, minimum transfer amounts, and margin mechanics. *Available in English law (title transfer) and New York law (security interest) versions (Chapter 13).* {#s1-21}

**Cross-Default**: An Event of Default under ISDA § 5(a)(vi) triggered when a party defaults on obligations under other agreements exceeding a specified threshold amount. *The threshold is a critical negotiation point in the ISDA Schedule.* {#s1-22}

### D {#s1-23}

**DAO (Decentralized Autonomous Organization)**: An organizational structure governed by smart contracts and token holder votes rather than traditional corporate governance. *CFTC established DAO liability precedent in Ooki DAO (Chapters 11, 19).* {#s1-24}

**DCM (Designated Contract Market)**: An exchange registered with the CFTC to list futures and options contracts, subject to Core Principles under CEA § 5. *CME, CBOE, ICE are major DCMs.* {#s1-25}

**DCO (Derivatives Clearing Organization)**: An entity registered with the CFTC to provide clearing services for derivatives, acting as the central counterparty to each trade. *Subject to Core Principles under CEA § 5b and 17 CFR Part 39 (Chapter 6).* {#s1-26}

**De Minimis Exception**: The threshold below which an entity engaged in swap dealing is not required to register as a swap dealer. *Set at $8 billion in aggregate gross notional over the preceding 12 months (CEA § 1a(49), 17 CFR § 1.3).* {#s1-27}

**Dodd-Frank Act (Title VII)**: The Wall Street Reform and Consumer Protection Act of 2010, Title VII of which established the comprehensive federal regulatory framework for OTC derivatives (swaps). *Created mandatory clearing, trade execution, and reporting requirements.* {#s1-28}

### E {#s1-29}

**ECP (Eligible Contract Participant)**: A category of sophisticated market participants (defined in CEA § 1a(18)) who are permitted to trade OTC derivatives. *Includes entities with $10M+ total assets, regulated entities, and individuals with $10M+ in discretionary investments.* {#s1-30}

**End-User Exception**: An exemption from mandatory clearing requirements available to non-financial entities using swaps to hedge commercial risk. *Requires election and reporting under 17 CFR § 50.50 (Chapter 6).* {#s1-31}

**Event Contract**: A derivatives contract whose payout depends on whether a specified event occurs. *Subject to CFTC jurisdiction under CEA § 5c(c)(5)(C); certain categories (terrorism, war, state-illegal activity) are prohibited.* {#s1-32}

### F {#s1-33}

**Forward Contract Exclusion**: The exclusion from swap regulation for contracts requiring actual delivery of non-financial commodities. *CEA § 1a(47)(B)(ii) — heavily litigated in energy and agricultural markets.* {#s1-34}

**Funding Rate**: The periodic payment mechanism in perpetual futures contracts that keeps the contract price aligned with the spot price. *Long positions pay short positions (or vice versa) based on the premium or discount to spot (Chapter 9).* {#s1-35}

### H {#s1-36}

**Hallucination (AI)**: AI-generated output that appears plausible but is factually incorrect. *In legal AI, five types: fabricated cases, misattributed holdings, outdated law, jurisdictional confusion, and regulatory version errors (Chapter 22).* {#s1-37}

### I {#s1-38}

**ISDA (International Swaps and Derivatives Association)**: The global trade association for OTC derivatives market participants; publisher of the standard documentation framework (Master Agreement, Definitions, protocols). *Founded in 1985.* {#s1-39}

**ISDA Master Agreement**: The standard bilateral contract governing all OTC derivatives transactions between two counterparties. *Current version: 2002 ISDA Master Agreement. Customized through the Schedule and Credit Support Annex (Chapter 12).* {#s1-40}

### K {#s1-41}

**KYC (Know Your Customer)**: Regulatory requirements to verify the identity of counterparties before engaging in financial transactions. *A key compliance gap for permissionless DeFi protocols (Chapter 10).* {#s1-42}

### L {#s1-43}

**LabCFTC**: The CFTC's innovation hub, established in 2017, providing a point of engagement for fintech companies and exploring technology applications in derivatives regulation. *Has published primers on blockchain and AI.* {#s1-44}

**LEI (Legal Entity Identifier)**: A 20-character alphanumeric code that uniquely identifies legal entities participating in financial transactions. *Required for swap reporting under CFTC Parts 43 and 45.* {#s1-45}

**Liquidation (DeFi)**: The automated process by which a DeFi protocol closes a user's position when the collateral value falls below the required maintenance margin. *Functionally equivalent to margin call enforcement in traditional derivatives (Chapter 13).* {#s1-46}

**LP (Liquidity Provider)**: A DeFi participant who deposits assets into a protocol's liquidity pools. *May constitute derivative exposure depending on the protocol's mechanics; subject to impermanent loss (Chapter 10).* {#s1-47}

### M {#s1-48}

**Machine-Readable Regulation**: Legal rules encoded in structured, computer-processable formats enabling AI systems to check compliance programmatically. *An emerging trend expected to transform compliance practice (Chapter 23).* {#s1-49}

**Major Swap Participant (MSP)**: An entity whose swap positions create substantial counterparty exposure or are highly leveraged relative to its capital, requiring CFTC registration. *Defined in CEA § 1a(33); subject to business conduct and capital rules under Part 23 (Chapter 5).* {#s1-50}

**Margin (Initial/Variation)**: Collateral required for derivatives positions. Initial margin covers potential future exposure; variation margin covers current mark-to-market exposure. *Mandatory for uncleared swaps under CFTC and prudential regulator rules (Chapter 13).* {#s1-51}

**MiFID II**: The European Union's Markets in Financial Instruments Directive II — the comprehensive EU regulatory framework for investment services and activities, including derivatives trading. *Relevant to cross-border compliance (Chapter 7).* {#s1-52}

**MSP**: See Major Swap Participant. {#s1-53}

### N {#s1-54}

**Netting**: The process of offsetting mutual obligations to arrive at a single net amount owed. Payment netting reduces settlement risk; close-out netting determines final amounts upon termination. *Legal enforceability of netting is a foundational concern of derivatives law (Chapter 14).* {#s1-55}

### O {#s1-56}

**Ooki DAO**: A DeFi DAO that was the subject of a landmark CFTC enforcement action (2022) establishing that DAOs can be sued as unincorporated associations and that governance token holders may face personal liability. *CFTC Docket No. 22-31; CFTC v. Ooki DAO, No. 3:22-cv-05416 (N.D. Cal.).* {#s1-57}

**Oracle (DeFi)**: A service that provides external data (typically price data) to smart contracts. *Chainlink, Pyth, and similar services function as price discovery infrastructure for DeFi derivatives (Chapter 8).* {#s1-58}

**Orchestration Layer**: The routing and coordination logic in a multi-agent AI system that assigns tasks to specialist agents and manages workflow progression. *Essential for complex derivatives compliance workflows (Chapter 22).* {#s1-59}

### P {#s1-60}

**Perpetual Future (Perp)**: A derivative contract that tracks an underlying asset's price without an expiration date, maintained through a funding rate mechanism. *Classified by the CFTC as a swap or retail commodity transaction depending on participants (Chapter 9).* {#s1-61}

**Position Limit**: A regulatory cap on the maximum position size that any one person or entity may hold in a futures or swaps contract. *Federal limits set under 17 CFR Part 150; exchange-set limits under Part 150.9 (Chapter 18).* {#s1-62}

### R {#s1-63}

**Retail Commodity Transaction**: A leveraged, margined, or financed transaction in a commodity with a non-ECP that does not result in delivery within 28 days. *Prohibited off-exchange under CEA § 2(e) — a primary enforcement theory against DeFi derivatives protocols.* {#s1-64}

### S {#s1-65}

**Schedule (ISDA)**: The document that customizes the standard ISDA Master Agreement for a specific counterparty relationship through elections, modifications, and additional provisions in Parts 1-5. *Where the real business terms live — the most important document to review (Chapter 12).* {#s1-66}

**SDR (Swap Data Repository)**: An entity registered with the CFTC to collect, maintain, and make available swap transaction data. *Required recipients of swap data reports under CEA § 21 and 17 CFR Part 49 (Chapter 6).* {#s1-67}

**SEF (Swap Execution Facility)**: A trading platform registered with the CFTC for the execution of swaps, subject to Core Principles under CEA § 5h and 17 CFR Part 37. *DeFi protocols may meet the SEF definition if they facilitate multi-party swap execution (Chapter 10).* {#s1-68}

**Security-Based Swap**: A swap based on a single security, a loan, or a narrow-based security index. *Regulated by the SEC, not the CFTC. The SEC/CFTC jurisdictional split is determined by the underlying reference (Chapter 1).* {#s1-69}

**Spoofing**: Bidding or offering with the intent to cancel before execution, in order to create a false impression of market demand. *Prohibited under CEA § 4c(a)(5) and CFTC Rule 180.2 (Chapter 17).* {#s1-70}

**Substituted Compliance**: A framework allowing compliance with a foreign jurisdiction's regulations to satisfy US CFTC requirements, where the foreign regime is deemed "comparable and comprehensive." *Key to cross-border derivatives regulation (Chapter 7).* {#s1-71}

**Swap**: As defined in CEA § 1a(47), a broad category of derivatives including interest rate swaps, credit default swaps, commodity swaps, equity swaps, and total return swaps. *The definition intentionally captures a wide range of OTC derivative instruments.* {#s1-72}

**Swap Dealer (SD)**: An entity that holds itself out as a dealer in swaps, makes a market in swaps, regularly enters into swaps as an ordinary course of business, or engages in activity causing it to be commonly known as a dealer. *Defined in CEA § 1a(49); subject to comprehensive regulation under CFTC Part 23 (Chapter 5).* {#s1-73}

**Synthetic Asset**: A DeFi token or position whose value tracks an external reference asset (stock, commodity, index) without the holder owning the underlying asset. *Classified as swaps under CEA § 1a(47) because value is derived from an underlying reference (Chapter 9).* {#s1-74}

### T {#s1-75}

**Tranching**: The division of a pool of assets or cash flows into different risk layers (senior, mezzanine, junior/equity) with different risk-return profiles. *Used in structured products both in TradFi (CDOs) and DeFi (yield vaults) (Chapter 15).* {#s1-76}

### U {#s1-77}

**UPI (Unique Product Identifier)**: A standardized code that uniquely identifies the product type in a swap transaction. *Required for swap data reporting alongside LEI (counterparty identifier).* {#s1-78}

### V {#s1-79}

**Variation Margin (VM)**: Collateral exchanged daily (or more frequently) to reflect the current mark-to-market value of outstanding derivatives positions. *Mandatory exchange required under post-crisis margin rules for both cleared and uncleared swaps (Chapter 13).* {#s1-80}

**Volcker Rule**: The prohibition on proprietary trading by banking entities, implemented under Section 619 of Dodd-Frank and codified in CFTC Part 75 (among other regulators' rules). *Includes exemptions for market-making and hedging.* {#s1-81}

### W {#s1-82}

**Wash Trading**: Executing transactions where there is no genuine change in beneficial ownership, creating a false appearance of trading activity. *Prohibited under CEA § 4c(a); prevalent concern in DeFi markets due to pseudonymous participation (Chapter 17).* {#s1-83}

**Whistleblower Program (CFTC)**: A program established under Dodd-Frank § 748 that awards 10-30% of monetary sanctions exceeding $1 million to individuals who provide original information leading to successful enforcement. *Rules at 17 CFR Part 165 (Chapter 19).* {#s1-84}

## CFTC Rule Reference & Citation Guide {#cftc-rule-reference-and-citation-guide}

A quick-reference guide to the CFTC rules most relevant to DeFi derivatives practice, organized by Part number within Title 17 of the Code of Federal Regulations (CFR). {#s2-1}

### Rule Reference Table {#s2-2}

| Rule Part | Title | Key Provisions | Book Chapter Reference | Primary Source |
|-----------|-------|---------------|----------------------|----------------|
| **Part 1** | General Regulations | Definitions (§ 1.3), customer protection (§ 1.20-1.30), margin requirements for uncleared swaps (§ 1.73) | Ch 1 (Landscape), Ch 6 (Clearing) | 17 CFR Part 1 |
| **Part 3** | Registration | Registration requirements for intermediaries, associated persons, floor brokers/traders | Ch 5 (Dealers & Participants) | 17 CFR Part 3 |
| **Part 17** | Large Trader Reporting | Reportable position levels, special account reporting, Form 102/40 | Ch 18 (Position Limits) | 17 CFR Part 17 |
| **Part 18** | Reports by Traders | Routine and special calls for trader information, Form 40 | Ch 18 (Position Limits) | 17 CFR Part 18 |
| **Part 23** | Swap Dealers and MSPs | Registration (§ 23.21), business conduct (§ 23.400-23.451), risk management (§ 23.600), capital (§ 23.101), margin for uncleared swaps (§ 23.150-23.161), recordkeeping (§ 23.200-23.205) | Ch 5 (Dealers), Ch 13 (Collateral) | 17 CFR Part 23 |
| **Part 37** | Swap Execution Facilities | Core Principles (§ 37.3), compliance (§ 37.200-37.206), access (§ 37.202), surveillance (§ 37.400-37.406), financial resources (§ 37.1300-37.1307) | Ch 6 (Clearing & Execution), Ch 10 (Protocol as SEF) | 17 CFR Part 37 |
| **Part 39** | Derivatives Clearing Organizations | Core Principles (§ 39.2), risk management (§ 39.13), default procedures (§ 39.16), participant eligibility (§ 39.12), financial resources (§ 39.11) | Ch 6 (Clearing & Execution) | 17 CFR Part 39 |
| **Part 43** | Real-Time Public Reporting | Swap transaction data elements, block trade thresholds, reporting timeframes, public dissemination | Ch 6 (Reporting & SDRs), Ch 16 (Compliance) | 17 CFR Part 43 |
| **Part 45** | Swap Data Recordkeeping and Reporting | Creation data reporting, continuation data, unique swap identifiers (USIs), reporting hierarchy | Ch 6 (Reporting & SDRs), Ch 16 (Compliance) | 17 CFR Part 45 |
| **Part 49** | Swap Data Repositories | SDR registration, data acceptance/validation, access to SDR data, chief compliance officer requirements | Ch 6 (Reporting & SDRs) | 17 CFR Part 49 |
| **Part 50** | Clearing Requirement | Mandatory clearing categories, exemptions, end-user exception (§ 50.50), inter-affiliate exemption (§ 50.52) | Ch 6 (Mandatory Clearing) | 17 CFR Part 50 |
| **Part 75** | Proprietary Trading (Volcker Rule) | Prohibited proprietary trading, covered fund restrictions, market-making exemptions, hedging exemptions | Ch 15 (Structured Products) | 17 CFR Part 75 |
| **Part 150** | Limits on Positions | Federal position limits, enumerated commodities, non-enumerated commodities, aggregation (§ 150.4), exemptions (§ 150.5), exchange-set limits (§ 150.9) | Ch 18 (Position Limits) | 17 CFR Part 150 |
| **Part 165** | Whistleblower Rules | Award eligibility, claim procedures, confidentiality protections, anti-retaliation | Ch 19 (Enforcement) | 17 CFR Part 165 |
| **Part 180** | Prohibition Against Manipulation | Anti-manipulation (§ 180.1 — broad fraud-based prohibition), anti-spoofing (§ 180.2), aiding and abetting | Ch 17 (Anti-Manipulation) | 17 CFR Part 180 |
{#s2-3}

### Citation Format Guide {#s2-4}

When citing CFTC regulatory authorities, use the following formats: {#s2-5}

#### Statutes {#s2-6}

- **Commodity Exchange Act**: CEA § [section] or 7 U.S.C. § [section]
- Example: CEA § 1a(47) or 7 U.S.C. § 1a(47) — definition of "swap"
{#s2-7}

#### Code of Federal Regulations {#s2-8}

- **CFTC Rules**: 17 CFR § [Part].[Section]
- Example: 17 CFR § 23.431 — swap dealer business conduct rules
{#s2-9}

#### Federal Register {#s2-10}

- **Proposed/Final Rules**: [Volume] Fed. Reg. [Page] ([Date])
- Example: 77 Fed. Reg. 30596 (May 23, 2012) — Further Definition of "Swap Dealer"
{#s2-11}

#### Enforcement Actions {#s2-12}

- **Administrative**: In re [Respondent], CFTC Docket No. [Number] ([Year])
- Example: In re bZeroX, LLC, CFTC Docket No. 22-31 (2022)
{#s2-13}

#### No-Action Letters {#s2-14}

- **Staff Letters**: CFTC Letter No. [Number] ([Date])
- Example: CFTC Letter No. 19-17 (July 10, 2019)
{#s2-15}

#### Interpretive Guidance {#s2-16}

- **Staff Advisory**: CFTC Staff Advisory No. [Number] ([Date])
- **Interpretive Letter**: CFTC Interpretive Letter No. [Number] ([Date])
{#s2-17}

### Primary Source Locations {#s2-18}

| Source Type | Location | What You'll Find |
|------------|----------|-----------------|
| **Current CFTC Rules** | [eCFR.gov](https://www.ecfr.gov/current/title-17) | Current text of all CFTC regulations (Title 17 CFR) — the authoritative source for rule text |
| **Commodity Exchange Act** | [uscode.house.gov](https://uscode.house.gov/view.xhtml?path=/prelim@title7/chapter1&edition=prelim) | Full text of the CEA (7 U.S.C. §§ 1-27f) — the foundational statute |
| **Federal Register** | [federalregister.gov](https://www.federalregister.gov) | Proposed rules, final rules, policy statements, and notices — search by agency "CFTC" |
| **CFTC Enforcement** | [cftc.gov/LawRegulation/Enforcement](https://www.cftc.gov/LawRegulation/Enforcement) | Enforcement actions, press releases, orders, complaints — searchable by respondent and topic |
| **CFTC No-Action Letters** | [cftc.gov/LawRegulation/CFTCStaffLetters](https://www.cftc.gov/LawRegulation/CFTCStaffLetters) | Staff no-action letters, interpretive letters, and advisory guidance |
| **LabCFTC** | [cftc.gov/LabCFTC](https://www.cftc.gov/LabCFTC) | Fintech innovation resources, primers on blockchain and AI, engagement guidance |
| **CFTC Technology Advisory Committee** | [cftc.gov/About/CFTCCommittees/TechnologyAdvisory](https://www.cftc.gov/About/CFTCCommittees/TechnologyAdvisory) | Committee reports on technology and regulation, including DeFi and digital assets |
{#s2-19}

## ISDA Documentation Templates & Checklists {#isda-documentation-templates-and-checklists}

A reference guide to the ISDA documentation framework, key publications, and the Schedule negotiation checklist for derivatives practitioners. {#s3-1}

### ISDA Documentation Hierarchy {#s3-2}

```text {#s3-3}
ISDA Architecture
│
├── Master Agreement (2002 or 1992)
│   └── Standard boilerplate: definitions, obligations, events of default,
│       termination events, early termination, close-out netting
│
├── Schedule (to the Master Agreement)
│   └── Part 1: Termination Provisions
│   └── Part 2: Tax Representations
│   └── Part 3: Agreement to Deliver Documents
│   └── Part 4: Miscellaneous
│   └── Part 5: Other Provisions (custom terms)
│
├── Credit Support Annex (CSA)
│   └── English Law CSA (title transfer) or NY Law CSA (security interest)
│   └── Eligible collateral, thresholds, minimum transfer amounts
│   └── Variation margin terms, haircuts, valuation timing
│
├── Confirmations
│   └── Transaction-specific terms for each trade
│   └── Reference to applicable Definitions booklet
│   └── Notional, dates, rates, payment terms
│
└── Definitions Booklets
    └── 2006 ISDA Definitions (legacy interest rate, FX, commodity)
    └── 2021 ISDA Interest Rate Definitions (current standard)
    └── Credit Derivatives Definitions (2003, 2014 supplements)
    └── Equity Derivatives Definitions (2002, 2011 supplement)
    └── Commodity Definitions (2005)
```

### Key ISDA Publications {#s3-4}

| Document | Purpose | Key Sections | AI Analysis Approach |
|----------|---------|-------------|---------------------|
| **2002 ISDA Master Agreement** | Standard terms governing all transactions between two counterparties | Events of Default (§ 5(a)), Termination Events (§ 5(b)), Early Termination (§ 6), Close-Out Netting (§ 6(e)) | Parse as reference document; focus AI analysis on how the Schedule modifies standard terms |
| **2016 ISDA Credit Support Annex (VM)** | Variation margin terms compliant with post-crisis margin rules | Eligible collateral, thresholds, minimum transfer amounts, valuation agent, timing | Extract all numeric parameters into structured table; compare against regulatory minimums |
| **2006 ISDA Definitions** | Standardized definitions for floating rate, FX, and commodity terms | Business Day Conventions, Day Count Fractions, Rate Sources, Disruption Events | Use as lookup reference; AI retrieves specific definitions when parsing Confirmations |
| **2021 ISDA Interest Rate Definitions** | Updated definitions replacing LIBOR-era terms with risk-free rates | Floating Rate Options (SOFR, SONIA, etc.), Compounding/Averaging mechanics, Fallback provisions | Critical for transition analysis; AI compares legacy and updated definitions |
| **ISDA Common Domain Model (CDM)** | Machine-readable representation of derivatives trade lifecycle | Trade execution, confirmation, clearing, settlement, lifecycle events | Direct integration with AI systems; CDM objects serve as structured input for analysis agents |
{#s3-5}

### ISDA Schedule Negotiation Checklist {#s3-6}

The 30 most critical provisions to review and negotiate in any ISDA Schedule: {#s3-7}

| # | Provision | Master Agreement Reference | What to Negotiate | Priority |
|---|-----------|---------------------------|-------------------|----------|
| 1 | Specified Entity | § 14 definition, used in § 5(a)(v), (vi), (vii) | Which affiliates are covered by cross-default and credit events | Critical |
| 2 | Cross-Default threshold | § 5(a)(vi) | Dollar amount that triggers cross-default; whether bilateral or unilateral | Critical |
| 3 | Threshold Amount (for termination) | § 5(a)(vi), § 14 | The minimum amount of indebtedness required to trigger cross-default | Critical |
| 4 | Credit Event Upon Merger | § 5(b)(v) | Whether a merger that materially weakens creditworthiness is a Termination Event | High |
| 5 | Automatic Early Termination | § 6(a) | Whether termination occurs automatically upon default — important for insolvency | Critical |
| 6 | Close-Out Amount calculation | § 6(e) | Method for determining the amount owed upon early termination | Critical |
| 7 | Set-Off | § 6(f) | Whether and how amounts owed across agreements can be netted | High |
| 8 | Transfer/Assignment | § 7 | Restrictions on transferring obligations under the agreement | Medium |
| 9 | Governing Law | § 13 | New York law vs. English law — affects close-out netting enforceability | Critical |
| 10 | Submission to Jurisdiction | § 13(b) | Which courts have jurisdiction over disputes | High |
| 11 | Waiver of Jury Trial | § 13(c) | Whether both parties waive jury trial rights | Medium |
| 12 | Process Agent | § 13(c) | Agent for service of process in the relevant jurisdiction | Medium |
| 13 | Tax representations | Part 2 | Payer/payee tax representations, FATCA compliance | High |
| 14 | Agreement to Deliver Documents | Part 3 | List of required documentation (legal opinions, certified resolutions, annual reports) | Medium |
| 15 | Calculation Agent | Part 4/5 | Who performs calculations — critical for disputes | High |
| 16 | Credit Support Provider | Part 4 | Guarantor or credit support entity, if any | High |
| 17 | Netting applicability | Part 4 | Whether payment netting applies across transaction types | Medium |
| 18 | Absence of Litigation representation | Part 5 | Representation that no material litigation is pending | Medium |
| 19 | Additional Events of Default | Part 5 | Custom default triggers (NAV triggers, AUM triggers, key person events) | High |
| 20 | Additional Termination Events | Part 5 | Custom termination triggers (rating downgrades, change of control) | High |
| 21 | Non-Reliance representation | Part 5 | Each party represents it is not relying on the other for advice | Medium |
| 22 | Recording of conversations | Part 5 | Consent to recording of telephone conversations | Low |
| 23 | ISDA Resolution Stay Protocol | Part 5 | Adherence to protocol that limits close-out rights in resolution scenarios | High |
| 24 | Eligible collateral (CSA) | CSA ¶ 13 | What assets are acceptable as collateral (cash, treasuries, etc.) | Critical |
| 25 | Independent Amount (CSA) | CSA ¶ 13 | Initial margin amount, if any, required from each party | High |
| 26 | Threshold (CSA) | CSA ¶ 13 | Unsecured exposure permitted before collateral is required | Critical |
| 27 | Minimum Transfer Amount (CSA) | CSA ¶ 13 | Smallest collateral movement; too high creates gap risk | High |
| 28 | Valuation Agent (CSA) | CSA ¶ 13 | Who calculates margin calls — usually the secured party | Medium |
| 29 | Valuation Date / Notification Time (CSA) | CSA ¶ 13 | How often margin is recalculated and when calls must be made | High |
| 30 | Haircuts (CSA) | CSA ¶ 13 | Percentage discount applied to non-cash collateral for valuation purposes | High |
{#s3-8}

### Where to Access ISDA Documentation {#s3-9}

| Resource | Access | Notes |
|----------|--------|-------|
| **ISDA.org** | Member access (subscription required for most documents) | Primary source for all ISDA standard documents |
| **ISDA bookstore** | Pay-per-document for non-members | Individual documents can be purchased |
| **Law firm client alerts** | Publicly available | Major law firms publish detailed analyses of ISDA developments |
| **Practical Law (Thomson Reuters)** | Subscription | Practice notes, standard clauses, and negotiation guides |
| **ISDA CDM resources** | Free at cdm.rosetta-technology.io | Open-source CDM specification and documentation |
{#s3-10}

## AI Prompt Library for Derivatives Practice {#ai-prompt-library-for-derivatives-practice}

A master compilation of prompt templates for AI-augmented derivatives practice, organized by practice area. All prompts are designed for use with Claude, GPT-4, and comparable AI models. {#s4-1}

::: note {#s4-2} Version Note
These prompts are optimized for Claude and GPT-4 class models as of 2025. As models improve, prompts may be simplified — but the verification steps remain essential regardless of model capability. Always verify AI-generated legal output before relying on it.
:::

### Usage Guide {#s4-3}

Each prompt template includes:
- **Title**: What the prompt does
- **System prompt**: Context and instructions for the AI model
- **User prompt template**: The query template with placeholders `[in brackets]`
- **Expected output**: What a good response looks like
- **Verification checklist**: What to check before relying on the output
{#s4-4}

Adapt prompts by replacing bracketed placeholders with your specific facts. Add additional context (specific protocols, counterparty details, jurisdictional constraints) to improve output quality. {#s4-5}

### 1. Contract Analysis Prompts {#s4-6}

#### 1.1 ISDA Schedule Extraction {#s4-7}

**System prompt:** {#s4-8}

```text {#s4-9}
You are a derivatives documentation specialist. Parse ISDA Schedules
into structured data. Cite specific Master Agreement sections for
every election. Flag non-standard provisions.
```

**User prompt:** {#s4-10}

```text {#s4-11}
Parse this ISDA Schedule and extract all elections into a table:
Part/Section | MA Provision Modified | Election Made | Party-Specific Details |
Threshold Amounts | Cross-References

Flag provisions deviating from market standard for [counterparty type].
[Paste Schedule text]
```

**Verification:** Compare every extracted threshold amount against source. Verify cross-references point to correct provisions. Check that "non-standard" flags align with actual market practice. {#s4-12}

#### 1.2 CSA Collateral Terms Review {#s4-13}

**System prompt:** {#s4-14}

```text {#s4-15}
You are reviewing a Credit Support Annex. Extract all collateral
parameters and compare against regulatory minimum requirements
under CFTC margin rules (17 CFR § 23.150-23.161).
```

**User prompt:** {#s4-16}

```text {#s4-17}
Extract all collateral terms from this CSA into a structured table:
Parameter | Value (Party A) | Value (Party B) | Regulatory Minimum | Compliant?

Include: eligible collateral, thresholds, minimum transfer amounts,
independent amounts, haircuts, valuation dates, and notification times.
[Paste CSA text]
```

**Verification:** Cross-check regulatory minimums against current 17 CFR Part 23 requirements on eCFR.gov. {#s4-18}

#### 1.3 Confirmation Review {#s4-19}

**System prompt:** {#s4-20}

```text {#s4-21}
You are reviewing a swap trade confirmation against the terms of the
governing ISDA Master Agreement and Schedule. Identify any terms that
conflict with or are not covered by the Master Agreement.
```

**User prompt:** {#s4-22}

```text {#s4-23}
Review this trade confirmation and identify:
1. Economic terms (notional, dates, rates, payment frequency)
2. Which Definitions booklet governs
3. Any terms that modify or override the Master Agreement
4. Calculation Agent designation
5. Any unusual or non-standard provisions
[Paste confirmation text]
```

**Verification:** Verify that the Definitions booklet reference matches the product type. Check that economic terms are internally consistent. {#s4-24}

#### 1.4 Smart Contract Derivatives Classification {#s4-25}

**System prompt:** {#s4-26}

```text {#s4-27}
You are a derivatives regulatory analyst. Analyze smart contract
mechanics and classify each function under CEA definitions. Cite
specific statutory sections. Apply the functional equivalence test.
```

**User prompt:** {#s4-28}

```text {#s4-29}
Analyze this smart contract/protocol and for each core function:
1. Describe the economic mechanic
2. Identify the closest traditional derivative (swap, future, option)
3. Apply the CEA statutory definition element by element
4. Assess whether any exclusion/exemption applies
5. Rate regulatory risk: HIGH / MEDIUM / LOW

Protocol: [name and description]
Key functions: [list smart contract functions or protocol mechanics]
```

**Verification:** Verify every CEA section cited on eCFR.gov. Check that element-by-element analysis addresses all statutory elements, not just favorable ones. {#s4-30}

#### 1.5 Cross-Document Consistency Check {#s4-31}

**System prompt:** {#s4-32}

```text {#s4-33}
You are reviewing a complete ISDA documentation set for internal
consistency. Identify any conflicts between the Master Agreement,
Schedule, CSA, and Confirmations.
```

**User prompt:** {#s4-34}

```text {#s4-35}
Review these documents for consistency:
1. Master Agreement version: [1992/2002]
2. Schedule: [paste or summarize key elections]
3. CSA: [paste or summarize key terms]
4. Confirmation(s): [paste or summarize]

Identify: conflicting provisions, undefined cross-references,
ambiguous election interactions, and missing required elections.
```

**Verification:** Manually check each identified conflict against source documents. {#s4-36}

### 2. Regulatory Research Prompts {#s4-37}

#### 2.1 Proposed Rule Summary {#s4-38}

**System prompt:** {#s4-39}

```text {#s4-40}
You are a CFTC regulatory analyst. Summarize proposed rules with
focus on impact to DeFi derivatives protocols. Cite specific rule
sections. Identify comment period deadlines.
```

**User prompt:** {#s4-41}

```text {#s4-42}
Summarize this proposed CFTC rule:
1. What it requires (top 5 provisions)
2. Who it applies to
3. Compliance deadline
4. Current DeFi compliance status
5. Implementation difficulty
6. Comment letter points to raise
[Paste rule text or cite Federal Register reference]
```

**Verification:** Cross-reference AI's identified provisions against the rule's table of contents. Check comment deadline against Federal Register notice. {#s4-43}

#### 2.2 Enforcement Precedent Research {#s4-44}

**System prompt:** {#s4-45}

```text {#s4-46}
You are researching CFTC enforcement history. Focus on fact patterns
relevant to DeFi protocols. Cite specific docket numbers and orders.
Only cite enforcement actions you are certain exist.
```

**User prompt:** {#s4-47}

```text {#s4-48}
Research CFTC enforcement actions involving [topic/fact pattern].
For each relevant action:
1. Respondent name and docket number
2. Date of filing and resolution
3. Violations alleged (cite CEA/CFTC rule sections)
4. Key factual findings
5. Penalty amount and remedial requirements
6. Relevance to [your specific situation]
```

**Verification:** Verify every enforcement action cited on CFTC.gov/enforcement. Confirm docket numbers, dates, and penalty amounts. {#s4-49}

#### 2.3 Cross-Jurisdictional Comparison {#s4-50}

**System prompt:** {#s4-51}

```text {#s4-52}
You are comparing derivatives regulatory requirements across
jurisdictions. Produce structured comparison tables. Cite specific
regulatory provisions for each jurisdiction.
```

**User prompt:** {#s4-53}

```text {#s4-54}
Compare regulatory requirements for [derivative type]:
- US: [CFTC rule/CEA section]
- [Jurisdiction]: [specific regulation]

Table columns: Requirement | US Rule (cite) | [Jurisdiction] Rule (cite) |
Conflict? | Strictest | Substituted Compliance Available?
```

**Verification:** Verify foreign regulatory citations with local counsel or authoritative secondary sources. {#s4-55}

### 3. Compliance Drafting Prompts {#s4-56}

#### 3.1 Compliance Program Assessment {#s4-57}

**System prompt:** {#s4-58}

```text {#s4-59}
You are assessing a compliance program against CFTC requirements
for [entity type: SD/MSP/DCM/SEF/DCO]. Cite specific regulatory
requirements. Rate compliance for each element.
```

**User prompt:** {#s4-60}

```text {#s4-61}
Assess this compliance program against applicable CFTC requirements:
Entity type: [SD/MSP/SEF/etc.]
Program description: [description]

For each regulatory requirement:
1. Requirement (cite rule)
2. Applicable? (Y/N)
3. Current status: Compliant / Non-compliant / Partial
4. Evidence of compliance
5. Gap identified
6. Remediation steps
7. Priority: Critical / High / Medium / Low
```

**Verification:** Verify that all applicable rules for the entity type are covered. Check eCFR.gov for current rule text. {#s4-62}

#### 3.2 Risk Disclosure Drafting {#s4-63}

**System prompt:** {#s4-64}

```text {#s4-65}
You are drafting risk disclosures for a DeFi derivatives protocol.
Disclosures must be accurate, comprehensive, and compliant with
CFTC risk disclosure requirements.
```

**User prompt:** {#s4-66}

```text {#s4-67}
Draft risk disclosures for [protocol name] covering:
1. Market risk (price volatility, liquidation risk)
2. Smart contract risk (code vulnerabilities, oracle failures)
3. Regulatory risk (CFTC jurisdiction, enforcement risk)
4. Counterparty risk (if applicable)
5. Liquidity risk (slippage, withdrawal delays)

Tone: Clear, direct, written for sophisticated DeFi participants.
Reference applicable CFTC risk disclosure requirements.
```

**Verification:** Have legal counsel review all risk disclosures before publication. Verify CFTC disclosure requirements are current. {#s4-68}

### 4. Enforcement Analysis Prompts {#s4-69}

#### 4.1 Enforcement Order Parsing {#s4-70}

**System prompt:** {#s4-71}

```text {#s4-72}
You are parsing a CFTC enforcement order into structured data.
Extract every factual finding, legal conclusion, and remedial
requirement. Maintain the order's own terminology.
```

**User prompt:** {#s4-73}

```text {#s4-74}
Parse this enforcement order:
1. Respondent(s): name, type, jurisdiction
2. Violations: statutory/regulatory basis for each count
3. Key factual findings: chronological timeline
4. Penalties: amounts, disgorgement, injunctive relief
5. Remedial requirements: what respondent must do
6. Implications: what this means for similarly situated entities
[Paste order text]
```

**Verification:** Read the original order. Confirm penalty amounts and docket numbers. Check whether the order has been modified or appealed since issuance. {#s4-75}

#### 4.2 Exposure Assessment {#s4-76}

**System prompt:** {#s4-77}

```text {#s4-78}
You are assessing a DeFi protocol's regulatory exposure based on
a recent CFTC enforcement action against a similar protocol.
Compare fact patterns element by element.
```

**User prompt:** {#s4-79}

```text {#s4-80}
Compare [your protocol] against [enforcement action]:
1. Fact pattern overlap (which facts match, which differ?)
2. Legal theory applicability (would the same charges apply?)
3. Available defenses (what distinguishes your protocol?)
4. Risk rating: HIGH / MEDIUM / LOW for each violation type
5. Recommended protective measures
```

**Verification:** This is preliminary analysis only. Formal exposure assessments require qualified legal counsel. {#s4-81}

### 5. Agent Management Prompts {#s4-82}

#### 5.1 Document Intake Agent System Prompt {#s4-83}

See Chapter 22 Prompt Template 1 for the complete system prompt. {#s4-84}

#### 5.2 Regulatory Analysis Agent System Prompt {#s4-85}

See Chapter 22 Prompt Template 2 for the complete system prompt. {#s4-86}

#### 5.3 Task Orchestration Prompt {#s4-87}

See Chapter 22 Prompt Template 3 for the routing and orchestration prompt. {#s4-88}

#### 5.4 Citation Verification Prompt {#s4-89}

See Chapter 22 Prompt Template 4 for the verification workflow prompt. {#s4-90}

#### 5.5 Adversarial Reviewer Prompt {#s4-91}

See Chapter 22 Prompt Template 5 for the adversarial review prompt. {#s4-92}

#### 5.6 Quality Scorecard Prompt {#s4-93}

See Chapter 22 Prompt Template 6 for the QA evaluation prompt. {#s4-94}

### 6. DeFi-Specific Analysis Prompts {#s4-95}

#### 6.1 Protocol Regulatory Classification {#s4-96}

See Chapter 22 Prompt Template 7 for the complete classification prompt. {#s4-97}

#### 6.2 Tokenomics Compliance Review {#s4-98}

**System prompt:** {#s4-99}

```text {#s4-100}
You are analyzing a DeFi protocol's token economics for compliance
with CFTC and SEC regulatory frameworks. Focus on whether the token
constitutes a security, commodity, or neither, and whether the
tokenomics create unregistered derivative instruments.
```

**User prompt:** {#s4-101}

```text {#s4-102}
Analyze the tokenomics of [protocol name]:
Token: [name, function, distribution]
Mechanics: [staking, governance, fee sharing, etc.]

Determine:
1. Is the token a security under Howey? (Element-by-element analysis)
2. Is the token a commodity under CEA?
3. Do any token mechanics create derivative instruments (swaps,
   futures, options)?
4. Does the token's fee-sharing mechanism create a security-based
   swap or a swap?
5. Regulatory risk assessment: HIGH / MEDIUM / LOW
```

**Verification:** Token classification is one of the most unsettled areas of crypto regulation. AI analysis is directional at best. Qualified legal counsel is essential for any token with significant value at stake. {#s4-103}

#### 6.3 On-Chain Surveillance Alert Analysis {#s4-104}

**System prompt:** {#s4-105}

```text {#s4-106}
You are analyzing on-chain activity that has been flagged by a
surveillance system. Determine whether the activity raises
regulatory compliance concerns under CFTC rules.
```

**User prompt:** {#s4-107}

```text {#s4-108}
Analyze this flagged on-chain activity:
Activity: [description — large position, wash trading pattern,
front-running, etc.]
Protocol: [where the activity occurred]
Timeframe: [when]
Volume/Amount: [how much]

Assess:
1. Does this activity potentially violate CEA anti-manipulation
   provisions (§ 9(a)(2), § 6(c)(1))?
2. Does it potentially violate CFTC Rule 180.1 or 180.2?
3. What additional information would be needed to determine if a
   violation occurred?
4. Should this be escalated for investigation?
5. Recommended immediate actions
```

**Verification:** On-chain surveillance analysis can raise false positives. Do not file suspicious activity reports or take enforcement-related actions based solely on AI analysis. Human investigation is required. {#s4-109}

#### 6.4 DeFi Protocol Comparison {#s4-110}

**System prompt:** {#s4-111}

```text {#s4-112}
You are comparing DeFi protocols from a regulatory compliance
perspective. Identify which regulatory frameworks apply to each
and the relative enforcement risk.
```

**User prompt:** {#s4-113}

```text {#s4-114}
Compare the following DeFi protocols from a regulatory perspective:
Protocols: [list 2-4 protocols]

Comparison table:
Protocol | Instrument Type | CEA Classification | CFTC Jurisdiction
Basis | Registration Requirement | Enforcement Precedent | Risk Level
```

**Verification:** Verify that enforcement precedent citations are accurate. Protocol mechanics change frequently — confirm current protocol architecture before relying on classification analysis. {#s4-115}

#### 6.5 DAO Governance Liability Assessment {#s4-116}

**System prompt:** {#s4-117}

```text {#s4-118}
You are assessing potential personal liability for DAO governance
participants under CFTC enforcement precedent, specifically the
Ooki DAO line of cases.
```

**User prompt:** {#s4-119}

```text {#s4-120}
Assess governance liability exposure for [DAO name]:
Governance structure: [token voting, multisig, hybrid]
Governance actions: [what token holders vote on]
Protocol type: [what the protocol does]

Analyze:
1. Could the CFTC bring an action against the DAO as an
   unincorporated association?
2. Under Ooki DAO precedent, which governance participants face
   personal liability?
3. Does the DAO's legal wrapper (if any) provide protection?
4. What governance actions create the highest liability risk?
5. Recommended liability mitigation measures
```

**Verification:** DAO liability law is rapidly evolving. The Ooki DAO precedent is a default judgment and may not reflect how courts would rule in contested litigation. Qualified legal counsel is essential for any DAO with material regulatory risk. {#s4-121}

## DeFi Protocol Regulatory Classification Matrix {#defi-protocol-regulatory-classification-matrix}

A comprehensive regulatory classification reference for major DeFi protocol types, designed for quick regulatory assessment and enforcement risk evaluation. {#s5-1}

### Classification Matrix {#s5-2}

| Protocol Type | Examples | Primary Regulatory Classification | CFTC Jurisdiction Basis | SEC Jurisdiction Basis | Key Regulatory Risk | Enforcement Precedent |
|--------------|----------|----------------------------------|------------------------|----------------------|--------------------|-----------------------|
| **DEXs (Spot)** | Uniswap, SushiSwap, Curve | Not derivatives (spot trading); potential securities exchange if listing security tokens | Limited — spot commodity trading generally outside CFTC jurisdiction; CFTC has anti-fraud authority over spot commodity markets | SEC may assert jurisdiction if tokens traded are securities (Howey test) | Token classification — if any listed token is a security, SEC exchange registration requirements may apply | SEC v. Coinbase (2023) — SEC alleged unregistered exchange; no direct CFTC DEX enforcement for spot |
| **Perpetual Futures** | dYdX, GMX, Hyperliquid | Retail commodity transactions (leveraged); swaps or futures under CEA | CEA § 2(e) — illegal off-exchange retail commodity transactions unless on registered DCM; alternatively, swaps requiring SEF execution | Limited unless token is a security — then security-based swap | Operating unregistered trading platform; offering leveraged derivatives to non-ECPs | CFTC v. Ooki DAO (2022) — unregistered trading, DAO liability; CFTC v. bZeroX (2022); CFTC v. Polymarket (2022) |
| **Options Protocols** | Opyn, Lyra, Hegic, Dopex | Commodity options (if on non-security commodities); security-based swaps (if on securities) | CEA § 4c(b) — commodity options must be traded on registered DCMs | If options are on securities or narrow-based security indices, SEC has jurisdiction | Offering unregistered options; failure to register as DCM | CFTC v. Opyn (2023) — settled, digital asset commodity options offered in violation of CEA |
| **Synthetic Assets** | Synthetix, Mirror (defunct) | Swaps under CEA § 1a(47) — contracts that provide for payment dependent on commodity/asset price | CEA § 1a(47) — synthetic assets that track commodity prices are swaps; CEA § 2(e) applies to retail | If synthetic tracks a security, likely a security-based swap under SEC jurisdiction | Offering unregistered swaps; swap dealer registration; reporting obligations | CFTC v. Mirror Protocol (referenced in CFTC DeFi enforcement wave); Synthetix not yet directly targeted |
| **Prediction Markets** | Polymarket, Augur, Azuro | Event contracts under CEA § 5c(c)(5)(C); potential swaps | CFTC jurisdiction over event contracts; binary options are swaps under CEA § 1a(47) | Limited unless event relates to a security | CFTC prohibited event contracts on certain topics (terrorism, war, activity unlawful in any state); offering without DCM registration | CFTC v. Polymarket (2022) — settled $1.4M for unregistered binary options |
| **Lending/Borrowing** | Aave, Compound, MakerDAO | Generally not derivatives — lending is not a swap unless structured with derivative features | Limited direct jurisdiction; CFTC has pursued lending protocols offering leveraged margin trading | SEC may assert jurisdiction if lending involves securities or constitutes an investment contract | If protocol enables leveraged trading through borrowing, CFTC may classify as retail commodity transaction | No direct CFTC enforcement against pure lending; SEC actions against centralized lending (Celsius, BlockFi) |
| **Yield Vaults** | Yearn, Ribbon Finance, Friktion | Potentially pooled investment vehicles; structured products if tranched | If vault strategies involve derivatives (options selling, futures), CFTC jurisdiction over derivative component | SEC may classify vault shares as securities under Howey (pooling of assets with expectation of profit from others' efforts) | Unregistered investment company; unregistered securities offering | No direct enforcement to date; Ribbon's options-based vaults closest to derivatives classification |
| **Structured Products** | Goldfinch, Maple Finance, Centrifuge | Securities (tranched credit products); potentially security-based swaps if credit-linked | Limited unless product references commodity prices or involves commodity-based swaps | High — tranched credit products closely resemble CDOs and structured notes regulated as securities | Unregistered securities offering; failure to register as investment company | SEC enforcement against similar tokenized lending platforms; Goldfinch/Maple under scrutiny |
{#s5-3}

### Decision Tree: Is This DeFi Protocol a Derivatives Platform? {#s5-4}

```text {#s5-5}
START: Does the protocol enable users to take leveraged positions
       on asset prices?
│
├── YES → Does the user take/make delivery of the underlying asset?
│   ├── YES → Likely spot or forward (CEA forward exclusion may apply)
│   │         → Check: Is delivery within 28 days? Is it actual delivery?
│   │         → If no actual delivery: likely retail commodity transaction
│   └── NO  → The protocol is likely offering derivatives
│            → Go to CLASSIFICATION below
│
├── NO → Does the protocol offer positions whose value derives from
│        an underlying asset, index, or event?
│   ├── YES → Go to CLASSIFICATION below
│   └── NO  → Does the protocol pool user funds and deploy them
│             in strategies?
│       ├── YES → Likely pooled investment vehicle
│       │         → SEC jurisdiction probable (Howey test)
│       │         → If strategies involve derivatives, CFTC also
│       └── NO  → Protocol is likely outside derivatives regulation
│                 → But check: CFTC has anti-fraud authority over
│                   spot commodity markets (CEA § 6(c)(1))
│
CLASSIFICATION: What type of derivative?
│
├── Does the user's position involve periodic payments based
│   on a reference price? → SWAP (CEA § 1a(47))
│   → If reference is commodity: CFTC swap
│   → If reference is security: SEC security-based swap
│
├── Does the position have a fixed expiration date and
│   settlement price? → FUTURE (CEA § 1a(27))
│   → Must be traded on registered DCM
│
├── Does the user have the right but not obligation to buy/sell
│   at a specified price? → OPTION (CEA § 4c)
│   → Commodity option: CFTC jurisdiction
│   → Security option: SEC jurisdiction
│
├── Does the position pay out based on whether an event occurs?
│   → EVENT CONTRACT / BINARY OPTION
│   → CFTC jurisdiction (CEA § 5c(c)(5)(C))
│
└── Does the position track an asset price synthetically
    without exchanging the underlying? → SYNTHETIC / SWAP
    → CEA § 1a(47) applies
    → Same classification as swap analysis above
```

### Quick Reference: Regulatory Status by Protocol {#s5-6}

| Protocol | Status | Notes |
|----------|--------|-------|
| **dYdX** | High CFTC risk | Moved to own chain; restricted US access; prior CFTC scrutiny |
| **GMX** | High CFTC risk | Perpetual futures on Arbitrum/Avalanche; no US restrictions in protocol |
| **Hyperliquid** | High CFTC risk | Perpetual futures on own L1; growing volume; US access question |
| **Synthetix** | High CFTC risk | Synthetic assets = swaps under CEA; has implemented access controls |
| **Opyn** | Settled with CFTC (Sept 2023) | $250,000 penalty and cease-and-desist over Squeeth |
| **Polymarket** | Settled with CFTC | Paid $1.4M; subsequently obtained CFTC-regulated exchange status via acquisition |
| **Uniswap** | Lower CFTC risk (spot) | Primarily spot trading; SEC scrutiny for listed tokens |
| **Aave** | Lower risk | Lending/borrowing; not directly derivatives unless used for leverage |
| **MakerDAO** | Lower risk | CDP mechanism has derivative-like features but primarily lending |
| **Ribbon/Friktion** | Moderate risk | Options-based vaults; structured product characteristics |
{#s5-7}

## Enforcement Action Digest (2015–2025) {#enforcement-action-digest-2015-2025}

A chronological digest of CFTC enforcement actions relevant to DeFi and digital asset derivatives. This appendix covers actions from 2015 through 2025 that establish precedent for how the CFTC applies derivatives regulation to digital asset markets. {#s6-1}

### Digital Asset Enforcement Timeline {#s6-2}

#### 2015–2017: Establishing Jurisdiction {#s6-3}

| Date | Respondent | Violation | Penalty | Key Holding | Status | Case Reference |
|------|-----------|-----------|---------|-------------|--------|----------------|
| Sept 2015 | Coinflip, Inc. d/b/a Derivabit | Operating unregistered SEF; offering off-exchange commodity options | Cease and desist | Bitcoin options are commodity options subject to CEA; platforms facilitating Bitcoin options trading must register | Settled | CFTC Docket No. 15-29 |
| June 2016 | Bitfinex (BFXNA Inc.) | Offering illegal off-exchange financed retail commodity transactions in Bitcoin | $75,000 | Offering leveraged/margined/financed Bitcoin trading to non-ECPs violates CEA § 2(e) — must be on registered DCM | Settled | CFTC Docket No. 16-19 |
{#s6-4}

#### 2018–2020: Expanding Digital Asset Enforcement {#s6-5}

| Date | Respondent | Violation | Penalty | Key Holding | Status | Case Reference |
|------|-----------|-----------|---------|-------------|--------|----------------|
| Sept 2018 | 1pool Ltd. (1Broker) | Offering off-exchange leveraged retail commodity transactions in Bitcoin; operating as unregistered FCM | $1 million (parallel DOJ criminal charges) | Bitcoin-based CFDs are swaps; offering to US retail customers without DCM registration violates CEA | Settled (CFTC); DOJ charges filed | CFTC Docket No. 18-23 |
| Oct 2020 | BitMEX (HDR Global Trading Ltd.) | Operating unregistered trading platform; violating KYC/AML requirements | $100 million (combined with FinCEN) | Operating a derivatives platform accessible to US persons requires CFTC registration regardless of where the platform is incorporated | Settled (2021) | CFTC Case No. 20-33 |
{#s6-6}

#### 2021–2022: The DeFi Enforcement Wave {#s6-7}

| Date | Respondent | Violation | Penalty | Key Holding | Status | Case Reference |
|------|-----------|-----------|---------|-------------|--------|----------------|
| Sept 2021 | Tether / Bitfinex | Multiple violations including false statements about USDT reserves; unlawful off-exchange commodity transactions | $42.5 million (Tether) + $1.5 million (Bitfinex) | Stablecoins used in derivatives transactions are within CFTC jurisdiction; false statements about reserves violate CEA | Settled | CFTC Docket No. 22-04 (Tether), 22-05 (Bitfinex) |
| Sept 2022 | bZeroX, LLC and founders Tom Bean & Kyle Kistner | Operating unregistered trading platform; failing to implement KYC | Consent order | Founders of DeFi protocol personally liable; converting to DAO does not eliminate prior liability | Settled | CFTC Docket No. 22-31 |
| Sept 2022 | Ooki DAO (f/k/a bZx DAO) | Operating unregistered trading platform; failing to implement KYC (as DAO successor to bZeroX) | $643,542 | **Landmark**: DAO can be sued as unincorporated association; token holders who voted on governance proposals may face personal liability | Default judgment | CFTC v. Ooki DAO, No. 3:22-cv-05416 (N.D. Cal.) |
{#s6-8}

#### 2022–2023: Expanding Theories {#s6-9}

| Date | Respondent | Violation | Penalty | Key Holding | Status | Case Reference |
|------|-----------|-----------|---------|-------------|--------|----------------|
| Jan 2022 | Blockratize, Inc. d/b/a Polymarket | Offering off-exchange binary options (event contracts) | $1.4 million | Binary options on events are swaps under CEA; offering without DCM registration violates CEA | Settled | CFTC Docket No. 22-09 |
| Sept 2023 | Opyn, Inc. | Offering leveraged/margined retail commodity transactions (oSQTH "Squeeth" tokens, found to be swaps); operating an unregistered SEF; unregistered FCM activity; no customer identification program | $250,000 | Novel DeFi derivative tokens are swaps; minting against collateral is margin; ineffective geo-blocking is no defense | Settled | CFTC Docket No. 23-12 |
| June 2023 | Deridex, Inc. | Offering illegal off-exchange leveraged digital asset commodity transactions | $100,000 | Even small DeFi protocols offering leveraged trading face CFTC enforcement | Settled | CFTC Docket No. 23-13 |
| June 2023 | ZeroEx (0x), Inc. | Operating unregistered trading platform | $200,000 | DEX aggregator/protocol facilitating derivatives trading subject to CFTC registration requirements | Settled | CFTC Docket No. 23-14 |
{#s6-10}

#### 2023–2025: Continued Expansion {#s6-11}

| Date | Respondent | Violation | Penalty | Key Holding | Status | Case Reference |
|------|-----------|-----------|---------|-------------|--------|----------------|
| Sept 2023 | Various digital asset firms | Multiple enforcement actions in "DeFi sweep" | Various | CFTC signals systematic enforcement across DeFi sector, not just one-off actions | Various | Multiple dockets |
| 2024-2025 | Ongoing investigations | Various DeFi protocols under investigation for unregistered derivatives trading | TBD | CFTC continues to expand enforcement scope; focus on larger protocols with significant US user bases | Ongoing | Confidential until filed |
{#s6-12}

### DOJ Parallel Criminal Actions {#s6-13}

| Date | Defendant | Criminal Charges | Outcome | CFTC Parallel |
|------|----------|-----------------|---------|---------------|
| Oct 2020 | Arthur Hayes et al. (BitMEX) | Violating Bank Secrecy Act; operating unregistered money transmitting business | Hayes: guilty plea, 6 months home detention + $10M fine | CFTC v. HDR Global (BitMEX) |
| Oct 2022 | Avraham Eisenberg | Commodities fraud and manipulation (Mango Markets exploit) | Convicted at trial (April 2024); convictions vacated (May 2025) | CFTC v. Eisenberg (2023) — market manipulation |
{#s6-14}

### Enforcement Trend Analysis {#s6-15}

#### Penalty Escalation {#s6-16}

Penalties in digital asset enforcement actions have escalated dramatically:
- **2015-2017**: $0-$75,000 range — warning shots
- **2018-2020**: $1M-$100M range — serious financial consequences
- **2021-2023**: $250K-$42.5M per action — DeFi-specific actions at lower amounts but establishing precedent
- **2024+**: Expected further escalation as precedent is established and protocols grow
{#s6-17}

#### Expanding Jurisdictional Claims {#s6-18}

1. **2015**: Bitcoin is a commodity (Coinflip)
2. **2016**: Leveraged Bitcoin trading = retail commodity transaction (Bitfinex)
3. **2018**: Bitcoin CFDs are swaps (1Broker)
4. **2020**: Offshore incorporation doesn't avoid CFTC jurisdiction (BitMEX)
5. **2022**: DAOs can be sued; token holders face personal liability (Ooki DAO)
6. **2022**: Binary options/event contracts are swaps (Polymarket)
7. **2023**: Novel DeFi derivative tokens are swaps, and their platforms must register (Opyn)
8. **2023**: Systematic "DeFi sweep" signals sector-wide enforcement intent
{#s6-19}

#### Key Trends {#s6-20}

- **Entity type is irrelevant**: LLC, DAO, offshore corporation — all face enforcement
- **Size doesn't matter**: Both large platforms (BitMEX) and small protocols (Deridex) are targeted
- **Settlements are the norm**: Most cases settle; litigated defenses remain untested
- **Criminal exposure is real**: DOJ has shown willingness to bring criminal charges alongside CFTC civil actions
- **US access is the trigger**: Protocols that restrict US access face lower (but not zero) enforcement risk
{#s6-21}

### How to Track New Actions {#s6-22}

| Resource | What to Monitor | Frequency |
|----------|----------------|-----------|
| **CFTC.gov/PressRoom** | Press releases for new enforcement actions | Daily |
| **CFTC.gov/LawRegulation/Enforcement** | Full enforcement orders and complaints | Weekly |
| **Federal court filings (PACER)** | Civil complaints filed by CFTC in federal court | Weekly |
| **DOJ press releases** | Parallel criminal actions in digital asset cases | Weekly |
| **Law firm client alerts** | Analysis of new enforcement actions | As published |
| **AI monitoring agent** | Automated surveillance of all above sources (see Chapter 21) | Continuous |
{#s6-23}

## Recommended Reading & Resources {#recommended-reading-and-resources}

Curated resources for continued learning across derivatives law, CFTC practice, DeFi regulation, AI in legal practice, and ISDA documentation. Resources are organized by topic and rated by difficulty level. {#s7-1}

### Derivatives Law Fundamentals {#s7-2}

| Title | Author | Why It Matters | Level |
|-------|--------|---------------|-------|
| *Regulation of the Derivatives Markets* | Philip McBride Johnson & Thomas Lee Hazen | The treatise on US derivatives regulation; comprehensive coverage of CEA, CFTC rules, and case law | Advanced |
| *The Law of Securities Regulation* (derivatives chapters) | Thomas Lee Hazen | Covers the SEC/CFTC jurisdictional divide and security-based swaps | Intermediate |
| *Derivatives Law and Regulation* | Gary E. Kalbaugh | Accessible law school casebook covering core derivatives regulation concepts with problem sets | Intermediate |
| *Financial Derivatives: Pricing and Risk Management* | Robert Kolb & James Overdahl | Economic foundations of derivatives — essential for understanding what the law regulates | Intro |
| *Options, Futures, and Other Derivatives* | John C. Hull | The definitive textbook on derivatives pricing and mechanics; essential background for regulatory analysis | Intro-Intermediate |
{#s7-3}

### CFTC-Specific Practice {#s7-4}

| Title | Author | Why It Matters | Level |
|-------|--------|---------------|-------|
| *CFTC Annual Reports* | CFTC | Annual overview of enforcement priorities, rulemaking activity, and market developments; free at CFTC.gov | Intro |
| *CFTC Staff Letters and Guidance* | CFTC Staff | No-action letters and interpretive guidance that provide practical insight into how the CFTC applies its rules | Intermediate |
| *Dodd-Frank Wall Street Reform: Title VII — OTC Derivatives* | Congressional Research Service | Clear, non-partisan explanation of Dodd-Frank's derivatives reforms | Intro |
| *"Swap" Regulation Under the Commodity Exchange Act* | Practical Law (Westlaw) | Practitioner guide to swap classification and regulation with decision trees and checklists | Intermediate |
| *Position Limits for Derivatives* | CFTC Final Rule, 86 Fed. Reg. 3236 (Jan. 14, 2021) | The current position limits framework; essential reading for understanding Part 150 | Advanced |
{#s7-5}

### DeFi Regulation {#s7-6}

| Title | Author | Why It Matters | Level |
|-------|--------|---------------|-------|
| *DeFi and the Future of Finance* | Campbell Harvey, Ashwin Ramachandran, Joey Santoro | Foundational overview of DeFi from a finance perspective; good for understanding what regulators are looking at | Intro |
| *"Digital Assets, Distributed Ledger Technology, and the Future of Capital Markets"* | CFTC Technology Advisory Committee Reports | CFTC's own analysis of digital asset regulation; primary source for understanding the regulator's perspective | Intermediate |
| *"Statement on DeFi Risks, Regulations, and Opportunities"* | IOSCO (International Organization of Securities Commissions) | Global regulatory perspective on DeFi risks; influential on US regulatory thinking | Intermediate |
| CFTC v. Ooki DAO — Court Opinion | Judge William Orrick, N.D. Cal. | The single most important court decision on DAO regulatory liability; must-read for DeFi governance | Advanced |
| *"Crypto Assets and Decentralized Finance Through a Financial Stability Lens"* | Financial Stability Board (FSB) | Global standard-setter's analysis of DeFi risks; shapes regulatory approaches worldwide | Intermediate |
| *Mastering Ethereum* | Andreas Antonopoulos & Gavin Wood | Technical foundation for understanding smart contracts and DeFi protocol architecture | Intro-Intermediate |
{#s7-7}

### AI and Legal Practice {#s7-8}

| Title | Author | Why It Matters | Level |
|-------|--------|---------------|-------|
| *"Generative AI and the Legal Profession"* | American Bar Association | ABA guidance on ethical use of AI in legal practice; directly relevant to AI-augmented compliance work | Intro |
| *"Artificial Intelligence and the Practice of Law"* | Various state bar associations (NY, CA, TX) | State-level ethics opinions on AI use in legal work; evolving guidance on disclosure and supervision obligations | Intermediate |
| *Legal Prompt Engineering: Principles and Practices* | Various (emerging field — search for current resources) | Practical guides to prompting AI for legal research and analysis; the field is evolving rapidly | Intro-Intermediate |
| *Re: Mata v. Avianca* (S.D.N.Y. 2023) | Judge P. Kevin Castel | The cautionary tale: attorneys sanctioned for submitting AI-generated briefs with fabricated case citations; essential reading on verification obligations | Intro |
| *Anthropic's Claude Documentation* | Anthropic | Technical documentation for the AI model most suited to legal analysis; understanding model capabilities improves prompt engineering | Intro |
{#s7-9}

### ISDA and Documentation {#s7-10}

| Title | Author | Why It Matters | Level |
|-------|--------|---------------|-------|
| *Mastering the ISDA Master Agreements (1992 and 2002)* | Paul Harding | The standard practitioner guide to ISDA documentation; section-by-section analysis of the Master Agreement | Intermediate |
| *ISDA Master Agreement — Practical Guide* | Practical Law (Westlaw) | Shorter practitioner guide with negotiation checklists and market standard analysis | Intermediate |
| *User's Guide to the 2002 ISDA Master Agreement* | ISDA | ISDA's own guide to its documentation; official interpretation of provisions | Intermediate |
| *ISDA Common Domain Model (CDM) Documentation* | ISDA / Rosetta Technology | Technical specification for machine-readable derivatives documentation; essential for AI integration | Advanced |
{#s7-11}

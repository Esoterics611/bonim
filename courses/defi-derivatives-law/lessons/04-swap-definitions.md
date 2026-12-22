---
id: swap-definitions
course: defi-derivatives-law
n: 4
week: 4
title: Swap Definitions & Classification
locale: en
minutes: 38
status: draft
book: true
sources:
  - defi-derivatives-law/docs/part-2-swap-regulation/README.md
  - defi-derivatives-law/docs/part-2-swap-regulation/chapter-4-swap-definitions/README.md
  - defi-derivatives-law/docs/part-2-swap-regulation/chapter-4-swap-definitions/4.1-statutory-definition.md
  - defi-derivatives-law/docs/part-2-swap-regulation/chapter-4-swap-definitions/4.2-interest-rate-swaps.md
  - defi-derivatives-law/docs/part-2-swap-regulation/chapter-4-swap-definitions/4.3-cds-trs.md
  - defi-derivatives-law/docs/part-2-swap-regulation/chapter-4-swap-definitions/4.4-commodity-swaps.md
  - defi-derivatives-law/docs/part-2-swap-regulation/chapter-4-swap-definitions/4.5-equity-swaps.md
  - defi-derivatives-law/docs/part-2-swap-regulation/chapter-4-swap-definitions/4.6-fx-swaps.md
  - defi-derivatives-law/docs/part-2-swap-regulation/chapter-4-swap-definitions/review-questions.md
---

## Part II Overview {#part-ii-overview}

::: note {#s1-1} What This Part Covers
Part I gave you the map — the agencies, statutes, instruments, and jurisdictional boundaries that define derivatives regulation. Part II takes you into the single most consequential post-2008 regulatory framework in financial history: **Dodd-Frank Title VII's regulation of swaps**.

This is where American derivatives law lives and breathes. Understanding swap definitions, dealer registration, clearing mandates, and cross-border rules is not optional for anyone operating in DeFi derivatives — it is the difference between building a compliant protocol and committing a federal violation.
:::

### Why Swaps Are the Center of Everything {#s1-2}

Swaps represent the largest single category of derivatives by notional value — over **$400 trillion** globally. Interest rate swaps alone account for roughly 80% of that figure. The swap market dwarfs the futures market, the options market, and the structured products market combined. {#s1-3}

Before Dodd-Frank, this enormous market operated with virtually no regulatory oversight. The consequences — AIG, Lehman Brothers, the 2008 global financial crisis — rewrote the rules. Title VII created an entirely new regulatory architecture: swap definitions, dealer registration, mandatory clearing, exchange-style execution, real-time reporting, margin requirements, and business conduct standards. {#s1-4}

For DeFi practitioners, this matters because **most DeFi derivatives are swaps** under the statutory definition whether their creators intended it or not. A perpetual futures contract with funding rate payments is economically a swap. A synthetic asset tracking an external reference price is economically a swap. A lending protocol's variable-rate position with collateral and liquidation mechanics shares structural DNA with a margined swap. {#s1-5}

::: warn {#s1-6} The Classification Trap
The most dangerous mistake in DeFi is building a derivatives protocol and assuming it falls outside regulatory scope because it runs on a blockchain. The CFTC's definition of "swap" is deliberately broad and functionally oriented — it captures instruments by their economic substance, not their technological implementation. Part II teaches you to perform that classification analysis yourself.
:::

### Part Structure {#s1-7}

| Chapter | Focus | Key Skill |
|---------|-------|-----------|
| **4: Swap Definitions & Classification** | What counts as a swap, by type | Classifying any DeFi instrument under the swap taxonomy |
| **5: Swap Dealers & Major Swap Participants** | Who must register and why | Identifying when a protocol triggers registration |
| **6: Clearing, Execution & Reporting** | Mandatory infrastructure | Understanding DeFi equivalents to DCOs, SEFs, SDRs |
| **7: Cross-Border Derivatives Regulation** | International scope | Navigating the jurisdictional nightmare of borderless DeFi |
{#s1-8}

## Chapter 4 Overview {#chapter-4-overview}

::: note {#s2-1} Learning Objectives
After completing this chapter, you will be able to:
- Apply the statutory definition of "swap" under CEA §1a(47) to any financial instrument
- Classify instruments into the swap / security-based swap / mixed swap taxonomy
- Analyze each major swap category: interest rate, credit, commodity, equity, and FX
- Identify the DeFi protocol equivalents for each traditional swap type
- Use AI to perform preliminary swap classification analysis — and know where AI gets it wrong
:::

::: note {#s2-2} Key Terms
- **Swap**: Any agreement, contract, or transaction that is a put, call, cap, floor, collar, or option of any kind — or any agreement commonly known to the trade as a swap (CEA §1a(47))
- **Security-Based Swap**: A swap based on a single security, a loan, or a narrow-based security index (SEC jurisdiction)
- **Mixed Swap**: An instrument with characteristics of both a swap and a security-based swap (joint CFTC/SEC jurisdiction)
- **Notional Amount**: The reference amount used to calculate swap payments; not exchanged between parties
- **Reference Rate**: The floating benchmark used in swap calculations (e.g., SOFR, the secured overnight financing rate that replaced LIBOR)
- **Funding Rate**: In perpetual futures protocols, the periodic payment between longs and shorts that anchors the contract to the spot price — economically analogous to a swap's floating leg payment
:::

### Introduction: Why Classification Is the Core Competency {#s2-3}

If you learn one skill from this entire book, learn this: **how to classify a financial instrument under the swap taxonomy.** {#s2-4}

This is not academic. The classification determines which regulator has jurisdiction (CFTC vs. SEC), which registration requirements apply, which clearing and execution rules govern, and which enforcement actions you risk. A protocol that offers what the CFTC classifies as "swaps" without registration faces the same enforcement machinery that shut down Ooki DAO. {#s2-5}

The difficulty — and the reason derivatives lawyers exist — is that the statutory definition of "swap" is extraordinarily broad. The CFTC and SEC spent **over 600 pages** in their 2012 joint rulemaking just trying to define the term with precision. The definition was deliberately written to be expansive, capturing novel instruments that didn't exist when the statute was drafted. {#s2-6}

For DeFi practitioners, this means most on-chain derivatives are probably swaps. The question is not "is this a swap?" but rather "which type of swap is it, who has jurisdiction, and what exemptions might apply?" {#s2-7}

::: key {#s2-8}
**Key Point**: A perpetual futures protocol with funding rate payments, a synthetic asset protocol tracking external prices, a structured yield product with variable returns — all of these map to recognized swap categories. This chapter teaches you which ones.
:::

::: discuss {#s2-9}
Why did Congress make the definition of "swap" so broad? Consider the history: in 2000, Congress *exempted* OTC derivatives from oversight via the CFMA, and eight years later the global financial system nearly collapsed. In 2010, Congress swung the other direction — defining "swap" broadly enough to capture anything that functions like a derivative, regardless of what the parties call it or how it's structured.
:::

### Section Summary {#s2-10}

- Swap classification determines jurisdiction, registration, clearing, and enforcement risk
- The statutory definition is deliberately broad and functionally oriented
- The CFTC/SEC joint rulemaking (2012) is the authoritative source for classification
- Most DeFi derivatives map to recognized swap categories whether intended or not
{#s2-11}

## 4.1 The Statutory Definition of "Swap" {#4-1-the-statutory-definition-of-swap}

::: note {#s3-1} Learning Objectives
After completing this section, you will be able to:
- Recite the core elements of the CEA §1a(47) swap definition
- Identify what is included in and excluded from the definition
- Explain how the CFTC/SEC joint "Further Definition" rulemaking expanded and clarified the statute
- Analyze why the definition captures most DeFi derivatives by default
:::

### The Statutory Text {#s3-2}

The Commodity Exchange Act §1a(47) defines "swap" with deliberate breadth. The definition includes (in condensed form): {#s3-3}

> Any agreement, contract, or transaction that —
> (i) is a put, call, cap, floor, collar, or similar option of any kind;
> (ii) provides for any purchase, sale, payment, or delivery that is dependent on the occurrence, nonoccurrence, or the extent of an occurrence of an event associated with a potential financial, economic, or commercial consequence;
> (iii) provides on an executory basis for the exchange of one or more payments based on the value or level of one or more rates, commodities, instruments, quantitative measures, or other financial or economic interests {#s3-4}

And the catch-all: {#s3-5}

> (iv) is, or in the future becomes, commonly known to the trade as a "swap" {#s3-6}

That last clause is extraordinary. It is a **forward-looking definition** — capturing not just instruments that exist today, but instruments that the market might create tomorrow. This is the clause that makes the swap definition so relevant to DeFi: novel on-chain instruments that their creators do not call "swaps" may nonetheless meet the definition if they function like swaps. {#s3-7}

### The Exclusions {#s3-8}

Not everything that looks like a derivative is a "swap." The statute explicitly excludes: {#s3-9}

| Excluded Instrument | Statutory Basis | Rationale |
|--------------------|-----------------|-----------| 
| Security futures products | §1a(47)(B)(i) | Regulated under securities law |
| Sales of securities | §1a(47)(B)(ii) | Not derivatives |
| Options on securities (other than security indices) | §1a(47)(B)(iii) | SEC jurisdiction |
| FX swaps and FX forwards (with Treasury determination) | §1a(47)(B)(vi) | Treasury exemption, November 2012 |
| Consumer or commercial transactions | §1a(47)(B)(ii) | Ordinary business |
| Insurance products | §1a(47)(B)(iv) | State insurance regulation |
{#s3-10}

::: warn {#s3-11} Critical Distinction: Insurance vs. CDS
Credit default swaps are economically similar to insurance (one party pays premiums, the other pays if a credit event occurs), but they are legally **not** insurance. The swap definition specifically excludes insurance products, but the CFTC has consistently held that CDS are swaps, not insurance contracts. Why? Because the protection buyer in a CDS need not own the underlying asset or have an "insurable interest." You can buy a CDS on a company you have no relationship with — that's speculation, not insurance. This matters because it means CDS (and their DeFi equivalents) face derivatives regulation, not state insurance regulation.
:::

### The 2012 Joint Rulemaking: 600 Pages of Clarification {#s3-12}

In 2012, the CFTC and SEC jointly published the "Further Definition of 'Swap,' 'Security-Based Swap,' and 'Security-Based Swap Agreement'" — a rulemaking document exceeding 600 pages in the Federal Register (77 Fed. Reg. 48208). {#s3-13}

The key clarifications: {#s3-14}

**Interest rate swaps** are "swaps" under CFTC jurisdiction. This includes fixed-for-floating, basis swaps, overnight index swaps, forward rate agreements, and caps/floors/collars on interest rates. {#s3-15}

**Broad-based equity index swaps** (e.g., swaps on the S&P 500) are "swaps" under CFTC jurisdiction. **Single-name or narrow-based equity swaps** are "security-based swaps" under SEC jurisdiction. {#s3-16}

**Single-name credit default swaps** are "security-based swaps" under SEC jurisdiction. **Broad-based index CDS** (e.g., CDX indices) are "swaps" under CFTC jurisdiction. {#s3-17}

**Commodity swaps** (energy, metals, agricultural) are "swaps" under CFTC jurisdiction. {#s3-18}

**FX instruments** are complex: FX swaps and FX forwards got a Treasury exemption, but FX options, non-deliverable forwards, and currency swaps with principal exchange remain fully regulated swaps. {#s3-19}

::: key {#s3-20}
**Key Point**: The joint rulemaking established that classification depends on the **underlying reference** of the instrument, not its structure. A cap on an interest rate is a swap (CFTC). A cap on a single stock price is a security-based swap (SEC). The economic structure is identical — only the reference changes.
:::

### Application to DeFi {#s3-21}

The swap definition's breadth means most DeFi derivatives fall within it: {#s3-22}

| DeFi Instrument | Statutory Basis for Swap Classification |
|----------------|----------------------------------------|
| Perpetual futures (dYdX, GMX) | Agreement providing payments based on the value of a commodity/asset (§1a(47)(A)(iii)) |
| Synthetic assets (Synthetix) | Agreement providing payments dependent on the price of an underlying (§1a(47)(A)(iii)) |
| Prediction markets (Polymarket) | Agreement dependent on occurrence of an event with economic consequence (§1a(47)(A)(ii)) |
| Interest rate vaults (Pendle, Notional) | Agreement for exchange of payments based on interest rate levels (§1a(47)(A)(iii)) |
| Options vaults (Opyn, Ribbon) | Puts, calls, or options of any kind (§1a(47)(A)(i)) |
{#s3-23}

::: note {#s3-24} AI Practitioner Note
When analyzing whether a DeFi protocol constitutes a "swap," use this prompt structure:

*"Analyze the following DeFi protocol mechanism against CEA §1a(47). The protocol works as follows: [describe mechanism]. For each prong of §1a(47)(A), determine whether the protocol's mechanics satisfy the element. Then check each exclusion in §1a(47)(B) to determine if any exemption applies. Present your analysis as a classification matrix."*

**What to verify:** AI models frequently over-classify instruments as swaps without adequately analyzing the exclusions. Always force the AI to separately analyze each exclusion — especially the forward contract exclusion (actual delivery) and the insurance exclusion — before accepting the classification.
:::

::: note {#s3-25} AI Limitation Warning
AI models are trained on general legal text, not the 600-page 2012 joint rulemaking. When the AI says "this is a swap," it may be directionally correct but based on incomplete analysis. The Further Definition rulemaking contains critical nuances — interpretive guidance on mixed swaps, titling provisions for cross-jurisdictional instruments, and a detailed analysis of the insurance exclusion — that AI models typically do not fully internalize. Use AI for first-pass analysis, then verify against the actual regulatory text.
:::

### Section Summary {#s3-26}

- CEA §1a(47) defines "swap" with extraordinary breadth, including a forward-looking catch-all
- The definition captures puts, calls, options, event contracts, and payment-exchange agreements
- Key exclusions: security futures, FX swaps/forwards (Treasury exemption), insurance, consumer transactions
- The 2012 joint rulemaking (77 Fed. Reg. 48208) is the authoritative classification guide
- Most DeFi derivatives meet the swap definition based on their economic function
{#s3-27}

## 4.2 Interest Rate Swaps: Vanilla to Exotic {#4-2-interest-rate-swaps-vanilla-to-exotic}

::: note {#s4-1} Learning Objectives
After completing this section, you will be able to:
- Explain the mechanics of a plain vanilla interest rate swap including payment calculations
- Distinguish between fixed-for-floating, basis, and overnight index swaps
- Identify DeFi protocol equivalents that create interest-rate-swap-like exposures
- Use AI to model swap cash flows and understand where AI output requires validation
:::

::: note {#s4-2} Key Terms
- **SOFR (Secured Overnight Financing Rate)**: The benchmark replacement for LIBOR, based on overnight Treasury repo transactions; now the dominant USD floating rate reference
- **Notional Amount**: The hypothetical principal on which swap payments are calculated — never exchanged between counterparties
- **Fixed Leg**: The stream of payments calculated at a predetermined fixed rate
- **Floating Leg**: The stream of payments calculated at a variable rate linked to a reference benchmark
- **Day Count Convention**: The method for calculating the fraction of a year for interest accrual (e.g., Actual/360, 30/360)
:::

### The Plain Vanilla Interest Rate Swap {#s4-3}

Interest rate swaps (IRS) are the **dominant derivative instrument in global markets**, representing approximately $400 trillion in notional value — roughly 80% of all OTC derivatives outstanding. The plain vanilla IRS is the foundational instrument that every derivatives professional must understand at a mechanical level. {#s4-4}

#### The Structure {#s4-5}

A plain vanilla IRS involves two counterparties exchanging periodic payments on a specified notional amount for a defined term:
- **Counterparty A (the "fixed payer")** pays a fixed rate (e.g., 4.25%) on the notional
- **Counterparty B (the "floating payer")** pays a floating rate (e.g., SOFR + 50 bps) on the same notional
{#s4-6}

Only the **net difference** is exchanged on each payment date. If the fixed rate obligation exceeds the floating rate obligation, the fixed payer pays the difference to the floating payer — and vice versa. {#s4-7}

::: key {#s4-8} Worked Example
**Terms:** $100 million notional, 5-year term, quarterly payments
- Fixed payer: 4.25% per annum
- Floating payer: 3-month compounded SOFR

**Quarter 1 (assume SOFR averages 4.50%):**
- Fixed payment: $100M × 4.25% × (90/360) = **$1,062,500**
- Floating payment: $100M × 4.50% × (90/360) = **$1,125,000**
- Net: Fixed payer **receives** $62,500 (floating rate > fixed rate)

**Quarter 2 (assume SOFR drops to 3.80%):**
- Fixed payment: $100M × 4.25% × (90/360) = **$1,062,500**
- Floating payment: $100M × 3.80% × (90/360) = **$950,000**
- Net: Fixed payer **pays** $112,500 (fixed rate > floating rate)
:::

#### Why Entities Enter IRS {#s4-9}

The economic purpose of an IRS is to transform interest rate exposure: {#s4-10}

| User | Current Exposure | Desired Exposure | Swap Action |
|------|-----------------|-----------------|-------------|
| Corporate borrower with floating-rate loan | Pays SOFR + spread | Wants fixed costs | Pays fixed, receives floating |
| Bank with fixed-rate mortgage portfolio | Receives fixed | Wants floating to match deposits | Pays fixed, receives floating |
| Insurance company | Receives fixed on bond portfolio | Wants to increase yield pickup | Receives floating, pays fixed |
| Speculator | No existing exposure | Believes rates will rise | Pays fixed, receives floating |
{#s4-11}

#### SOFR: The Post-LIBOR World {#s4-12}

After 2023, LIBOR is dead. The London Interbank Offered Rate, which underpinned hundreds of trillions in derivatives for decades, was retired due to the LIBOR manipulation scandal and the fundamental fragility of a rate based on estimates rather than transactions. Its replacement, **SOFR**, is published by the Federal Reserve Bank of New York and is based on actual overnight Treasury repurchase agreement transactions — making it both more robust and fundamentally different in structure. {#s4-13}

Key differences for swap practitioners: {#s4-14}

| Feature | LIBOR | SOFR |
|---------|-------|------|
| Basis | Bank estimates | Actual transactions |
| Term structure | Built-in (1M, 3M, 6M) | Overnight; term SOFR derived |
| Credit risk component | Yes (bank credit) | No (Treasury collateral) |
| Lookback/lockout needed | No | Yes (rate not known in advance) |
{#s4-15}

### IRS Variants {#s4-16}

**Basis swaps** exchange two floating rates — for example, 1-month SOFR for 3-month SOFR, or SOFR for EURIBOR. These are used to hedge basis risk between different funding rates. {#s4-17}

**Overnight Index Swaps (OIS)** exchange a fixed rate for a compounded overnight rate. Post-LIBOR transition, most "plain vanilla" IRS are effectively OIS referencing compounded SOFR. {#s4-18}

**Amortizing and accreting swaps** have notional amounts that decrease (amortizing) or increase (accreting) over the life of the swap, matching the cash flow profiles of underlying assets like mortgages or construction loans. {#s4-19}

### The DeFi Parallel {#s4-20}

Several DeFi protocols create exposure that is economically equivalent to interest rate swaps: {#s4-21}

| DeFi Protocol | Mechanism | IRS Equivalent |
|--------------|-----------|----------------|
| **Pendle Finance** | Splits yield-bearing tokens into principal tokens (PT) and yield tokens (YT) | Buying a YT = receiving floating, paying fixed (the PT discount) |
| **Notional Finance** | Fixed-rate lending/borrowing via fCash tokens | Lending at fixed rate while funding at variable = paying floating, receiving fixed |
| **Element Finance** | Yield token stripping | PT/YT decomposition mirrors fixed/floating leg separation |
| **Aave/Compound variable rates** | Floating supply/borrow rates | The variable rate exposure itself is the floating leg — hedging it requires a swap |
{#s4-22}

::: warn {#s4-23} The Regulatory Question
If Pendle's yield token (YT) gives the holder the right to receive a floating yield stream in exchange for an upfront fixed payment, is the YT economically a swap? Under CEA §1a(47)(A)(iii) — "provides on an executory basis for the exchange of one or more payments based on the value or level of one or more rates" — the argument is strong. The CFTC has not yet taken action against interest rate DeFi protocols, but the functional equivalence is difficult to deny.
:::

::: note {#s4-24} AI Practitioner Note
IRS cash flow modeling is one of AI's strongest capabilities. Use this prompt:

*"Calculate the quarterly net cash flows for a 3-year interest rate swap with $50 million notional. Fixed rate: 4.10%, Actual/360 day count. Floating rate: compounded SOFR. Use the following SOFR rate path: [Q1: 4.35%, Q2: 4.20%, Q3: 3.95%, Q4: 3.75%, Q5: 3.60%...]. Show each quarter's fixed payment, floating payment, and net exchange. Then calculate the mark-to-market value at the end of Year 1 assuming a flat SOFR curve at 3.80%."*

**What to verify:** AI handles the arithmetic well but frequently uses incorrect day count conventions (applying 30/360 when you specified Actual/360) or forgets compounding for SOFR calculations. Always check the day count fraction in the first payment calculation — if it's wrong there, every number downstream is wrong.
:::

### Section Summary {#s4-25}

- Interest rate swaps represent ~$400 trillion in notional — 80% of all OTC derivatives
- The plain vanilla IRS exchanges fixed payments for floating payments on a notional amount
- SOFR has replaced LIBOR as the dominant USD floating rate benchmark
- IRS variants include basis swaps, OIS, amortizing/accreting structures
- DeFi protocols (Pendle, Notional, Element) create economically equivalent exposures
- The regulatory question of whether DeFi yield-splitting constitutes a "swap" remains open but analytically strong
{#s4-26}

## 4.3 Credit Default Swaps & Total Return Swaps {#4-3-credit-default-swaps-and-total-return-swaps}

::: note {#s5-1} Learning Objectives
After completing this section, you will be able to:
- Explain CDS mechanics including credit events, settlement, and the protection buyer/seller dynamic
- Distinguish CDS from insurance and articulate the legal significance of this distinction
- Describe how total return swaps create synthetic ownership and hidden leverage
- Map CDS and TRS concepts to DeFi credit protocols and leveraged position structures
:::

::: note {#s5-2} Key Terms
- **Credit Event**: A contractually defined occurrence (default, bankruptcy, restructuring) that triggers CDS payment
- **Reference Entity**: The company, sovereign, or obligation whose credit risk is transferred via CDS
- **Protection Buyer**: The CDS counterparty that pays premiums and receives payment upon credit event (analogous to buying insurance)
- **Protection Seller**: The CDS counterparty that collects premiums and pays upon credit event (analogous to writing insurance)
- **Total Return Swap (TRS)**: A swap in which one party pays the total return (appreciation + income) of a reference asset, while the other pays a financing rate
:::

### Credit Default Swaps: Mechanics {#s5-3}

A credit default swap is a bilateral agreement in which one party (the protection buyer) makes periodic payments to another party (the protection seller) in exchange for compensation if a specified credit event occurs with respect to a reference entity. {#s5-4}

#### The Basic Structure {#s5-5}

**Protection Buyer →** pays quarterly premium (e.g., 150 basis points per annum on $10M notional = $37,500/quarter) {#s5-6}

**Protection Seller →** pays the loss amount if a credit event occurs (e.g., if reference entity defaults and recovery is 40%, seller pays $6 million on $10M notional) {#s5-7}

#### Credit Events {#s5-8}

The 2014 ISDA Credit Derivatives Definitions (the standard documentation) define several credit events: {#s5-9}

| Credit Event | Definition | Typical Trigger |
|-------------|-----------|-----------------|
| **Bankruptcy** | Reference entity files for bankruptcy or is declared insolvent | Chapter 11 filing |
| **Failure to Pay** | Reference entity fails to make scheduled payment after grace period | Missed bond coupon |
| **Restructuring** | Debt terms are changed to the detriment of creditors | Maturity extension, coupon reduction |
| **Obligation Acceleration** | Debt becomes due and payable before maturity due to default | Cross-default clause triggered |
| **Repudiation/Moratorium** | Sovereign entity refuses to honor obligations | Government declares debt moratorium |
{#s5-10}

#### Settlement Methods {#s5-11}

**Physical settlement:** Protection buyer delivers the defaulted obligation to the seller and receives par value. This was the original method but created "squeeze" problems when more CDS existed than deliverable bonds. {#s5-12}

**Cash settlement:** Determined via ISDA Credit Event Auction. The auction establishes a final price for the defaulted obligations. Protection seller pays (100% - auction price) × notional. This is now the dominant method. {#s5-13}

::: key {#s5-14} Worked Example — Cash-Settled CDS
- Notional: $10 million
- Reference entity: Company X
- Credit event: Bankruptcy filing
- ISDA auction final price: 35 cents on the dollar (recovery rate = 35%)
- Protection seller pays: (100% - 35%) × $10M = **$6.5 million**
:::

#### The Insurance Distinction {#s5-15}

CDS are economically similar to insurance, but legally they are **not** insurance. This distinction has enormous regulatory consequences: {#s5-16}

| Feature | Insurance | CDS |
|---------|-----------|-----|
| **Insurable interest required** | Yes — must own the asset or face the loss | No — "naked" CDS permitted |
| **Regulated by** | State insurance commissioners | CFTC (broad-based) or SEC (single-name) |
| **Capital requirements** | Insurance reserves | Swap dealer capital rules |
| **Claim payment trigger** | Actual loss experienced | Credit event on reference entity |
| **Multiple policies on same risk** | Prohibited (indemnity principle) | Unlimited (notional can exceed outstanding debt) |
{#s5-17}

::: warn {#s5-18} Why This Matters for DeFi
DeFi credit protocols that allow users to buy "protection" against protocol defaults (e.g., Nexus Mutual for smart contract failures, credit default products on real-world lending pools) sit squarely in this regulatory gray zone. If the product requires an insurable interest and is structured as insurance, it faces state insurance regulation. If it allows naked positions and is structured as a swap, it faces CFTC or SEC regulation. **Either way, it is regulated.** The question is which regime applies.
:::

#### Jurisdictional Classification {#s5-19}

This is a critical classification point: {#s5-20}

| CDS Type | Regulator | Basis |
|----------|-----------|-------|
| Single-name CDS (protection on one company) | **SEC** | Security-based swap |
| Narrow-based index CDS (≤9 reference entities) | **SEC** | Security-based swap |
| Broad-based index CDS (CDX, iTraxx) | **CFTC** | Swap |
| Sovereign CDS | **CFTC** | Swap |
{#s5-21}

### Total Return Swaps: Synthetic Ownership {#s5-22}

A total return swap (TRS) is an agreement in which one party (the "total return receiver") receives the total economic return of a reference asset — price appreciation plus any income (dividends, coupons) — and pays a financing rate (e.g., SOFR + spread) to the other party (the "total return payer"). {#s5-23}

#### The Mechanics {#s5-24}

The TRS receiver has the economic exposure of owning the asset without actually buying it. The TRS payer holds the asset on its balance sheet but has hedged away its economic exposure. {#s5-25}

| Cash Flow | Total Return Receiver | Total Return Payer |
|-----------|-----------------------|--------------------|
| Asset appreciates | Receives appreciation | Pays appreciation |
| Asset depreciates | Pays depreciation | Receives depreciation |
| Dividends/coupons | Receives them | Pays them through |
| Financing cost | Pays SOFR + spread | Receives SOFR + spread |
{#s5-26}

#### Why TRS Enable Hidden Leverage {#s5-27}

Total return swaps are the derivatives world's most powerful tool for **synthetic leverage and position concealment**: {#s5-28}

**Leverage:** The TRS receiver posts margin (typically 10-20% of notional) to gain 100% economic exposure. A $100 million TRS with 15% margin gives $100 million exposure for $15 million in capital — 6.7x leverage. {#s5-29}

**Concealment:** Under pre-2024 rules, TRS positions were not reported as beneficial ownership. A fund could build a massive economic position in a company's stock entirely via TRS without triggering 13D filing requirements. This is exactly what Archegos Capital did (see Case Study at end of chapter). {#s5-30}

**Balance sheet efficiency:** The TRS receiver never holds the asset, keeping it off their balance sheet. The TRS payer holds the asset but reports a hedged position with minimal net exposure. {#s5-31}

::: note {#s5-32} DeFi Parallel: Leveraged Positions via Protocols
DeFi perpetual futures protocols (GMX, dYdX, Hyperliquid) offer economically similar structures to TRS. A trader deposits collateral (margin), takes leveraged long/short exposure to an asset's total return (including funding rate payments that mirror the TRS financing leg), and can unwind the position at any time. The economic profile is nearly identical — the technology is different.

Yield-bearing DeFi positions where a user deposits collateral and receives the total return of an underlying strategy (e.g., Yearn vaults, Aura Finance) also exhibit TRS-like characteristics.
:::

### Section Summary {#s5-33}

- CDS transfer credit risk from protection buyer to seller in exchange for periodic premiums
- CDS are legally not insurance — no insurable interest required, enabling naked CDS positions
- Single-name CDS are security-based swaps (SEC); broad-based index CDS are swaps (CFTC)
- Total return swaps provide synthetic ownership and leverage without holding the asset
- TRS enable position concealment and excessive leverage — the Archegos lesson
- DeFi credit protocols and leveraged perpetuals mirror CDS and TRS economics
{#s5-34}

## 4.4 Commodity Swaps & Energy Derivatives {#4-4-commodity-swaps-and-energy-derivatives}

::: note {#s6-1} Learning Objectives
After completing this section, you will be able to:
- Describe the mechanics of commodity swaps across energy, metals, and agricultural markets
- Explain the physical vs. financial settlement distinction and its regulatory implications
- Identify how commodity swaps interact with position limit rules
- Analyze DeFi commodity-linked products through the commodity swap lens
:::

### Commodity Swap Mechanics {#s6-2}

A commodity swap is an agreement in which one party makes payments based on a fixed commodity price, and the other makes payments based on a floating (market) commodity price, over a defined term. The payments reference a specific quantity of a specific commodity, but typically no physical commodity changes hands — the swap is "financially settled." {#s6-3}

#### The Standard Structure {#s6-4}

**Example:** A crude oil producer wants to lock in $75/barrel for 50,000 barrels/month over the next 12 months. {#s6-5}

- **Producer (fixed receiver):** Receives $75/barrel × 50,000 barrels = $3,750,000/month fixed
- **Bank (floating receiver):** Receives the average WTI settlement price × 50,000 barrels
{#s6-6}

If WTI averages $70 in Month 1, the bank pays the producer $250,000 (the difference). If WTI averages $82 in Month 2, the producer pays the bank $350,000. The producer has effectively locked in $75/barrel regardless of market movements. {#s6-7}

#### Major Commodity Swap Categories {#s6-8}

| Category | Common Products | Reference Prices | Typical Users |
|----------|----------------|-----------------|---------------|
| **Crude oil** | WTI swaps, Brent swaps, crack spread swaps | NYMEX WTI, ICE Brent | Producers, refiners, airlines |
| **Natural gas** | Henry Hub swaps, basis swaps (location spreads) | NYMEX Henry Hub | Utilities, producers, industrials |
| **Power/electricity** | Fixed-for-floating power swaps | Regional hub prices (PJM, ERCOT) | Utilities, generators |
| **Metals** | Gold, silver, copper, aluminum swaps | COMEX, LME settlement | Miners, manufacturers, jewelers |
| **Agricultural** | Corn, wheat, soybean, coffee, sugar swaps | CBOT, ICE settlement | Farmers, food processors |
{#s6-9}

#### Physical vs. Financial Settlement {#s6-10}

This distinction has profound regulatory consequences: {#s6-11}

**Financially settled:** Payments calculated by reference to commodity price, but no physical delivery occurs. These are unambiguously "swaps" under the CEA and subject to full Dodd-Frank regulation. {#s6-12}

**Physically settled:** Commodity is actually delivered. Forward contracts for physical delivery may qualify for the **forward contract exclusion** and escape swap regulation entirely. {#s6-13}

::: warn {#s6-14} The "Actual Delivery" Test — Critical for DeFi
The forward contract exclusion under CEA §1a(47)(B)(ii) excludes from the swap definition "any sale of a nonfinancial commodity or security for deferred shipment or delivery, so long as the transaction is intended to be physically settled."

For digital assets, the CFTC has issued interpretive guidance (CFTC Guidance on Actual Delivery, 2020) defining "actual delivery" of virtual currencies as occurring when the buyer has "full possession and control" — meaning the buyer controls the private keys and can freely use or transfer the asset within 28 days.

This matters because: if a DeFi token transaction constitutes "actual delivery" of a commodity, it may qualify as a forward (exempt) rather than a swap (regulated). But if delivery is delayed, synthetic, or conditional — it's a swap.
:::

#### Position Limits {#s6-15}

Commodity swaps are subject to **federal position limits** (CFTC Part 150), which cap the number of contracts or equivalent swap positions any single entity can hold in specified physical commodity derivatives. This is unique to commodity swaps — interest rate, equity, and FX swaps are not subject to position limits. {#s6-16}

The position limit framework was finalized in 2021 after a decade of rulemaking and applies to 25 core referenced contracts across agricultural, energy, and metals markets. Commodity swap positions must be aggregated with futures positions for limit calculation purposes. {#s6-17}

### The DeFi Parallel {#s6-18}

DeFi protocols that create commodity-linked exposure include: {#s6-19}

| DeFi Product | Mechanism | Commodity Swap Equivalent |
|-------------|-----------|--------------------------|
| Tokenized gold (PAXG, XAUT) | Backed by physical gold in vaults | Physical forward — may qualify for exclusion if actual delivery occurs |
| Synthetic oil tokens | Track oil price via oracles, no physical backing | Financially settled commodity swap — full regulation applies |
| Agricultural prediction contracts | Binary payouts based on crop yields/prices | Event contracts on exempt commodities — CFTC jurisdiction |
| RWA protocols (commodity-backed) | Tokenized claims on commodity inventories | Depends on whether delivery is actual or synthetic |
{#s6-20}

### Section Summary {#s6-21}

- Commodity swaps exchange fixed commodity price payments for floating market price payments
- Financial settlement = unambiguous swap regulation; physical settlement may qualify for forward exclusion
- The "actual delivery" test is critical for digital asset classification (28-day CFTC guidance)
- Commodity swaps uniquely face federal position limits (CFTC Part 150)
- DeFi commodity-linked products range from potentially exempt (backed, deliverable) to clearly regulated (synthetic, no delivery)
{#s6-22}

## 4.5 Equity Swaps & Equity-Linked Derivatives {#4-5-equity-swaps-and-equity-linked-derivatives}

::: note {#s7-1} Learning Objectives
After completing this section, you will be able to:
- Classify equity derivatives by the breadth of their underlying index to determine CFTC vs. SEC jurisdiction
- Explain variance and volatility swaps and their risk management function
- Identify the jurisdictional split that makes equity derivatives the most complex classification challenge
:::

### The Jurisdictional Split {#s7-2}

Equity derivatives are the category where the CFTC/SEC jurisdictional divide is sharpest. The classification depends entirely on the **breadth of the underlying reference**: {#s7-3}

| Underlying Reference | Classification | Regulator | Basis |
|---------------------|---------------|-----------|-------|
| Broad-based equity index (S&P 500, Russell 2000, MSCI World) | **Swap** | CFTC | CEA §1a(47) |
| Single stock (Apple, Tesla, etc.) | **Security-based swap** | SEC | Exchange Act §3(a)(68) |
| Narrow-based equity index (≤9 components, or highly concentrated) | **Security-based swap** | SEC | Exchange Act §3(a)(68)(A)(ii)(I) |
| Mixed (elements of both) | **Mixed swap** | CFTC + SEC jointly | CEA §1a(47)(D) |
{#s7-4}

::: warn {#s7-5} The Narrow-Based Index Test
An index is "narrow-based" if it meets ANY of these criteria:
- Has **9 or fewer** component securities
- Any single component constitutes **more than 30%** of the index weight
- The **five largest components** together exceed 60% of the index weight
- The lowest-weighted components constituting **25% of the index** have an aggregate average daily trading volume of less than $50 million

This test is critical because it determines whether CFTC or SEC rules apply. Getting it wrong means registering with the wrong regulator — or worse, not registering at all.
:::

### Common Equity Swap Structures {#s7-6}

**Equity index swaps:** One party pays the total return of a broad-based equity index, the other pays a financing rate. Used for portfolio hedging, asset allocation, and accessing markets without directly holding securities. {#s7-7}

**Dividend swaps:** One party pays a fixed dividend amount, the other pays the actual dividends realized on a stock or index over the swap term. Used to hedge or speculate on dividend levels. {#s7-8}

**Variance swaps:** One party pays a fixed variance strike, the other pays the realized variance of the underlying over the swap term. Settlement is based on the difference between realized variance and the strike, multiplied by a variance notional. These are pure volatility bets. {#s7-9}

**Volatility swaps:** Similar to variance swaps but settle on realized volatility directly (the square root of variance). Less common due to the convexity adjustment required. {#s7-10}

### The DeFi Dimension {#s7-11}

DeFi "index" tokens that track baskets of crypto assets raise the narrow-based index question directly: {#s7-12}

| DeFi Product | Components | Likely Classification |
|-------------|------------|----------------------|
| DeFi Pulse Index (DPI) | ~15 DeFi governance tokens | Potentially broad-based — CFTC if tokens are "commodities" |
| Token basket with 5 tokens | 5 specific tokens | Narrow-based — SEC if tokens are "securities" |
| Single-token leveraged exposure | 1 token | Security-based swap if token is a security; swap if commodity |
{#s7-13}

The classification hinges on whether the underlying tokens are "securities" or "commodities" — which loops back to the foundational question of Chapter 1. If BTC and ETH are commodities, then swaps referencing them are CFTC swaps. If a specific alt-token is a security, then a single-name swap on it is an SEC security-based swap. {#s7-14}

### Section Summary {#s7-15}

- Equity derivative classification depends on whether the underlying index is broad-based (CFTC) or narrow-based (SEC)
- The narrow-based index test has specific quantitative thresholds (9 components, 30% single weight, etc.)
- Variance and volatility swaps provide pure exposure to market volatility
- DeFi index tokens and leveraged products face the same broad-based vs. narrow-based analysis
- Classification requires first determining whether underlying tokens are securities or commodities
{#s7-16}

## 4.6 FX Swaps, FX Forwards & the Treasury Exemption {#4-6-fx-swaps-fx-forwards-and-the-treasury-exemption}

::: note {#s8-1} Learning Objectives
After completing this section, you will be able to:
- Explain the Treasury Department's determination exempting FX swaps and forwards from most Dodd-Frank requirements
- Distinguish between exempt FX products (swaps, forwards) and fully regulated FX derivatives (options, NDFs)
- Analyze stablecoin swaps and cross-chain bridge transactions through the FX derivatives lens
:::

### The Treasury Determination {#s8-2}

In November 2012, the U.S. Treasury Department exercised its authority under Dodd-Frank §1a(47)(E) to exempt FX swaps and FX forwards from the clearing, exchange trading, and reporting requirements that apply to other swaps. This exemption was highly controversial — many regulators and commentators argued it created a regulatory gap. But it stands. {#s8-3}

#### What Is Exempt vs. What Is Not {#s8-4}

| FX Product | Exempt from Clearing/Trading? | Reporting Required? | Business Conduct Standards? |
|-----------|------------------------------|--------------------|-----------------------------|
| **FX swaps** (exchange of currencies on two dates) | **Yes** — Treasury exemption | Yes (limited) | Yes |
| **FX forwards** (single future exchange of currencies) | **Yes** — Treasury exemption | Yes (limited) | Yes |
| **FX options** | **No** — full swap regulation | Yes | Yes |
| **Non-deliverable forwards (NDFs)** | **No** — full swap regulation, mandatory clearing | Yes | Yes |
| **Currency swaps** (periodic exchange of interest + principal in different currencies) | **No** — full swap regulation | Yes | Yes |
| **Cross-currency basis swaps** | **No** — full swap regulation | Yes | Yes |
{#s8-5}

::: note {#s8-6} Critical Nuance
The Treasury exemption applies only to FX swaps and FX forwards — the simplest FX instruments. The exemption does NOT apply to FX options, NDFs, currency swaps, or any other FX derivative. The rationale was that FX swaps and forwards are short-dated, physically settled, and already supported by a well-functioning settlement infrastructure (CLS Bank). The same rationale does not apply to longer-dated, more complex FX derivatives.
:::

#### What Remains: Even Exempt FX Is Not Unregulated {#s8-7}

Even for exempt FX swaps and forwards, swap dealers must still:
- **Report** the transactions (simplified reporting under Part 43/45)
- Comply with **business conduct standards** (Part 23)
- Maintain **records** of all FX transactions
- Apply **anti-manipulation** provisions (CEA §6(c), §9(a)(2))
{#s8-8}

### NDFs: Fully Regulated and Mandatory Clearing {#s8-9}

Non-deliverable forwards (NDFs) are FX forwards on currencies that cannot be freely delivered due to capital controls (e.g., Chinese yuan, Indian rupee, Brazilian real, Korean won). Because they are financially settled (no actual currency delivery), the Treasury exemption does not apply. {#s8-10}

NDFs in major currency pairs are subject to **mandatory clearing** through registered DCOs. This is significant because NDFs represent a substantial portion of emerging market FX derivatives volume. {#s8-11}

### The DeFi Parallel: Stablecoins, Bridges & FX {#s8-12}

DeFi introduces several instruments that raise FX-related regulatory questions: {#s8-13}

| DeFi Instrument | FX Regulatory Analog | Key Question |
|----------------|---------------------|--------------|
| **Stablecoin swaps** (USDC ↔ USDT ↔ DAI) | Same-currency settlement — arguably not FX | Are different stablecoins different "currencies"? |
| **Cross-chain bridges** (ETH on Ethereum ↔ ETH on Arbitrum) | Not FX — same asset, different chain | More akin to settlement infrastructure than derivatives |
| **USD stablecoin ↔ EUR stablecoin** (e.g., USDC ↔ EURS) | FX swap or forward | If structured as deferred delivery of two currencies, Treasury exemption may apply — but are stablecoins "currencies"? |
| **Synthetic FX exposure** (protocol that tracks EUR/USD via oracles) | Financially settled FX derivative — **no** Treasury exemption | Likely a fully regulated swap; NDF if non-deliverable |
{#s8-14}

::: warn {#s8-15} The Stablecoin-as-Currency Question
The Treasury exemption applies to "foreign exchange swaps" and "foreign exchange forwards" — defined as transactions involving the exchange of two different currencies. Are stablecoins "currencies"? If USDC is treated as a form of U.S. dollar and EURS as a form of Euro, then a USDC/EURS swap might qualify as an FX forward eligible for Treasury exemption. If stablecoins are treated as digital assets (commodities or securities) rather than currencies, the exemption doesn't apply, and the transaction is a commodity swap subject to full Dodd-Frank regulation. This question has no settled answer as of 2025.
:::

::: note {#s8-16} AI Practitioner Note
FX derivative classification is one of the most error-prone areas for AI analysis. Use this verification framework:

1. **Is it FX?** AI often misclassifies commodity-linked tokens as FX instruments
2. **Which FX product?** AI frequently conflates FX swaps (exempt) with currency swaps (not exempt)
3. **Treasury exemption?** AI sometimes applies the exemption to all FX derivatives, not just swaps and forwards
4. **NDF vs. deliverable?** AI may not recognize that capital controls determine NDF classification

Always ask the AI to explicitly state which exemption it is relying on and the statutory basis for that exemption.
:::

### Section Summary {#s8-17}

- The Treasury exemption removes FX swaps and forwards from clearing and exchange trading requirements
- FX options, NDFs, and currency swaps remain fully regulated swaps
- NDFs in major emerging market currencies face mandatory clearing
- DeFi stablecoin swaps, cross-chain bridges, and synthetic FX products present unresolved classification questions
- Whether stablecoins constitute "currencies" for purposes of the Treasury exemption is an open legal question
{#s8-18}

## Review Questions {#review-questions}

::: note {#s9-1} Instructions
These questions test both conceptual understanding and applied analysis. Questions marked with 🤖 are designed to be completed using AI assistance — practice structuring prompts and verifying AI output.
:::

### Conceptual Questions {#s9-2}

::: discuss {#s9-3}
**1.** The CEA §1a(47) definition of "swap" includes the clause "is, or in the future becomes, commonly known to the trade as a swap." Explain why this forward-looking language is particularly significant for DeFi derivatives regulation.
:::

::: discuss {#s9-4}
**2.** Explain why credit default swaps are legally classified as derivatives (swaps) rather than insurance contracts. What specific feature of CDS makes the insurance classification inappropriate?
:::

::: discuss {#s9-5}
**3.** An interest rate swap and a DeFi yield token (like Pendle's YT) both create exposure to variable interest rates. Describe the structural similarities and the key differences. Under what conditions would the YT constitute a "swap" under §1a(47)?
:::

::: discuss {#s9-6}
**4.** The Treasury exemption removes FX swaps and forwards from most Dodd-Frank requirements, but NOT FX options or NDFs. What is the policy rationale for this distinction?
:::

::: discuss {#s9-7}
**5.** Why does the classification of a CDS as "single-name" vs. "broad-based index" determine whether the CFTC or SEC has jurisdiction? What specific legal provision creates this jurisdictional split?
:::

### Applied Analysis {#s9-8}

::: discuss {#s9-9}
**6.** A DeFi protocol allows users to:
- Deposit USDC as collateral
- Take synthetic long or short positions on crude oil prices
- Positions are settled daily based on an oracle feed of WTI prices
- No physical oil is delivered — all settlement is in USDC

Classify this instrument using the swap taxonomy from this chapter. Which specific swap category does it fall under? Which regulator has jurisdiction? Are any exemptions or exclusions potentially applicable?
:::

::: discuss {#s9-10}
**7.** A DAO creates a "DeFi CDS" product that allows users to buy protection against the failure of a specific lending protocol. Protection buyers pay a quarterly premium in USDC; if the lending protocol suffers an exploit resulting in losses exceeding 30%, protection sellers pay out from a collateral pool. Analyze this product under: (a) the swap definition, (b) the insurance exclusion, (c) the single-name vs. broad-based classification for determining CFTC vs. SEC jurisdiction.
:::

::: discuss {#s9-11}
**8.** A cross-chain bridge protocol allows users to swap USDC on Ethereum for EURC (a EUR-denominated stablecoin) on Polygon, with settlement occurring within 15 minutes. Analyze whether this transaction could qualify for the Treasury exemption for FX swaps/forwards. What factors determine the outcome?
:::

### 🤖 AI-Assisted Questions {#s9-12}

::: discuss {#s9-13}
**9.** 🤖 Provide an AI model with the following prompt: *"Classify the following DeFi instruments under the CEA §1a(47) swap taxonomy: (a) a perpetual futures contract on ETH with 8-hour funding rate payments, (b) a tokenized structured credit product with senior and junior tranches backed by real-world loans, (c) a binary option that pays out if Bitcoin exceeds $100,000 by December 31, (d) a protocol that splits staked ETH into a principal token and a yield token."* Evaluate the AI's classification for each instrument. Where does the AI demonstrate strong analysis? Where does it miss critical nuances (e.g., the security-based swap vs. swap distinction, the event contract classification, or the forward contract exclusion)?
:::

::: discuss {#s9-14}
**10.** 🤖 Use AI to generate a complete "Swap Classification Decision Tree" — a flowchart that starts with "Does the instrument involve an agreement for the exchange of payments based on a reference value?" and branches through all major classification questions to arrive at: Swap (CFTC), Security-Based Swap (SEC), Mixed Swap (joint), Exempt/Excluded, or Not a Swap. Verify the decision tree against the classification framework in this chapter. Identify any missing branches or incorrect terminal nodes.

!!! warning "Verification Focus"
    For question 9, pay particular attention to whether the AI correctly identifies: (a) the security-based swap classification for single-name products, (b) the narrow-based index test for basket products, (c) the event contract analysis for prediction market products, and (d) the physical vs. financial settlement distinction for commodity-linked products. These are the four areas where AI classification accuracy is lowest.
:::

::: ship {#ship}
**Review Question 6**

A DeFi protocol allows users to:
- Deposit USDC as collateral
- Take synthetic long or short positions on crude oil prices
- Positions are settled daily based on an oracle feed of WTI prices
- No physical oil is delivered — all settlement is in USDC

Classify this instrument using the swap taxonomy from this chapter. Which specific swap category does it fall under? Which regulator has jurisdiction? Are any exemptions or exclusions potentially applicable?
:::

::: explain
- Explain why credit default swaps are legally classified as derivatives (swaps) rather than insurance contracts. What specific feature of CDS makes the insurance classification inappropriate?
- The Treasury exemption removes FX swaps and forwards from most Dodd-Frank requirements, but NOT FX options or NDFs. What is the policy rationale for this distinction?
:::

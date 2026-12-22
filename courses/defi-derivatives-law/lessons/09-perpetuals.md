---
id: perpetuals
course: defi-derivatives-law
n: 9
week: 9
title: Perpetual Futures, Synthetics & Prediction Markets
locale: en
minutes: 29
status: draft
book: true
sources:
  - defi-derivatives-law/docs/part-3-defi-derivatives/chapter-9-perpetuals-synthetics/README.md
  - defi-derivatives-law/docs/part-3-defi-derivatives/chapter-9-perpetuals-synthetics/9.1-perpetual-futures.md
  - defi-derivatives-law/docs/part-3-defi-derivatives/chapter-9-perpetuals-synthetics/9.2-synthetic-assets.md
  - defi-derivatives-law/docs/part-3-defi-derivatives/chapter-9-perpetuals-synthetics/9.3-prediction-markets.md
  - defi-derivatives-law/docs/part-3-defi-derivatives/chapter-9-perpetuals-synthetics/9.4-options-protocols.md
  - defi-derivatives-law/docs/part-3-defi-derivatives/chapter-9-perpetuals-synthetics/case-study-polymarket.md
  - defi-derivatives-law/docs/part-3-defi-derivatives/chapter-9-perpetuals-synthetics/case-study-dydx.md
  - defi-derivatives-law/docs/part-3-defi-derivatives/chapter-9-perpetuals-synthetics/review-questions.md
---

## Chapter 9 Overview {#chapter-9-overview}

::: note {#s1-1} Learning Objectives
After completing this chapter, you will be able to:

- Analyze the mechanics and regulatory classification of perpetual futures protocols
- Distinguish synthetic assets from the instruments they track and identify the regulatory consequences
- Evaluate prediction markets and event contracts under the CFTC's jurisdiction
- Assess on-chain options protocols against traditional options regulation
- Apply enforcement precedents from Polymarket and dYdX to current protocols
:::

::: note {#s1-2} Key Terms
- **Perpetual Future (Perp)**: A derivative contract that tracks an underlying asset's price with no expiry date, using a funding rate mechanism to maintain price convergence
- **Funding Rate**: A periodic payment between long and short position holders that incentivizes the perpetual's price to converge with the spot price
- **Synthetic Asset**: A token designed to track the price of another asset without holding or delivering that asset
- **Event Contract**: A binary derivative that pays based on whether a specified real-world event occurs
- **Power Perpetual**: A derivative whose payoff tracks a power function of the underlying price (e.g., price-squared), such as Opyn's Squeeth
:::

Chapter 8 established that DeFi protocols performing derivatives functions are subject to derivatives regulation. This chapter examines the four major categories of DeFi derivatives instruments — perpetual futures, synthetic assets, prediction markets, and options — analyzing the specific mechanics, regulatory classification, and enforcement history for each. {#s1-3}

These are not abstract regulatory categories. Perpetual futures generate over $100 billion in daily trading volume across DeFi and centralized crypto exchanges. Prediction markets attracted hundreds of millions in volume during the 2024 U.S. election cycle. The protocols discussed in this chapter are the most used, most visible, and most enforcement-exposed products in DeFi. {#s1-4}

## 9.1 Perpetual Futures: Mechanics & Funding Rates {#9-1-perpetual-futures-mechanics-and-funding-rates}

::: note {#s2-1} Section Objectives
After completing this section, you will be able to:

- Explain how perpetual futures work, including the funding rate mechanism
- Identify why perps dominate crypto derivatives by volume
- Classify perpetual futures under the CEA as futures contracts or swaps
- Analyze specific perp protocols' regulatory exposure
:::

### What Is a Perpetual Future? {#s2-2}

A perpetual future — "perp" — is a derivative contract that tracks the price of an underlying asset (typically BTC, ETH, or another crypto token) with **no expiry date**. Unlike traditional futures contracts that settle on a specified date through delivery or cash settlement, perps can be held indefinitely. The holder maintains a leveraged long or short position that is continuously marked to market. {#s2-3}

The mechanism that makes perps work without expiry is the **funding rate**: a periodic payment (typically every 8 hours) exchanged between long and short position holders. When the perp price trades above the spot price (indicating excess demand from longs), longs pay shorts. When the perp price trades below spot, shorts pay longs. This mechanism creates an economic incentive for the perp price to converge with the spot price — performing the function that delivery and expiry perform in traditional futures. {#s2-4}

Perpetual futures were invented by BitMEX founder Arthur Hayes in 2016. They have since become the dominant derivative instrument in crypto markets. The reason is simple: they combine the leverage and directional exposure of futures with the convenience of never having to roll positions at expiry. For traders, perps are perpetual leveraged bets on price direction. {#s2-5}

### Scale {#s2-6}

Perpetual futures are not a niche product. They represent the majority of all crypto derivatives volume: {#s2-7}

| Protocol | Type | Blockchain | Est. Daily Volume | Leverage | Regulatory Status |
|----------|------|-----------|-------------------|----------|------------------|
| **dYdX** | Order book | dYdX Chain (Cosmos) | $1–3B | Up to 20x | Offshore (Cayman foundation); U.S. users geo-blocked |
| **Hyperliquid** | Order book | Hyperliquid L1 | $5–15B | Up to 50x | No known legal entity; U.S. access unclear |
| **GMX** | Oracle-priced pool | Arbitrum, Avalanche | $200–500M | Up to 100x | No known legal entity; front-end accessible globally |
| **Drift** | Virtual AMM + order book | Solana | $100–300M | Up to 10x | Offshore; U.S. users restricted |
| **Vertex** | Order book + AMM hybrid | Arbitrum | $200–600M | Up to 20x | Cayman entity; U.S. users restricted |
{#s2-8}

::: note {#s2-9} Volume Context
For comparison, the CME — the largest regulated derivatives exchange in the world — processes approximately $4–6 billion in daily crypto derivatives volume (Bitcoin and Ether futures combined). DeFi perpetual futures volume routinely exceeds CME crypto derivatives volume. The unregistered market is larger than the registered market.
:::

### CFTC Classification {#s2-10}

The CFTC's analysis of perpetual futures is straightforward: {#s2-11}

**Are they futures?** A futures contract is an agreement for the purchase or sale of a commodity for future delivery. Perps do not involve delivery, but neither do cash-settled futures, which the CFTC has regulated since the 1980s. A perp is an agreement that provides for payments based on the value of a commodity (BTC, ETH) over time — this is either a futures contract or a swap under CEA §1a(47). {#s2-12}

**Are they swaps?** The CEA's swap definition captures "any agreement, contract, or transaction that provides for any purchase, sale, payment, or delivery that is dependent on the occurrence, nonoccurrence, or the extent of an occurrence of an event or contingency associated with a potential financial, economic, or commercial consequence." A perp's PnL is dependent on price movements — a financial contingency. It also fits §1a(47)(A)(iii): an agreement providing for the exchange of payments based on the value of a commodity. {#s2-13}

**The practical answer:** The CFTC has not formally classified perps as futures versus swaps, but in enforcement actions it has treated leveraged crypto derivatives as instruments within its jurisdiction under both theories. The specific classification matters for which regulatory requirements apply (futures must be traded on a DCM; swaps may be traded on a SEF), but either classification results in registration requirements that no DeFi perp protocol currently meets. {#s2-14}

**Must perps be traded on a registered platform?** Yes. If classified as futures, they must be traded on a DCM under CEA §5(a). If classified as swaps and subject to the clearing mandate and a MAT determination, they must be traded on a SEF or DCM. Either way, operating a platform that facilitates perp trading without registration violates the CEA. {#s2-15}

::: note {#s2-16} AI Practitioner Note
**Analyzing funding rate mechanisms and their regulatory classification:**

*"Analyze the following perpetual futures protocol's funding rate mechanism: [describe mechanism]. Determine: (1) Is the funding rate a separate derivative instrument (a periodic swap between longs and shorts), or is it an integral feature of the perp contract? (2) Does the funding rate mechanism constitute a 'payment based on the value of a commodity' under CEA §1a(47)? (3) How does the funding rate's price convergence function compare to the settlement/delivery function in traditional futures? (4) If the funding rate fails to maintain convergence (e.g., during extreme market conditions), what are the regulatory implications?"*

**What to verify:** AI models often describe funding rates correctly at a mechanical level but miss the regulatory implication that the funding rate itself might constitute a separate swap — a periodic payment between counterparties based on the difference between the perp price and spot price. This is economically identical to a basis swap, which is a regulated instrument.
:::

### Section Summary {#s2-17}

- Perpetual futures are the dominant crypto derivative, with DeFi perp volume exceeding regulated exchange volume
- The funding rate mechanism replaces delivery/expiry as the price convergence mechanism
- Perps are either futures contracts or swaps under the CEA — either classification triggers registration requirements
- No DeFi perp protocol currently meets registration requirements; all are operating in violation of the CEA if they serve U.S. persons
- The funding rate itself may constitute a separate swap instrument
{#s2-18}

## 9.2 Synthetic Assets & Mirror Protocols {#9-2-synthetic-assets-and-mirror-protocols}

::: note {#s3-1} Section Objectives
After completing this section, you will be able to:

- Define synthetic assets and explain their mechanics
- Analyze why the absence of "actual delivery" makes synthetics unambiguously derivatives
- Classify specific synthetic asset protocols by regulatory risk
- Assess the regulatory implications of synthetic asset depegging
:::

### What Are Synthetic Assets? {#s3-2}

A synthetic asset is a token designed to track the price of another asset — a stock, a commodity, a fiat currency, an index — **without holding or delivering the underlying asset**. The holder of a synthetic token has economic exposure to the underlying's price movement without owning the underlying itself. {#s3-3}

The mechanics vary by protocol, but the core structure is consistent: a user deposits collateral (typically crypto), and the protocol mints a synthetic token whose value tracks an external reference price via an oracle. The collateral over-collateralizes the synthetic position to ensure solvency. If the collateral ratio falls below a threshold, the position is liquidated. {#s3-4}

**Synthetix (now SNX):** The pioneer synthetic asset protocol. Users stake SNX tokens as collateral and mint synthetic assets (sUSD, sBTC, sETH, and historically synthetic stocks and commodities). All synth holders share a pooled debt model — when one synth increases in value, the collective debt increases for all stakers. The protocol transitioned away from individual synthetic stock tracking after regulatory pressure. {#s3-5}

**Mirror Protocol (defunct):** Built on Terra, Mirror allowed users to mint and trade "Mirrored Assets" (mAAPL, mTSLA, mGOOG) — synthetic tokens tracking U.S. stock prices. Mirror collapsed with the Terra ecosystem in May 2022. Before its collapse, it represented the most aggressive regulatory boundary push: synthetic versions of SEC-regulated securities, accessible globally without brokerage accounts. {#s3-6}

**UMA (Universal Market Access):** A protocol framework for creating custom synthetic assets using an optimistic oracle. UMA allows anyone to create a synthetic tracking any measurable value — a temperature, an election outcome, a gas price — as long as they can define a price identifier and post collateral. {#s3-7}

### The "Actual Delivery" Analysis {#s3-8}

The CEA's forward contract exclusion exempts from regulation contracts that contemplate "actual delivery" of the underlying commodity. This exclusion is critical for spot crypto transactions — when you buy BTC on an exchange and receive the BTC, that is actual delivery, not a derivative. {#s3-9}

Synthetic assets **by definition do not involve actual delivery**. The entire point is that you get price exposure without receiving the underlying. A synthetic Tesla stock does not deliver Tesla shares. A synthetic gold token does not deliver gold. A synthetic BTC does not deliver BTC. This means synthetic assets cannot claim the forward contract exclusion and are unambiguously within the CEA's definition of swap:
- They are "agreements providing for payments based on the value of a commodity" — §1a(47)(A)(iii)
- They do not involve delivery of the underlying — no forward contract exclusion
- If the underlying is a commodity (BTC, ETH, gold, oil): CFTC jurisdiction as a swap
- If the underlying is a security (AAPL, TSLA): SEC jurisdiction as a security-based swap
- If the underlying is a broad index: CFTC jurisdiction
{#s3-10}

| Synthetic Protocol | Mechanism | Underlying Assets | Regulatory Risk Assessment |
|-------------------|-----------|-------------------|--------------------------|
| **Synthetix** | Pooled debt model, SNX collateral, Chainlink oracles | Crypto, FX, commodities | **High** — synthetic commodities are swaps under CFTC jurisdiction |
| **Mirror Protocol** (defunct) | Individual CDP minting, Terra collateral, Band Protocol oracles | U.S. stocks, crypto | **Extreme** — synthetic stocks are security-based swaps under SEC jurisdiction |
| **UMA** | Custom synthetic creation, optimistic oracle, over-collateralized positions | Anything with a definable price | **Variable** — depends on the underlying; framework enables creation of any derivative |
| **Ethena (USDe)** | Delta-neutral synthetic dollar using staked ETH + short perp positions | USD peg via basis trade | **Moderate** — the underlying strategy involves derivatives (short perps), creating layered regulatory exposure |
{#s3-11}

::: warn {#s3-12} Synthetic Stocks: The Maximum Risk Zone
Mirror Protocol's synthetic stocks represented the highest possible regulatory risk: synthetic versions of SEC-regulated securities, created without any securities registration, sold to anyone globally without brokerage licensing, suitability requirements, or investor protection disclosures. Mirror collapsed before enforcement caught up, but the SEC's charges against Terraform Labs (the parent entity) cited Mirror's synthetic stocks as evidence of unregistered securities activity. Any protocol that launches synthetic versions of regulated securities is operating in the maximum risk zone for both CFTC and SEC enforcement.
:::

### Section Summary {#s3-13}

- Synthetic assets track underlying prices without actual delivery — making them unambiguously derivatives
- The absence of actual delivery eliminates the forward contract exclusion, confirming swap/security-based swap classification
- Regulatory jurisdiction depends on the underlying: commodities → CFTC, securities → SEC, broad indices → CFTC
- Synthetic stocks are the maximum regulatory risk product — triggering both CFTC and SEC jurisdiction
- The synthetic asset sector has contracted under regulatory pressure, with Mirror defunct and Synthetix narrowing its product set
{#s3-14}

## 9.3 Prediction Markets & Event Contracts {#9-3-prediction-markets-and-event-contracts}

::: note {#s4-1} Section Objectives
After completing this section, you will be able to:

- Define event contracts and their regulatory classification under the CEA
- Explain the CFTC's authority over prediction markets and the "gaming" exclusion
- Analyze the Polymarket settlement and Kalshi litigation as defining precedents
- Evaluate the regulatory status of different prediction market categories
:::

### Event Contracts Under the CEA {#s4-2}

An event contract — sometimes called a binary option or prediction market contract — is a derivative that pays a fixed amount (typically $1) if a specified event occurs and $0 if it does not. Users buy "shares" at a price between $0 and $1, reflecting the market's assessed probability of the event occurring. {#s4-3}

Event contracts are derivatives under the CEA. CEA §1a(47)(A)(ii) captures any agreement "that provides for any purchase, sale, payment, or delivery that is dependent on the occurrence, nonoccurrence, or the extent of an occurrence of an event or contingency associated with a potential financial, economic, or commercial consequence." A prediction market contract is precisely this: a payment dependent on the occurrence of an event. {#s4-4}

However, the CEA places special restrictions on event contracts. Dodd-Frank added CEA §5c(c)(5)(C), which authorizes the CFTC to prohibit event contracts that involve "activity unlawful under any Federal or State law," "terrorism," "assassination," or — critically — "gaming." The CFTC can also prohibit contracts that are "contrary to the public interest." {#s4-5}

### The Key Players {#s4-6}

**Kalshi:** A CFTC-registered DCM that lists event contracts on economic, weather, and political events. Kalshi is the only platform that has pursued full CFTC registration for prediction market contracts. In 2023-2024, Kalshi sued the CFTC after the agency blocked its proposed election event contracts, arguing they constituted "gaming." The D.C. Circuit ruled in Kalshi's favor, allowing election contracts to trade on a registered exchange. {#s4-7}

**Polymarket:** An unregistered prediction market operating on Polygon. Polymarket allows users to trade on a wide range of events — elections, geopolitical events, entertainment outcomes, sports — using USDC as collateral. Polymarket settled with the CFTC in 2022 for $1.4 million for offering unregistered event contracts to U.S. persons. It subsequently geo-blocked U.S. users but continued operating for non-U.S. users, experiencing massive volume during the 2024 U.S. election cycle. {#s4-8}

**Augur:** A decentralized prediction market protocol on Ethereum using an optimistic oracle for event resolution. Augur was among the first DeFi prediction markets but never achieved significant volume. Its fully decentralized architecture makes enforcement more difficult but doesn't eliminate the underlying regulatory classification of its contracts. {#s4-9}

### The Regulatory Classification Matrix {#s4-10}

| Market Category | Example Contracts | CFTC Classification | Regulatory Status |
|----------------|-------------------|--------------------|--------------------|
| **Economic indicators** | "Will CPI exceed 3% in December?" | Event contract on economic data — clearly within CFTC jurisdiction | Kalshi lists these as a registered DCM; Polymarket offers them without registration |
| **Weather** | "Will Hurricane season 2025 produce 15+ named storms?" | Event contract on weather event — within CFTC jurisdiction (weather derivatives have traded on CME) | Generally accepted as legitimate hedging/risk transfer instruments |
| **Elections** | "Will [candidate] win the 2024 presidential election?" | Contested — CFTC argued "gaming"; D.C. Circuit sided with Kalshi that election contracts are not gaming | Permitted on registered DCMs after Kalshi ruling; unregistered platforms face enforcement |
| **Entertainment/sports** | "Will [movie] gross $500M?" / "Will [team] win the Super Bowl?" | Most likely "gaming" under §5c(c)(5)(C) — CFTC has broad authority to prohibit | High enforcement risk; sports-related contracts most likely to be classified as gaming |
| **Crypto-specific** | "Will ETH be above $5,000 on December 31?" | Event contract on commodity price — within CFTC jurisdiction | Functionally a binary option on a commodity — CFTC has enforced against unregistered binary options platforms |
{#s4-11}

### The "Gaming" Question {#s4-12}

The CEA's prohibition on event contracts involving "gaming" was central to the CFTC's opposition to Kalshi's election contracts. The CFTC argued that election contracts are a form of political gambling — wagering on an outcome the participant cannot control, with no hedging or price discovery purpose. {#s4-13}

Kalshi argued that election contracts serve legitimate economic functions: businesses hedge regulatory risk, investors hedge policy risk, and the markets provide valuable probability estimates that inform decision-making. The D.C. Circuit agreed with Kalshi, holding that the CFTC had not adequately justified its "gaming" characterization. {#s4-14}

The Kalshi ruling does not resolve the gaming question for all prediction markets. Sports outcomes, entertainment results, and other "pure event" contracts remain vulnerable to the gaming exclusion. The line between "legitimate event contract" and "gambling" will be drawn case by case. {#s4-15}

::: note {#s4-16} The Unresolved Tension
Prediction markets occupy an uncomfortable regulatory space: they are simultaneously derivatives (subject to CFTC regulation) and resemble gambling (subject to state gambling laws). The CFTC has primary jurisdiction as a derivatives regulator, but state attorneys general could independently pursue prediction market operators under state gambling statutes. A prediction market platform could face simultaneous federal derivatives enforcement and state gambling prosecution for the same activity.
:::

### Section Summary {#s4-17}

- Event contracts are derivatives under CEA §1a(47)(A)(ii), with special restrictions under §5c(c)(5)(C)
- The CFTC can prohibit event contracts involving gaming, terrorism, or activity contrary to the public interest
- Kalshi operates as a registered DCM; Polymarket settled with the CFTC in 2022 for $1.4M for operating without registration
- The Kalshi ruling permits election contracts on registered exchanges but does not resolve the gaming question for all event categories
- Prediction markets face overlapping federal derivatives and state gambling jurisdiction
{#s4-18}

## 9.4 Options Protocols: On-Chain Vaults & Structured Products {#9-4-options-protocols-on-chain-vaults-and-structured-product}

::: note {#s5-1} Section Objectives
After completing this section, you will be able to:

- Describe the major on-chain options protocol architectures
- Analyze DeFi Options Vaults (DOVs) as automated options-writing strategies
- Classify power perpetuals (Squeeth) as novel derivative instruments under the CEA
- Evaluate the regulatory status of options protocols
:::

### On-Chain Options Landscape {#s5-2}

Options — the right but not the obligation to buy (call) or sell (put) an underlying asset at a specified price — are among the oldest derivative instruments. Under the CEA, options on commodities are regulated derivatives that must be traded on registered exchanges. CEA §4c(b) makes it unlawful to offer or enter into commodity options except on or subject to the rules of a registered DCM. {#s5-3}

DeFi has created several approaches to on-chain options: {#s5-4}

**Opyn (Squeeth / Crab Strategy):** Opyn's signature innovation is **Squeeth** — a "squared perpetual" that tracks ETH². Unlike a traditional option, Squeeth has no strike price and no expiry. Its payoff is the square of ETH's price movement, funded through a funding rate mechanism similar to perps. This creates a novel derivative instrument: a perpetual convexity exposure. Opyn also offers the "Crab Strategy" vault, which automates a delta-neutral strategy using Squeeth to earn funding rate income. {#s5-5}

**Lyra (now part of Derive):** An options AMM that prices options using a modified Black-Scholes model. Lyra provides on-chain options with traditional strike prices and expiry dates. Market makers provide liquidity, and the protocol dynamically adjusts pricing based on supply, demand, and volatility. {#s5-6}

**Hegic:** An on-chain options protocol where LPs pool capital to collectively write options. Buyers purchase options at algorithmically determined premiums. The pool acts as the collective options writer. {#s5-7}

**Dopex (now Stryke):** Offered options vaults and "Atlantic Options" — options that allow the collateral to be used simultaneously for other DeFi strategies. Created novel option structures not available in TradFi. {#s5-8}

### DeFi Options Vaults (DOVs) {#s5-9}

DeFi Options Vaults automate options-writing strategies. A typical DOV:
1. Users deposit collateral (e.g., ETH)
2. The vault automatically writes covered call options each week
3. Options are auctioned to market makers
4. If the option expires worthless (ETH stays below the strike), depositors earn the premium
5. If the option is exercised (ETH rises above the strike), depositors lose the upside above the strike
{#s5-10}

Ribbon Finance pioneered this model. DOVs are attractive to yield-seeking depositors because they generate consistent premium income in sideways markets. But the regulatory implications are significant: **the vault is an automated options-writing engine that creates regulated derivative instruments.** {#s5-11}

| Options Protocol | Architecture | Strategy | Regulatory Classification |
|-----------------|-------------|----------|--------------------------|
| **Opyn (Squeeth)** | Power perpetual via funding rate | Long/short ETH² convexity | Novel derivative — likely a swap under §1a(47)(A)(iii) (payment based on value of commodity) |
| **Lyra / Derive** | Options AMM with Black-Scholes pricing | Standard puts and calls with strike/expiry | Commodity options under CEA §4c(b) — must be traded on registered DCM |
| **Hegic** | Pooled options writing | Simple put/call purchase | Commodity options under CEA §4c(b) |
| **Ribbon (now Aevo)** | Automated covered call/put vaults | Yield via premium collection | The vault writes commodity options — both the vault operator and vault depositors may be offering unregistered options |
| **Dopex / Stryke** | Options vaults with novel structures | Atlantic Options, SSOV | Commodity options with novel features — same regulatory classification |
{#s5-12}

### The Squeeth Innovation: Power Perpetuals {#s5-13}

Opyn's Squeeth deserves special attention because it represents a genuinely novel derivative structure. A traditional option has a strike price and expiry. A perpetual future has no expiry but is linear in the underlying. Squeeth has no expiry **and** a non-linear (quadratic) payoff. {#s5-14}

The payoff of a long Squeeth position is proportional to ETH² — the square of ETH's percentage price change. This creates embedded convexity: the position gains more from upward price movements than it loses from equivalent downward movements (before funding costs). The funding rate, paid by longs to shorts, compensates for this embedded optionality. {#s5-15}

From a regulatory perspective, Squeeth is unambiguously a derivative — it provides payments based on the value of a commodity (ETH) through a mathematical transformation (squaring). Whether it is classified as a swap, an option, or a novel instrument, it falls within the CEA's jurisdiction. In 2023 the CFTC settled with Opyn over Squeeth itself: it found oSQTH tokens to be swaps and leveraged retail commodity transactions, so the classification question has an agency answer. {#s5-16}

::: warn {#s5-17} The CFTC v. Opyn Precedent
In September 2023, the CFTC settled enforcement actions against Opyn, Inc., Deridex, Inc., and ZeroEx, Inc. for offering illegal off-exchange digital asset derivatives. Opyn was charged over oSQTH (Squeeth): the CFTC found the tokens to be swaps and leveraged retail commodity transactions, and found that Opyn ran an unregistered swap execution facility. The settlement: $250,000 civil penalty and a cease-and-desist order. The CFTC looked at economic substance and did not care that Squeeth fits no traditional instrument type.
:::

### Section Summary {#s5-18}

- On-chain options protocols create commodity options regulated under CEA §4c(b)
- DOVs automate options-writing strategies, making vault depositors collective options writers
- Power perpetuals (Squeeth) are novel derivatives with quadratic payoffs — clearly within CEA jurisdiction
- The CFTC's 2023 enforcement against Opyn treated Squeeth, a novel power perpetual, as a swap
- Every major options protocol operates without the DCM registration required for commodity options trading
{#s5-19}

## Case Study: Polymarket — CFTC Settlement & the Election Markets Debate {#case-study-polymarket-cftc-settlement-and-the-election-marke}

::: note {#s6-1} Case Study Objectives
This case study traces Polymarket's regulatory journey — from CFTC enforcement to becoming the largest prediction market in the world — to illustrate the evolving regulatory landscape for event contracts.
:::

### Phase 1: The CFTC Settlement (2022) {#s6-2}

In January 2022, the CFTC settled charges against Blockratize, Inc. (doing business as **Polymarket**) for offering off-exchange event contracts — binary option contracts on various outcomes — to U.S. retail customers without proper registration. {#s6-3}

**The charges:** Polymarket offered event-based binary options contracts (e.g., "Will [event] occur by [date]?") that settled at $1 if the event occurred and $0 if it did not. These contracts were "swaps" under CEA §1a(47) (agreements dependent on the occurrence of an event with financial consequence) and/or "options" under CEA §4c(b). Polymarket offered them without being registered as a DCM or SEF. {#s6-4}

**The settlement:** Polymarket paid a **$1.4 million civil monetary penalty** and agreed to wind down non-compliant markets. Critically, the settlement required Polymarket to cease offering binary options to U.S. persons. Polymarket implemented geo-blocking for U.S. IP addresses. {#s6-5}

**The founder:** Shayne Coplan, Polymarket's founder, was in his early twenties at the time of the settlement. The CFTC's enforcement was relatively lenient — a monetary penalty and compliance commitment rather than litigation or criminal referral — reflecting the agency's somewhat sympathetic view of prediction markets as potentially useful information tools. {#s6-6}

### Phase 2: The Election Markets Explosion (2024) {#s6-7}

Despite the CFTC settlement, Polymarket did not shut down. It geo-blocked U.S. users and continued operating for non-U.S. users. In 2024, Polymarket experienced explosive growth driven by the U.S. presidential election:
- Open interest in the presidential election market exceeded **$300 million**
- Daily trading volume on election markets peaked at over **$100 million**
- Polymarket's election probability estimates were widely cited by mainstream media, including Bloomberg, the New York Times, and the Wall Street Journal
- Polymarket's prediction accuracy for the 2024 election was widely discussed as superior to traditional polling
{#s6-8}

### Phase 3: The Kalshi Ruling's Impact {#s6-9}

The Kalshi v. CFTC litigation (2023-2024) reshaped the legal landscape for prediction markets. Kalshi, a CFTC-registered DCM, sought to list congressional election control contracts. The CFTC objected, arguing these were "gaming" contracts prohibited under §5c(c)(5)(C). {#s6-10}

In September 2024 the federal district court in D.C. (Judge Jia Cobb) ruled for Kalshi, finding that its congressional control contracts did not involve unlawful activity or gaming as the statute uses those terms. The D.C. Circuit declined to keep the ruling on hold pending appeal, Kalshi listed election contracts before the 2024 election, and in 2025 the CFTC dropped its appeal. The outcome opened the door for registered exchanges to list election contracts. {#s6-11}

### Current Regulatory Status {#s6-12}

Polymarket's position has moved from enforcement target toward registration:
- It settled with the CFTC and agreed to restrict U.S. access
- Its geo-blocking was widely circumvented by U.S. users with VPNs
- The Kalshi ruling legitimized election markets, potentially reducing Polymarket's regulatory risk if it were to seek registration
- In November 2024, French authorities investigated Polymarket's operations as potential unregulated gambling
- In July 2025, after the DOJ and CFTC closed their investigations into U.S. access, Polymarket agreed to acquire QCEX, a CFTC-licensed exchange and clearinghouse, for $112 million to return to the U.S. under registration
{#s6-13}

::: note {#s6-14} The Unresolved Question
Polymarket's success created a paradox: the market proved that prediction markets provide valuable information (accurate probability estimates, efficient price discovery), but it did so through an unregistered platform that violated U.S. law. The question is whether the demonstrated value of prediction markets will lead to a more permissive regulatory framework — or whether the CFTC will intensify enforcement against unregistered platforms, including pursuing users who circumvent geo-blocking.
:::

## Case Study: dYdX — Offshore Migration as Regulatory Strategy {#case-study-dydx-offshore-migration-as-regulatory-strategy}

::: note {#s7-1} Case Study Objectives
This case study examines dYdX's evolution from a U.S.-based Ethereum protocol to an offshore Cosmos app-chain — the most sophisticated regulatory migration strategy in DeFi derivatives history.
:::

### Phase 1: dYdX on Ethereum (2017–2022) {#s7-2}

dYdX launched in 2017 as **dYdX Trading Inc.**, a Delaware corporation founded by Antonio Juliano (a former Coinbase engineer). The protocol operated on Ethereum, offering margin trading and later perpetual futures. It raised significant venture capital from prominent U.S. investors including Andreessen Horowitz and Polychain Capital. {#s7-3}

During this phase, dYdX operated with a relatively conventional corporate structure: a U.S. entity, U.S. investors, U.S.-based employees. The protocol restricted U.S. users from accessing perpetual futures (recognizing the regulatory risk), but the corporate nexus to the U.S. was extensive. {#s7-4}

### Phase 2: The Migration (2022–2023) {#s7-5}

In June 2022, dYdX announced a migration from Ethereum to its own purpose-built blockchain — **dYdX Chain**, built on the Cosmos SDK, which launched in October 2023. The migration was accompanied by a corporate restructuring:
- **dYdX Foundation**, a Swiss non-profit based in Zug (formed in 2021), took on the role of steward of the protocol
- **dYdX Trading Inc.** (the U.S. entity) would develop open-source software rather than operate the exchange
- The dYdX Chain would be operated by a decentralized validator set, not by any single entity
- The DYDX governance token would migrate to the new chain with enhanced governance capabilities
- U.S. users were explicitly blocked from the dYdX Chain front-end
{#s7-6}

The rationale was twofold: technical (Cosmos SDK enabled a purpose-built chain with better performance for an order book exchange) and regulatory (moving the protocol's nexus outside U.S. jurisdiction). {#s7-7}

### Phase 3: The Current Structure {#s7-8}

The current dYdX architecture is designed to minimize regulatory surface: {#s7-9}

| Component | Location/Control | Regulatory Implication |
|-----------|-----------------|----------------------|
| **dYdX Chain** | Cosmos app-chain, decentralized validators | No single operator; validators are distributed globally |
| **dYdX Foundation** | Zug, Switzerland | Non-U.S. entity; not registered with CFTC |
| **dYdX Trading Inc.** | Delaware | U.S. software developer; does not operate the chain |
| **Front-end** | Operated by dYdX Operations subDAO | Geo-blocks U.S. IP addresses |
| **DYDX token** | Governance token on dYdX Chain | Token holders govern protocol parameters; Ooki DAO precedent creates liability risk |
| **Order book** | On-chain, operated by validators | Decentralized execution; no single entity "operates" the exchange |
{#s7-10}

### The Open Questions {#s7-11}

**Does offshore migration actually reduce CFTC exposure?** The CFTC's jurisdiction extends to activities with a "direct and significant connection" to U.S. commerce. If U.S. persons trade on dYdX Chain (bypassing geo-blocking via VPN), the jurisdictional basis arguably persists. However, the CFTC's practical ability to enforce against a Swiss foundation with no U.S. assets is limited. {#s7-12}

**What about the U.S. investors?** dYdX Trading Inc. raised capital from U.S. venture funds. Those investors hold equity in the U.S. entity and/or DYDX tokens. The CFTC's "guarantee conduit" analysis (Chapter 7.1) suggests that U.S. investors with economic interests in the protocol could create jurisdictional hooks. {#s7-13}

**What about the governance token holders?** Under Ooki DAO, governance participants are potentially liable. U.S.-based DYDX holders who participate in governance votes are arguably "U.S. persons" participating in the operation of an unregistered derivatives exchange. This is the most significant unresolved legal risk. {#s7-14}

::: key {#s7-15} Key Takeaway
dYdX represents the most thorough attempt to architect a DeFi derivatives protocol around U.S. regulatory risk. It involved a chain migration, corporate restructuring, geographic separation of the legal entity, and technical geo-blocking. Whether this comprehensive strategy provides sufficient legal protection remains untested — the CFTC has not filed enforcement against dYdX. The absence of enforcement may reflect the strategy's effectiveness, the CFTC's resource constraints, or simply that the agency has not yet prioritized dYdX. It should not be interpreted as regulatory approval.
:::

## Review Questions {#review-questions}

::: discuss {#s8-1}
**1.** Explain the funding rate mechanism in perpetual futures. How does it replace the delivery/expiry function of traditional futures? Could the funding rate itself be classified as a separate swap instrument (a basis swap between perp and spot prices)?
:::

::: discuss {#s8-2}
**2.** Rank the following DeFi derivatives instruments by CFTC enforcement risk from highest to lowest: (a) perpetual futures on ETH, (b) synthetic gold tokens, (c) binary options on election outcomes, (d) covered call options vaults, (e) synthetic Apple stock tokens. Explain your ranking.
:::

::: discuss {#s8-3}
**3.** dYdX processes $1–3 billion in daily perpetual futures volume. The CME processes $4–6 billion in daily crypto derivatives volume. Analyze the systemic risk implications of having an unregistered derivatives market that rivals the regulated market in size. What happens if a major DeFi perp protocol experiences a liquidity crisis?
:::

::: discuss {#s8-4}
**4.** A DeFi protocol launches a synthetic asset that tracks the S&P 500 index. Users deposit USDC as collateral and receive synthetic S&P 500 tokens. The protocol uses Chainlink oracles for pricing. Classify this instrument under the CEA. Is it a CFTC-jurisdiction swap (broad-based index) or an SEC-jurisdiction security-based swap? What additional facts would you need to determine jurisdiction?
:::

::: discuss {#s8-5}
**5.** The Kalshi ruling allowed election contracts on registered DCMs. Does this ruling benefit or harm DeFi prediction markets like Polymarket? Argue both sides.
:::

::: discuss {#s8-6}
**6.** Opyn's Squeeth tracks ETH² — the square of ETH's price. This creates a convexity payoff that is economically similar to a perpetual option. Analyze whether Squeeth is: (a) a swap under §1a(47), (b) a commodity option under §4c(b), or (c) a novel instrument that doesn't fit neatly into existing categories. Does the classification matter for regulatory purposes?
:::

::: discuss {#s8-7}
**7.** Polymarket settled with the CFTC in 2022, geo-blocked U.S. users, and then became the most visible prediction market in the world during the 2024 election. Evaluate the CFTC's enforcement strategy: was the $1.4M settlement effective? What should the CFTC's next move be?
:::

::: discuss {#s8-8}
**8.** DeFi Options Vaults (DOVs) automate covered call writing. When a user deposits ETH into a DOV that writes weekly covered calls: (a) who is the "writer" of the option — the vault depositor, the vault smart contract, or the vault operator? (b) Under CEA §4c(b), who is offering unregistered commodity options? Analyze the liability chain.
:::

::: discuss {#s8-9}
**9.** Using the dYdX case study, design a regulatory migration strategy for a hypothetical DeFi perp protocol currently operating as a U.S. entity. What corporate, technical, and operational changes would you recommend? What residual regulatory risks would remain even after full migration?
:::

::: discuss {#s8-10}
**10.** Flash-forward to 2030: the CFTC has issued clearing determinations for BTC and ETH perpetual futures. All perps must be cleared through registered DCOs and traded on registered DCMs. What happens to the DeFi perp ecosystem? Model two scenarios: (a) DeFi protocols comply by integrating with registered infrastructure, and (b) DeFi protocols refuse to comply and continue operating offshore.
:::

::: ship {#ship}
**Review Question 9**

Using the dYdX case study, design a regulatory migration strategy for a hypothetical DeFi perp protocol currently operating as a U.S. entity. What corporate, technical, and operational changes would you recommend? What residual regulatory risks would remain even after full migration?
:::

::: explain
- Explain the funding rate mechanism in perpetual futures. How does it replace the delivery/expiry function of traditional futures? Could the funding rate itself be classified as a separate swap instrument (a basis swap between perp and spot prices)?
- The Kalshi ruling allowed election contracts on registered DCMs. Does this ruling benefit or harm DeFi prediction markets like Polymarket? Argue both sides.
:::

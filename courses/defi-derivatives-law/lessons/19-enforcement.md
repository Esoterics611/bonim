---
id: enforcement
course: defi-derivatives-law
n: 19
week: 19
title: Enforcement Actions & Case Law
locale: en
minutes: 40
status: draft
book: true
sources:
  - defi-derivatives-law/docs/part-5-compliance-enforcement/chapter-19-enforcement-cases/README.md
  - defi-derivatives-law/docs/part-5-compliance-enforcement/chapter-19-enforcement-cases/19.1-enforcement-powers.md
  - defi-derivatives-law/docs/part-5-compliance-enforcement/chapter-19-enforcement-cases/19.2-landmark-tradfi-cases.md
  - defi-derivatives-law/docs/part-5-compliance-enforcement/chapter-19-enforcement-cases/19.3-defi-enforcement.md
  - defi-derivatives-law/docs/part-5-compliance-enforcement/chapter-19-enforcement-cases/19.4-reading-enforcement-orders.md
  - defi-derivatives-law/docs/part-5-compliance-enforcement/chapter-19-enforcement-cases/case-study-ooki-timeline.md
  - defi-derivatives-law/docs/part-5-compliance-enforcement/chapter-19-enforcement-cases/case-study-opyn.md
  - defi-derivatives-law/docs/part-5-compliance-enforcement/chapter-19-enforcement-cases/review-questions.md
---

## Chapter 19 Overview {#chapter-19-overview}

::: note {#s1-1} Learning Objectives
After completing this chapter, you will be able to:

- Describe the CFTC's enforcement authority, penalty powers, and criminal referral process
- Analyze landmark TradFi enforcement cases and their precedential significance
- Evaluate the growing body of DeFi-specific CFTC enforcement actions
- Read and interpret CFTC enforcement orders to extract actionable legal intelligence
- Apply enforcement pattern analysis to assess regulatory risk for DeFi protocols
:::

::: note {#s1-2} Key Terms
- **Civil Monetary Penalty (CMP)**: Fines imposed by the CFTC in administrative proceedings or federal court actions — up to $190,132 per violation (adjusted annually for inflation)
- **Disgorgement**: A remedy requiring the defendant to surrender ill-gotten gains — calculated as the profit derived from the violation
- **Consent Order**: A settlement agreement where the respondent agrees to findings and remedies without admitting or denying the allegations
- **Default Judgment**: A judgment entered when the defendant fails to appear or respond — the remedy the CFTC obtained against Ooki DAO
- **Whistleblower Award**: Payment of 10-30% of monetary sanctions exceeding $1 million to individuals who provide original information leading to successful enforcement
:::

This is the most practically important chapter in the book. Theory tells you what the law says. Enforcement tells you what the law **does**. {#s1-3}

Every CFTC enforcement order is a data point in a pattern. The violations charged, the penalties imposed, the legal theories advanced, and — critically — the violations that could have been charged but weren't: all of this reveals the CFTC's strategic priorities, resource allocation, and risk tolerance. Reading enforcement orders is not legal archaeology. It's strategic intelligence. {#s1-4}

For DeFi operators, enforcement analysis answers the questions that matter most: What behavior triggers CFTC attention? How do they build a case? What penalties do they impose? How do they treat cooperation vs. resistance? And what does the absence of enforcement in certain areas (MEV, vault operations) tell you about the agency's current priorities? {#s1-5}

This chapter covers the CFTC's enforcement toolkit (Section 19.1), landmark TradFi cases that established the precedents now being applied to DeFi (Section 19.2), the growing catalog of DeFi-specific enforcement actions (Section 19.3), and a practical guide to reading enforcement orders (Section 19.4). Two case studies — Ooki DAO and Opyn — provide detailed chronological analysis of the most consequential DeFi enforcement actions to date. {#s1-6}

The lesson across all of these cases: the CFTC is methodical, patient, and increasingly sophisticated about DeFi. They build precedent incrementally — starting with the clearest violations (unregistered platforms) and expanding outward. If your protocol operates in a space they haven't yet enforced, that's a timeline, not a safe harbor. {#s1-7}

## 19.1 CFTC Enforcement Powers & Process {#19-1-cftc-enforcement-powers-and-process}

::: note {#s2-1} Section Objectives
After completing this section, you will be able to:

- Distinguish between administrative proceedings and federal court actions
- Identify the CFTC's penalty powers including CMPs, disgorgement, restitution, and injunctions
- Explain the criminal referral process to the DOJ
- Describe the whistleblower program and its incentive structure
- Assess how cooperation credit affects enforcement outcomes
:::

### Enforcement Pathways {#s2-2}

The CFTC pursues enforcement through two primary pathways: {#s2-3}

**Administrative proceedings** are conducted before an Administrative Law Judge (ALJ) within the CFTC. The respondent receives a complaint, can contest the charges, and a hearing is held. The ALJ issues an initial decision, which can be appealed to the full Commission and then to a federal appellate court. Administrative proceedings are used for registered entities and individuals, and for cases where the CFTC seeks administrative penalties (fines, trading bans, registration revocations). {#s2-4}

**Civil actions in federal court** are filed by the CFTC's Division of Enforcement in U.S. district court. Federal court actions allow the CFTC to seek broader remedies — including injunctions, asset freezes, and contempt sanctions — and are used for unregistered entities, fraud cases, and situations requiring emergency relief. Most DeFi enforcement actions have been federal court cases, because DeFi protocols are typically unregistered. {#s2-5}

| Pathway | Forum | Burden of Proof | Remedies Available | Typical Use |
|---------|-------|----------------|-------------------|------------|
| Administrative | CFTC Administrative Law Judge | Preponderance of evidence | CMPs, cease and desist, trading bans, registration actions | Registered entities, compliance failures |
| Federal court (civil) | U.S. District Court | Preponderance of evidence | CMPs, disgorgement, restitution, injunctions, asset freezes | Unregistered entities, fraud, manipulation, emergency actions |
| Criminal referral (DOJ) | Federal criminal court | Beyond reasonable doubt | Imprisonment (up to 25 years), criminal fines, forfeiture | Manipulation, fraud, willful violations |
{#s2-6}

### Penalty Powers {#s2-7}

**Civil monetary penalties (CMPs).** The CFTC can impose per-violation fines up to $190,132 (adjusted annually for inflation). For manipulation and fraud, penalties can be treble the monetary gain or the monetary loss caused by the violation. In major cases, aggregate CMPs reach tens or hundreds of millions of dollars. {#s2-8}

**Disgorgement.** The CFTC can require respondents to surrender all profits derived from the violation. Disgorgement is not a penalty — it's an equitable remedy designed to strip the economic incentive for the violation. In the Mango Markets case, disgorgement is expected to be in the tens of millions. {#s2-9}

**Restitution.** Payment to victims who suffered losses as a result of the violation. Restitution is ordered where identifiable victims suffered quantifiable harm. {#s2-10}

**Injunctions.** Federal courts can permanently enjoin respondents from violating the CEA — essentially a court order saying "don't do this again." Violations of an injunction are contempt of court, carrying additional sanctions including imprisonment. {#s2-11}

**Trading bans.** The CFTC can ban individuals from trading in any CFTC-regulated market and from registering with the CFTC. For career derivatives professionals, a permanent trading ban is effectively a professional death sentence. {#s2-12}

**Registration revocation.** For registered entities (SDs, FCMs, CPOs, CTAs), the CFTC can revoke, suspend, or condition registration. {#s2-13}

### Criminal Referrals {#s2-14}

The CFTC itself does not prosecute criminal cases — it refers them to the **Department of Justice (DOJ)**. The CFTC's Division of Enforcement works closely with DOJ's Criminal Division and the relevant U.S. Attorney's Office to develop parallel cases. {#s2-15}

Criminal penalties for CEA violations: {#s2-16}

| Violation | Statute | Maximum Imprisonment | Maximum Fine |
|-----------|---------|---------------------|-------------|
| Manipulation | CEA §9(a)(2) | 10 years | $1,000,000 |
| Commodities fraud | 18 U.S.C. §1348 | 25 years | $250,000 (or §3571: greater of $250K or 2x gain/loss) |
| Spoofing | CEA §4c(a)(5)(C) | 10 years | $1,000,000 |
| Wash trading | CEA §4c(a) | 10 years | $1,000,000 |
| False reporting | CEA §9(a)(2) | 10 years | $1,000,000 |
{#s2-17}

Criminal prosecution is reserved for the most serious violations: manipulation, fraud, and willful violations of the CEA. The DOJ must prove guilt beyond a reasonable doubt — a significantly higher standard than the CFTC's civil preponderance standard. But the consequences are correspondingly severe: actual imprisonment, not just financial penalties. {#s2-18}

### The Whistleblower Program {#s2-19}

CFTC Rule Part 165 establishes a **whistleblower program** modeled on the SEC's successful version. Individuals who provide original information leading to a successful enforcement action with sanctions exceeding $1 million may receive an award of **10-30%** of the total sanctions collected. {#s2-20}

The whistleblower program is a powerful enforcement multiplier. It incentivizes insiders — employees, counterparties, competitors, and even anonymous participants — to report violations. For DeFi, the program creates a specific risk: anyone with knowledge of a protocol's regulatory violations (including pseudonymous community members, former contributors, or competitors) can report to the CFTC with a financial incentive to do so. {#s2-21}

::: note {#s2-22}
**Whistleblower Reality:** The CFTC's whistleblower program has awarded over $350 million to date. Awards have reached $200 million for a single whistleblower. If your DeFi protocol is operating in violation of the CEA, every community member, every former contributor, and every competitor who knows about it has a financial incentive — potentially millions of dollars — to report you. Whistleblowers can remain anonymous throughout the process.
:::

### Cooperation Credit {#s2-23}

The CFTC's 2017 **Advisory on Cooperation** outlines how cooperation by subjects and targets of enforcement investigations is evaluated and credited. Meaningful cooperation can result in:
- Reduced civil monetary penalties
- Favorable settlement terms
- More limited charges (e.g., failing to register vs. fraud)
- Declination of enforcement action in the most favorable cases
{#s2-24}

The CFTC evaluates cooperation across four factors: (1) the value of the cooperation to the investigation, (2) the extent and timeliness of cooperation, (3) the culpability of the cooperating entity, and (4) other relevant factors. {#s2-25}

**DeFi application:** Several DeFi enforcement actions have involved cooperative settlements. Opyn's $250,000 penalty and ZeroEx's $200,000 penalty — both relatively modest for CEA violations — likely reflect significant cooperation. By contrast, Ooki DAO's refusal to participate in the proceedings resulted in a default judgment with no cooperation credit. {#s2-26}

::: note {#s2-27} AI Practitioner Note: Predicting Enforcement Severity
When assessing potential enforcement risk, prompt your AI model with:

*"Analyze [description of potential CEA violation] and predict likely enforcement severity based on historical CFTC actions. Consider: (1) type of violation (registration, manipulation, fraud, recordkeeping), (2) comparable cases and their outcomes, (3) aggravating factors (customer harm, recidivism, obstruction), (4) mitigating factors (cooperation, remediation, good compliance program), (5) the CFTC's current enforcement priorities. Estimate the range of likely penalties (CMPs, disgorgement) and non-monetary remedies (injunctions, bans)."*

**What to Verify:** AI models may not have current penalty amounts (which are inflation-adjusted annually) or recent enforcement actions (knowledge cutoff issues). Always verify penalty ranges against the CFTC's published annual enforcement results.
:::

### Section Summary {#s2-28}

- The CFTC enforces through administrative proceedings (registered entities) and federal court actions (unregistered entities, fraud)
- Penalties include CMPs (up to $190K per violation), disgorgement, restitution, injunctions, and trading bans
- Criminal referrals to DOJ carry maximum sentences of 10-25 years imprisonment
- The whistleblower program (10-30% of sanctions over $1M) creates powerful incentives for insiders to report violations
- Cooperation credit significantly reduces penalties — resistance (like Ooki DAO) results in the harshest outcomes
{#s2-29}

## 19.2 Landmark Enforcement Actions in Traditional Derivatives {#19-2-landmark-enforcement-actions-in-traditional-derivatives}

::: note {#s3-1} Section Objectives
After completing this section, you will be able to:

- Analyze the LIBOR manipulation cases and their systemic significance
- Explain the London Whale incident and its lessons for risk management
- Describe the MF Global customer fund segregation failure
- Identify the patterns these cases reveal about CFTC enforcement priorities
:::

### LIBOR Manipulation: The Benchmark Scandal {#s3-2}

**What happened:** Between 2005 and 2012, traders at major banks — Barclays, UBS, Deutsche Bank, Rabobank, ICAP, and others — manipulated the London Interbank Offered Rate (LIBOR), the benchmark interest rate underpinning approximately $300 trillion in derivatives, loans, and financial products. {#s3-3}

LIBOR was calculated daily from submissions by panel banks estimating their borrowing costs. Traders at these banks colluded to push LIBOR submissions up or down by fractions of a basis point to benefit their derivatives positions. A trader holding a large interest rate swap portfolio could profit from even a 0.01% LIBOR shift — and the submissions were effectively self-reported with minimal verification. {#s3-4}

**Enforcement outcome:** {#s3-5}

| Bank | CFTC Penalty | Other Regulators | Criminal Outcomes |
|------|-------------|-----------------|-------------------|
| Barclays | $200M | $160M (DOJ), $92.8M (FSA) | Criminal non-prosecution agreement |
| UBS | $700M | $500M (DOJ), £160M (FCA) | Two traders criminally convicted |
| Deutsche Bank | $800M | $775M (DOJ), £226.8M (FCA) | Multiple individual prosecutions |
| Rabobank | $475M | $325M (DOJ) | Criminal plea agreement |
{#s3-6}

**Significance for DeFi:** LIBOR manipulation is the closest TradFi analogue to DeFi oracle manipulation. In both cases, a reference price — used to settle derivatives — is manipulated by entities with both the ability to influence the price and the financial incentive to do so. The CFTC's multi-billion dollar LIBOR enforcement program demonstrates the agency's willingness to pursue benchmark manipulation at massive scale. DeFi oracle manipulation operates on the same principle with different technology. {#s3-7}

### The London Whale: JP Morgan's $6 Billion Loss {#s3-8}

**What happened:** In 2012, Bruno Iksil — a JP Morgan Chase trader nicknamed the "London Whale" due to his enormous positions — accumulated synthetic credit derivatives positions so large they distorted the market. The Chief Investment Office (CIO) had been managing a $350 billion portfolio of excess deposits, but risk management failures allowed Iksil's positions to grow unchecked. {#s3-9}

When the positions went against the bank, JP Morgan suffered approximately **$6.2 billion in trading losses**. Internal risk models had been modified to understate Value-at-Risk (VaR), effectively concealing the true risk. {#s3-10}

**Enforcement outcome:** CFTC: $100 million. SEC: $200 million. OCC: $300 million. UK FCA: $220 million. Total: approximately $920 million in regulatory fines, plus the $6.2 billion trading loss itself. Two former JP Morgan traders, Javier Martin-Artajo and Julien Grout, were indicted for fraud (charged with concealing the losses through mark manipulation). {#s3-11}

**Significance for DeFi:** The London Whale case is a risk management failure story. The relevant lessons for DeFi:
- Position concentration without adequate monitoring creates systemic risk
- Risk model manipulation (modifying VaR models to hide risk) is fraud — analogous to DeFi protocols that misrepresent their risk parameters
- $6.2 billion in losses at one of the world's largest banks demonstrates that derivatives positions can grow beyond institutional control
{#s3-12}

### MF Global: Customer Fund Shortfall {#s3-13}

**What happened:** In October 2011, MF Global — a major futures commission merchant led by former Goldman Sachs CEO and New Jersey Governor **Jon Corzine** — filed for bankruptcy. Investigation revealed that approximately **$1.6 billion** in customer segregated funds were missing. MF Global had used customer funds to meet its own liquidity needs as proprietary European sovereign debt bets went sour. {#s3-14}

Customer fund segregation is the most sacred obligation in futures market regulation. CFTC Rules require FCMs to segregate customer funds from proprietary funds — customer money must never be used for the firm's own purposes. MF Global violated this requirement in the most catastrophic way possible. {#s3-15}

**Enforcement outcome:** CFTC sued Jon Corzine personally, settling for a **$5 million personal penalty** — the largest individual penalty in CFTC history at the time. MF Global paid $100 million in restitution. No criminal charges were filed against Corzine (a controversial decision given the magnitude of the customer harm). {#s3-16}

**Significance for DeFi:** MF Global is the cautionary tale for DeFi custodial risk. When DeFi protocols hold user deposits (in lending pools, vault strategies, or collateral accounts), they are functionally performing the same custodial role as an FCM. If the protocol misuses those deposits — using collateral for its own purposes, investing deposits in risky strategies without disclosure, or failing to maintain adequate reserves — the legal and ethical parallels to MF Global are direct. {#s3-17}

### United States v. Coscia: First Criminal Spoofing Conviction {#s3-18}

**What happened:** Michael Coscia, a high-frequency trader, was the **first person convicted under the Dodd-Frank spoofing provision** (CEA §4c(a)(5)(C)). Coscia used an algorithm to place large orders that he intended to cancel before execution — the orders were designed to move prices so he could profit from smaller orders on the opposite side. {#s3-19}

**Enforcement outcome:** Coscia was convicted on six counts of spoofing and six counts of commodities fraud in 2015. He was sentenced to **three years in federal prison** and ordered to pay $1.4 million in fines. The conviction was upheld on appeal. {#s3-20}

**Significance for DeFi:** Coscia established that spoofing is a real crime with real prison time. His algorithmic strategy — placing and canceling orders at speeds impossible for human traders — foreshadowed the MEV extraction strategies now common in DeFi. If spoofing prosecutions extend to DeFi order books (as on dYdX's order book model), the Coscia precedent applies directly. {#s3-21}

### Pattern Recognition: CFTC Enforcement Priorities {#s3-22}

| Pattern | What the Cases Reveal | DeFi Implication |
|---------|----------------------|-----------------|
| Benchmark/oracle manipulation draws maximum enforcement | LIBOR fines exceeded $9 billion globally | Oracle manipulation will be pursued aggressively |
| Customer fund protection is the highest priority | MF Global triggered personal liability for the CEO | DeFi protocols holding user deposits face heightened scrutiny |
| Risk management failures are independently actionable | London Whale penalties were for risk management, not just trading losses | DeFi protocols with inadequate risk parameters face enforcement risk |
| Criminal prosecution is reserved for fraud and manipulation | Coscia (spoofing), LIBOR traders (manipulation), Eisenberg (DeFi manipulation) | Willful violations of the CEA carry criminal exposure |
| Cooperation materially reduces outcomes | Banks that cooperated early in LIBOR received lower penalties | First movers in DeFi cooperation will get better terms |
{#s3-23}

### Section Summary {#s3-24}

- LIBOR manipulation ($9B+ in global fines) established the precedent for benchmark/oracle manipulation enforcement
- The London Whale ($920M in fines, $6.2B in losses) demonstrates that position concentration failures are independently actionable
- MF Global ($1.6B shortfall) is the ultimate customer fund protection case — the DeFi parallel is protocol misuse of user deposits
- United States v. Coscia was the first criminal spoofing conviction — three years in prison for algorithmic market manipulation
- Enforcement patterns show: the CFTC prioritizes customer protection, pursues benchmark manipulation aggressively, and uses criminal referrals for the most egregious cases
{#s3-25}

## 19.3 DeFi-Specific Enforcement: The New Frontier {#19-3-defi-specific-enforcement-the-new-frontier}

::: note {#s4-1} Section Objectives
After completing this section, you will be able to:

- Analyze each major CFTC DeFi enforcement action and its precedential holdings
- Identify the pattern in CFTC targeting (unregistered platforms first)
- Assess the legal theories used to extend CFTC jurisdiction to DeFi
- Predict likely next enforcement targets based on pattern analysis
:::

### The DeFi Enforcement Catalog {#s4-2}

The CFTC has built its DeFi enforcement program incrementally, starting with the clearest violations and expanding jurisdiction with each successive case. Each action establishes a new legal precedent that enables the next. {#s4-3}

#### CFTC v. bZeroX / Ooki DAO (2022) {#s4-4}

**Protocol:** bZeroX / Ooki DAO — a decentralized margin trading platform offering leveraged and margined retail commodity transactions on Ethereum. {#s4-5}

**Violation:** Operating an unregistered trading platform offering leveraged/margined retail commodity transactions in violation of CEA §4(a) (off-exchange leveraged retail commodity transactions that were not on a designated contract market), CEA §4d (failure to register as a futures commission merchant) and CFTC Regulation 42.2 (no customer identification program). {#s4-6}

**Key facts:** In August 2021 the founders "transferred" the protocol to a DAO (renamed Ooki DAO in December 2021) — explicitly framing decentralization as a way to stay out of regulators' reach. On September 22, 2022, the CFTC settled with bZeroX and its founders for $250,000 and, the same day, sued Ooki DAO itself. {#s4-7}

**Penalty:** $250,000 (bZeroX and founders, settled); $643,542 (Ooki DAO, default judgment in June 2023 — the DAO did not appear to defend). {#s4-8}

**Precedent established:**
- A DAO can be a "person" under the CEA and can be sued as an unincorporated association
- Transferring a platform to a DAO does not eliminate regulatory liability
- Service of process through the DAO's website help chat and governance forum is valid
- Default judgment is entered when a DAO fails to appear — decentralization is not a defense to jurisdiction
{#s4-9}

#### CFTC v. Polymarket (2022) {#s4-10}

**Protocol:** Polymarket — a prediction market platform allowing users to trade binary outcome event contracts (elections, sports, news events). {#s4-11}

**Violation:** Offering event contracts (binary options on real-world events) that constitute swaps under the CEA, without registering as a designated contract market or swap execution facility. {#s4-12}

**Key facts:** Polymarket operated on Polygon and allowed users to bet on outcomes of real-world events. The CFTC classified these binary outcome contracts as "swaps" under CEA §1a(47) — specifically, event contracts that are swaps because they involve the exchange of payment based on the occurrence of a contingency. {#s4-13}

**Penalty:** $1.4 million settlement. Polymarket agreed to wind down the non-compliant market and implement controls to prevent U.S. person access. {#s4-14}

**Precedent established:**
- Binary outcome event contracts on DeFi platforms are swaps under the CEA
- The CFTC has jurisdiction over DeFi prediction markets
- $1.4M penalty signals proportionality — significant but not punitive for a cooperating respondent
{#s4-15}

#### CFTC v. Opyn (2023) {#s4-16}

**Protocol:** Opyn — an Ethereum-based protocol offering oSQTH ("Squeeth"), a power perpetual token tracking an index of ETH² against USDC. {#s4-17}

**Violation:** Offering leveraged or margined retail commodity transactions off-exchange (CEA §4(a)), operating a facility for trading swaps without registering as a SEF (§5h(a)(1)), acting as an unregistered FCM (§4d), and lacking a customer identification program (Regulation 42.2). {#s4-18}

**Key facts:** The CFTC found oSQTH tokens to be swaps and leveraged retail commodity transactions. Shorts minted oSQTH against deposited ETH collateral, which the CFTC treated as margin. IP-based geo-blocking did not keep U.S. users out. {#s4-19}

**Penalty:** $250,000 settlement, reduced for cooperation. Commissioner Mersinger dissented. {#s4-20}

**Precedent established:**
- A novel payoff (no strike, no expiry) is still a swap if its value depends on a commodity
- Minting a token against posted collateral can be margin
- Geo-blocking that VPN users bypass is not a defense
- Cooperation credit: Opyn's low penalty reflects its cooperation
{#s4-21}

#### CFTC v. Deridex (2023) {#s4-22}

**Protocol:** Deridex — a decentralized perpetuals trading platform on the Hedera network. {#s4-23}

**Violation:** Operating an unregistered trading platform offering leveraged/margined retail commodity transactions. {#s4-24}

**Penalty:** $100,000 settlement. {#s4-25}

**Precedent established:**
- CFTC jurisdiction extends beyond Ethereum to other blockchains
- Even smaller protocols are subject to enforcement
- The CFTC is building comprehensive precedent across blockchain ecosystems
{#s4-26}

#### CFTC v. ZeroEx (2023) {#s4-27}

**Protocol:** ZeroEx (0x) — a decentralized exchange protocol facilitating leveraged/margined trading. {#s4-28}

**Violation:** Offering leveraged/margined retail commodity transactions without DCM registration. {#s4-29}

**Penalty:** $200,000 settlement. {#s4-30}

**Precedent established:**
- DEX protocols enabling leveraged trading are subject to CFTC jurisdiction
- Protocol-level infrastructure (not just front-end interfaces) can be the target of enforcement
{#s4-31}

### The Enforcement Pattern {#s4-32}

| Case | Date | Violation | Penalty | Cooperation | Key Holding |
|------|------|-----------|---------|-------------|-------------|
| bZeroX and founders | Sep 2022 | Unregistered leveraged platform | $250,000 | Settled | Leveraged DeFi = CFTC jurisdiction |
| Ooki DAO | Sep 2022 (judgment Jun 2023) | Same + DAO liability | $643,542 | Default (no appearance) | DAOs are liable "persons" |
| Polymarket | Jan 2022 | Unregistered event contracts | $1,400,000 | Cooperative | Event contracts are swaps |
| Opyn | Sep 2023 | Unregistered swaps platform (Squeeth) | $250,000 | Cooperative | Novel token payoffs are swaps; collateral minting is margin |
| Deridex | Sep 2023 | Unregistered leveraged platform | $100,000 | Cooperative | Cross-chain jurisdiction |
| ZeroEx | Sep 2023 | Unregistered leveraged platform | $200,000 | Cooperative | Protocol infrastructure is targetable |
| Mango Markets (Eisenberg) | Jan 2023 (CFTC civil; DOJ criminal) | Manipulation + fraud | Jury conviction vacated (May 2025) | Contested | Oracle manipulation charged as price manipulation |
{#s4-33}

**Pattern analysis:** {#s4-34}

**1. Registration violations first.** Every DeFi enforcement action except Mango Markets targets unregistered trading platforms. This is the CFTC's easiest case — operating without registration is a strict liability violation that doesn't require proving intent. It's the foundation on which more complex cases (manipulation, fraud) are built. {#s4-35}

**2. Modest penalties so far.** Settled DeFi penalties have stayed between $100K (Deridex) and $1.4M (Polymarket, which was also the earliest, in January 2022); Ooki DAO's $643K came by default judgment. The CFTC has used these cases to set positions, not to extract large sums, but nothing caps future penalties at this range. {#s4-36}

**3. Cooperation is rewarded dramatically.** Compare Opyn ($250K, cooperative) to Ooki DAO ($643K + injunction, default judgment). Ooki DAO's penalty was higher despite being a smaller platform, because the DAO failed to participate. Cooperation credit is the single largest factor in DeFi enforcement outcomes. {#s4-37}

**4. Jurisdiction is blockchain-agnostic.** Ethereum (bZeroX, Opyn, ZeroEx), Polygon (Polymarket), Hedera (Deridex), Solana (Mango Markets). The CFTC has established jurisdiction across every major blockchain. {#s4-38}

**5. The CFTC targets infrastructure, not users.** No enforcement action has targeted individual DeFi traders (except Eisenberg, who committed manipulation). The pattern targets protocol operators — the entities that create and maintain the platform. {#s4-39}

::: warn {#s4-40}
**AI Limitation Warning:** AI models trained before 2024 may not have accurate DeFi enforcement data. The CFTC's enforcement program against DeFi is evolving rapidly — new cases are filed regularly, and penalties are increasing. Always verify enforcement data against the CFTC's website (www.cftc.gov/LawRegulation/CFTCEnforcementActions) for the most current information.
:::

### Predicting Next Targets {#s4-41}

Based on the enforcement pattern, the most likely next enforcement targets are:
1. **Perpetual futures protocols** (dYdX, GMX, Hyperliquid): direct analogues to the leveraged/margined platforms already targeted
2. **DeFi options protocols** (Lyra, Hegic, Premia): commodity options under §4c(b), and the Opyn reasoning (protocol as facility, collateral as margin) applies directly
3. **Yield vault operators** (Ethena, Aevo/Ribbon): operating unregistered commodity pools / structured products (Chapter 15)
4. **MEV extraction operators**: if the CFTC decides to treat sandwich attacks as manipulation (Chapter 17)
5. **Oracle providers**: if the CFTC extends liability to the entities that provide the manipulable benchmark
{#s4-42}

### Section Summary {#s4-43}

- The CFTC has built DeFi enforcement incrementally: registration violations first, establishing jurisdiction, then expanding to manipulation
- Six major DeFi enforcement actions (2021-2023) have established that DAOs are liable entities, event contracts are swaps, on-chain options are commodity options, and jurisdiction is blockchain-agnostic
- Cooperation credit is the dominant factor in penalty outcomes — cooperating respondents receive 3-5x lower penalties
- The CFTC targets protocol infrastructure, not individual users (except for manipulation)
- Next targets likely include perpetual futures, options, vaults, MEV, and oracle operators
{#s4-44}

## 19.4 Reading & Analyzing a CFTC Enforcement Order {#19-4-reading-and-analyzing-a-cftc-enforcement-order}

::: note {#s5-1} Section Objectives
After completing this section, you will be able to:

- Identify the structural components of a CFTC enforcement order
- Extract actionable intelligence from findings of fact and conclusions of law
- Interpret "neither admit nor deny" settlement language
- Analyze what the CFTC chose NOT to charge and why it matters
- Use AI models to systematically parse enforcement orders
:::

### Anatomy of a CFTC Enforcement Order {#s5-2}

Every CFTC enforcement order — whether a consent order (settlement) or a litigated judgment — follows a standard structure. Understanding this structure allows you to quickly extract the information that matters. {#s5-3}

| Section | What It Contains | What to Look For |
|---------|-----------------|-----------------|
| **Caption** | Case name, docket number, date, respondent identity | The entity type (individual, corporation, DAO); the court or administrative forum |
| **Preamble / Background** | Narrative description of the respondent's business and the conduct at issue | How the CFTC characterizes the respondent's activities — this framing reveals their legal theory |
| **Findings of Fact** | Detailed factual allegations | Specific dates, amounts, trading activity, communications, customer harm — the evidentiary basis |
| **Conclusions of Law** | Legal analysis connecting facts to CEA violations | Which CEA sections and CFTC rules are cited — this is the legal precedent |
| **Order** | Remedies imposed | Penalties, disgorgement, injunctions, trading bans, compliance undertakings |
| **Consent / Settlement Language** | "Neither admit nor deny" or other stipulations | Whether the respondent contested or cooperated; the scope of the settlement |
{#s5-4}

### Reading Between the Lines {#s5-5}

The most valuable intelligence in a CFTC enforcement order is often what's **not** there. {#s5-6}

**What they charged vs. what they could have charged.** In the Opyn case, the CFTC charged registration and compliance failures: an unregistered swap execution facility, unregistered futures commission merchant activity, off-exchange retail commodity transactions, and no customer identification program. It did not charge fraud or manipulation, and it named no individuals. Limiting the case to strict-liability registration failures gave the CFTC a clean statement of position (a novel token can be a swap, and collateral minting can be margin) without harder-to-prove charges. {#s5-7}

**The factual narrative's framing.** How the CFTC describes the respondent's activities reveals their theory of the case. In the Ooki DAO order, the CFTC described the DAO as an "unincorporated association" — a deliberate legal characterization that enabled the court to treat the DAO as a legal entity. The choice of this framing, rather than piercing the veil to individual founders, established DAO liability as a precedent. {#s5-8}

**Penalty relative to the violation.** A $250,000 penalty for operating an unregistered swaps platform (Opyn) is low. This signals either significant cooperation, mitigating factors (like small customer harm), or a strategic choice to set precedent without deterring other protocols from cooperating. By contrast, Ooki DAO's $643,542 penalty for a similar violation — combined with an injunction — signals the cost of non-cooperation. {#s5-9}

**Compliance undertakings.** Settlement orders often include specific compliance requirements: implementing controls, retaining compliance consultants, filing reports with the CFTC. These undertakings reveal what the CFTC considers minimum compliance infrastructure for DeFi protocols. {#s5-10}

### The "Neither Admit Nor Deny" Language {#s5-11}

Most CFTC consent orders include the standard "neither admit nor deny" clause: the respondent settles the case without admitting or denying the allegations. This language has specific legal significance:
- The respondent avoids a formal admission that could be used against them in private litigation
- The CFTC obtains the penalties and precedent it wants without the cost of trial
- The findings of fact and conclusions of law in the order are the CFTC's positions, not admitted facts
{#s5-12}

For DeFi practitioners, "neither admit nor deny" settlements are still precedential in practice. While they are technically not binding legal precedent (no court has ruled on the merits), the CFTC treats them as establishing its enforcement position. Future respondents who engage in the same conduct will face the same charges — and the CFTC will cite the prior settlement as evidence of its consistent position. {#s5-13}

### Practical Exercise: Parsing the Opyn Order {#s5-14}

To illustrate, consider the key elements from the CFTC's Opyn enforcement order: {#s5-15}

**Caption tells you:** An administrative order instituting proceedings and imposing remedial sanctions (a settled CFTC proceeding, not a federal court case), with Opyn, Inc. as respondent (corporate entity, not individuals). {#s5-16}

**Findings of fact tell you:** Opyn's protocol offered oSQTH, a token tracking an index of ETH² against USDC. Users went long by buying oSQTH and short by depositing ETH collateral and minting it. U.S. users reached the protocol despite IP blocking. {#s5-17}

**Conclusions of law tell you:** oSQTH tokens are swaps and leveraged or margined retail commodity transactions. Opyn operated an unregistered swap execution facility (§5h(a)(1)), acted as an unregistered FCM (§4d), offered retail commodity transactions off-exchange (§4(a)), and had no customer identification program (Regulation 42.2). {#s5-18}

**Order tells you:** $250,000 CMP. Cease and desist from future violations. No trading ban. No individual liability. {#s5-19}

**What's not there:** No fraud charges. No manipulation charges. No individual officer liability. No requirement to shut down entirely (just to comply going forward). This is the lightest possible enforcement outcome — signaling that Opyn cooperated extensively and the CFTC wanted the precedent without punitive consequences. {#s5-20}

::: note {#s5-21} AI Practitioner Note: Parsing Enforcement Orders with AI
When analyzing a CFTC enforcement order, use this prompt template:

*"Parse the following CFTC enforcement order and extract: (1) Respondent identity and entity type, (2) All CEA sections and CFTC rules cited, (3) Each specific violation alleged with supporting facts, (4) Penalty imposed (CMPs, disgorgement, restitution, injunctions, bans), (5) Whether the order is a consent order (settlement) or litigated judgment, (6) Compliance undertakings required, (7) Precedential holdings — what legal principles does this order establish? (8) What the CFTC could have charged but didn't — and what this omission suggests about enforcement strategy. Present the analysis as a structured brief suitable for a compliance team."*

**What to Verify:** AI models will accurately extract stated information but may miss nuance in what's omitted. Always conduct your own analysis of what's NOT in the order — the omissions are often more strategically important than the charges.
:::

### Section Summary {#s5-22}

- CFTC enforcement orders follow a standard structure: caption, findings of fact, conclusions of law, and order
- What the CFTC chose NOT to charge is often as revealing as what they charged — omissions signal enforcement strategy
- "Neither admit nor deny" settlements are not formal admissions but function as enforcement precedent in practice
- Penalty levels relative to the violation reveal cooperation credit and strategic enforcement choices
- AI models can effectively parse order structure but require human analysis for the strategic implications
{#s5-23}

## Case Study: The Complete Ooki DAO Enforcement Timeline {#case-study-the-complete-ooki-dao-enforcement-timeline}

### Overview {#s6-1}

The Ooki DAO enforcement action is the most consequential DeFi regulatory case to date — not because of the penalty ($643,542 is modest by CFTC standards), but because of the precedent: a DAO can be held legally liable as a "person" under the Commodity Exchange Act. This case destroyed the "decentralization as legal shield" argument and established the framework for all future DAO enforcement. {#s6-2}

### The Timeline {#s6-3}

#### Phase 1: bZeroX Operates the Platform (2019–2021) {#s6-4}

| Date | Event | Legal Significance |
|------|-------|-------------------|
| **June 2019 – August 2021** | bZeroX, LLC, founded by Tom Bean and Kyle Kistner, operates the bZx Protocol, which lets users open leveraged and margined positions on digital assets | The CFTC later found this was illegal off-exchange leveraged retail commodity trading (CEA §4(a)), acting as an unregistered futures commission merchant (§4d), and operating without a customer identification program (Regulation 42.2) |
{#s6-5}

#### Phase 2: The Decentralization Pivot (2021) {#s6-6}

| Date | Event | Legal Significance |
|------|-------|-------------------|
| **About August 23, 2021** | bZeroX transfers control of the protocol to the bZx DAO, governed by BZRX token holders | The CFTC's order quotes the founders saying the move was meant to put the protocol beyond regulators' reach |
| **About December 2021** | The bZx DAO renames itself Ooki DAO; BZRX is swapped for the OOKI token | Same protocol, same functionality, same regulatory violations — different "operator" |
{#s6-7}

#### Phase 3: Settlement and Suit on the Same Day (2022) {#s6-8}

| Date | Event | Legal Significance |
|------|-------|-------------------|
| **September 22, 2022** | CFTC files and simultaneously settles an action against bZeroX, LLC, Tom Bean and Kyle Kistner: $250,000 civil monetary penalty and a cease-and-desist order | Founders held personally liable — as controlling persons of bZeroX and as members of the DAO |
| **September 22, 2022** | Same day, CFTC sues Ooki DAO in the Northern District of California for the same violations, committed after the transfer | **First CFTC enforcement action against a DAO itself** |
| **October 2022** | Court authorizes service on the DAO through the Help Chat Box on its website and a post in its online governance forum | **Unprecedented service method** for an unincorporated association with no address or registered agent |
{#s6-9}

#### Phase 4: The DAO's Non-Defense {#s6-10}

| Date | Event | Legal Significance |
|------|-------|-------------------|
| **Autumn 2022** | Ooki DAO never appears. Amici (including the DeFi Education Fund and LeXpunK) challenge the service method and argue the CFTC should have named individual token holders | Nobody had authority to hire lawyers for the DAO, so the arguments came only from outsiders |
| **December 20, 2022** | Judge William Orrick holds service was proper and that the DAO is an unincorporated association that can be sued | **Landmark ruling**: a DAO can be treated as a "person" under the CEA |
{#s6-11}

#### Phase 5: Default Judgment (2023) {#s6-12}

| Date | Event | Legal Significance |
|------|-------|-------------------|
| **January 2023** | Clerk enters default against Ooki DAO | The CFTC's allegations are accepted as true |
| **June 8, 2023** | Court grants default judgment: $643,542 civil monetary penalty, permanent trading and registration bans, and an order to shut down the website and remove its content | The injunction applies to the DAO as an entity — but enforceability against a decentralized protocol is questionable |
{#s6-13}

### The Legal Holdings {#s6-14}

**1. A DAO is a "person" under the CEA.** The court adopted the CFTC's argument that Ooki DAO is an unincorporated association — a recognized legal entity form in most U.S. jurisdictions. As an unincorporated association, the DAO has legal capacity to be sued and held liable. The token holders, by participating in governance, are members of the association. {#s6-15}

**2. Decentralization does not eliminate liability.** The court rejected the implicit argument that transferring a protocol to a DAO structure removes it from regulatory jurisdiction. The same conduct that was illegal when operated by bZeroX, LLC remained illegal when operated by Ooki DAO. {#s6-16}

**3. Posting to the DAO's own channels is valid service of process.** The court approved the CFTC's novel service method — delivering the complaint via the Help Chat Box on the DAO's website and a post in its governance forum. This was necessary because the DAO had no registered agent, no principal office, and no identified leadership. The court reasoned that service must reach the entity where it can be found — and for a DAO, that's the governance forum. {#s6-17}

**4. Default judgment does not require the defendant's participation.** When Ooki DAO failed to appear, the court entered judgment based on the CFTC's allegations, accepted as true. The lesson: refusing to participate in the legal process results in the worst possible outcome. {#s6-18}

::: warn {#s6-19}
**The Ooki DAO Lesson:** The "decentralization defense" — transferring a regulated platform to a DAO to avoid regulatory liability — was tested and failed decisively. The court held that a DAO is a legal entity, that governance token holders are its members, and that the DAO inherits the regulatory obligations of the platform it operates. If you are contemplating a similar strategy, Ooki DAO is your precedent: **it does not work**.
:::

### The Enforcement Reality {#s6-20}

The Ooki DAO judgment is legally significant but practically limited. The court ordered Ooki DAO to pay $643,542 and shut down — but the DAO has no treasury, no bank account, and no identified leadership to comply. The smart contracts remain deployed on Ethereum. The judgment is, in practical terms, unenforceable against the protocol itself. {#s6-21}

But this misses the point. The CFTC's purpose was **precedent**, not collection. The Ooki DAO case established that:
- DAOs can be sued
- DAO governance participants are liable as association members
- Future DAO operators face personal liability if they participate in governance of a violating protocol
- The "decentralization defense" is legally dead
{#s6-22}

This precedent changes the risk calculus for every DAO operating a derivatives protocol. The next case will name individual governance participants — and they will face personal penalties. {#s6-23}

### Key Takeaways {#s6-24}

1. Transferring a platform to a DAO does not eliminate regulatory liability — it merely changes the defendant
2. DAOs are "unincorporated associations" that can be sued as legal entities under the CEA
3. Governance token holders are members of the association and may face personal liability
4. Non-participation in legal proceedings results in default judgment — the worst outcome
5. The CFTC pursues precedent-setting cases even when collection is uncertain — the legal precedent is the enforcement objective
{#s6-25}

## Case Study: Opyn — Unregistered Options on Digital Assets {#case-study-opyn-unregistered-options-on-digital-assets}

### Overview {#s7-1}

On September 7, 2023, the CFTC settled with Opyn, Inc. on the same day as it settled with Deridex and ZeroEx. The penalty was modest ($250,000), but the reasoning is sweeping: a token with no strike, no expiry and a brand-new payoff formula was still a swap, and minting it against collateral was still margin. Opyn shows that the CFTC reads economic substance, not product labels. {#s7-2}

### The Product: oSQTH ("Squeeth") {#s7-3}

Opyn was an Ethereum-based protocol. The product at the centre of the order was **oSQTH**, known as Squeeth, a "power perpetual" whose value tracked an index of ETH² (ether's price squared) against USDC. {#s7-4}

**How it worked:**
1. **Going long.** A user bought oSQTH tokens, for example through Opyn's website. The holder gained convex exposure to ETH: gains grow faster than the price move, much like holding a call option.
2. **Going short.** A user deposited ETH as collateral into the protocol's smart contracts and minted oSQTH, then sold it. The short position was backed by that collateral and could be liquidated if it fell below the required level.
3. **Funding.** Instead of an expiry date, longs paid shorts a continuous funding amount, the same mechanism perpetual futures use to keep the token near its index.
{#s7-5}

Opyn's earlier product, oTokens (tokenized puts and calls with strikes and expiries), was not the basis of the order. {#s7-6}

### The CFTC's Findings {#s7-7}

| Finding | What the CFTC concluded | Provision |
|---|---|---|
| What oSQTH is | oSQTH tokens are **swaps**, and also **leveraged or margined retail commodity transactions** in digital assets | CEA §1a(47); CEA §2(c)(2)(D) |
| Where it may trade | Such transactions may be offered to retail customers only on a registered exchange | CEA §4(a) |
| What the protocol was | Opyn operated a facility for the trading or processing of swaps without registering as a swap execution facility | CEA §5h(a)(1) |
| What Opyn did | Opyn performed activities reserved for a registered futures commission merchant | CEA §4d |
| What was missing | Opyn did not adopt a customer identification program as part of a Bank Secrecy Act compliance program | CFTC Regulation 42.2 |
| Geo-blocking | Blocking U.S. IP addresses was not enough to actually keep U.S. users out of the protocol | Findings of fact |
{#s7-8}

The margin finding is the subtle one. No one lent money to the short seller. But depositing ETH to mint and sell oSQTH created a leveraged position backed by posted collateral, and the CFTC treated that as the extension of margin. {#s7-9}

### The Settlement {#s7-10}

- **$250,000 civil monetary penalty**, reduced for Opyn's cooperation with the investigation
- **Cease and desist** from further violations of the CEA and CFTC regulations
- **Neither admit nor deny**: Opyn settled without admitting or denying the findings
- **No individuals named**: the order ran against the company only
- **A dissent**: Commissioner Summer Mersinger dissented from all three September 2023 DeFi orders, arguing that the CFTC was regulating DeFi through enforcement instead of rulemaking
{#s7-11}

### Broader Significance {#s7-12}

**1. A new payoff formula does not escape the swap definition.** Squeeth had no strike price, no expiry and a payoff no traditional instrument used. The CFTC still found it to be a swap because its value depended on the price of a commodity. Novelty is not a defense. {#s7-13}

**2. Collateral-backed minting can be margin.** Any protocol that lets a user post collateral and take a leveraged position, whether by borrowing, minting or opening a perpetual, should expect the CFTC to call it a leveraged or margined retail commodity transaction. {#s7-14}

**3. Smart contracts can be a "facility".** The CFTC treated the protocol's contracts and interface as a facility for trading swaps. The absence of a traditional order book or operator did not matter. {#s7-15}

**4. Geo-blocking has to work.** An IP block that VPN users walk through is evidence of U.S. access, not a defense against it. {#s7-16}

**5. What it means for options protocols.** Opyn was not an options case. But on-chain puts and calls on digital assets are commodity options under CEA §4c(b) and CFTC Part 32 on their own terms, and the reasoning in Opyn (protocol as facility, collateral as margin, IP blocking as insufficient) applies to options protocols just as directly. {#s7-17}

::: note {#s7-18}
**The Opyn Warning for Protocol Builders:** If your protocol creates a token whose value tracks a digital asset's price, lets users post collateral to take leveraged positions, or offers either to retail users who can reach it from the U.S., expect the CFTC to treat it as a swap or a retail commodity transaction. "Power perpetual," "insurance" and "hedging tool" are labels; the CFTC looks at economic substance.
:::

### Key Takeaways {#s7-19}

1. The CFTC found oSQTH (Squeeth) to be a swap and a leveraged or margined retail commodity transaction
2. Opyn was charged with operating an unregistered swap execution facility, acting as an unregistered futures commission merchant, and lacking a customer identification program
3. Minting a token against posted collateral was treated as margin
4. Ineffective geo-blocking counted against Opyn
5. Cooperation earned a reduced $250,000 penalty, and one commissioner dissented on policy grounds
{#s7-20}

Source: [CFTC Release 8774-23](https://www.cftc.gov/PressRoom/PressReleases/8774-23) and the [Opyn order](https://www.cftc.gov/media/9211/enfopynorder090723/download). {#s7-21}

## Review Questions {#review-questions}

::: discuss {#s8-1}
**1.** Distinguish between CFTC administrative proceedings and civil actions in federal court. When does the CFTC choose each pathway? Why have all DeFi enforcement actions been federal court cases rather than administrative proceedings?
:::

::: discuss {#s8-2}
**2.** The CFTC's whistleblower program awards 10-30% of sanctions exceeding $1 million. Analyze the implications for a DeFi protocol operating in violation of the CEA. Who might be potential whistleblowers? How does pseudonymity affect the whistleblower calculus?
:::

::: discuss {#s8-3}
**3.** Compare the LIBOR manipulation scandal to DeFi oracle manipulation. Identify three structural parallels and two key differences. Why does the CFTC's multi-billion dollar LIBOR enforcement program suggest aggressive pursuit of DeFi oracle manipulation?
:::

::: discuss {#s8-4}
**4.** The MF Global case involved misuse of customer segregated funds. Identify the DeFi protocol behavior that most closely parallels MF Global's violation. What regulatory protections exist in TradFi to prevent this? What equivalent protections, if any, exist in DeFi?
:::

::: discuss {#s8-5}
**5.** Analyze the CFTC's DeFi enforcement pattern across all six cases (bZeroX, Ooki DAO, Polymarket, Opyn, Deridex, ZeroEx). What violation type does the CFTC target most frequently? What does the penalty range ($100K-$1.4M) reveal about the CFTC's approach? How does cooperation affect outcomes?
:::

::: discuss {#s8-6}
**6.** The CFTC served Ooki DAO through the Help Chat Box on its website and a post in its governance forum. Evaluate this novel service method: was it legally sound? What precedent does it set for serving other DAOs? What if the DAO had been governed through a different mechanism (e.g., multisig rather than token voting)?
:::

::: discuss {#s8-7}
**7.** A DeFi protocol creates "protection tokens" that pay out if ETH drops below $2,000 before December 31. The protocol markets these as "DeFi insurance," not options. Using CEA §4c(b) and the substance-over-labels reasoning of the Opyn order, analyze whether these protection tokens are commodity options. Does the marketing language ("insurance" vs. "option") affect the CFTC's analysis?
:::

::: discuss {#s8-8}
**8.** You receive a CFTC enforcement order to analyze. It charges a DeFi protocol with CEA §4(a) (unregistered DCM) but does NOT charge CEA §4d (unregistered FCM), even though the protocol holds user collateral. What does this omission suggest about the CFTC's enforcement strategy? Why might the CFTC choose not to charge every available violation?
:::

::: discuss {#s8-9}
**9.** A DeFi perpetual futures protocol receives a CFTC subpoena (Civil Investigative Demand). The protocol's legal counsel recommends full cooperation. Draft a cooperation strategy that maximizes the protocol's chance of receiving favorable settlement terms. Reference the CFTC's 2017 Advisory on Cooperation and the outcomes in the Opyn and Deridex cases.
:::

::: discuss {#s8-10}
**10.** Based on the enforcement pattern analysis in Section 19.3, predict the CFTC's next three DeFi enforcement targets. For each prediction, identify: (a) the protocol type, (b) the CEA violation, (c) the legal precedent the CFTC would establish, and (d) the estimated penalty range. Justify each prediction based on the pattern of prior enforcement.
:::

::: ship {#ship}
**Review Question 9**

A DeFi perpetual futures protocol receives a CFTC subpoena (Civil Investigative Demand). The protocol's legal counsel recommends full cooperation. Draft a cooperation strategy that maximizes the protocol's chance of receiving favorable settlement terms. Reference the CFTC's 2017 Advisory on Cooperation and the outcomes in the Opyn and Deridex cases.
:::

::: explain
- Distinguish between CFTC administrative proceedings and civil actions in federal court. When does the CFTC choose each pathway? Why have all DeFi enforcement actions been federal court cases rather than administrative proceedings?
- Compare the LIBOR manipulation scandal to DeFi oracle manipulation. Identify three structural parallels and two key differences. Why does the CFTC's multi-billion dollar LIBOR enforcement program suggest aggressive pursuit of DeFi oracle manipulation?
:::

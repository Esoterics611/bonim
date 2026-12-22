---
id: emergence
course: decentralized-investment-banking
n: 1
week: 1
title: The Emergence of DAO Investment Banking
locale: en
minutes: 36
status: draft
book: true
sources:
  - vanguard-academy/english-book/part-1-foundations/README.md
  - vanguard-academy/english-book/part-1-foundations/chapter-1-emergence/README.md
  - vanguard-academy/english-book/part-1-foundations/chapter-1-emergence/1.2-dao-economic-entity.md
  - vanguard-academy/english-book/part-1-foundations/chapter-1-emergence/case-study-makerdao.md
  - vanguard-academy/english-book/part-1-foundations/chapter-1-emergence/1.3-ib-function.md
  - vanguard-academy/english-book/part-1-foundations/chapter-1-emergence/1.4-professional-standards.md
  - vanguard-academy/english-book/part-1-foundations/chapter-1-emergence/1.5-market-opportunity.md
  - vanguard-academy/english-book/part-1-foundations/chapter-1-emergence/review-questions.md
---

## Part I Overview {#part-i-overview}

### What This Part Covers {#s1-1}

Part I establishes the intellectual and analytical foundations for the entire handbook. Before we can value protocols, advise on mergers, or manage treasuries, we need to answer three fundamental questions:
1. **What are DAOs, really?** Not the oversimplified "a group that votes" definition — but a precise economic and organizational characterization that supports rigorous financial analysis.
2. **What does investment banking look like for DAOs?** How do traditional IB functions — advisory, underwriting, trading, research, asset management, restructuring — translate to the decentralized context?
3. **How do we analyze DAOs financially?** How do you construct financial statements when there's no 10-K filing? What metrics matter? Where does the data come from?
{#s1-2}

### Chapters {#s1-3}

| Chapter | Topic | You Will Learn |
|---------|-------|---------------|
| **[Chapter 1](/path/decentralized-investment-banking/emergence/1-1-why-this-field-must-exist)** | The Emergence of DAO Investment Banking | Why the field must exist, DAO taxonomy, IB function mapping, professional standards, market opportunity |
| **[Chapter 2](/path/decentralized-investment-banking/financial-analysis/chapter-2-overview)** | Financial Analysis Frameworks | Income statements, balance sheets, cash flows, KPIs, data tools, the protocol deep dive |
{#s1-4}

### Prerequisites {#s1-5}

- Basic understanding of financial statements
- Familiarity with blockchain concepts (wallets, tokens, smart contracts)
- No prior IB experience required
{#s1-6}

### Key Takeaways (Preview) {#s1-7}

By the end of Part I, you will understand that:
1. DAOs are real economic entities generating billions in revenue and managing tens of billions in assets
2. Each traditional IB function has a direct DAO equivalent
3. DAO financial analysis requires constructing statements from on-chain and off-chain data
4. Professional and ethical standards apply fully — adapted, not abandoned
5. The DAO IB market represents a multi-billion dollar fee opportunity for first movers
{#s1-8}

## 1.1 Why This Field Must Exist {#1-1-why-this-field-must-exist}

::: note {#s2-1} Learning Objectives
After completing this chapter, you will be able to:
- Articulate why investment banking services are necessary for DAOs
- Define a DAO in economic and organizational terms (not just "a group that votes")
- Classify DAOs into five categories by economic function
- Map each traditional IB function to its decentralized equivalent
- Describe the ethical and professional standards that govern DAO investment banking
- Estimate the market opportunity for DAO investment banking services
:::

::: note {#s2-2} Key Terms
- **DAO (Decentralized Autonomous Organization)**: A digitally-native organization whose governance rules are encoded in smart contracts, whose membership is represented by tokens, and whose operations are coordinated through on-chain governance
- **Investment Banking**: Professional financial services including advisory, underwriting, trading, research, asset management, and restructuring
- **Financial Intermediation**: The process through which institutions channel capital between those who have it and those who need it
:::

### 1.1 Introduction: Why This Field Must Exist {#s2-3}

The global investment banking industry generates approximately $100 billion in annual revenue across advisory, underwriting, trading, and asset management functions. These services exist because complex economic organizations require sophisticated financial intermediation to allocate capital efficiently, execute transformative transactions, and navigate competitive markets. {#s2-4}

DAOs are complex economic organizations. As of 2024, DAO treasuries collectively manage over **$25 billion in assets**. The largest DAOs — Uniswap, Lido, Arbitrum, Optimism, MakerDAO (now Sky) — operate protocol businesses generating hundreds of millions of dollars in annualized revenue. They employ contributors, ship products, compete for market share, acquire other protocols, raise capital, and make strategic decisions about resource allocation. {#s2-5}

Yet no formalized discipline of investment banking exists to serve them. {#s2-6}

::: warn {#s2-7} The Problem
DAOs today make billion-dollar decisions — treasury diversification, protocol mergers, token launches, strategic pivots — using ad hoc processes, informal governance proposals, and community sentiment rather than rigorous financial analysis. The consequences are predictable: value destruction through poorly structured token launches, failed mergers due to inadequate due diligence, treasury mismanagement that depletes protocol runways, and strategic drift born of absent competitive analysis.
:::

This handbook exists to close that gap. It establishes the intellectual foundations, analytical frameworks, and practical methodologies for a new professional discipline: investment banking for decentralized organizations. {#s2-8}

::: key {#s2-9} Key Point
The students of this course will become the first practitioners of a discipline that every serious DAO will eventually require. There is an enormous first-mover advantage in defining a field before others recognize it needs to exist.
:::

::: discuss {#s2-10}
If DAOs manage $25 billion+ in collective assets and make consequential financial decisions daily, why hasn't a formal IB discipline emerged for them yet? What barriers — cultural, technical, regulatory — have prevented it? And what has changed to make it possible now?
:::

### Section Summary {#s2-11}

- The global IB industry exists because complex organizations need professional financial intermediation
- DAOs are complex economic organizations managing billions in assets — they qualify
- No formalized IB discipline serves DAOs today, creating a market failure and an opportunity
- This handbook builds the intellectual foundations for that discipline
{#s2-12}

## 1.2 The DAO as an Economic Entity {#1-2-the-dao-as-an-economic-entity}

::: note {#s3-1} Learning Objectives
After completing this section, you will be able to:
- Define a DAO in economic and organizational terms
- Identify four critical distinctions between DAOs and traditional corporations
- Classify DAOs into five categories by economic function
- Explain why each category presents different investment banking challenges
:::

::: note {#s3-2} Key Terms
- **Governance Token**: A cryptographic token that confers voting rights over a DAO's decisions; may or may not carry economic rights
- **Residual Claim**: In traditional finance, an equity holder's claim on assets and cash flows after all obligations are met
- **Protocol Revenue**: Fees generated by a protocol's core economic function (e.g., trading fees, stability fees, staking commissions)
- **MEV (Maximal Extractable Value)**: Value that can be captured by reordering, inserting, or censoring transactions within a block
- **MiCA**: The EU's Markets in Crypto-Assets regulation — a comprehensive framework affecting DAO operations
- **Treasury**: A DAO's balance sheet; typically composed of native tokens, stablecoins, LP positions, and vested allocations
:::

Before we can apply investment banking frameworks to DAOs, we must precisely define what a DAO is in economic and organizational terms. The popular understanding — "a group that votes on things using tokens" — is woefully insufficient for financial analysis. {#s3-3}

### 1.2.1 The Legal and Economic Nature of DAOs {#s3-4}

A DAO is a digitally-native organization whose governance rules are encoded in smart contracts deployed on a blockchain, whose membership and economic participation are represented by cryptographic tokens, and whose operations are coordinated through on-chain governance mechanisms supplemented by off-chain communication and execution. {#s3-5}

From an economic perspective, a DAO most closely resembles a **hybrid between a cooperative, a corporation, and a foundation**: {#s3-6}

| Characteristic | Cooperative | Corporation | Foundation | DAO |
|---|---|---|---|---|
| Member participation | Direct | Delegated (board) | Limited | Direct (token-weighted) |
| Revenue generation | Yes | Yes | Sometimes | Yes |
| Profit motive | Shared | Shareholder-focused | Mission-driven | Varies |
| Strategic objectives | Yes | Yes | Yes | Yes (protocol growth) |
| Public good maintenance | Sometimes | Rarely | Core mission | Often (open protocols) |
{#s3-7}

::: key {#s3-8} Key Point
A DAO is not just a governance experiment. It is an economic entity that generates revenue, holds assets, and pursues strategic objectives — and it requires the same quality of financial analysis as any traditional organization.
:::

#### Critical Distinctions from Traditional Corporate Entities {#s3-9}

#### Ownership Structure {#s3-10}

In a traditional corporation, equity represents a residual claim on assets and cash flows, with well-defined rights (dividends, liquidation preference, voting). In a DAO, governance tokens may or may not confer economic rights. Some tokens (UNI, for example) represent pure governance power with no direct claim on protocol revenue. Others (MKR, now SKY) function as backstop capital with economic exposure to protocol performance. {#s3-11}

::: warn {#s3-12} Common Mistake
Treating all governance tokens as equivalent to equity. A governance token with no revenue rights is fundamentally different from one with fee capture or burn mechanics. This distinction is central to valuation (covered in Part II).
:::

#### Jurisdictional Status {#s3-13}

Most DAOs operate without formal legal incorporation, though this is rapidly evolving. Wyoming, the Marshall Islands, and the Cayman Islands have enacted DAO-specific legislation. The EU's MiCA regulation creates a regulatory framework that indirectly affects DAO operations. For investment banking purposes, the legal wrapper (or absence thereof) significantly affects deal structuring, liability allocation, and regulatory compliance. {#s3-14}

#### Revenue Mechanics {#s3-15}

Traditional companies generate revenue through the sale of goods and services. DAOs generate revenue through protocol fees, MEV capture, treasury yield, and service provision. Understanding these revenue mechanics — their sustainability, defensibility, and growth characteristics — is foundational to every valuation and advisory exercise in this handbook. {#s3-16}

#### Treasury as Balance Sheet {#s3-17}

A DAO's treasury is its balance sheet. Unlike a traditional corporation with physical assets, receivables, and inventory, a DAO treasury is typically composed of:
- Native governance tokens
- Stablecoins and reserve assets (ETH, USDC)
- LP positions and yield-bearing instruments
- Vested/unvested token allocations to contributors and investors
{#s3-18}

::: key {#s3-19} Key Point
The composition, management, and strategic deployment of the treasury is one of the most consequential decisions a DAO makes. Treasury advisory is a core investment banking function developed in Part V.
:::

### 1.2.2 A Taxonomy of DAOs by Economic Function {#s3-20}

For investment banking purposes, DAOs can be classified into five distinct categories based on their primary economic function. Each category presents different valuation challenges, M&A dynamics, and capital structure considerations. {#s3-21}

#### Protocol DAOs {#s3-22}

**Examples:** Uniswap, Aave, Lido, Chainlink {#s3-23}

Govern decentralized protocols that provide financial or infrastructure services. These are the closest analogs to traditional companies — they generate recurring protocol revenue, have identifiable competitive moats, and their tokens can be valued using adapted versions of traditional financial models. {#s3-24}

**IB Focus:** Valuation, M&A advisory, capital structure, treasury management {#s3-25}

Protocol DAOs are the **primary focus** of this handbook. {#s3-26}

#### Investment DAOs {#s3-27}

**Examples:** The LAO, MetaCartel Ventures, BitDAO (now Mantle) {#s3-28}

Pool capital for collective investment. These function similarly to venture capital funds or investment syndicates. {#s3-29}

**IB Focus:** Fund structuring, portfolio valuation, LP relations, deal sourcing {#s3-30}

#### Social DAOs {#s3-31}

**Examples:** Friends With Benefits (FWB), Bankless DAO {#s3-32}

Organize communities around shared interests, identity, or cultural production. While seemingly peripheral to IB, social DAOs with significant treasuries and revenue streams (membership fees, media monetization, event revenue) increasingly require sophisticated financial advisory. {#s3-33}

**IB Focus:** Membership economics, media monetization, treasury management {#s3-34}

#### Service DAOs {#s3-35}

**Examples:** Raid Guild, DXdao {#s3-36}

Provide professional services through decentralized contributor networks. These resemble professional services firms. {#s3-37}

**IB Focus:** Human capital valuation, client relationships, recurring revenue analysis {#s3-38}

#### Collector DAOs {#s3-39}

**Examples:** PleasrDAO, FlamingoDAO {#s3-40}

Acquire and manage digital assets. These function as investment vehicles focused on NFTs and digital art. {#s3-41}

**IB Focus:** Specialized valuation frameworks for illiquid, non-fungible assets {#s3-42}

::: discuss {#s3-43}
Consider how the investment banking needs differ dramatically across these categories. A Protocol DAO generating $200M in annual revenue needs DCF valuation and M&A advisory. A Collector DAO holding rare NFTs needs appraisal and liquidity advisory. Same discipline, radically different toolkits. How would you staff an IB team to serve all five?
:::

### Section Summary {#s3-44}

- DAOs are economic hybrids combining features of cooperatives, corporations, and foundations
- Four critical distinctions from traditional entities: ownership structure, jurisdictional status, revenue mechanics, and treasury-as-balance-sheet
- Five DAO categories exist (Protocol, Investment, Social, Service, Collector), each with distinct IB needs
- Protocol DAOs — with recurring revenue and competitive moats — are the primary focus of this handbook
{#s3-45}

## Case Study: MakerDAO {#case-study-makerdao}

::: note {#s4-1} Protocol Snapshot
| Attribute | Value |
|-----------|-------|
| Protocol | MakerDAO (rebranded as Sky in 2024) |
| Category | Protocol DAO — Stablecoin Issuer / Lending |
| Launched | 2017 |
| Core Product | DAI stablecoin, generated by depositing collateral into Maker Vaults |
| Revenue Model | Stability fees (interest on borrowed DAI) + liquidation penalties |
| 2023 Revenue | $200M+ annualized (primarily from RWA stability fees) |
| Token | MKR (now SKY) — governance + backstop capital |
:::

MakerDAO provides the foundational case study for understanding DAOs as economic entities requiring investment banking services. Its history illustrates nearly every category of IB activity this course covers. {#s4-2}

### How It Works {#s4-3}

Users generate the DAI stablecoin by depositing collateral into Maker Vaults. The protocol earns revenue through stability fees (interest on borrowed DAI) and liquidation penalties. MKR token holders govern the protocol and serve as the backstop of last resort — if the system becomes undercollateralized, new MKR tokens are minted and sold to recapitalize the protocol. {#s4-4}

::: key {#s4-5} Key Point
MakerDAO's revenue figure ($200M+ annualized) places it in the range of a mid-cap traditional financial services company. This is not a toy — it is a real business requiring real financial advisory.
:::

### Investment Banking Activities Illustrated {#s4-6}

#### Valuation {#s4-7}

MKR was valued by the market at various points between $500 million and $3 billion. Fundamental valuation requires modeling:
- DAI supply growth
- Stability fee revenue across collateral types
- Collateral mix evolution (especially the shift to Real World Assets)
- The unique "burn-and-mint" token economics
{#s4-8}

These valuation techniques are covered in **Part II**. {#s4-9}

#### Strategic Transformation {#s4-10}

The "Endgame" plan proposed by founder Rune Christensen in 2022 was, in investment banking terms, a **comprehensive strategic restructuring**:
- Creation of "SubDAOs" (analogous to spin-off subsidiaries)
- Rebranding (SKY replacing MKR, USDS replacing DAI)
- Fundamental repositioning of competitive strategy
{#s4-11}

An investment bank advising on this transformation would have conducted competitive analysis, valued the constituent parts, structured the organizational redesign, and managed stakeholder communications — exactly the services covered in **Part VI**. {#s4-12}

#### Capital Allocation {#s4-13}

MakerDAO's decision to allocate over **$1 billion** of its reserves to U.S. Treasury bills through entities like BlockTower and Monetalis was a major treasury management decision requiring:
- Counterparty risk assessment
- Yield optimization
- Liquidity management
- Regulatory considerations
{#s4-14}

This type of analysis is covered in **Part V**. {#s4-15}

#### M&A Activity {#s4-16}

The SubDAO structure effectively created entities that could acquire specialized protocol functions. The creation of **Spark Protocol** (a lending market forked from Aave) as a SubDAO represented an internal "acquisition" — building rather than buying, but with the same strategic logic of vertical integration that an investment banker would analyze. {#s4-17}

#### Governance as Stakeholder Management {#s4-18}

Every major MakerDAO decision required navigating the preferences of:
- MKR holders (governance power)
- DAI holders (stability concerns)
- Vault users (fee sensitivity)
- Core unit contributors (operational continuity)
- The broader DeFi ecosystem (composability and trust)
{#s4-19}

This stakeholder management function is precisely what investor relations and strategic advisory services provide in traditional finance. {#s4-20}

::: discuss {#s4-21}
Of the five IB activities illustrated above, which would have provided the most value to MakerDAO token holders if a professional IB firm had been engaged? Consider: was the Endgame restructuring well-executed from a financial advisory standpoint? What would a banker have done differently?
:::

### Case Study Takeaway {#s4-22}

::: key {#s4-23} Key Analytical Takeaway
MakerDAO demonstrates that DAOs are not theoretical constructs or governance experiments. They are real economic entities managing billions of dollars, making consequential strategic decisions, and operating in competitive markets. They need — and will pay for — professional investment banking services.
:::

**Related Sections:**
- [1.2 The DAO as an Economic Entity](/path/decentralized-investment-banking/emergence/1-2-the-dao-as-an-economic-entity) — the framework for classifying DAOs
- [1.3 The Investment Banking Function](/path/decentralized-investment-banking/emergence/1-3-the-investment-banking-function) — how traditional IB maps to DAO advisory
{#s4-24}

## 1.3 The Investment Banking Function {#1-3-the-investment-banking-function}

::: note {#s5-1} Learning Objectives
After completing this section, you will be able to:
- Describe the six core functions of traditional investment banking
- Map each traditional function to its DAO equivalent
- Explain how the advisory engagement model changes when your client is a DAO
- Identify the key differences in compensation, conflict management, and deliverable format
:::

::: note {#s5-2} Key Terms
- **Advisory Services**: Counsel on strategic transactions (M&A, divestitures, restructurings)
- **Underwriting**: Facilitating issuance of securities (equity or debt) to raise capital
- **TGE (Token Generation Event)**: The DAO equivalent of an IPO — the initial distribution of a protocol's token
- **Market Making**: Providing liquidity by posting bid and ask prices for a security or token
- **Fairness Opinion**: An independent assessment that a proposed transaction price is fair to shareholders/token holders
- **Engagement Letter**: The formal agreement between an investment bank and its client defining scope, fees, and terms
:::

### 1.3.1 Core Functions of Traditional Investment Banking {#s5-3}

To build a framework for decentralized investment banking, we must first understand what traditional investment banks actually do. The industry performs **six core functions**: {#s5-4}

| Function | What It Does | How Fees Work |
|----------|-------------|---------------|
| **Advisory** | M&A, divestitures, restructurings, fairness opinions | 1-3% of deal value + retainer |
| **Underwriting** | IPOs, secondary offerings, bond issuances | 3-7% (equity) / 0.5-2% (debt) |
| **Sales & Trading** | Market-making, block trading, liquidity provision | Bid-ask spreads, commissions |
| **Research** | Equity research, credit analysis, industry reports | Supports advisory & trading clients |
| **Asset Management** | Managing portfolios for institutions and HNW clients | 1-2% AUM + performance fees |
| **Restructuring** | Distressed debt, Chapter 11, turnaround advisory | Retainer + success fees |
{#s5-5}

### 1.3.2 Mapping Traditional Functions to the DAO Context {#s5-6}

Each traditional function has a direct analog in the DAO ecosystem. This mapping establishes the framework for the entire handbook. {#s5-7}

#### Traditional IB {#s5-8}

1. **Advisory Services** — Advise CEO and board on M&A, strategy
2. **Underwriting** — Manage IPOs and bond issuances
3. **Sales & Trading** — Provide institutional liquidity
4. **Research** — Publish equity/credit research
5. **Asset Management** — Manage client portfolios
6. **Restructuring** — Navigate financial distress
{#s5-9}

#### DAO Equivalent {#s5-10}

1. **DAO Strategic Advisory** — Advise governance community through proposals, delegate communication, and published analysis
2. **TGE Management** — Design tokenomics, manage launch, coordinate market makers, secure exchange listings
3. **DeFi Market Making** — Provide DEX liquidity, manage AMM positions, facilitate OTC token transactions
4. **Protocol Research & Due Diligence** — Analyze protocol mechanics, smart contract risk, competitive positioning
5. **DAO Treasury Management** — Asset allocation, risk management, yield optimization for the DAO treasury
6. **Protocol Restructuring** — Token holder coordination, emergency governance, treasury triage, strategic pivots
{#s5-11}

::: key {#s5-12} Key Point
The fundamental shift is in *who the client is*. In traditional IB, you advise a CEO and board — a small group of decision-makers. In DAO IB, you advise a governance community — a distributed set of token holders. You must persuade a community, not merely advise a C-suite.
:::

### 1.3.3 The DAO Investment Banking Engagement Model {#s5-13}

Traditional engagements follow a clear path: company retains bank via engagement letter, bank performs analysis, bank is compensated through deal-linked fees. For DAOs, every step must be adapted. {#s5-14}

#### Mandate Origination {#s5-15}

Rather than a CEO calling a banker, DAO advisory mandates originate through **governance proposals**. A proposal requesting advisory services must be submitted, debated, and approved by token holders. This means the investment banker must be skilled not only in financial analysis but in **governance communication** — framing the value proposition of advisory services in a way that persuades a distributed stakeholder base. {#s5-16}

#### Compensation Structures {#s5-17}

| Structure | Description | Pros | Cons |
|-----------|-------------|------|------|
| **Fixed token grants** | Treasury allocates native tokens | Aligns advisor with protocol | Exposes advisor to token price risk |
| **Stablecoin success fees** | USDC/DAI paid on deal completion | Mirrors traditional fee structure | Less alignment with long-term protocol health |
| **Streaming payments** | Ongoing compensation via Sablier/Superfluid | Suits retained advisory | Complex to set up and manage |
| **Hybrid** | Stable base + token upside | Best incentive alignment | Most complex to negotiate |
{#s5-18}

#### Conflict of Interest Management {#s5-19}

::: warn {#s5-20} Common Mistake
Assuming that on-chain transparency eliminates conflict of interest problems. While all token holdings are publicly visible on-chain, conflicts are actually *more pervasive* in DAO IB — advisors almost always hold governance tokens in client DAOs. Best practice requires: full disclosure of holdings, recusal from governance votes on advised matters, and clear separation between advisory recommendations and personal positions.
:::

#### Deliverable Format {#s5-21}

Traditional IB deliverables — pitch books, fairness opinions, information memoranda — are confidential documents shared with a limited audience. In the DAO context, much advisory work product must be **public or semi-public** to support governance decision-making. {#s5-22}

This creates both challenges (competitors can see your analysis) and opportunities (transparent, high-quality analysis builds reputation and attracts future mandates). {#s5-23}

::: discuss {#s5-24}
If your advisory analysis must be public to support governance voting, how do you maintain competitive advantage as a DAO investment bank? What becomes the moat — proprietary data, analytical quality, relationship capital, or something else?
:::

### Section Summary {#s5-25}

- Traditional IB has six core functions; each maps directly to a DAO equivalent
- The fundamental difference is the client: distributed governance community vs. corporate C-suite
- Engagement mandates originate through governance proposals, not phone calls
- Compensation can be token-based, stablecoin-based, streaming, or hybrid
- Conflicts of interest are more transparent but also more pervasive in the DAO context
- Advisory deliverables are often public, changing the competitive dynamics
{#s5-26}

## 1.4 Professional Standards & Ethics {#1-4-professional-standards-and-ethics}

::: note {#s6-1} Learning Objectives
After completing this section, you will be able to:
- Apply CFA ethical standards to the decentralized finance context
- Explain how fiduciary duty operates when the client is a DAO
- Identify the key AML/KYC compliance obligations for DAO investment bankers
- Recognize and navigate ethical dilemmas unique to token-based advisory
:::

::: note {#s6-2} Key Terms
- **Fiduciary Duty**: The legal and ethical obligation to act in the best interest of clients, placing their interests above your own
- **MNPI (Material Non-Public Information)**: Information that would affect an investment decision and is not yet publicly available
- **FATF**: Financial Action Task Force — the intergovernmental body that sets global AML standards
- **VASP (Virtual Asset Service Provider)**: Any entity that facilitates virtual asset transactions — a classification that may apply to DAO investment bankers
- **AML/KYC**: Anti-Money Laundering / Know Your Customer — regulatory frameworks requiring identity verification and transaction monitoring
- **Chinese Wall**: An information barrier within a firm preventing conflicts of interest between advisory and trading functions
:::

### 1.4.1 Adapting CFA Ethical Standards to Decentralized Finance {#s6-3}

The CFA Institute's Code of Ethics and Standards of Professional Conduct provides the gold standard for ethical behavior in investment management. These standards must be **adapted — not abandoned** — for the decentralized context. {#s6-4}

#### Standard I: Professionalism — Integrity of Capital Markets {#s6-5}

In traditional finance, this standard prohibits insider trading and market manipulation. In the DAO context, MNPI exists but operates differently. {#s6-6}

::: note {#s6-7} Example: MNPI in DAOs
A DAO contributor with advance knowledge of a governance proposal that will significantly affect token price has information comparable to corporate insider knowledge. Imagine knowing, before public announcement, that:
- A major protocol will activate its fee switch (potentially doubling token value)
- A treasury diversification will sell 10% of native tokens (creating sell pressure)
- A merger with another protocol is being negotiated

**Best practice:** Any person with access to pre-publication governance proposals, treasury decisions, or strategic initiatives should be restricted from trading the protocol's token until the information becomes public.
:::

::: warn {#s6-8} Common Mistake
Assuming that because DeFi is "decentralized," insider trading rules don't apply. They do — both ethically and increasingly legally. The SEC has brought enforcement actions based on insider knowledge of token listings and protocol changes.
:::

Market manipulation in DeFi takes forms not seen in traditional markets:
- **Wash trading** on DEXs to inflate volume metrics
- **Governance attacks** using flash-loaned tokens
- **Coordinated pump-and-dump schemes** in low-liquidity token markets
{#s6-9}

The DAO investment banker must not participate in or facilitate any such activities. {#s6-10}

#### Standard III: Duties to Clients {#s6-11}

When your client is a DAO, "duties to clients" means duties to the **entire token holder community** — not just the delegates or core team members you interact with directly. {#s6-12}

::: key {#s6-13} Key Point
Your analysis and recommendations must serve the protocol's long-term interests, even when that conflicts with the preferences of the core team or large token holders who originated the engagement. This is a higher standard of care than traditional IB, where you serve the corporation's board.
:::

Confidentiality is more nuanced in the DAO context. While certain information (security vulnerabilities, pre-publication partnership details) must remain confidential, the general expectation is transparency. The DAO investment banker must clearly delineate what requires confidentiality and what should be disclosed to the community. {#s6-14}

#### Standard V: Investment Analysis and Recommendations {#s6-15}

Diligence and reasonable basis are paramount. The DAO investment banker must have a thorough understanding of:
- The protocol's smart contract architecture
- Governance mechanisms
- Tokenomics
- Competitive landscape
- Risk factors
{#s6-16}

...before issuing any recommendation. {#s6-17}

::: warn {#s6-18} Common Mistake
"Move fast and break things" is not an acceptable standard when advising on decisions that affect the financial interests of thousands of token holders. The tendency in crypto culture toward promotional language and hyperbolic claims is antithetical to professional investment banking standards.
:::

### 1.4.2 Fiduciary Duty in a Decentralized Context {#s6-19}

Fiduciary duty raises novel questions in the DAO context: {#s6-20}

**To whom is the duty owed?** {#s6-21}

In traditional advisory, the duty is owed to the corporation (not individual shareholders). For DAOs, the duty is owed to the protocol and its community of stakeholders — token holders, users, contributors, and the broader ecosystem that depends on the protocol's continued operation. {#s6-22}

**What happens when stakeholder interests conflict?** {#s6-23}

| Stakeholder | Typical Preference | Potential Conflict |
|-------------|-------------------|-------------------|
| Token holders | Short-term price appreciation | May favor aggressive buybacks over treasury conservation |
| Users | Lower fees | Conflicts with higher revenue for token holders |
| Contributors | Stable compensation | Competes with treasury conservation |
| Ecosystem partners | Protocol stability | May resist needed but disruptive changes |
{#s6-24}

The DAO investment banker must navigate these tensions transparently, presenting analysis that acknowledges trade-offs rather than advocating for one constituency over others. {#s6-25}

**How is fiduciary duty enforced?** {#s6-26}

In traditional finance: regulatory sanctions, civil liability, criminal prosecution. In the DAO context, enforcement is still developing. **Reputation** — on-chain and off-chain — serves as the primary enforcement mechanism. The DAO investment banker's track record of honest, competent service is their most valuable asset. {#s6-27}

### 1.4.3 Anti-Money Laundering and Regulatory Compliance {#s6-28}

DAO investment banking does not operate in a regulatory vacuum. {#s6-29}

::: warn {#s6-30} Critical Warning
The decentralized ethos of crypto should not be confused with a license to ignore the law. AML, KYC, and sanctions compliance obligations apply to anyone providing financial services, regardless of whether those services are delivered in a traditional or decentralized context.
:::

The FATF has issued guidance clarifying that certain DAO activities may trigger obligations under the FATF Recommendations. If a DAO investment banker facilitates token sales, treasury management, or other VASP activities, compliance with local AML regulations is required. {#s6-31}

**Best practice for DAO investment banking firms:**
1. Establish AML/KYC procedures appropriate to your operating jurisdictions
2. Screen counterparties against OFAC and other sanctions lists
3. Maintain transaction records sufficient to demonstrate compliance
4. Refuse engagements with DAOs or individuals that present unacceptable AML risk
5. Engage qualified legal counsel for ongoing regulatory compliance
{#s6-32}

::: note {#s6-33} Landmark Case: CFTC v. Ooki DAO (2022)
The CFTC's enforcement action against Ooki DAO established that DAOs can be held liable as unincorporated associations. This precedent means that DAO governance participants — including advisors — may face personal liability for regulatory violations. Every DAO advisory engagement must account for this reality.
:::

### Section Summary {#s6-34}

- CFA ethical standards apply to DAO IB — adapted, not abandoned
- MNPI exists in DAOs (pre-publication governance proposals, strategic plans) and trading restrictions should apply
- Fiduciary duty is owed to the protocol and its entire community, not just the core team
- Stakeholder conflicts are inevitable; the banker presents transparent trade-off analysis
- AML/KYC compliance is mandatory, not optional, for professional DAO investment bankers
- Reputation is the primary enforcement mechanism for professional standards in this space
{#s6-35}

## 1.5 Market Opportunity & Career Path {#1-5-market-opportunity-and-career-path}

::: note {#s7-1} Learning Objectives
After completing this section, you will be able to:
- Estimate the total addressable market for DAO investment banking services
- Describe the four career levels and their responsibilities
- Identify the skills unique to DAO IB that don't exist in traditional career paths
:::

::: note {#s7-2} Key Terms
- **TAM (Total Addressable Market)**: The total revenue opportunity available if a product or service achieves 100% market share
- **Fee Pool**: The aggregate fees available in a market segment (e.g., total advisory fees across all deals)
- **Basis Point**: One hundredth of a percentage point (0.01%); 50 basis points = 0.50%
- **AUM (Assets Under Management)**: Total market value of assets managed on behalf of clients
:::

### 1.5.1 Sizing the DAO Investment Banking Market {#s7-3}

The total addressable market can be estimated by analogy to traditional IB fee pools: {#s7-4}

| Service Area | Market Assumption | Fee Rate | Annual Fee Pool |
|-------------|-------------------|----------|----------------|
| **M&A Advisory** | $10B in annual DAO transaction volume | 2% | $200M |
| **Token Launches (TGE)** | Hundreds of launches/year at $0.5-2M each | Varies | $500M - $2B |
| **Treasury Management** | $25B+ in manageable DAO treasuries | 50 bps | $125M |
| **Strategic Advisory Retainers** | Hundreds of DAOs at $100K-$500K each | Flat fee | $100M - $500M |
| **Total Estimated Market** | | | **$1-3B near-term** |
{#s7-5}

::: key {#s7-6} Key Point
These estimates are deliberately conservative. They assume the DAO ecosystem does not significantly expand from current levels — which contradicts every growth trend in the market. The realistic five-year projection is $5-10B in annual fee revenue as the ecosystem matures and regulatory clarity enables institutional participation.
:::

::: discuss {#s7-7}
Traditional investment banking is a $100B/year industry serving traditional corporations. If DAOs represent even 5% of the global organizational landscape in 10 years, DAO IB could be a $5B+ industry. What would need to happen for that scenario to materialize? What could prevent it?
:::

### 1.5.2 Career Paths in DAO Investment Banking {#s7-8}

The career path mirrors the traditional IB hierarchy while incorporating skills unique to the decentralized context. {#s7-9}

#### Analyst (Years 1-3) {#s7-10}

**Core Responsibilities:**
- Financial modeling and protocol research
- Tokenomics analysis and smart contract reading
- Governance proposal drafting
- Data collection and dashboard building
{#s7-11}

**Required Skills:**
- Traditional: DCF modeling, comparable analysis, LBO modeling
- DeFi-specific: Dune Analytics, DefiLlama, on-chain data analysis
- Technical: Reading Solidity/Vyper at a functional level
{#s7-12}

**Day-to-day:** Building models, writing research memos, monitoring protocol KPIs, supporting senior team members on live engagements. {#s7-13}

#### Associate (Years 3-6) {#s7-14}

**Core Responsibilities:**
- Client relationship management
- Transaction execution and deal structuring
- Senior presentation preparation
- Day-to-day engagement leadership
{#s7-15}

**Growth Focus:**
- Developing specialized vertical expertise (DeFi protocols, infrastructure, L2s)
- Building direct relationships with protocol teams
- Leading workstreams on mid-size engagements
{#s7-16}

#### Vice President (Years 6-10) {#s7-17}

**Core Responsibilities:**
- Origination of new mandates
- Governance navigation and stakeholder management
- Quality control of all analytical output
- Primary relationship manager for medium engagements
{#s7-18}

**Leadership Focus:**
- Mentoring analysts and associates
- Developing firm methodology and frameworks
- Publishing thought leadership
{#s7-19}

#### Managing Director (Years 10+) {#s7-20}

**Core Responsibilities:**
- Senior relationships with the largest DAOs
- Strategic vision for the practice
- Thought leadership through research and commentary
- Revenue generation and firm building
{#s7-21}

**Market Position:**
- Recognized authority whose opinions move markets
- Involvement in a transaction signals quality and credibility
- Defines the standards for the profession
{#s7-22}

#### Skills Unique to DAO Investment Banking {#s7-23}

These capabilities do not exist in traditional IB career paths:
1. **Smart Contract Literacy** — The ability to read and understand Solidity or Vyper code at a functional level. You don't need to be a developer, but you must understand what the protocol's contracts actually do.
2. **Governance Mechanism Design** — Understanding how different voting systems, quorum requirements, and delegation models affect decision-making and deal execution.
3. **On-Chain Analytics** — Proficiency with blockchain data tools (Dune, Etherscan, Nansen) to extract insights that don't exist in traditional data sources.
4. **Community Communication** — The ability to write clearly and persuasively for a public audience of token holders. This is fundamentally different from writing a confidential pitch book for a board of directors.
{#s7-24}

::: key {#s7-25} Key Point
The combination of traditional finance skills and crypto-native capabilities creates a rare and valuable profile. Professionals who can build a DCF model *and* write a Dune query *and* draft a governance proposal will be in extraordinary demand.
:::

### Section Summary {#s7-26}

- The DAO IB market is estimated at $1-3B near-term, growing to $5-10B
- Four career levels mirror traditional IB: Analyst, Associate, VP, Managing Director
- Four unique skills differentiate DAO IB: smart contract literacy, governance mechanism design, on-chain analytics, and community communication
- First movers who build these skills now will define the profession
{#s7-27}

## Review Questions {#review-questions}

Test your understanding of the core concepts from Chapter 1. Try to answer each question before expanding the guidance. {#s8-1}

### Question 1 {#s8-2}

::: discuss {#s8-3}
Explain the five primary categories of DAOs by economic function and describe how investment banking service needs differ across categories.
:::

::: reveal {#s8-4} Reveal Answer Guidance
**The five categories are:**

1. **Protocol DAOs** (Uniswap, Aave, Lido) — Closest to traditional companies. IB services focus on valuation, M&A advisory, capital structure optimization, and treasury management. These are the primary focus of the handbook.

2. **Investment DAOs** (The LAO, MetaCartel Ventures) — Function like VC funds. IB needs center on fund structuring, portfolio valuation, and LP relations.

3. **Social DAOs** (FWB, Bankless DAO) — Community-driven organizations. Require advisory on membership economics, media monetization, and treasury management for community treasuries.

4. **Service DAOs** (Raid Guild, DXdao) — Professional services networks. Valuation challenges revolve around human capital, client relationships, and recurring revenue.

5. **Collector/Curator DAOs** (PleasrDAO, FlamingoDAO) — Digital asset investment vehicles. Need specialized frameworks for illiquid, non-fungible assets.

**Key differentiator:** Protocol DAOs have the most direct analogy to traditional corporate IB because they generate recurring revenue and have identifiable competitive moats. Other categories require more specialized frameworks.
:::

### Question 2 {#s8-5}

::: discuss {#s8-6}
A DAO's treasury holds $50 million in stablecoins, $200 million in native tokens (at market price), and $30 million in ETH. Monthly operational expenses are $4 million.

Calculate the DAO's runway under:
- **(a)** An assumption that native tokens can be liquidated at full market value
- **(b)** An assumption that native tokens are illiquid and cannot be sold

Discuss the analytical implications of the difference.
:::

::: reveal {#s8-7} Reveal Hint
Use the runway formula from Section 2.1.3:

```text
Runway (months) = Liquid Treasury Assets / Monthly Net Operating Cash Outflow
```

Consider which assets qualify as "liquid" under each scenario.
:::

::: reveal {#s8-8} Reveal Full Solution
**Scenario A — Full Liquidity:**

Liquid assets = $50M (stablecoins) + $200M (native tokens) + $30M (ETH) = **$280M**

Runway = $280M / $4M = **70 months (5.8 years)**

**Scenario B — Native Tokens Illiquid:**

Liquid assets = $50M (stablecoins) + $30M (ETH) = **$80M**

Runway = $80M / $4M = **20 months (1.7 years)**

**Analytical Implications:**

The 50-month difference (4+ years!) demonstrates the **"treasury paradox"** — the DAO is simultaneously wealthy on paper and potentially cash-constrained in practice.

In reality, the truth lies between the two extremes. Native tokens *can* be sold, but:
- Large sales create significant price impact (depressing the value of remaining holdings)
- Market conditions during the selling period are unpredictable
- Selling native tokens sends a negative signal to the market

A sophisticated analysis would apply a **liquidity discount** (typically 30-70%) to the native token holdings based on token liquidity depth, and model the runway under multiple scenarios.

This is precisely why DAO treasury management advisory is a core IB function.
:::

### Question 3 {#s8-9}

::: discuss {#s8-10}
Describe three ways in which fiduciary duty operates differently for a DAO investment banker compared to a traditional investment banker advising a publicly-traded corporation.
:::

::: reveal {#s8-11} Reveal Answer Guidance
**Three key differences:**

1. **The beneficiary is broader.** Traditional IB fiduciary duty runs to the corporation (represented by its board). DAO fiduciary duty runs to the protocol and its entire community — token holders, users, contributors, and ecosystem partners. There is no board to serve as a proxy for community interests.

2. **Stakeholder conflicts are more visible and direct.** In a corporation, the board mediates between management and shareholders. In a DAO, conflicts between token holders (who want price appreciation), users (who want low fees), and contributors (who want stable pay) play out in public governance forums. The banker must present transparent trade-off analysis rather than privately advising one constituency.

3. **Enforcement is reputation-based rather than legal.** Traditional fiduciary breaches can result in regulatory sanctions, civil liability, and criminal prosecution. DAO enforcement mechanisms are still developing — reputation (on-chain track record, public analysis quality) is the primary accountability mechanism. This makes *building and maintaining professional reputation* even more critical in DAO IB than in traditional finance.

**Strong answers will also note:** the transparency paradox — on-chain transparency makes conflicts of interest more visible but doesn't eliminate them, and may actually make it harder for advisors to take contrarian positions.
:::

### Question 4 {#s8-12}

::: discuss {#s8-13}
You are constructing an income statement for a lending protocol. The protocol facilitates $500 million in active loans with an average interest rate of 8%. The protocol retains 15% of interest collected as protocol revenue. Calculate annual protocol revenue. If the DAO spends $3 million per month on operations, is the protocol self-sustaining?
:::

::: reveal {#s8-14} Reveal Hint
Break this into two steps:
1. Calculate total interest generated → then protocol's share
2. Compare annual revenue to annual expenses
:::

::: reveal {#s8-15} Reveal Full Solution
**Step 1: Calculate gross interest**

$500M in loans × 8% interest rate = **$40M in annual interest generated**

**Step 2: Calculate protocol revenue**

$40M × 15% protocol take rate = **$6M in annual protocol revenue**

**Step 3: Calculate annual expenses**

$3M/month × 12 months = **$36M in annual operational expenses**

**Step 4: Assess sustainability**

Revenue: $6M
Expenses: $36M
**Net: -$30M per year**

**The protocol is NOT self-sustaining.** It runs at a significant operating loss and must fund the $30M annual deficit from its treasury.

If the treasury holds $100M in liquid assets, runway = $100M / $2.5M monthly deficit = 40 months.

**To become self-sustaining, the protocol would need to:**
- Increase active loans to ~$3B (6x growth) at current rates, OR
- Increase the protocol take rate from 15% to ~90% (likely uncompetitive), OR
- Dramatically reduce operating expenses, OR
- Some combination of the above

This type of analysis is exactly what a DAO investment banker would present in a strategic advisory engagement.
:::

### Question 5 {#s8-16}

::: discuss {#s8-17}
Explain why Total Value Locked (TVL) is an imperfect measure of protocol success. What supplementary metrics would you use to assess a DeFi lending protocol's true economic health?
:::

::: reveal {#s8-18} Reveal Answer Guidance
**TVL limitations:**

1. **Inflatable via recursive strategies** — Users can deposit, borrow against deposits, redeposit, and repeat, artificially inflating TVL
2. **Incentive-driven, not organic** — TVL attracted by token incentives leaves when rewards end ("mercenary capital")
3. **Cross-protocol double-counting** — The same dollar deposited in Protocol A, then used as collateral in Protocol B, appears in both TVLs
4. **Composition matters** — $1B in stablecoins vs. $1B in volatile altcoins represent very different risk and utility profiles
5. **Says nothing about revenue** — High TVL with zero fees generates no value for token holders

**Supplementary metrics for a lending protocol:**

- **Protocol Revenue** (net fees accruing to treasury/token holders)
- **Revenue per TVL** (capital efficiency — how much revenue per dollar locked)
- **Utilization Rate** (what % of deposited capital is actively being borrowed)
- **Daily Active Users / Unique Borrowers** (demand-side health)
- **Bad Debt / Liquidation Efficiency** (risk management quality)
- **Market Share** (% of total lending market by volume or TVL)
- **Governance Participation Rate** (community engagement health)
- **Developer Activity** (GitHub commits, feature velocity)

**Strong answers will emphasize** that no single metric tells the full story — the protocol deep dive framework (Section 2.4) integrates multiple dimensions.
:::

### Question 6 {#s8-19}

::: discuss {#s8-20}
You are a DAO investment banker asked to advise on a fee switch proposal. The protocol generates $300 million in annual fees for service providers (liquidity providers). A 10% fee switch would redirect $30 million annually to the DAO treasury. What analysis would you perform?
:::

::: reveal {#s8-21} Reveal Answer Guidance
**A comprehensive advisory would analyze:**

**1. Competitive Impact**
- Would a fee switch drive liquidity to competing protocols?
- How price-sensitive are LPs? Model LP retention under various fee switch levels (5%, 10%, 15%, 20%)
- What is the protocol's competitive moat (network effects, integrations, brand) that would retain LPs despite lower returns?

**2. Revenue and Valuation Impact**
- Model treasury revenue under the fee switch
- Calculate resulting P/E and P/S ratios vs. comparable protocols
- Estimate token price impact using DCF with the new revenue stream
- Compare "value created for token holders" vs. "value transferred from LPs"

**3. Regulatory Risk**
- Does distributing protocol revenue to token holders strengthen the argument that the token is a security?
- Review SEC guidance on the Howey test in this context
- Assess jurisdictional exposure and legal structuring options

**4. Strategic Timing**
- Is the protocol's market share growing or declining?
- Is competitive intensity increasing (new entrants, aggregator dominance)?
- Would the fee switch be better implemented during a period of dominance or vulnerability?

**5. Implementation Design**
- Should the fee go to the treasury (for operational use) or directly to token holders (via buyback/burn or staking rewards)?
- Should the fee switch be gradual (phased in) or immediate?
- What governance safeguards allow adjusting or reverting the switch?

**6. Stakeholder Communication**
- How to present the analysis to the governance community
- How to address LP concerns transparently
- How to frame the decision as a long-term value creation move vs. short-term extraction

This is the Uniswap "fee switch" scenario described in Section 2.1.3 — one of the most consequential corporate finance decisions in DeFi history.
:::

::: ship {#ship}
Choose the DAO you will follow through the course. In half a page, write what it does, which of the five categories it belongs to, where its money comes from and who decides. End with the one question you want to be able to answer about it. Your partner reads it and asks one question back.
:::

::: explain
- Which of the four distinctions from a corporation matters most for the DAO you chose, and why?
- If you were advising it, who exactly would you have to persuade?
:::

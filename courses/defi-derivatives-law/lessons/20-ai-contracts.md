---
id: ai-contracts
course: defi-derivatives-law
n: 20
week: 20
title: AI for Contract Analysis & Drafting
locale: en
minutes: 34
status: draft
book: true
sources:
  - defi-derivatives-law/docs/part-6-ai-augmented-practice/README.md
  - defi-derivatives-law/docs/part-6-ai-augmented-practice/chapter-20-ai-contract-analysis/README.md
  - defi-derivatives-law/docs/part-6-ai-augmented-practice/chapter-20-ai-contract-analysis/20.1-parsing-isda.md
  - defi-derivatives-law/docs/part-6-ai-augmented-practice/chapter-20-ai-contract-analysis/20.2-schedule-negotiation.md
  - defi-derivatives-law/docs/part-6-ai-augmented-practice/chapter-20-ai-contract-analysis/20.3-smart-contract-audit.md
  - defi-derivatives-law/docs/part-6-ai-augmented-practice/chapter-20-ai-contract-analysis/20.4-drafting-compliance.md
  - defi-derivatives-law/docs/part-6-ai-augmented-practice/chapter-20-ai-contract-analysis/prompt-templates.md
  - defi-derivatives-law/docs/part-6-ai-augmented-practice/chapter-20-ai-contract-analysis/review-questions.md
---

## Part VI Overview {#part-vi-overview}

Parts I through V gave you the legal knowledge. You understand the CEA, Dodd-Frank, ISDA architecture, DeFi derivatives classification, compliance program design, and the CFTC's enforcement playbook. You know more about derivatives law than most DeFi protocol operators — and more about DeFi than most derivatives lawyers. {#s1-1}

Part VI teaches you to **deploy** that knowledge through AI. {#s1-2}

The thesis is simple: the future derivatives practitioner doesn't work harder. They work with AI agents that handle the volume — parsing 40-page ISDA Schedules, monitoring regulatory changes across eight jurisdictions, analyzing enforcement patterns, auditing smart contract code, drafting compliance documents. The human provides what AI cannot: judgment, context, strategic thinking, and quality control. {#s1-3}

This is not speculative. AI-augmented legal practice is already happening at major law firms, compliance departments, and financial institutions. The tools exist. The workflows are proven. What's missing is the bridge between general AI capability and derivatives-specific application. Part VI builds that bridge. {#s1-4}

Chapter 20 covers **AI for contract analysis and drafting** — the most immediately practical application. ISDA documentation is the ideal AI domain: massive, standardized, cross-reference heavy, and formulaic. We provide step-by-step workflows and battle-tested prompt templates for parsing Schedules, comparing CSAs, negotiating terms, auditing smart contracts, and drafting compliance documents. {#s1-5}

Chapter 21 covers **AI for regulatory monitoring and research** — the strategic application. Derivatives regulation changes constantly: new CFTC rules, enforcement actions, no-action letters, cross-border developments. AI transforms passive monitoring into active intelligence, automatically detecting changes, assessing their impact, and drafting response plans. {#s1-6}

Chapter 22 covers **AI agents for derivatives workflow automation** — the frontier. Autonomous AI agents that execute multi-step legal research, compliance monitoring, and document preparation with minimal human intervention. {#s1-7}

Chapter 23 looks ahead to the **future of AI-augmented derivatives practice** — where the technology, regulation, and market are heading. {#s1-8}

The goal of Part VI: make you a 10x derivatives practitioner. Not by working 10x harder, but by managing AI systems that do the volume work while you provide the judgment that makes it correct. {#s1-9}

## Chapter 20 Overview {#chapter-20-overview}

::: note {#s2-1} Learning Objectives
After completing this chapter, you will be able to:

- Parse ISDA documentation using AI with structured extraction workflows
- Use AI to compare, negotiate, and redline ISDA Schedules and CSAs
- Audit DeFi smart contracts for derivatives-regulatory compliance using AI
- Draft compliance documents, risk disclosures, and regulatory filings with AI assistance
- Apply battle-tested prompt templates for each contract analysis task
:::

::: note {#s2-2} Key Terms
- **Document Parsing**: Structured extraction of elections, modifications, thresholds, and defined terms from ISDA documentation
- **Schedule Negotiation**: The process of agreeing on modifications to the standard ISDA Master Agreement — the Schedule is where the real business terms live
- **Smart Contract Audit**: Reviewing Solidity (or other smart contract) code for security vulnerabilities, economic logic errors, and regulatory compliance issues
- **First Draft Workflow**: Using AI to generate an 80% complete document that a human expert refines to 100% — dramatically faster than drafting from scratch
:::

ISDA documentation is the most formulaic and complex genre of legal writing. A typical bilateral derivatives relationship involves a Master Agreement (30+ pages of standard terms), a Schedule (20-40 pages of elections and modifications), a Credit Support Annex (15-25 pages of collateral terms), multiple Confirmations (each 5-15 pages), and references to ISDA Definitions booklets running hundreds of pages. Reviewing this documentation stack for a single counterparty relationship takes an experienced derivatives lawyer 8-15 hours. {#s2-3}

This makes ISDA documentation the **ideal domain** for AI-augmented practice. The documents are highly structured, use standardized language, follow predictable patterns, and require cross-reference analysis across multiple related documents. AI models excel at exactly these tasks — and they do them in minutes rather than hours. {#s2-4}

This chapter provides the practical workflows. Section 20.1 covers parsing ISDA documents for structured data extraction. Section 20.2 addresses Schedule negotiation with AI-assisted comparison and redlining. Section 20.3 bridges to DeFi with AI-assisted smart contract auditing for derivatives compliance. Section 20.4 covers drafting compliance documents with AI. The chapter concludes with a library of battle-tested prompt templates. {#s2-5}

The approach throughout is practical: each section provides a step-by-step workflow, specific prompts, expected outputs, and — critically — what the human must verify. AI is a 10x accelerator, not a replacement for expertise. The judgment call is still yours. {#s2-6}

## 20.1 Parsing ISDA Documentation with AI {#20-1-parsing-isda-documentation-with-ai}

::: note {#s3-1} Section Objectives
After completing this section, you will be able to:

- Identify the ISDA documentation stack and what each document contains
- Execute a structured AI-assisted ISDA Schedule review workflow
- Extract elections, modifications, and threshold amounts from complex documents
- Verify AI extraction against source documents
:::

### The ISDA Documentation Stack {#s3-2}

Every bilateral OTC derivatives relationship is governed by a documentation stack — multiple interlocking documents that together define the legal and economic terms: {#s3-3}

| Document | Pages | What It Contains | AI Extraction Value |
|---------|-------|-----------------|-------------------|
| **Master Agreement** (2002 or 1992) | ~30 | Standard boilerplate: definitions, obligations, events of default, early termination, close-out | Low — standard text that rarely changes. AI useful for confirming which version is in use |
| **Schedule** | 20-40 | Elections, modifications, added provisions — THIS is where the custom terms live | **Very High** — the Schedule is dense, cross-referential, and contains every business-critical election |
| **Credit Support Annex (CSA)** | 15-25 | Collateral terms: eligible collateral, thresholds, minimum transfer amounts, valuation timing | **High** — structured elections with numeric values, collateral schedules, and haircuts |
| **Confirmations** | 5-15 each | Transaction-specific terms: notional, dates, rates, payment frequencies, calculation methodology | **High** — standardized fields that map directly to trade booking systems |
| **Definitions booklets** | 50-200+ | Standardized definitions for each product type (2006 Definitions, 2021 Interest Rate Definitions, etc.) | Medium — reference documents; AI useful for looking up specific defined terms |
{#s3-4}

### The AI Parsing Workflow {#s3-5}

#### Step 1: Document Ingestion {#s3-6}

Feed the document to the AI model with explicit structural instructions. ISDA Schedules are organized by Parts (Part 1: Termination Provisions, Part 2: Tax Representations, Part 3: Agreement to Deliver Documents, Part 4: Miscellaneous, Part 5: Other Provisions). Tell the AI what structure to expect. {#s3-7}

**System prompt:** {#s3-8}

```text {#s3-9}
You are a derivatives documentation specialist reviewing an ISDA Master Agreement Schedule. The Schedule modifies the standard 2002 ISDA Master Agreement through elections and amendments organized in Parts 1-5. Your task is to extract every election, modification, threshold amount, and added provision into a structured format.
```

#### Step 2: Structured Extraction {#s3-10}

Ask the AI to extract elections into a standardized table format: {#s3-11}

**User prompt:** {#s3-12}

```text {#s3-13}
Parse this ISDA Schedule and extract all elections into a structured table with columns:
1. Part/Section reference
2. Master Agreement provision being modified
3. Election or modification made
4. Counterparty-specific details (if different for Party A vs Party B)
5. Threshold amounts or numeric values
6. Cross-references to other documents or provisions

Flag any provisions that deviate from market standard for [counterparty type: dealer-to-dealer / dealer-to-fund / dealer-to-corporate].
```

#### Step 3: Critical Election Extraction {#s3-14}

Key elections that must be captured accurately: {#s3-15}

| Election | Master Agreement Section | Why It Matters | Common AI Error |
|----------|------------------------|---------------|-----------------|
| Specified Entity | §14 | Defines which affiliates are covered — affects cross-default and credit events | AI often lists the entity names but misses the scope limitations |
| Cross-Default Threshold | §5(a)(vi) | Amount that triggers cross-default — critical credit risk parameter | AI may extract the dollar amount but miss whether it applies to both parties or just one |
| Automatic Early Termination | §6(a) | Whether AET is elected and for which parties — especially important for non-US entities | AI frequently misreads conditional AET elections (e.g., "elected only if Party A is not subject to US insolvency proceedings") |
| Governing Law | §13(a) | English law vs. New York law — determines which courts hear disputes | Straightforward but AI sometimes conflates governing law with jurisdiction |
| Credit Support Provider | Part 1(f) | Guarantors — whose credit supports the counterparty's obligations | AI may miss that the Credit Support Provider is a different entity than the party |
| Threshold Amount for AET | §6(a) | Threshold below which AET automatically terminates all transactions | AI sometimes confuses this with the Cross-Default Threshold |
{#s3-16}

#### Step 4: Human Verification {#s3-17}

This is not optional. AI extraction must be verified against the source document for: {#s3-18}

**Cross-references.** ISDA Schedules constantly cross-reference: "Section 5(a)(vi) is amended by replacing '$100,000,000' with 'the amount set forth in Part 5(j) below.'" AI models sometimes capture the reference but not the target. Trace every cross-reference to its resolution. {#s3-19}

**Conditional provisions.** Many elections are conditional: "Automatic Early Termination shall apply to Party B only if Party B becomes subject to proceedings under [list of non-US insolvency regimes]." AI models may capture "AET applies to Party B" without the condition. {#s3-20}

**Defined terms.** Schedules define bespoke terms in Part 5 that are used elsewhere in the document. If the AI encounters "the Applicable Threshold" without resolving its definition, the extraction is incomplete. {#s3-21}

**Amendments to the Master Agreement text.** Part 5 often contains direct amendments: "Section 6(e) is deleted in its entirety and replaced with [...]." These are the most important provisions and the most frequently mishandled by AI — the model must capture the full replacement text, not just the fact that an amendment was made. {#s3-22}

::: note {#s3-23} AI Practitioner Note: System Prompt for ISDA Analysis
For best results, provide the AI with context about the counterparty relationship:

*"You are reviewing an ISDA Schedule between [Party A type: major dealer] and [Party B type: mid-market hedge fund]. The governing Master Agreement is the 2002 ISDA. Standard market practice for this counterparty pair is: [brief description of typical elections]. Extract all elections and flag any that deviate from market standard. For each deviation, explain the business significance and which party it favors."*

The counterparty context dramatically improves the AI's ability to identify non-standard provisions — the model needs to know what "standard" looks like to flag deviations.
:::

::: note {#s3-24}
**AI Limitation Warning:** AI models frequently misinterpret cross-references between ISDA Schedule modifications and Master Agreement provisions. A Schedule may say: "The definition of 'Specified Transaction' in Section 14 is amended to include [additional language]." The AI may extract the amendment but not correctly trace which defined term is affected or how the amended definition interacts with other provisions that reference it. Always manually trace cross-references through the document chain.
:::

#### Before/After: ISDA Schedule Review {#s3-25}

| Metric | Without AI | With AI |
|--------|-----------|---------|
| Time to review 40-page Schedule | 3-4 hours | 30-45 minutes |
| Election extraction completeness | High (experienced lawyer) | 85-90% (requires verification) |
| Cross-reference tracing | Manual, error-prone for juniors | Automated but needs human confirmation |
| Non-standard provision identification | Depends on lawyer's experience | Consistent — flags against specified market standard |
| Deliverable: structured summary | 1-2 hours to draft | Generated in seconds, refined in 15 minutes |
{#s3-26}

### Section Summary {#s3-27}

- The ISDA documentation stack (Master Agreement, Schedule, CSA, Confirmations, Definitions) contains thousands of interrelated provisions
- AI excels at structured extraction from ISDA Schedules: elections, thresholds, modifications, and cross-references
- The workflow is: ingest → structured extraction → critical election focus → human verification
- AI reduces Schedule review from 3-4 hours to 30-45 minutes, but human verification of cross-references and conditional provisions is mandatory
- Provide counterparty context in the system prompt to enable non-standard provision identification
{#s3-28}

## 20.2 AI-Assisted Schedule Negotiation {#20-2-ai-assisted-schedule-negotiation}

::: note {#s4-1} Section Objectives
After completing this section, you will be able to:

- Identify the key negotiation points in an ISDA Schedule
- Use AI to compare counterparty schedules and identify differences
- Generate negotiation memos and redlines with AI assistance
- Apply the Schedule Negotiation Checklist to structured analysis
:::

### What Gets Negotiated {#s4-2}

The ISDA Master Agreement is standardized — the same 14 sections for every counterparty relationship. The **Schedule** is where parties customize the relationship. Schedule negotiation is the core legal work in derivatives documentation, and it involves dozens of interconnected provisions. {#s4-3}

The negotiation dynamic typically follows a pattern: the dealer (Party A) proposes their standard Schedule, and the buy-side counterparty (Party B — fund, corporate, or non-dealer) negotiates modifications. Each provision has a "dealer standard" and a "buy-side standard," with the negotiated outcome falling somewhere between. {#s4-4}

### Key Provisions: The Negotiation Checklist {#s4-5}

| # | Provision | Dealer Standard | Buy-Side Standard | Negotiation Strategy | AI Prompt |
|---|----------|----------------|-------------------|---------------------|-----------|
| 1 | **Cross-Default Threshold** | Low ($10M-25M) — easy to trigger against counterparty | High ($100M+) — harder to trigger | Negotiate symmetry — same threshold both ways | "Compare cross-default thresholds for both parties and assess whether they are proportionate to each party's balance sheet" |
| 2 | **Specified Entities** | Broad — includes all counterparty affiliates | Narrow — Party B only | Limit to material affiliates | "List all Specified Entities and identify which trigger cross-default or credit events" |
| 3 | **Automatic Early Termination** | Elected for non-US counterparties | Not elected (prefer optional termination) | Elect only where legally required (non-netting jurisdictions) | "Identify AET elections and assess whether they are appropriate for each party's jurisdiction" |
| 4 | **Threshold Amount (CSA)** | Zero for counterparty (full collateralization) | Positive threshold (reduces operational burden) | Tiered by credit rating | "Extract Threshold Amounts for both parties and map to credit rating triggers" |
| 5 | **Eligible Collateral** | Cash only (USD, EUR) | Broad (cash, treasuries, agencies, equities) | Expand collateral types with appropriate haircuts | "List all Eligible Collateral types with haircuts and compare to market standard for [counterparty type]" |
| 6 | **Transfer Timing** | Same-day or T+1 for counterparty calls | T+1 or T+2 (operational flexibility) | T+1 standard for both | "Identify all transfer timing provisions and flag asymmetries" |
| 7 | **Close-out Methodology** | Close-out Amount (2002 — dealer-favorable flexibility) | Market Quotation (1992 — more constrained) | 2002 Close-out Amount is market standard post-2008 | "Identify which close-out methodology is elected and any modifications to the calculation process" |
| 8 | **Set-off** | Broad set-off rights (can offset across affiliates) | Limited set-off (only under this agreement) | Negotiate scope carefully | "Extract all set-off provisions and identify cross-affiliate rights" |
{#s4-6}

### AI-Powered Schedule Comparison {#s4-7}

The highest-value AI application in Schedule negotiation is **comparative analysis**: given two Schedules (your standard vs. the counterparty's standard), identify every material difference. {#s4-8}

**Prompt template:** {#s4-9}

```text {#s4-10}
I am providing two ISDA Schedules:
- Document A: [Your firm's standard Schedule]
- Document B: [Counterparty's proposed Schedule]

Compare every provision and produce a table with columns:
1. Provision (Schedule Part/Section reference)
2. Document A position
3. Document B position
4. Material difference? (Yes/No)
5. Which party does Document B's position favor?
6. Recommended negotiation response

Focus on provisions that affect: credit risk (thresholds, events of default), close-out mechanics (termination, netting, calculation), collateral (CSA terms, eligible collateral, haircuts), and operational provisions (notice, timing, delivery).
```

This comparison — which would take a lawyer 2-3 hours to do manually — takes AI approximately 2 minutes. The output is a structured negotiation map showing every point of difference and its business significance. {#s4-11}

### Generating Negotiation Memos {#s4-12}

After the comparison, use AI to draft the negotiation memo — the internal document explaining your recommended positions to the business team: {#s4-13}

**Prompt template:** {#s4-14}

```text {#s4-15}
Based on the Schedule comparison above, draft a negotiation memo for the derivatives trading desk. For each material difference:
1. State the counterparty's proposed position
2. Explain the risk to our firm if we accept it
3. Recommend our counter-position
4. Identify potential compromises
5. Flag any "must-have" vs. "nice-to-have" positions

Organize by priority: critical issues first, then significant issues, then minor issues. Use plain language that a trader (not a lawyer) can understand.
```

### Redline Generation {#s4-16}

AI can generate a redline markup of the counterparty's Schedule against your standard, with explanatory comments for each proposed change: {#s4-17}

```text {#s4-18}
Generate a redline of Document B against Document A. For each difference:
- Show the counterparty's language in [brackets]
- Propose replacement language based on our standard position
- Add a comment explaining the business significance of the change
- Flag provisions where the counterparty's position is reasonable and we should accept it
```

::: key {#s4-19} Before/After: Schedule Negotiation
| Task | Without AI | With AI |
|------|-----------|---------|
| Initial Schedule comparison | 2-3 hours | 5 minutes (+ 15 min verification) |
| Negotiation memo draft | 1-2 hours | 10 minutes (+ 20 min refinement) |
| Redline preparation | 1-2 hours | 5 minutes (+ 20 min review) |
| **Total** | **4-7 hours** | **~75 minutes** |

The time savings compound across the dozens of Schedule negotiations a derivatives documentation team handles annually. AI doesn't replace the negotiation — the human still decides strategy, makes judgment calls, and conducts the actual negotiation. AI eliminates the mechanical preparation work.
:::

### Section Summary {#s4-20}

- Schedule negotiation is the core work in ISDA documentation — dozens of provisions with different buy-side and sell-side standard positions
- AI-powered comparison identifies every material difference between two Schedules in minutes
- Negotiation memos and redlines can be AI-generated drafts refined by humans — reducing preparation time by 70-80%
- The Schedule Negotiation Checklist provides structured coverage of the 8+ most critical provisions
- AI handles the volume; the human handles the strategy
{#s4-21}

## 20.3 Smart Contract Audit Review with AI {#20-3-smart-contract-audit-review-with-ai}

::: note {#s5-1} Section Objectives
After completing this section, you will be able to:

- Identify derivatives-specific audit categories for DeFi smart contracts
- Use AI to review smart contract code for regulatory compliance issues
- Combine AI analysis with formal verification tools (Certora, Slither, Mythril)
- Verify AI audit findings against known vulnerability patterns
:::

### The Convergence: Legal Review + Code Audit {#s5-2}

The DeFi derivatives lawyer's unique skill is the ability to review both the legal documentation AND the smart contract code that implements it. This convergence — ISDA-style legal analysis plus Solidity audit — is where the highest-value work lives. {#s5-3}

Traditional smart contract audits focus on security: re-entrancy, integer overflow, access control, flash loan vulnerabilities. A derivatives-specific audit adds a layer: does the contract implement the economic terms correctly? Does the liquidation mechanism comply with regulatory requirements? Are oracle dependencies creating legal exposure? {#s5-4}

AI models can review smart contract code with surprising effectiveness — they understand Solidity syntax, can trace execution paths, and can identify common vulnerability patterns. The derivatives-specific prompting is what transforms a generic code review into a regulatory compliance audit. {#s5-5}

### Derivatives-Specific Audit Categories {#s5-6}

| Audit Category | What to Check | AI Prompt Focus | Common AI Errors | Human Verification |
|---------------|--------------|----------------|-----------------|-------------------|
| **Economic logic** | Does the contract calculate payoffs correctly? (option pricing, perpetual funding, swap cashflows) | "Verify that this contract's settlement calculation matches [economic formula]" | AI may miss edge cases: negative funding rates, extreme price scenarios, rounding | Test with boundary values and adversarial inputs |
| **Liquidation mechanics** | Are liquidation triggers, penalties, and collateral seizure implemented correctly? | "Analyze the liquidation function for fairness, timing, and price dependency" | AI may miss race conditions between oracle updates and liquidation execution | Simulate liquidation scenarios with block-level timing |
| **Oracle dependency** | What oracles does the contract use? Are they manipulable? What happens during oracle failure? | "Identify all external price feeds and assess manipulation resistance" | AI may identify the oracle source but miss TWAP vs. spot distinction or staleness checks | Review oracle contracts separately; test with stale/manipulated prices |
| **Access control** | Who can modify parameters? Pause the contract? Upgrade logic? | "Map all privileged functions, their access requirements, and what they control" | AI is generally good here but may miss proxy upgrade patterns | Verify against deployed contract state, not just source code |
| **Regulatory compliance** | Does the contract implement position limits? KYC gates? Reporting hooks? | "Assess this contract against CFTC requirements for [swap/option/futures] platforms" | AI applies generic compliance concepts; may miss derivatives-specific requirements | Cross-reference against specific CFTC rules from Parts I-V |
| **Composability risk** | How does this contract interact with other protocols? What happens if a dependency fails? | "Trace all external contract calls and assess failure modes for each dependency" | AI may not have current knowledge of dependency contracts | Review each external dependency's documentation and audit status |
{#s5-7}

### The AI + Tools Workflow {#s5-8}

AI review is most effective when combined with specialized security analysis tools: {#s5-9}

**Step 1: Static analysis with Slither.** Run Slither (or similar) to catch low-level vulnerabilities: re-entrancy, unchecked return values, dangerous delegatecalls. These are mechanical checks that tools handle better than AI. {#s5-10}

**Step 2: AI code review for logic and compliance.** Feed the contract to an AI model with derivatives-specific prompting: {#s5-11}

```text {#s5-12}
Review this Solidity smart contract for a [perpetual futures / options / lending] protocol. Analyze:

1. ECONOMIC LOGIC: Does the settlement/payoff calculation correctly implement [formula]? Trace the math step by step. Identify edge cases where the calculation could produce incorrect results.

2. LIQUIDATION: Review the liquidation mechanism. Is the liquidation threshold appropriate? Can liquidation be front-run? What happens if the oracle price is stale during liquidation?

3. ORACLE RISK: Identify all price feeds. Can any be manipulated within a single block? Within a TWAP window? What's the fallback if the oracle fails?

4. REGULATORY: Does this contract provide infrastructure for: position limits, reporting, access control/KYC gates, or circuit breakers? If not, what modifications would be needed for CFTC compliance?

For each finding, rate severity (Critical/High/Medium/Low) and provide the specific line numbers.
```

**Step 3: Formal verification with Certora/Mythril.** For critical invariants (e.g., "total collateral must always exceed total debt"), use formal verification tools that mathematically prove properties hold across all possible execution paths. AI cannot replace formal verification for safety-critical invariants. {#s5-13}

**Step 4: Human expert review.** The derivatives lawyer reviews AI and tool findings, traces cross-contract interactions, and assesses the regulatory compliance implications that require legal judgment. {#s5-14}

::: note {#s5-15} AI Practitioner Note: Derivatives-Specific Smart Contract Audit
For the most comprehensive audit, use a layered prompting approach:

*Pass 1 (Economic):* "Verify this contract's core economics. For each function that calculates a payment, settlement, or liquidation amount, trace the mathematical formula and confirm it matches [specification]. Test with extreme inputs: price = 0, price = MAX_UINT, negative funding rate, 100% collateral drop."

*Pass 2 (Security):* "Identify all re-entrancy risks, flash loan vulnerabilities, and front-running opportunities. For each external call, assess whether the contract state is consistent if the call reverts or is manipulated."

*Pass 3 (Regulatory):* "Assess this contract against CEA requirements for a [registered DCM / swap execution facility / commodity pool]. Identify every regulatory requirement from Chapters 16-19 that this contract does not satisfy, and propose smart contract modifications for each gap."
:::

::: note {#s5-16}
**What to Verify:** AI cannot reliably identify all re-entrancy vulnerabilities or complex state-dependent bugs. AI's pattern matching is good for known vulnerability types but weak for novel attack vectors that combine multiple contract interactions. Always pair AI review with specialized security tools AND manual expert review for anything deployed with real funds.
:::

### Section Summary {#s5-17}

- The DeFi derivatives lawyer audits both legal terms and smart contract code — this convergence is the unique skill
- Derivatives-specific audits add economic logic, liquidation mechanics, oracle dependency, and regulatory compliance to standard security review
- The optimal workflow layers: Slither (static analysis) → AI (logic + compliance) → Certora (formal verification) → human expert (judgment)
- AI catches 70-80% of issues in a first pass but misses novel attack vectors and complex cross-contract interactions
{#s5-18}

## 20.4 Drafting Compliance Documentation {#20-4-drafting-compliance-documentation}

::: note {#s6-1} Section Objectives
After completing this section, you will be able to:

- Use AI to draft compliance policies, risk disclosures, and regulatory filings
- Apply the "first draft" workflow: AI generates 80%, human refines 20%
- Identify which compliance documents AI drafts well and which require heavy human editing
- Assess quality and liability risks of AI-drafted regulatory filings
:::

### The First Draft Workflow {#s6-2}

The most productive AI workflow for compliance drafting is the **80/20 model**: AI generates a structurally complete first draft (roughly 80% of the final product), and a human expert refines, corrects, and customizes it (the remaining 20%). This is dramatically faster than drafting from scratch — the human works from a structured document rather than a blank page. {#s6-3}

The key insight: AI is excellent at structure, comprehensiveness, and regulatory citation. It is weak at firm-specific customization, nuanced judgment calls, and ensuring accuracy of cited rules. The human's 20% is disproportionately important — it's the difference between a generic template and a usable compliance document. {#s6-4}

### Document Types and AI Effectiveness {#s6-5}

| Document Type | CFTC Requirement | AI Draft Quality | Human Editing Intensity | Time Savings |
|-------------- |-----------------|-----------------|------------------------|-------------|
| **Compliance policies & procedures manual** | Rule 23.600 (SD/MSP risk management) | High — AI produces comprehensive, well-structured policy documents | Medium — firm-specific procedures, approval workflows, organizational details | 60-70% |
| **CCO annual report** | Rule 3.3(e) | Medium — AI structures the report well but lacks firm-specific compliance data | High — requires real assessment data, incident reports, testing results | 40-50% |
| **Risk disclosure document** | Various (Rule 23.431 for SDs) | High — AI produces thorough risk disclosures covering standard categories | Medium — protocol-specific risks, custom language, legal review | 60-70% |
| **Trade reporting procedures** | Parts 43, 45 (real-time and regulatory reporting) | Medium — AI understands the reporting framework but technical implementation details require expertise | High — data field mapping, system specifications, exception handling | 30-40% |
| **Business conduct documentation** | Rules 23.400-23.451 | High — disclosure and fair dealing standards are well-documented and AI reproduces them accurately | Medium — counterparty-specific disclosures, scenario-based procedures | 50-60% |
| **Registration application** | NFA Form 7-R, CFTC Form 7-W | Low-Medium — forms have specific requirements that AI may not capture precisely | High — entity-specific information, principal details, regulatory history | 20-30% |
{#s6-6}

### Workflow: Drafting a Compliance Manual {#s6-7}

**Step 1: Provide context and scope.** {#s6-8}

```text {#s6-9}
Draft a derivatives compliance manual for a [DeFi perpetual futures protocol / swap dealer / FCM] that covers:
1. Organizational structure and compliance reporting lines
2. Trading policies (authorized products, position limits, approved counterparties)
3. Risk management program per CFTC Rule 23.600
4. Business conduct standards per CFTC Rules 23.400-23.451
5. Trade surveillance procedures per CFTC Rule 23.602
6. Recordkeeping requirements per CFTC Rules 23.201-23.203
7. Escalation and remediation procedures
8. Annual review and testing protocols

For each section: cite the specific CFTC rule, state the requirement, and provide an implementation procedure. Include placeholder brackets [FIRM-SPECIFIC] where entity-specific information is needed.
```

**Step 2: AI generates the first draft.** The output will be a 15-25 page compliance manual with all required sections, rule citations, and procedural templates. The structure will be comprehensive. {#s6-10}

**Step 3: Human refinement.** The compliance officer or legal counsel:
- Fills in `[FIRM-SPECIFIC]` placeholders with actual organizational details
- Reviews and corrects rule citations (AI may cite superseded rules)
- Adjusts procedures to match the firm's actual operations and systems
- Adds firm-specific risk assessments and custom procedures
- Removes any AI-generated content that doesn't apply to the entity type
{#s6-11}

**Step 4: Legal review.** Counsel reviews the complete document for legal accuracy, ensuring that the policies actually satisfy the regulatory requirements they claim to address. {#s6-12}

### Drafting Risk Disclosures for DeFi Protocols {#s6-13}

Risk disclosures are particularly well-suited to AI drafting because they follow standard categories: {#s6-14}

```text {#s6-15}
Draft a risk disclosure document for [protocol name], a DeFi [perpetual futures / options / lending] protocol. Cover these risk categories:
1. Smart contract risk (bugs, exploits, upgrade risk)
2. Oracle risk (manipulation, staleness, failure)
3. Liquidation risk (cascade liquidations, MEV, slippage)
4. Regulatory risk (CFTC enforcement, SEC classification, cross-border)
5. Market risk (volatility, liquidity, basis risk)
6. Counterparty/protocol risk (governance attacks, admin key compromise)
7. Systemic risk (composability failures, stablecoin depeg, chain congestion)

For each category: describe the risk in plain language, explain the worst-case scenario, state what protections (if any) the protocol provides, and include a clear warning that users may lose their entire investment. Use the same tone and specificity as a registered broker-dealer's risk disclosure.
```

::: warn {#s6-16}
**AI Limitation Warning:** AI-drafted compliance documents MUST be reviewed by qualified counsel before filing or adoption. Regulatory filings with errors create liability — an inaccurate CCO annual report can trigger personal liability under Rule 3.3(e). An inadequate risk disclosure can be evidence of fraud if losses occur. AI produces excellent first drafts, but the legal responsibility for the final document rests entirely with the human who signs it.
:::

### Section Summary {#s6-17}

- The 80/20 workflow (AI drafts, human refines) reduces compliance document drafting time by 40-70%
- AI excels at structure, comprehensiveness, and regulatory citation; humans add firm-specific context, judgment, and accuracy verification
- Compliance manuals and risk disclosures are the highest-value AI drafting targets
- Registration applications and CCO annual reports require heavy human editing due to firm-specific data requirements
- All AI-drafted compliance documents must be reviewed by counsel — the signer bears full legal responsibility
{#s6-18}

## Prompt Templates: Contract Analysis {#prompt-templates-contract-analysis}

Battle-tested prompt templates for derivatives contract analysis and drafting. Each template includes the system prompt, user prompt, expected output format, and a verification checklist. {#s7-1}

### Template 1: ISDA Schedule Extraction {#s7-2}

**System prompt:** {#s7-3}

```text {#s7-4}
You are a senior derivatives documentation lawyer reviewing an ISDA Schedule. You have 15 years of experience with ISDA Master Agreements (1992 and 2002 versions). Your task is to extract every election, modification, and added provision into a structured format suitable for a trading desk summary.
```

**User prompt:** {#s7-5}

```text {#s7-6}
Parse this ISDA Schedule and extract all elections as a structured table with columns:
- Part/Section reference
- Master Agreement provision modified
- Election made (Party A / Party B / both)
- Threshold amounts or numeric values
- Cross-references to other provisions or documents
- Market standard? (Y/N for [dealer-to-fund] relationship)
- Business impact (one sentence)

After the extraction table, provide a 5-bullet executive summary of the most significant provisions.
```

**Expected output:** Table with 15-30 rows covering all material elections, plus executive summary. {#s7-7}

**Verification checklist:**
- All Part 1 termination provisions captured
- Cross-default and threshold amounts correct
- AET elections accurate (including conditions)
- Part 5 additional provisions fully extracted (not just summarized)
- Every cross-reference traced to its target
{#s7-8}

### Template 2: CSA Comparison {#s7-9}

**System prompt:** {#s7-10}

```text {#s7-11}
You are a collateral management specialist comparing two Credit Support Annexes. Your analysis will be used by the credit risk team to assess collateral terms.
```

**User prompt:** {#s7-12}

```text {#s7-13}
Compare these two CSAs and identify every material difference. For each difference, provide:
1. CSA paragraph reference
2. CSA-A position
3. CSA-B position
4. Impact on collateral requirements (increases/decreases collateral burden)
5. Which party benefits from CSA-B's position
6. Recommendation: accept, reject, or negotiate

Focus especially on: Threshold amounts, Minimum Transfer Amounts, eligible collateral types, haircuts, valuation timing, and dispute resolution mechanics.
```

**Verification checklist:**
- Threshold amounts correctly extracted for both parties
- All eligible collateral types compared with haircuts
- Transfer timing provisions identified
- Dispute resolution mechanics (including valuation agent designation) captured
- Any non-standard provisions in Paragraph 13 flagged
{#s7-14}

### Template 3: Confirmation Review {#s7-15}

**System prompt:** {#s7-16}

```text {#s7-17}
You are reviewing an OTC derivatives confirmation against the applicable ISDA Definitions. Flag any terms that deviate from market standard or could create operational issues.
```

**User prompt:** {#s7-18}

```text {#s7-19}
Review this confirmation for a [interest rate swap / credit default swap / total return swap] and:
1. Extract all economic terms into a trade booking format (notional, dates, rates, frequencies, day counts)
2. Identify the applicable ISDA Definitions booklet
3. Flag any terms that deviate from the standard definitions
4. Identify any bespoke provisions not covered by standard definitions
5. Assess whether the payment mechanics are operationally clear and unambiguous
6. Flag any potential disputes: calculation agent provisions, fallback rates, disruption events
```

**Verification checklist:**
- Notional, effective date, and termination date correct
- Payment frequencies and day count conventions match standard market
- Floating rate source and fallback provisions verified
- Calculation agent designation captured
- Business day conventions and holiday calendars specified
{#s7-20}

### Template 4: Smart Contract Regulatory Audit {#s7-21}

**System prompt:** {#s7-22}

```text {#s7-23}
You are a DeFi regulatory compliance specialist reviewing smart contract source code. You combine Solidity expertise with deep knowledge of CFTC derivatives regulation. Your audience is a legal team assessing whether this protocol requires registration.
```

**User prompt:** {#s7-24}

```text {#s7-25}
Analyze this smart contract for a [perpetual futures / options / lending] protocol against CEA requirements:

1. CLASSIFICATION: Based on the contract's mechanics, classify the instrument(s) created as: swap, future, option, or commodity transaction. Cite the specific CEA definition that applies.

2. REGISTRATION: Does this contract operate a facility that would require DCM, SEF, or DCO registration? What characteristics make it a "trading facility" under the CEA?

3. POSITION LIMITS: Does the contract implement position limits? If not, what code modifications would be needed?

4. REPORTING: Does the contract provide hooks for trade reporting (Parts 43/45)? What data is available on-chain that could satisfy reporting requirements?

5. COMPLIANCE GAPS: List every CFTC regulatory requirement that this contract does NOT satisfy, ordered by enforcement risk (highest first).

For each finding, provide the specific contract function/line and the applicable CFTC rule.
```

**Verification checklist:**
- Instrument classification matches CEA definitions (verify against Chapter 2-3)
- Registration analysis considers all relevant categories (DCM, SEF, DCO, SD, FCM)
- Position limit assessment is practical (not just theoretical)
- Reporting analysis identifies what data is actually available on-chain
- Compliance gaps are prioritized by actual enforcement patterns (Chapter 19)
{#s7-26}

### Template 5: Risk Disclosure for DeFi Protocol {#s7-27}

**System prompt:** {#s7-28}

```text {#s7-29}
You are a securities and derivatives lawyer drafting a risk disclosure document for a DeFi protocol. The disclosure must meet the standard of institutional-grade risk warnings — equivalent to what a registered broker-dealer would provide.
```

**User prompt:** {#s7-30}

```text {#s7-31}
Draft a comprehensive risk disclosure for [protocol name], a DeFi [protocol type] protocol on [blockchain]. Cover:

1. Smart contract risk: code vulnerabilities, audit status, upgrade mechanisms
2. Oracle risk: price feed dependencies, manipulation vectors, failure modes
3. Liquidation risk: triggers, penalties, MEV exposure, cascade scenarios
4. Regulatory risk: current classification uncertainty, enforcement precedents, cross-border exposure
5. Market risk: volatility impact, liquidity conditions, correlation risk
6. Counterparty/protocol risk: governance, admin keys, treasury management
7. Systemic risk: composability dependencies, infrastructure failures
8. Total loss warning: explicit statement that users may lose entire investment

For each risk category: describe in plain language, quantify where possible, state mitigation measures, and include a clear warning. Total length: 2,000-3,000 words. Tone: serious, specific, no marketing language.
```

**Verification checklist:**
- All seven risk categories covered with protocol-specific detail
- Regulatory risk section references actual CFTC enforcement precedents
- Oracle sources specifically named and manipulation risks assessed
- Liquidation mechanics accurately described
- Total loss warning is unambiguous and prominently placed
- No promotional language or minimizing of risks
{#s7-32}

### Template 6: SEF Registration Compliance Checklist {#s7-33}

**User prompt:** {#s7-34}

```text {#s7-35}
Generate a compliance checklist for SEF registration under CFTC Part 37. For each requirement:
1. CFTC rule reference (Part 37 subpart)
2. Requirement description
3. Evidence/documentation needed for application
4. Applicability to DeFi protocol (full/partial/not applicable)
5. Implementation notes for a DeFi protocol operator
```

### Template 7: Enforcement Order Analysis {#s7-36}

**User prompt:** {#s7-37}

```text {#s7-38}
Analyze this CFTC enforcement order and extract:
1. Respondent identity and entity type
2. All CEA sections and CFTC rules cited
3. Each violation with supporting facts
4. Penalty (CMPs, disgorgement, restitution, injunctions)
5. Consent order or litigated judgment
6. Compliance undertakings required
7. Precedential holdings
8. What was NOT charged (and strategic implications of omissions)
9. Top 3 action items if I operate a similar protocol
```

### Template 8: Liquidation Mechanism Legal Risk Analysis {#s7-39}

**User prompt:** {#s7-40}

```text {#s7-41}
Analyze this DeFi protocol's liquidation mechanism for legal risks:
1. Trace the liquidation trigger → execution → collateral seizure flow
2. Identify where oracle prices are consumed and how stale/manipulated prices would affect liquidations
3. Assess whether the liquidation penalty is economically reasonable or potentially abusive
4. Analyze MEV exposure: can liquidation transactions be sandwiched or front-run?
5. Compare the mechanism to TradFi margin call procedures under CFTC rules
6. Identify specific legal risks if a liquidated user claims the liquidation was wrongful
```

*These templates are starting points. Customize the system prompt with your firm's context, the counterparty type, and the specific regulatory regime (US, EU, UK) for best results. Every AI output must be verified against the source documents and current regulations.* {#s7-42}

## Review Questions {#review-questions}

::: discuss {#s8-1}
**1.** Describe the ISDA documentation stack (Master Agreement, Schedule, CSA, Confirmations, Definitions). For each document, assess: how effective is AI at parsing it, what specific data should be extracted, and what verification is required?
:::

::: discuss {#s8-2}
**2.** You receive a 35-page ISDA Schedule for a new counterparty relationship. Design a step-by-step AI-assisted review workflow. At each step, specify: the prompt you would use, the expected output, and the human verification required. How long should this process take compared to a fully manual review?
:::

::: discuss {#s8-3}
**3.** A junior lawyer uses AI to compare two ISDA Schedules and reports "no material differences." You review the AI output and discover it missed a Part 5 provision that amends the close-out calculation methodology. Why did the AI miss this? How would you modify the prompt to prevent this error in the future?
:::

::: discuss {#s8-4}
**4.** Explain the convergence of ISDA legal review and smart contract auditing for DeFi derivatives. Why does a derivatives-specific smart contract audit differ from a standard security audit? What additional audit categories does it include?
:::

::: discuss {#s8-5}
**5.** Design a three-layer AI + tools workflow for auditing a DeFi perpetual futures smart contract. Specify what each layer (static analysis tool, AI review, formal verification) contributes, and what it cannot catch. Where does human expert review add the most value?
:::

::: discuss {#s8-6}
**6.** You are asked to use AI to draft a compliance manual for a DeFi options protocol. Apply the 80/20 workflow: what sections will AI draft effectively (the 80%), and what requires heavy human customization (the 20%)? What specific risks arise if the AI draft is adopted without adequate human review?
:::

::: discuss {#s8-7}
**7.** Compare the AI prompt templates for ISDA Schedule parsing (Template 1) and smart contract regulatory audit (Template 4). What common prompt engineering principles do they share? How does the system prompt context affect output quality?
:::

::: discuss {#s8-8}
**8.** A DeFi protocol operator uses AI to draft a risk disclosure document. The disclosure accurately describes smart contract and market risks but fails to mention that the protocol's perpetual futures may be unregistered swaps under the CEA. If users suffer losses and discover the regulatory omission, what liability exposure does the protocol operator face? Does the fact that AI drafted the disclosure affect the liability analysis?
:::

::: discuss {#s8-9}
**9.** Evaluate the time savings claimed in the before/after comparisons (ISDA review: 3-4 hours → 30-45 minutes; Schedule negotiation: 4-7 hours → 75 minutes). Are these estimates realistic? What factors could increase or decrease the actual time savings? Under what conditions might AI-assisted review take longer than manual review?
:::

::: discuss {#s8-10}
**10.** The prompt templates in this chapter use detailed system prompts with role definitions (e.g., "You are a senior derivatives documentation lawyer with 15 years of experience"). Why does this approach improve output quality? Design a system prompt for a task not covered in this chapter: analyzing a CFTC no-action letter for applicability to a DeFi protocol.
:::

::: ship {#ship}
**Review Question 2**

You receive a 35-page ISDA Schedule for a new counterparty relationship. Design a step-by-step AI-assisted review workflow. At each step, specify: the prompt you would use, the expected output, and the human verification required. How long should this process take compared to a fully manual review?
:::

::: explain
- Explain the convergence of ISDA legal review and smart contract auditing for DeFi derivatives. Why does a derivatives-specific smart contract audit differ from a standard security audit? What additional audit categories does it include?
- The prompt templates in this chapter use detailed system prompts with role definitions (e.g., "You are a senior derivatives documentation lawyer with 15 years of experience"). Why does this approach improve output quality? Design a system prompt for a task not covered in this chapter: analyzing a CFTC no-action letter for applicability to a DeFi protocol.
:::

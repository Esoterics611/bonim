---
id: ai-agents
course: defi-derivatives-law
n: 22
week: 22
title: Managing AI Legal Agents
locale: en
minutes: 51
status: draft
book: true
sources:
  - defi-derivatives-law/docs/part-6-ai-augmented-practice/chapter-22-managing-ai-agents/README.md
  - defi-derivatives-law/docs/part-6-ai-augmented-practice/chapter-22-managing-ai-agents/22.1-agent-architecture.md
  - defi-derivatives-law/docs/part-6-ai-augmented-practice/chapter-22-managing-ai-agents/22.2-prompt-engineering-legal.md
  - defi-derivatives-law/docs/part-6-ai-augmented-practice/chapter-22-managing-ai-agents/22.3-hallucination-detection.md
  - defi-derivatives-law/docs/part-6-ai-augmented-practice/chapter-22-managing-ai-agents/22.4-multi-agent-workflows.md
  - defi-derivatives-law/docs/part-6-ai-augmented-practice/chapter-22-managing-ai-agents/22.5-quality-assurance.md
  - defi-derivatives-law/docs/part-6-ai-augmented-practice/chapter-22-managing-ai-agents/prompt-templates.md
  - defi-derivatives-law/docs/part-6-ai-augmented-practice/chapter-22-managing-ai-agents/review-questions.md
---

## Chapter 22 Overview {#chapter-22-overview}

::: note {#s1-1} Learning Objectives
After completing this chapter, you will be able to:

- Design multi-agent architectures for derivatives compliance workflows
- Engineer legal-domain prompts that produce reliable, citation-backed output
- Detect and prevent the five categories of AI legal hallucination
- Build end-to-end multi-agent workflows for counterparty onboarding, enforcement response, and regulatory change management
- Implement quality assurance frameworks that measure accuracy, completeness, and consistency of AI legal output
- Deploy prompt templates for agent orchestration, citation verification, and adversarial review
:::

::: note {#s1-2} Key Terms
- **AI Legal Agent**: An autonomous AI system configured with legal domain knowledge, tool access, and structured workflows to execute specific legal practice functions with minimal human intervention
- **Multi-Agent Architecture**: A system design where multiple specialized AI agents collaborate on complex tasks, each handling a defined function with handoffs between agents at defined points
- **Hallucination Taxonomy**: A classification framework for the distinct types of AI-generated errors in legal output — fabricated cases, misattributed holdings, outdated law, jurisdictional confusion, and regulatory version errors
- **Orchestration Layer**: The routing and coordination logic that assigns incoming tasks to the appropriate specialist agent and manages the flow of work through a multi-agent pipeline
- **Circuit Breaker**: A control mechanism in multi-agent workflows that halts processing when error indicators exceed defined thresholds, preventing error propagation across agents
:::

Chapters 20 and 21 taught you how to use AI for individual legal tasks — parsing an ISDA Schedule, monitoring a rulemaking, analyzing an enforcement action. Those are skills. This chapter teaches you to build **systems**. {#s1-3}

The difference matters. A skill is prompting an AI model to summarize a CFTC order. A system is an interconnected set of AI agents that detects a new enforcement action, parses it, assesses your protocol's exposure, drafts a risk memo, identifies affected transactions, and routes the entire package to your legal counsel — with human checkpoints at every critical decision point. {#s1-4}

The derivatives compliance domain is uniquely suited to agent-based architectures. The work is document-heavy, rule-driven, cross-referential, and time-sensitive. A single compliance event — say, a new CFTC proposed rule on digital asset derivatives — can trigger dozens of downstream tasks across document review, impact assessment, counterparty notification, and system updates. No single AI prompt handles that. An agent system can. {#s1-5}

This chapter covers the full stack. Section 22.1 introduces agent architectures — the building blocks for a derivatives practice agent system. Section 22.2 addresses prompt engineering specific to legal domains, where imprecision carries liability risk. Section 22.3 tackles the hardest problem in AI-augmented legal practice: detecting hallucinations before they reach a client or a regulator. Section 22.4 provides practical multi-agent workflows you can implement today. Section 22.5 builds the quality assurance framework that makes the whole system trustworthy. {#s1-6}

By the end of this chapter, you will have a reference architecture for an AI-augmented derivatives compliance operation — and the judgment to know which decisions must remain human. {#s1-7}

## 22.1 The AI Legal Agent Architecture {#22-1-the-ai-legal-agent-architecture}

::: note {#s2-1} Section Objectives
After completing this section, you will be able to:

- Define what constitutes an AI legal agent versus a simple prompt-response interaction
- Distinguish single-agent from multi-agent architectures and select the right approach
- Design the five-agent derivatives practice stack with appropriate tool access and oversight levels
- Build an orchestration layer that routes tasks to specialist agents
:::

### What Is an AI Legal Agent? {#s2-2}

An AI legal agent is more than a chatbot that answers legal questions. It is an autonomous system that:
1. **Receives a task** — e.g., "Review this incoming ISDA confirmation for compliance with our trading authority"
2. **Plans execution steps** — identify document type, extract key terms, compare against authorized parameters, flag exceptions
3. **Uses tools** — accesses document stores, regulatory databases, internal policy files, and communication systems
4. **Produces structured output** — a compliance report, exception list, or escalation notice in a predefined format
5. **Operates within guardrails** — defined scope, mandatory human checkpoints, and error handling protocols
{#s2-3}

The critical distinction from a simple AI prompt: an agent **takes action across multiple steps** and **uses external tools** to accomplish a defined objective. A prompt produces text. An agent produces outcomes. {#s2-4}

### Single-Agent vs. Multi-Agent Architectures {#s2-5}

| Dimension | Single-Agent | Multi-Agent |
|-----------|-------------|-------------|
| **Complexity** | One model handles entire task | Specialized models for each subtask |
| **Context window** | Everything in one context — risk of overflow | Each agent gets focused context |
| **Error isolation** | One error can contaminate entire output | Errors contained within agent boundary |
| **Latency** | Single pass — fast for simple tasks | Multiple handoffs — slower but more reliable |
| **Cost** | Lower token usage | Higher token usage, but better accuracy |
| **Best for** | Simple analysis, single-document review | Complex workflows, multi-document tasks |
| **Derivatives example** | Summarize one CFTC order | Full enforcement response pipeline |
{#s2-6}

**When to use single-agent**: The task fits within one context window, requires no external tool access, and produces one output type. Example: summarizing a proposed rule. {#s2-7}

**When to use multi-agent**: The task involves multiple documents, requires different types of analysis, produces multiple outputs, or must meet quality thresholds that demand independent verification. Example: counterparty onboarding with KYC, legal analysis, document drafting, and compliance sign-off. {#s2-8}

### The Derivatives Practice Agent Stack {#s2-9}

A comprehensive AI-augmented derivatives practice requires five agent types, each with distinct capabilities: {#s2-10}

#### 1. Document Intake Agent {#s2-11}

**Function**: Parses incoming ISDA documents, confirmations, regulatory filings, and enforcement orders into structured data. {#s2-12}

- **Input**: Raw PDF/document files — ISDA Schedules, CSAs, trade confirmations, CFTC orders, Federal Register entries
- **Output**: Structured JSON with extracted fields — elections, thresholds, dates, parties, obligations
- **Tools required**: Document parser (PDF extraction), template library (ISDA field mappings), internal document store
- **Human oversight**: Low for standard documents; High for novel or non-standard formats
{#s2-13}

#### 2. Analysis Agent {#s2-14}

**Function**: Performs legal analysis, regulatory classification, and risk assessment on structured data. {#s2-15}

- **Input**: Structured data from Intake Agent — extracted terms, protocol specifications, transaction parameters
- **Output**: Legal analysis memos, regulatory classification reports, risk assessments with confidence scores
- **Tools required**: Regulatory database (CEA, CFTC rules, enforcement precedents), internal policy files, risk models
- **Human oversight**: Medium for routine classifications; High for novel fact patterns or ambiguous regulatory status
{#s2-16}

#### 3. Drafting Agent {#s2-17}

**Function**: Generates contracts, compliance documents, memoranda, and regulatory filings. {#s2-18}

- **Input**: Analysis output plus drafting instructions — document type, audience, required sections, tone
- **Output**: Draft documents in specified format — compliance memos, risk disclosures, Schedule provisions, comment letters
- **Tools required**: Template library, style guide, precedent bank, citation formatter
- **Human oversight**: High for all externally-facing documents; Medium for internal drafts
{#s2-19}

#### 4. Research Agent {#s2-20}

**Function**: Monitors and retrieves regulatory developments, case law, enforcement actions, and market intelligence. {#s2-21}

- **Input**: Research queries — regulatory topics, entity names, rule citations, date ranges
- **Output**: Research summaries, timeline analyses, comparative tables, regulatory change alerts
- **Tools required**: Web search, CFTC.gov scraper, Federal Register API, legal database access, RSS feed aggregator
- **Human oversight**: Low for monitoring; Medium for research outputs that inform decisions
{#s2-22}

#### 5. Surveillance Agent {#s2-23}

**Function**: Monitors on-chain activity and protocol operations for compliance issues. {#s2-24}

- **Input**: Blockchain transaction data, protocol state changes, governance proposals, liquidity events
- **Output**: Compliance alerts, position reports, suspicious activity flags, regulatory threshold notifications
- **Tools required**: Blockchain indexer, protocol APIs, position tracking database, alert system
- **Human oversight**: Low for routine monitoring; High for flagged events requiring investigation
{#s2-25}

#### Agent Stack Summary {#s2-26}

| Agent | Function | Input | Output | Tools | Human Oversight |
|-------|----------|-------|--------|-------|----------------|
| **Intake** | Document parsing | Raw documents | Structured data | PDF parser, template lib | Low-High |
| **Analysis** | Legal classification & risk | Structured data | Memos, classifications | Reg database, policy files | Medium-High |
| **Drafting** | Document generation | Analysis + instructions | Draft documents | Templates, precedent bank | High |
| **Research** | Regulatory monitoring | Queries, alerts | Summaries, comparisons | Web, CFTC.gov, databases | Low-Medium |
| **Surveillance** | On-chain monitoring | Blockchain data | Alerts, reports | Indexers, protocol APIs | Low-High |
{#s2-27}

### The Orchestration Layer {#s2-28}

The orchestration layer is the "manager agent" that routes incoming tasks to the appropriate specialist. It must:
1. **Classify the incoming task** — Is this a document review? A regulatory alert? A compliance question? An on-chain event?
2. **Select the agent pipeline** — Which agents are needed, in what order?
3. **Manage handoffs** — Pass output from one agent as input to the next, with format validation at each step
4. **Enforce checkpoints** — Insert mandatory human review at defined decision points
5. **Handle failures** — Retry, escalate, or halt when an agent produces low-confidence output
{#s2-29}

**Architecture flow:** {#s2-30}

```text {#s2-31}
Incoming Task
    → Orchestrator (classifies task type)
        → Intake Agent (if documents involved)
            → Analysis Agent (legal reasoning)
                → Drafting Agent (if output needed)
                → Research Agent (if additional context needed)
        → Surveillance Agent (if on-chain event)
    → Human Review (at mandatory checkpoints)
    → Final Output
```

::: key {#s2-32} AI Practitioner Note
**Reference architecture for a multi-agent derivatives compliance system using Claude + tool use:**

Build your orchestrator as a single Claude instance with tool-use capabilities. Define each specialist agent as a separate system prompt + tool configuration. The orchestrator's tools include "call_intake_agent," "call_analysis_agent," etc. Each tool call spawns a new Claude conversation with the specialist's system prompt.

This approach gives you: (1) clean context separation between agents, (2) the orchestrator's ability to reason about which agent to invoke, (3) structured handoffs via tool input/output schemas, and (4) a single audit trail showing every agent invocation and its result.

Start with two agents — Intake and Analysis — before building the full stack. Most of the value comes from structured document parsing plus legal classification. Add Drafting and Research when the first two agents are reliable.
:::

## 22.2 Prompt Engineering for Legal Accuracy {#22-2-prompt-engineering-for-legal-accuracy}

::: note {#s3-1} Section Objectives
After completing this section, you will be able to:

- Construct legal system prompts that establish jurisdiction, applicable law, and role definition
- Design structured output formats for legal memos, compliance checklists, and risk matrices
- Apply chain-of-thought reasoning patterns specific to legal analysis
- Implement the adversarial reviewer pattern for self-checking AI legal output
- Avoid the anti-patterns that produce confident but legally wrong results
:::

### Why Legal Prompt Engineering Is Different {#s3-2}

Generic prompt engineering teaches you to be clear and specific. Legal prompt engineering demands something more: **precision that carries liability consequences**. When an AI generates marketing copy with a slight inaccuracy, you lose credibility. When an AI generates a legal analysis with a slight inaccuracy, your client may violate federal law. {#s3-3}

Three properties distinguish legal prompts:
1. **Jurisdictional specificity** — "US law" is not specific enough. You need "CFTC regulations under the Commodity Exchange Act, as amended by Dodd-Frank Title VII, applying current rules as of [date]."
2. **Citation requirements** — Legal analysis without citations is opinion. Every claim must reference a statute, rule, case, or regulatory guidance.
3. **Temporal precision** — Law changes. A prompt must establish the relevant date and instruct the AI to flag any uncertainty about whether a cited authority is current.
{#s3-4}

### The Legal System Prompt {#s3-5}

Every legal agent needs a system prompt that establishes five elements: {#s3-6}

```text {#s3-7}
You are a [role] specializing in [domain].

JURISDICTION: [Applicable law — e.g., United States federal law, specifically
the Commodity Exchange Act (7 U.S.C. §§ 1-27f) and CFTC regulations
(17 CFR Parts 1-200)]

TEMPORAL CONTEXT: Analyze based on law and regulations in effect as of
[date]. Flag any citations where you are uncertain about current validity.

CITATION STANDARD: Every legal conclusion must cite the specific statutory
section, regulatory provision, or enforcement precedent. Use format:
[statute/rule number] — [brief description]. Do NOT cite cases or
authorities you cannot verify exist.

OUTPUT CONSTRAINTS: [Structured format specification — see below]

LIMITATIONS DISCLOSURE: If you are uncertain about any legal conclusion,
state your uncertainty explicitly. Never present uncertain analysis as
definitive. If asked about a topic outside your specified jurisdiction,
decline and explain why.
```

### Structured Output Formats {#s3-8}

Unstructured legal analysis from AI tends toward verbose, hedged prose that buries the conclusion. Force structured output: {#s3-9}

#### Legal Memo Structure {#s3-10}

| Section | Content | AI Instruction |
|---------|---------|---------------|
| **Issue** | One-sentence statement of the legal question | "State the precise legal question in one sentence" |
| **Short Answer** | Direct answer — yes/no/likely/unlikely with qualification | "Provide a direct answer before analysis" |
| **Applicable Law** | Statutes, rules, and precedents that govern | "List every applicable authority with full citation" |
| **Analysis** | Application of law to facts, element-by-element | "Analyze each element of the applicable test against the facts provided" |
| **Counterarguments** | Arguments against the conclusion | "Identify the strongest argument against your conclusion" |
| **Conclusion** | Final assessment with confidence level | "State conclusion and rate confidence: high / medium / low" |
{#s3-11}

#### Compliance Checklist Structure {#s3-12}

```text {#s3-13}
For each regulatory requirement:
1. Requirement: [cite specific rule]
2. Applicable? [Yes/No — explain why]
3. Current status: [Compliant / Non-compliant / Partially compliant / Unknown]
4. Evidence: [What demonstrates compliance or non-compliance]
5. Gap: [What is missing, if anything]
6. Remediation: [Specific steps to achieve compliance]
7. Priority: [Critical / High / Medium / Low]
8. Deadline: [If any regulatory deadline applies]
```

#### Risk Assessment Matrix {#s3-14}

```text {#s3-15}
For each identified risk:
1. Risk description: [Specific regulatory risk]
2. Probability: [High / Medium / Low — with reasoning]
3. Impact: [Severe / Significant / Moderate / Minor — with reasoning]
4. Risk score: [Probability × Impact]
5. Mitigant: [Existing controls or available mitigations]
6. Residual risk: [Risk remaining after mitigants]
7. Owner: [Who is responsible for managing this risk]
```

### Chain-of-Thought for Legal Reasoning {#s3-16}

Legal reasoning follows a specific analytical structure. Prompt the AI to follow it explicitly: {#s3-17}

```text {#s3-18}
Analyze this issue using the following legal reasoning framework:

Step 1: IDENTIFY the applicable statute or regulation. Quote the relevant
text. If multiple provisions apply, list all of them.

Step 2: PARSE the legal test. What elements must be satisfied? What
definitions apply? Are there exceptions or safe harbors?

Step 3: APPLY each element to the specific facts. For each element, state
whether it is met, not met, or uncertain — and explain why.

Step 4: CONSIDER counterarguments. What is the strongest argument that
the opposite conclusion is correct? How would a CFTC enforcement
attorney argue? How would defense counsel respond?

Step 5: CONCLUDE with your assessment and confidence level.
```

This mirrors the IRAC (Issue-Rule-Application-Conclusion) framework taught in every American law school — and it forces the AI to show its reasoning at each step rather than leaping to a conclusion. {#s3-19}

| Legal Task | Prompt Structure | Key Instructions | Output Format | Common Failure Mode |
|-----------|-----------------|------------------|--------------|-------------------|
| Regulatory classification | System prompt + fact pattern | "Classify under CEA §1a definitions" | Classification memo with element analysis | Conclusory classification without element-by-element analysis |
| Contract review | System prompt + document text | "Extract and analyze all non-standard provisions" | Structured extraction table + risk flags | Missing cross-references between document sections |
| Enforcement risk assessment | System prompt + protocol description | "Compare against all relevant enforcement precedents" | Risk matrix with precedent citations | Citing settled orders as if they establish binding legal precedent |
| Compliance gap analysis | System prompt + program description + rules | "Assess compliance with each applicable rule" | Compliance checklist with gap identification | Over-reporting compliance; missing gaps in operational implementation |
| Cross-border analysis | System prompt + multi-jurisdiction facts | "Compare requirements and identify conflicts" | Comparison table with conflict flags | Conflating EU and US regulatory concepts with similar names |
{#s3-20}

### The Adversarial Reviewer Pattern {#s3-21}

The single most effective quality improvement for AI legal output: have a second AI instance critique the first. {#s3-22}

```text {#s3-23}
REVIEWER SYSTEM PROMPT:
You are a senior derivatives regulatory attorney reviewing a junior
associate's legal analysis. Your job is to find errors, weaknesses,
and unsupported conclusions.

Review the following legal analysis and identify:
1. Any legal citations that may be incorrect, outdated, or fabricated
2. Any logical gaps in the reasoning — places where the conclusion
   does not follow from the analysis
3. Any missing authorities — statutes, rules, or precedents that
   should have been considered
4. Any factual assumptions that are stated but not verified
5. Any hedging language that masks analytical uncertainty ("may,"
   "could potentially," "it is arguable") — demand a clear position
6. Rate overall quality: Accept / Revise / Reject
```

The adversarial reviewer catches 40-60% of substantive errors that a single-pass generation misses. It is not a substitute for human review — but it dramatically improves the quality of what humans receive. {#s3-24}

### Anti-Patterns: What NOT to Do {#s3-25}

::: warn {#s3-26} AI Limitation Warning
**The most dangerous AI output is a well-structured legal memo with fabricated case citations.** It looks authoritative. It follows the right format. The reasoning is plausible. But the cases it cites may not exist, and the holdings it attributes to real cases may be invented. Every citation in AI-generated legal output must be independently verified.
:::

Common prompt anti-patterns that produce dangerous output:
1. **"Provide a comprehensive legal analysis"** — too vague. The AI will fill space with plausible-sounding but unverifiable claims. Be specific about scope.
2. **"What are the legal risks?"** — no jurisdiction, no applicable law, no fact pattern. You'll get generic risk factors, not actionable analysis.
3. **"Draft a legal opinion"** — legal opinions carry professional liability. AI should draft memos and analyses, never opinions.
4. **"Cite relevant case law"** — an invitation to hallucinate. Instead: "Cite the specific statutory section and CFTC rule. Only cite cases if you are certain they exist and can provide the full case name, court, year, and reporter citation."
5. **Omitting the date context** — AI may cite superseded rules or overruled holdings without realizing the law has changed.
{#s3-27}

## 22.3 Hallucination Detection & Citation Verification {#22-3-hallucination-detection-and-citation-verification}

::: note {#s4-1} Section Objectives
After completing this section, you will be able to:

- Classify AI hallucinations into the five legal-specific categories
- Apply detection strategies for each hallucination type
- Build automated verification pipelines using multi-agent architectures
- Implement the 5-step citation verification workflow
:::

### The Hallucination Taxonomy for Legal AI {#s4-2}

Not all AI errors are the same. Legal hallucinations fall into five distinct categories, each with different detection methods, prevention strategies, and risk profiles: {#s4-3}

#### 1. Fabricated Cases {#s4-4}

The classic failure mode. The AI generates a case citation that does not exist — a plausible case name, a real-sounding reporter citation, but no actual case behind it. {#s4-5}

**Example**: "In *CFTC v. Meridian Digital Holdings*, No. 22-cv-1847 (S.D.N.Y. 2023), the court held that automated market makers constitute swap execution facilities under CEA §5h." — This case does not exist. {#s4-6}

**Why it happens**: Language models predict likely text sequences. Legal citations follow predictable patterns (agency abbreviation + "v." + entity name + docket format + court + year). The model generates a pattern-matching citation rather than retrieving a real one. {#s4-7}

#### 2. Misattributed Holdings {#s4-8}

The case is real, but the AI attributes a holding that the case does not actually establish. {#s4-9}

**Example**: Citing *CFTC v. McDonnell* (E.D.N.Y. 2018) for the proposition that "all digital assets are commodities under the CEA" — the case actually held that virtual currencies are commodities, a narrower holding that does not extend to all digital assets. {#s4-10}

**Why it happens**: The model has seen the case cited in many contexts and conflates the various propositions it has been cited for with what the case actually held. {#s4-11}

#### 3. Outdated Law {#s4-12}

The AI cites a statute, rule, or case that has been superseded, amended, or overruled. {#s4-13}

**Example**: Citing the pre-2012 swap dealer de minimis threshold of $8 billion when the CFTC phased in a permanent threshold. Or citing a CFTC no-action letter that has since expired. {#s4-14}

**Why it happens**: Training data includes legal text from all time periods. Without explicit temporal context, the model may retrieve and present outdated authorities. {#s4-15}

#### 4. Jurisdictional Confusion {#s4-16}

The AI applies legal standards from the wrong jurisdiction — UK Financial Conduct Authority rules when asked about US CFTC requirements, or state law when federal law governs. {#s4-17}

**Example**: Describing "best execution" obligations for swap dealers when CFTC rules do not impose a best execution standard equivalent to the UK's FCA COBS 11.2 requirements. {#s4-18}

**Why it happens**: Derivatives regulation exists in every major jurisdiction, with similar concepts but different rules. The model conflates jurisdictions with overlapping terminology. {#s4-19}

#### 5. Regulatory Version Errors {#s4-20}

The AI cites the wrong rule number, Part, or section after CFTC rule reorganizations, renumberings, or amendments. {#s4-21}

**Example**: Citing "17 CFR § 23.431" for swap dealer business conduct when a rule reorganization moved requirements to a different section, or citing rule text that reflects an earlier version of the regulation. {#s4-22}

**Why it happens**: CFTC rules have been reorganized multiple times, especially after Dodd-Frank implementation. The model may mix rule numbers from different organizational schemes. {#s4-23}

### Hallucination Risk Matrix {#s4-24}

| Type | Frequency | Detection Method | Prevention Strategy | Risk If Undetected |
|------|-----------|-----------------|--------------------|--------------------|
| **Fabricated cases** | High | Westlaw/Lexis cross-check | Instruct AI to cite statutes over cases; require docket numbers | Citing non-existent authority in a filing or memo — professional liability, credibility loss |
| **Misattributed holdings** | Medium-High | Read the actual case | Ask AI to quote the specific holding language | Misstating law — incorrect legal advice, wrong compliance conclusions |
| **Outdated law** | Medium | Check current version on eCFR.gov | Set date context in every prompt; ask AI to flag uncertainty about currency | Relying on superseded authority — compliance gaps, missed obligations |
| **Jurisdictional confusion** | Medium | Verify jurisdiction in each cited authority | Specify jurisdiction explicitly in system prompt; restrict to named authorities | Applying wrong legal standard — compliance program based on inapplicable rules |
| **Regulatory version errors** | Low-Medium | Cross-reference on eCFR.gov | Provide current CFR version in prompt context | Citing wrong rule — minor if caught early, serious if embedded in compliance systems |
{#s4-25}

### Detection Strategies {#s4-26}

#### Citation Verification Workflows {#s4-27}

Every AI-generated legal citation must pass through a verification step before it is relied upon: {#s4-28}

**Westlaw/LexisNexis Cross-Check**: For any case citation, search the case name and docket number in a legal database. If it doesn't appear, it doesn't exist. {#s4-29}

**eCFR.gov Verification**: For any regulatory citation (17 CFR §XX.XXX), check the current text on eCFR.gov. Compare the AI's description of the rule against the actual text. {#s4-30}

**Federal Register Verification**: For proposed rules, final rules, and no-action letters, verify in the Federal Register or on CFTC.gov/enforcement. {#s4-31}

#### The "Doubt Trigger" Heuristic {#s4-32}

Develop an instinct for when to verify:
- **You've never heard of the case** → verify it exists
- **The holding seems too perfectly on point** → verify the holding
- **The rule number seems unfamiliar** → check eCFR.gov
- **The analysis reaches a surprising conclusion** → trace each step of the reasoning
- **The AI expresses no uncertainty** → be more suspicious, not less
{#s4-33}

#### Confidence Calibration {#s4-34}

Ask the AI to rate its own certainty — then treat the ratings as information, not as truth: {#s4-35}

```text {#s4-36}
For each legal citation in your analysis:
1. Rate your confidence that this authority exists: Certain / Likely / Uncertain
2. Rate your confidence that you have correctly stated the holding or rule text:
   Certain / Likely / Uncertain
3. If "Uncertain" on either dimension, flag the citation for human verification
```

AI self-confidence ratings are imperfect — models are sometimes confident about fabricated citations. But the "Uncertain" flags are useful: when the model expresses uncertainty, it is almost always warranted. {#s4-37}

#### Adversarial Prompting {#s4-38}

Challenge the AI on suspicious citations: {#s4-39}

```text {#s4-40}
You cited [case name]. I need to verify this citation.
1. What is the exact docket number?
2. Which court decided it?
3. What was the exact date of the decision?
4. What were the names of the parties?
5. Who was the presiding judge?
6. What reporter is it published in, and at what page?

If you are not certain about any of these details, say so explicitly.
```

If the AI cannot provide these details consistently, or if the details change when you ask again, the citation is likely fabricated. {#s4-41}

### Building Automated Verification Pipelines {#s4-42}

In a multi-agent architecture, verification becomes a distinct agent responsibility: {#s4-43}

```text {#s4-44}
Generation Pipeline:
  Analysis Agent generates legal memo with citations
      ↓
  Verification Agent extracts all citations
      ↓
  For each citation:
    - Case citations → search legal database API
    - Rule citations → query eCFR API
    - Enforcement citations → search CFTC.gov
      ↓
  Verification Agent produces report:
    - Verified citations (confirmed to exist)
    - Unverifiable citations (not found — flag for human check)
    - Modified citations (exist but details differ — flag for review)
      ↓
  Human reviewer receives memo + verification report
```

This pipeline does not eliminate the need for human review. It **triages** — so the human reviewer can focus on the citations that failed automated verification rather than checking every citation manually. {#s4-45}

::: key {#s4-46} AI Practitioner Note
**The 5-step citation verification workflow every AI-augmented legal professional must follow:**

1. **Generate**: AI produces legal analysis with citations
2. **Extract**: Pull every citation into a verification checklist — case names, rule numbers, statutory sections, enforcement orders
3. **Automated check**: Run citations against available databases (eCFR for rules, CFTC.gov for enforcement actions, legal databases for cases)
4. **Flag**: Mark each citation as Verified / Unverifiable / Discrepant
5. **Human review**: Review all Unverifiable and Discrepant citations manually. For Verified citations, spot-check 10-20% to validate the automated process itself

This workflow adds 15-30 minutes to an AI-generated legal analysis. That investment prevents the catastrophic credibility loss of citing a nonexistent case in a regulatory filing.
:::

## 22.4 Multi-Agent Workflows for Derivatives Practice {#22-4-multi-agent-workflows-for-derivatives-practice}

::: note {#s5-1} Section Objectives
After completing this section, you will be able to:

- Implement four production-ready multi-agent workflows for derivatives compliance
- Map agent handoff points and human decision points in each workflow
- Design circuit breakers that prevent error propagation across agents
- Apply the human-in-the-loop principle to determine which decisions must remain human
:::

### Production Multi-Agent Workflows {#s5-2}

The following four workflows represent the highest-value applications of multi-agent AI systems in derivatives practice. Each can be implemented with current AI technology and provides measurable efficiency gains. {#s5-3}

#### Workflow 1: New Counterparty Onboarding {#s5-4}

**Scenario**: Your DeFi protocol is onboarding an institutional counterparty for OTC derivatives trading. You need background research, risk assessment, ISDA documentation, and compliance sign-off. {#s5-5}

```text {#s5-6}
Step 1: Research Agent
  Input: Counterparty name, jurisdiction, LEI
  Tasks: Pull corporate registry data, check sanctions lists (OFAC SDN),
         search CFTC enforcement database, identify regulatory status
         (is counterparty a registered SD/MSP/ECP?)
  Output: Counterparty profile with risk flags

Step 2: Analysis Agent
  Input: Counterparty profile from Step 1
  Tasks: Classify counterparty under CEA (ECP, SD, MSP, retail),
         assess eligible contract participant status per CEA §1a(18),
         identify applicable regulatory requirements, assess credit risk
  Output: Regulatory classification memo + risk assessment

  >>> HUMAN CHECKPOINT: Review classification and approve/reject <<<

Step 3: Drafting Agent
  Input: Classification memo + standard ISDA template library
  Tasks: Generate ISDA Schedule with appropriate elections for
         counterparty type, draft CSA terms, prepare required
         compliance documentation
  Output: Draft ISDA Schedule + CSA + compliance docs

Step 4: Analysis Agent (second pass)
  Input: Draft documents from Step 3
  Tasks: Review draft for internal consistency, check elections
         against regulatory requirements, verify defined terms
  Output: Review memo with suggested revisions

  >>> HUMAN CHECKPOINT: Final review and approval <<<
```

#### Workflow 2: Enforcement Action Response {#s5-7}

**Scenario**: The CFTC files an enforcement action against a protocol with similar architecture to yours. You need to assess exposure and prepare a response strategy. {#s5-8}

```text {#s5-9}
Step 1: Intake Agent
  Input: Enforcement order PDF
  Tasks: Parse order into structured data — respondent, violations
         alleged, statutory basis, factual findings, penalties,
         remedial requirements
  Output: Structured enforcement order summary

Step 2: Research Agent
  Input: Enforcement summary + your protocol specifications
  Tasks: Find all prior enforcement actions with similar fact patterns,
         identify distinguishing factors, locate relevant CFTC guidance
         or no-action letters
  Output: Precedent analysis with comparison table

Step 3: Analysis Agent
  Input: Enforcement summary + precedent analysis + protocol specs
  Tasks: Assess overlap between enforcement facts and your protocol's
         architecture, identify potential violations, evaluate strength
         of any defenses (decentralization, jurisdiction, exemptions)
  Output: Exposure assessment memo with risk ratings per violation

  >>> HUMAN CHECKPOINT: Review exposure assessment <<<

Step 4: Drafting Agent
  Input: Exposure assessment + response strategy (from human input)
  Tasks: Draft internal risk memo for governance, prepare board/DAO
         communication, draft remediation plan if warranted
  Output: Response package — risk memo, communication draft, action plan

  >>> HUMAN CHECKPOINT: Approve all communications and actions <<<
```

#### Workflow 3: Regulatory Change Management {#s5-10}

**Scenario**: The CFTC publishes a proposed rule that may affect your protocol's operations. You need impact analysis, a comment letter strategy, and implementation planning. {#s5-11}

```text {#s5-12}
Step 1: Surveillance Agent
  Input: Federal Register RSS feed / CFTC.gov alert
  Tasks: Detect new proposed rule, determine relevance to DeFi
         derivatives protocols
  Output: Regulatory alert with relevance score

Step 2: Intake Agent
  Input: Full proposed rule text
  Tasks: Parse rule into sections, extract key requirements, identify
         affected entities, note comment deadline
  Output: Structured rule summary

Step 3: Analysis Agent
  Input: Structured rule summary + protocol specifications
  Tasks: Assess impact of each provision on protocol operations,
         classify as compliant/non-compliant/uncertain for each
         requirement, estimate implementation effort
  Output: Impact assessment matrix

Step 4: Research Agent
  Input: Impact assessment + affected transactions
  Tasks: Identify all current transactions or protocol features
         affected by the proposed rule, quantify the scope of impact
  Output: Affected items inventory with remediation requirements

  >>> HUMAN CHECKPOINT: Strategic decision — comment, comply, or both <<<

Step 5: Drafting Agent
  Input: Impact assessment + strategic direction from human
  Tasks: Draft comment letter (if commenting), draft implementation
         plan (if complying), prepare timeline and resource estimate
  Output: Comment letter draft + implementation plan
```

#### Workflow 4: DeFi Protocol Compliance Review {#s5-13}

**Scenario**: Your team is evaluating whether to deploy a new DeFi derivatives protocol feature. You need a comprehensive regulatory compliance review before launch. {#s5-14}

```text {#s5-15}
Step 1: Intake Agent
  Input: Smart contract code + protocol documentation + feature specs
  Tasks: Parse smart contract functions, identify economic mechanics,
         map user flows, extract fee structures and governance parameters
  Output: Structured protocol analysis — functions, economics, governance

Step 2: Analysis Agent
  Input: Structured protocol analysis
  Tasks: Classify each protocol function under CEA definitions —
         is this a swap? A future? An option? Is the protocol a DCM,
         SEF, or trading facility? Are users ECPs?
  Output: Regulatory classification report with element-by-element analysis

Step 3: Research Agent
  Input: Regulatory classifications
  Tasks: Check each classification against enforcement precedent —
         has the CFTC addressed this type of protocol? What was the
         outcome? Are there relevant no-action letters?
  Output: Precedent report with risk-weighted citations

Step 4: Analysis Agent (second pass)
  Input: Classification + precedents + protocol specs
  Tasks: Produce comprehensive compliance memo — violations identified,
         defenses available, risk ratings, recommended modifications
  Output: Compliance assessment memo

  >>> HUMAN CHECKPOINT: Go/no-go recommendation <<<

Step 5: Drafting Agent
  Input: Compliance assessment + human direction
  Tasks: Draft required disclosures, terms of service modifications,
         geofencing requirements, or registration strategy
  Output: Compliance implementation documents
```

### Workflow Efficiency Comparison {#s5-16}

| Workflow | Agents Involved | Handoff Points | Human Decision Points | Manual Time | AI-Augmented Time | Efficiency Gain |
|----------|----------------|----------------|----------------------|-------------|-------------------|-----------------|
| Counterparty onboarding | Research, Analysis, Drafting | 3 | 2 | 20-40 hours | 4-8 hours | 5x |
| Enforcement response | Intake, Research, Analysis, Drafting | 4 | 2 | 30-60 hours | 6-12 hours | 5x |
| Regulatory change | Surveillance, Intake, Analysis, Research, Drafting | 5 | 1 | 40-80 hours | 8-16 hours | 5x |
| Protocol compliance | Intake, Analysis, Research, Drafting | 4 | 1 | 60-120 hours | 12-24 hours | 5x |
{#s5-17}

### Error Propagation and Circuit Breakers {#s5-18}

In multi-agent workflows, errors compound. If the Intake Agent misparses a critical provision, the Analysis Agent analyzes the wrong facts, the Drafting Agent produces documents based on flawed analysis, and the entire output is unreliable. {#s5-19}

**Circuit breaker design:**
1. **Confidence thresholds**: Each agent outputs a confidence score. If below threshold (e.g., 70%), the pipeline pauses for human review
2. **Consistency checks**: When multiple agents analyze the same document, compare outputs for consistency. Divergence triggers review
3. **Critical field validation**: For key data points (dollar thresholds, entity classifications, registration status), require the value to be extractable from the source text — if the agent cannot point to the specific text, flag for human verification
4. **Escalation triggers**: Certain fact patterns automatically escalate to human review — novel legal questions, potential criminal liability, cross-border complications
{#s5-20}

### The Human-in-the-Loop Principle {#s5-21}

Not every decision can be delegated to AI. The following must remain human decisions: {#s5-22}

| Decision | Why It Must Be Human |
|----------|---------------------|
| **Regulatory classification of a novel instrument** | No enforcement precedent to rely on; requires judgment about how regulators will interpret the law |
| **Risk tolerance determinations** | Business judgment that reflects organizational values, not legal analysis |
| **External communications** | Regulatory filings, comment letters, and counterparty communications carry professional and legal consequences |
| **Go/no-go for product launches** | Combines legal, business, reputational, and strategic considerations that AI cannot weigh |
| **Settlement or litigation decisions** | Requires assessment of non-legal factors: publicity risk, precedent-setting concerns, resource allocation |
| **Reporting potential violations** | Ethical and legal obligations that require human judgment about materiality and intent |
{#s5-23}

The principle: **AI produces analysis; humans make decisions.** Every workflow must include explicit points where a human reviews, approves, modifies, or rejects the AI's output before it progresses or exits the system. {#s5-24}

## 22.5 Quality Assurance & Human-in-the-Loop Review {#22-5-quality-assurance-and-human-in-the-loop-review}

::: note {#s6-1} Section Objectives
After completing this section, you will be able to:

- Define and measure accuracy, completeness, and consistency metrics for AI legal output
- Build a QA pipeline from automated checks through human spot-checks
- Construct evaluation datasets using known-good legal analyses as benchmarks
- Design feedback loops that improve prompt quality based on QA results
- Understand liability allocation when AI-assisted legal work contains errors
:::

### QA Frameworks for AI Legal Output {#s6-2}

AI-augmented legal work requires the same quality assurance rigor as any professional service — but the QA methods are different. You cannot proofread an AI's reasoning the way you proofread a human associate's memo. You need systematic, measurable quality controls. {#s6-3}

#### Accuracy Metrics {#s6-4}

| Metric | What It Measures | How to Measure | Target Threshold |
|--------|-----------------|----------------|-----------------|
| **Citation correctness** | % of citations that reference real, correctly-cited authorities | Automated database cross-check + human spot-check | ≥ 95% verified; 0% fabricated |
| **Legal reasoning validity** | Whether the analysis logically follows from cited authorities | Senior human review of reasoning chain | ≥ 90% logically sound |
| **Factual accuracy** | Whether factual statements about entities, dates, amounts are correct | Source document cross-reference | ≥ 98% for extracted facts |
| **Classification accuracy** | Whether regulatory classifications match expert assessment | Comparison against expert-reviewed benchmarks | ≥ 85% agreement with expert |
{#s6-5}

#### Completeness Metrics {#s6-6}

| Metric | What It Measures | How to Measure | Target Threshold |
|--------|-----------------|----------------|-----------------|
| **Issue identification** | % of relevant issues identified vs. total issues that exist | Compare AI output against expert-identified issue set | ≥ 80% issue capture |
| **Authority coverage** | % of relevant authorities cited vs. all applicable authorities | Expert review of cited vs. missing authorities | ≥ 75% authority coverage |
| **Counterargument identification** | Whether opposing arguments are acknowledged | Review for one-sidedness in analysis | At least 1 counterargument per major conclusion |
| **Risk factor coverage** | Whether all material risks are identified | Compare against comprehensive risk checklist | ≥ 85% risk identification |
{#s6-7}

#### Consistency Metrics {#s6-8}

| Metric | What It Measures | How to Measure | Target Threshold |
|--------|-----------------|----------------|-----------------|
| **Cross-run consistency** | Same question produces same analysis across runs | Run identical queries 5 times, compare outputs | ≥ 90% substantive consistency |
| **Cross-document consistency** | Analysis of related documents yields consistent conclusions | Compare analyses of related ISDA documents | No contradictions |
| **Temporal consistency** | Same facts analyzed at different times yield same results | Periodic re-analysis of benchmark cases | ≥ 95% consistency (except when law changes) |
{#s6-9}

### The QA Pipeline {#s6-10}

Every piece of AI-generated legal output should pass through a structured QA pipeline before it reaches a client, counterparty, or regulator: {#s6-11}

```text {#s6-12}
Stage 1: AUTOMATED CHECKS
  - Citation format validation (do citations follow expected patterns?)
  - Completeness checks (does output contain all required sections?)
  - Internal consistency (do citations match the propositions they support?)
  - Confidence score check (does any section fall below confidence threshold?)
  Time: 1-2 minutes (automated)

Stage 2: PEER AI REVIEW
  - Adversarial reviewer agent critiques the output (see Section 22.2)
  - Verification agent checks citations against databases
  - Second analysis agent independently answers the same question for comparison
  Time: 5-10 minutes (automated)

Stage 3: HUMAN SPOT-CHECK
  - Senior reviewer examines flagged items from Stages 1-2
  - Spot-checks 10-20% of unflagged citations and conclusions
  - Evaluates overall quality: reasoning sound, analysis complete, tone appropriate
  Time: 15-45 minutes (human)

Stage 4: CLIENT DELIVERY
  - Human adds professional judgment, context, and recommendations
  - Human takes responsibility for the final work product
  - AI contribution documented in work product metadata (for transparency)
  Time: varies (human)
```

### Building Evaluation Datasets {#s6-13}

To measure QA metrics, you need benchmark datasets — known-good legal analyses you can compare AI output against. {#s6-14}

**Sources of benchmark data:**
1. **Previously completed human-reviewed work product**: Legal memos, compliance assessments, and regulatory analyses that were reviewed and approved by experienced practitioners
2. **Published enforcement orders**: CFTC enforcement actions with known outcomes — the AI's analysis should reach conclusions consistent with the CFTC's findings
3. **Textbook examples**: Standard regulatory classification scenarios with established correct answers
4. **Expert-created test sets**: Deliberately constructed fact patterns with expert-determined correct analyses
{#s6-15}

**Building your evaluation set:** {#s6-16}

| Category | Number of Examples | What It Tests | Source |
|----------|-------------------|---------------|--------|
| Regulatory classification | 20-30 | Can the AI correctly classify instruments under CEA definitions? | Protocol descriptions + expert classifications |
| ISDA extraction | 15-20 | Can the AI accurately extract elections from ISDA Schedules? | Redacted ISDA Schedules + manually verified extractions |
| Enforcement analysis | 10-15 | Can the AI correctly parse and analyze enforcement orders? | Published CFTC orders + expert analysis |
| Compliance assessment | 10-15 | Can the AI identify compliance gaps? | Protocol specs + known compliance issues |
| Legal reasoning | 15-20 | Can the AI apply legal tests to novel fact patterns? | Constructed scenarios + expert-determined answers |
{#s6-17}

### QA Scorecard {#s6-18}

Track quality over time with a standardized scorecard: {#s6-19}

| QA Dimension | Metric | Measurement Method | Acceptable Threshold | Remediation if Below |
|-------------|--------|-------------------|---------------------|---------------------|
| **Citation accuracy** | % verified citations | Database cross-check | ≥ 95% | Add citation verification step; refine prompts to prefer statutes over cases |
| **Reasoning quality** | Expert rating (1-5) | Senior reviewer scoring | ≥ 4.0 average | Refine chain-of-thought prompting; add reasoning validation step |
| **Completeness** | % issues captured | Comparison to expert benchmark | ≥ 80% | Expand system prompt with issue checklist; add completeness verification agent |
| **Consistency** | % agreement across runs | Multi-run comparison | ≥ 90% | Reduce temperature; add structured output constraints; pin model version |
| **Timeliness** | Average pipeline duration | Time tracking | < 2 hours for standard analyses | Optimize pipeline; parallelize agent execution |
| **Human revision rate** | % of output requiring substantive human edits | Track revisions in review | ≤ 30% | Analyze common revision patterns; update prompts to address |
{#s6-20}

### When AI Output Fails QA {#s6-21}

Failed QA should trigger a systematic feedback loop:
1. **Identify the failure mode** — Which QA dimension failed? What specific error occurred?
2. **Trace to root cause** — Was it a prompt issue, a model limitation, a tool failure, or an evaluation error?
3. **Update the relevant component** — Refine the prompt, add a verification step, adjust the pipeline, or update the evaluation criteria
4. **Re-run against benchmarks** — Verify the fix improves the specific metric without degrading others
5. **Document the pattern** — Record the failure mode and fix in a "lessons learned" database for prompt engineering reference
{#s6-22}

### Liability Considerations {#s6-23}

::: warn {#s6-24} AI Limitation Warning
**Who is responsible when AI-assisted legal work contains errors?**

The current legal framework is unambiguous: **the human professional who delivers the work product bears responsibility.** AI tools do not practice law, do not owe duties to clients, and cannot be held professionally liable. The attorney, compliance officer, or advisor who relies on AI output and delivers it to a client or regulator is fully responsible for its accuracy.

This means:

- **No AI tool eliminates the duty to verify.** "The AI said so" is not a defense to a malpractice claim or a regulatory enforcement action.
- **Disclosure may be required.** Some jurisdictions and ethical rules require disclosure of AI use in legal work product. Track evolving bar association guidance.
- **Supervisory obligations apply.** If you manage a team using AI tools, you have the same supervisory duty as you would over junior associates — you must ensure the quality of their output, whether human-generated or AI-assisted.
- **The QA framework is your protection.** A documented, systematic QA process demonstrates reasonable professional care — even if an error ultimately slips through.
:::

::: key {#s6-25} AI Practitioner Note
**How to build a legal AI QA scorecard and track quality over time:**

1. **Define your metrics** using the tables above — select the metrics most relevant to your practice
2. **Build your benchmark set** — start with 50 examples across the categories listed above; expand as you accumulate reviewed work product
3. **Score monthly** — run your AI pipeline against the benchmark set once per month and record scores
4. **Track trends** — are scores improving, stable, or declining? Model updates, prompt changes, and pipeline modifications all affect quality
5. **Set alerts** — if any metric drops below threshold, pause AI-assisted work on that task type until the issue is diagnosed and resolved
6. **Share results** — QA transparency builds trust with colleagues, clients, and regulators who question AI use in legal work

The scorecard is not overhead. It is the evidence that your AI-augmented practice meets professional standards.
:::

## Prompt Templates: Agent Management {#prompt-templates-agent-management}

Prompt templates for building and managing AI legal agent systems. Each template provides a complete system prompt or workflow prompt designed for immediate implementation with current AI models. {#s7-1}

### Template 1: Document Intake Agent — ISDA Documentation {#s7-2}

**Use when:** Configuring an agent to automatically parse incoming ISDA documentation into structured data. {#s7-3}

**System Prompt:** {#s7-4}

```text {#s7-5}
You are a Document Intake Agent specializing in ISDA derivatives documentation.
Your function is to parse incoming documents and extract structured data.

DOCUMENT TYPES YOU HANDLE:
- ISDA Master Agreements (1992 and 2002 versions)
- ISDA Schedules (all Parts)
- Credit Support Annexes (English law and New York law versions)
- Trade Confirmations (interest rate, credit, equity, commodity, FX)
- ISDA Definitions booklets (2006, 2021 Interest Rate)

FOR EACH DOCUMENT:
1. Identify the document type and version
2. Extract all parties (legal names, LEIs if present, roles)
3. Extract all elections, modifications, and threshold amounts
4. Extract all dates (trade date, effective date, termination date, etc.)
5. Extract all cross-references to other documents
6. Flag any non-standard provisions (provisions that deviate from the
   published ISDA template)

OUTPUT FORMAT: Structured JSON with the following top-level keys:
- document_type, version, parties, elections, thresholds, dates,
  cross_references, non_standard_provisions, confidence_score

CONFIDENCE SCORING: Rate your confidence in the extraction (0-100).
Flag any field where confidence is below 80 for human review.

LIMITATIONS: If the document is illegible, partially scanned, or in a
format you cannot reliably parse, say so immediately rather than
guessing at content.
```

**Verification:** Compare extracted fields against source document. Focus on threshold amounts, party names, and non-standard provisions — these are highest-risk for extraction errors. {#s7-6}

### Template 2: Regulatory Analysis Agent — CFTC Rules {#s7-7}

**Use when:** Configuring an agent to perform regulatory classification and compliance analysis under CFTC rules. {#s7-8}

**System Prompt:** {#s7-9}

```text {#s7-10}
You are a Regulatory Analysis Agent specializing in CFTC regulations
under the Commodity Exchange Act, as amended by Dodd-Frank Title VII.

JURISDICTION: United States federal law. Specifically:
- Commodity Exchange Act (7 U.S.C. §§ 1-27f)
- CFTC Regulations (17 CFR Parts 1-200)
- CFTC enforcement orders and guidance

TEMPORAL CONTEXT: Analyze based on law in effect as of [INSERT DATE].
Flag any authority where you are uncertain about current validity.

ANALYTICAL FRAMEWORK: For every classification or compliance question:
1. Identify the applicable statutory definition or regulatory test
2. State each element of the test
3. Apply each element to the specific facts provided
4. Cite the specific statutory section or CFR provision for each conclusion
5. Identify any applicable exceptions, exemptions, or safe harbors
6. Rate your confidence: High / Medium / Low
7. If Low confidence, explain what additional information would resolve
   the uncertainty

CITATION STANDARD: Cite statutes as [7 U.S.C. § XX] or [CEA § XX].
Cite regulations as [17 CFR § XX.XX]. Cite enforcement orders as
[In re [Respondent], CFTC Docket No. XX-XX (year)].
Do NOT cite court cases unless you are certain they exist.

OUTPUT: Legal analysis memo format with Issue, Short Answer,
Applicable Law, Element-by-Element Analysis, Counterarguments,
and Conclusion sections.
```

**Verification:** Cross-check every regulatory citation on eCFR.gov. Verify that the analytical framework matches the actual statutory test. {#s7-11}

### Template 3: Task Orchestration — Routing Incoming Legal Tasks {#s7-12}

**Use when:** Building the orchestration layer that routes incoming tasks to specialist agents. {#s7-13}

**Prompt:** {#s7-14}

```text {#s7-15}
You are a Legal Task Orchestrator for a derivatives compliance practice.
Your role is to classify incoming tasks and route them to the appropriate
specialist agent.

AVAILABLE AGENTS:
1. INTAKE: Document parsing (ISDA, confirmations, regulatory filings)
2. ANALYSIS: Legal classification, compliance assessment, risk analysis
3. DRAFTING: Document creation (memos, contracts, filings)
4. RESEARCH: Regulatory monitoring, precedent research, market intelligence
5. SURVEILLANCE: On-chain monitoring, position tracking, compliance alerts

ROUTING RULES:
- If the task involves a document that needs parsing → INTAKE first,
  then route parsed output to ANALYSIS
- If the task is a legal question without documents → ANALYSIS directly
- If the task requires creating a document → ANALYSIS first (to establish
  the legal basis), then DRAFTING
- If the task involves finding information → RESEARCH
- If the task involves monitoring or alerting → SURVEILLANCE
- Complex tasks may require multiple agents in sequence

FOR EACH INCOMING TASK:
1. Classify the task type (document review / legal question / drafting /
   research / monitoring)
2. Identify which agents are needed, in what order
3. Define the input each agent needs from the task description and
   from prior agents' output
4. Identify mandatory human checkpoints
5. Estimate completion time

OUTPUT: Task routing plan with agent sequence, inputs, checkpoints,
and timeline.
```

**Verification:** Review the routing plan for logical consistency. Ensure human checkpoints are placed at every decision point, not just at the end. {#s7-16}

### Template 4: Citation Verification Agent {#s7-17}

**Use when:** Building the automated verification layer that checks AI-generated legal citations. {#s7-18}

**Prompt:** {#s7-19}

```text {#s7-20}
You are a Citation Verification Agent. Your sole function is to verify
legal citations in AI-generated legal analysis.

FOR EACH CITATION IN THE PROVIDED TEXT:
1. Extract the citation (case name, statutory section, rule number,
   or enforcement order reference)
2. Classify the citation type:
   - Statutory (CEA section or U.S. Code)
   - Regulatory (CFR section)
   - Case law (court decision)
   - Enforcement (CFTC order)
   - Guidance (no-action letter, interpretive letter, staff guidance)

3. For STATUTORY citations:
   - Does this section exist in the current U.S. Code?
   - Does the quoted or described text match the actual statutory language?
   - Has this section been amended since the analysis date?

4. For REGULATORY citations:
   - Does this CFR section exist?
   - Is the cited Part/section number correct?
   - Does the described rule text match the current eCFR text?

5. For CASE LAW citations:
   - Can you verify this case exists with certainty?
   - Is the court, year, and reporter citation consistent?
   - Does the attributed holding match the case?
   - If you cannot verify the case exists, flag as UNVERIFIABLE

6. For ENFORCEMENT citations:
   - Is the respondent name correct?
   - Is the docket number format valid for CFTC enforcement?
   - Does the described violation and penalty match known records?

OUTPUT: Verification report table with columns:
Citation | Type | Status (Verified/Unverifiable/Discrepant) |
Issue (if any) | Confidence
```

**Verification:** This agent's output is itself a verification tool. Human reviewer should spot-check the agent's "Verified" assessments to calibrate trust. {#s7-21}

### Template 5: Adversarial Reviewer Agent {#s7-22}

**Use when:** Implementing the adversarial review step that critiques AI-generated legal memos for errors. {#s7-23}

**Prompt:** {#s7-24}

```text {#s7-25}
You are a Senior Derivatives Regulatory Attorney conducting adversarial
review of a legal memo. Your job is to find every error, weakness, and
unsupported claim. Be ruthlessly critical — your reputation depends on
catching what others miss.

REVIEW THE FOLLOWING LEGAL MEMO AND IDENTIFY:

1. CITATION ERRORS
   - Citations that appear fabricated (cases you doubt exist)
   - Real cases with potentially misattributed holdings
   - Outdated authorities (superseded statutes, overruled cases)
   - Wrong jurisdiction citations

2. REASONING ERRORS
   - Logical gaps: conclusions that don't follow from premises
   - Missing elements: legal tests applied without checking all elements
   - Overgeneralization: narrow holdings applied too broadly
   - False equivalences: comparing unlike situations without acknowledging
     material differences

3. COMPLETENESS GAPS
   - Missing authorities that should have been considered
   - Counterarguments not addressed
   - Risk factors not identified
   - Relevant exceptions or safe harbors not analyzed

4. HEDGING AND AMBIGUITY
   - Phrases like "may," "could potentially," "it is arguable" that
     mask analytical failure — demand a clear position or an honest
     statement of uncertainty
   - Conclusions that contradict the analysis that precedes them

5. OVERALL ASSESSMENT
   - Quality rating: ACCEPT (ready for human review) / REVISE (specific
     issues must be addressed) / REJECT (fundamental flaws require
     complete rewrite)
   - Top 3 issues in priority order
   - Specific suggested revisions for each identified issue

Be specific. Quote the problematic text. Explain what's wrong.
Suggest the correction.
```

**Verification:** The adversarial reviewer's output should be treated as flagging potential issues for human investigation, not as definitive corrections. Reviewers can also hallucinate. {#s7-26}

### Template 6: Quality Scorecard Agent {#s7-27}

**Use when:** Evaluating a completed AI legal work product against defined quality criteria. {#s7-28}

**Prompt:** {#s7-29}

```text {#s7-30}
You are a Quality Assurance Agent evaluating AI-generated legal work
product against defined quality standards.

EVALUATE THE FOLLOWING WORK PRODUCT AGAINST THESE CRITERIA:

1. CITATION ACCURACY (weight: 25%)
   - Are all citations properly formatted?
   - Do citations support the propositions they're cited for?
   - Count: total citations, verified, unverifiable, discrepant
   - Score: (verified / total) × 100

2. REASONING QUALITY (weight: 25%)
   - Does the analysis follow a logical structure (issue → rule →
     application → conclusion)?
   - Are all elements of applicable legal tests addressed?
   - Are counterarguments acknowledged?
   - Score: 1-5 scale (1 = no logical structure, 5 = impeccable reasoning)

3. COMPLETENESS (weight: 20%)
   - Are all relevant legal issues identified?
   - Are all applicable authorities cited?
   - Is the scope of analysis appropriate to the question asked?
   - Score: 1-5 scale (1 = major gaps, 5 = comprehensive coverage)

4. CONSISTENCY (weight: 15%)
   - Are there internal contradictions?
   - Does the conclusion follow from the analysis?
   - Are defined terms used consistently?
   - Score: 1-5 scale (1 = contradictory, 5 = perfectly consistent)

5. ACTIONABILITY (weight: 15%)
   - Does the analysis lead to a clear recommendation?
   - Are next steps defined?
   - Is the output in the format the recipient can use?
   - Score: 1-5 scale (1 = no actionable content, 5 = immediately actionable)

FINAL OUTPUT:
- Individual dimension scores
- Weighted composite score (0-100)
- Pass / Fail (threshold: 75)
- Top 3 improvement areas with specific recommendations
```

**Verification:** Calibrate the scorecard by running it against human-reviewed work products with known quality levels. Adjust weights and thresholds based on your practice's priorities. {#s7-31}

### Template 7: DeFi Protocol Regulatory Classification {#s7-32}

**Use when:** You need a quick regulatory classification of a DeFi protocol or feature before conducting a full compliance review. {#s7-33}

**Prompt:** {#s7-34}

```text {#s7-35}
Analyze the following DeFi protocol/feature and provide a preliminary
regulatory classification under US law:

PROTOCOL: [name and description]
MECHANICS: [how it works — key smart contract functions, user flows,
economic model]

For each core function of the protocol, determine:

1. INSTRUMENT CLASSIFICATION
   - Is this a swap (CEA § 1a(47))? Apply the statutory definition
     element by element.
   - Is this a future (CEA § 1a(27))? A commodity option?
   - Is this a security-based swap (Securities Exchange Act § 3(a)(68))?
   - Does the forward contract exclusion apply (CEA § 1a(47)(B)(ii))?

2. PLATFORM CLASSIFICATION
   - Is the protocol a swap execution facility (CEA § 1a(50))?
   - Is it a designated contract market (CEA § 5)?
   - Does it facilitate trading in a manner subject to CFTC jurisdiction?

3. PARTICIPANT CLASSIFICATION
   - Are protocol users eligible contract participants (CEA § 1a(18))?
   - Is any protocol participant acting as a swap dealer (CEA § 1a(49))?
   - Is any entity a major swap participant (CEA § 1a(33))?

4. ENFORCEMENT PRECEDENT
   - Has the CFTC addressed a similar protocol? Cite specific enforcement
     actions if applicable.
   - What is the enforcement risk level? HIGH / MEDIUM / LOW

5. PRELIMINARY ASSESSMENT
   - Overall regulatory risk: HIGH / MEDIUM / LOW
   - Most likely CFTC theory of jurisdiction
   - Strongest available defense or exemption
   - Recommended next steps

NOTE: This is a preliminary classification. Flag any element where the
analysis is uncertain and indicate what additional information would be
needed for a definitive classification.
```

**Verification:** Any preliminary classification must be validated through full legal analysis before being relied upon for business decisions. This template is for screening and prioritization, not for final compliance determinations. {#s7-36}

### Template 8: Multi-Agent Workflow Monitoring {#s7-37}

**Use when:** You need to track the status and quality of a multi-agent workflow in progress. {#s7-38}

**Prompt:** {#s7-39}

```text {#s7-40}
You are a Workflow Monitor tracking the status of a multi-agent legal
analysis pipeline.

WORKFLOW: [name — e.g., counterparty onboarding, enforcement response]

For each completed agent step, report:
1. Agent: [which agent completed this step]
2. Input quality: Was the input from the prior step well-formed? (Yes/No/Partial)
3. Output summary: [2-3 sentence summary of output]
4. Confidence score: [agent's self-reported confidence]
5. Flags raised: [any issues flagged by the agent]
6. Verification status: [citations/facts verified? Y/N/Partial]
7. Ready for next step: [Yes / No — needs human review / No — needs rework]

PIPELINE STATUS:
- Steps completed: [X of Y]
- Current bottleneck: [which step is pending or blocked]
- Human checkpoints cleared: [X of Y]
- Estimated time to completion: [hours]
- Overall quality assessment: ON TRACK / AT RISK / BLOCKED

FLAG any step where:
- Confidence score < 70%
- Input quality was Partial or No
- Citations remain unverified
- Human checkpoint is overdue
```

**Verification:** This monitoring prompt should be run by the orchestration layer at each handoff point. Treat "AT RISK" and "BLOCKED" statuses as triggers for immediate human attention. {#s7-41}

## Review Questions {#review-questions}

Test your understanding of AI legal agent management, multi-agent workflows, and quality assurance for AI-augmented derivatives practice. {#s8-1}

### 1. Agent Architecture {#s8-2}

::: discuss {#s8-3}
You are building an AI system to handle incoming CFTC enforcement actions that may affect your DeFi protocol. Which agent should receive the enforcement order first, and why? Design the agent pipeline for this scenario, identifying each agent's specific function and the handoff format between agents.
:::

### 2. Prompt Engineering {#s8-4}

::: discuss {#s8-5}
A colleague writes the following prompt: "Tell me the legal risks of our new perpetual futures feature." Identify at least four deficiencies in this prompt and rewrite it following the legal prompt engineering principles from Section 22.2.
:::

### 3. Hallucination Detection {#s8-6}

::: discuss {#s8-7}
An AI legal agent produces the following citation in a compliance memo: "In *CFTC v. Digital Asset Exchange Corp.*, No. 23-cv-4521 (N.D. Ill. 2024), the court held that any protocol offering leveraged trading to US users operates as a designated contract market requiring registration under CEA § 5." Using the hallucination taxonomy from Section 22.3, identify which hallucination type(s) this citation might represent. What verification steps would you take?
:::

### 4. Multi-Agent Workflow Design {#s8-8}

::: discuss {#s8-9}
Your protocol needs to respond to a new CFTC proposed rule on digital asset derivatives within a 60-day comment period. Design a multi-agent workflow that produces: (a) an impact assessment, (b) a comment letter, and (c) an implementation plan if the rule is finalized. Specify each agent, its inputs and outputs, human checkpoints, and the timeline.
:::

### 5. Error Propagation {#s8-10}

::: discuss {#s8-11}
In a counterparty onboarding workflow, the Intake Agent misclassifies a counterparty as a registered swap dealer when the counterparty is actually an unregistered entity operating under the de minimis exception. Trace how this error propagates through the Analysis and Drafting agents. What circuit breaker would have caught this error?
:::

### 6. Quality Assurance Metrics {#s8-12}

::: discuss {#s8-13}
Your AI legal agent system has been producing compliance assessments for three months. You discover that the citation accuracy metric has dropped from 96% to 82% over the past month. List three possible root causes for this decline and the diagnostic steps you would take for each.
:::

### 7. Human-in-the-Loop {#s8-14}

::: discuss {#s8-15}
A team member proposes removing the human checkpoint from the Research Agent's output in the regulatory change management workflow, arguing that "research summaries are low-risk and the human review is slowing us down." Do you agree or disagree? Justify your position with reference to the human-in-the-loop principles from Section 22.4.
:::

### 8. Adversarial Review {#s8-16}

::: discuss {#s8-17}
Write an adversarial review prompt specifically designed to check whether a regulatory classification memo correctly applies the CEA § 1a(47) definition of "swap" to a DeFi protocol. Your prompt should instruct the reviewer to check each element of the statutory definition against the protocol's mechanics.
:::

### 9. Liability Framework {#s8-18}

::: discuss {#s8-19}
Your AI-assisted compliance assessment concludes that a protocol feature does not constitute a swap, and the protocol launches the feature based on this assessment. Six months later, the CFTC brings an enforcement action arguing the feature is an unregistered swap. Who bears legal responsibility for the incorrect analysis? How does the QA framework from Section 22.5 affect the liability analysis?
:::

### 10. System Design {#s8-20}

::: discuss {#s8-21}
You are starting from scratch building an AI-augmented derivatives compliance practice. You can only implement two agents in the first phase. Which two agents from the five-agent stack (Section 22.1) would you implement first, and why? What criteria would you use to decide when to add the third agent?
:::

::: ship {#ship}
**Review Question 4: Multi-Agent Workflow Design**

Your protocol needs to respond to a new CFTC proposed rule on digital asset derivatives within a 60-day comment period. Design a multi-agent workflow that produces: (a) an impact assessment, (b) a comment letter, and (c) an implementation plan if the rule is finalized. Specify each agent, its inputs and outputs, human checkpoints, and the timeline.
:::

::: explain
- An AI legal agent produces the following citation in a compliance memo: "In *CFTC v. Digital Asset Exchange Corp.*, No. 23-cv-4521 (N.D. Ill. 2024), the court held that any protocol offering leveraged trading to US users operates as a designated contract market requiring registration under CEA § 5." Using the hallucination taxonomy from Section 22.3, identify which hallucination type(s) this citation might represent. What verification steps would you take?
- A team member proposes removing the human checkpoint from the Research Agent's output in the regulatory change management workflow, arguing that "research summaries are low-risk and the human review is slowing us down." Do you agree or disagree? Justify your position with reference to the human-in-the-loop principles from Section 22.4.
:::

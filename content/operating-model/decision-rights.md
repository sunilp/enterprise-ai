---
title: Decision Rights
description: Mapping AI decision rights across model selection, data access, deployment authority, and vendor procurement.
layout: standard
slug: decision-rights
discipline: organize
order: 3
dek: A RACI-style matrix that names one accountable owner for each AI decision, from use case approval to agent action boundaries.
summary:
  decide: "Who is accountable for each decision category: strategic fit, risk tier, build vs buy, vendor approval, deployment, budget, and for agents, action boundary, escalation and kill authority."
  cost: Decisions stall in committee loops or business units deploy anyway; when an agent causes harm, nobody was named as accountable before the incident.
  metric: Whether every decision category, including the agentic ones, has exactly one accountable owner in the matrix, with rights reviewed quarterly as the portfolio grows.
---
# Decision Rights

Governance often fails not because the policies are wrong but because nobody is clearly accountable for enforcing them. Decision rights answer the question every governance framework must answer: who makes which call, and who cannot be overruled?

In AI, this question is harder than it looks. Decisions span technical, commercial, legal, and operational dimensions simultaneously. Multiple functions have legitimate interests in every major decision. Without explicit rights allocation, each function assumes it has veto power. Nothing moves. Or worse, everything moves without coordination.

---

## The "No Single Owner" Problem

When everyone is responsible, nobody is accountable. This is not a philosophical observation. It happens in many large companies when they decide about AI.

Consider a typical scenario: a business unit wants to deploy a vendor AI tool for customer service decisioning. The CIO team reviews the infrastructure requirements. The CISO reviews the data access and security posture. Legal reviews the vendor contract and liability terms. The CDO assesses data quality and lineage. Finance evaluates the budget request. The CAIO reviews strategic alignment and risk classification. Every function has a concern. No function has the authority to clear the decision.

The result is one of two failure modes. Either the decision stalls indefinitely in a committee loop with no one willing to make the final call. Or the business unit gets impatient and deploys anyway, triggering the security and compliance problems the review process was designed to prevent.

Explicit decision rights eliminate this dynamic by naming a single accountable owner for each decision category, with defined consulting and informing parties.

---

## Decision Rights Matrix

The matrix below uses a RACI-derived structure: **R** = Responsible (does the work), **A** = Accountable (owns the outcome, one per decision), **C** = Consulted (input required before decision), **I** = Informed (notified after decision).

| Decision | CAIO | Risk | CIO | CDO | CISO | Business Unit | Legal | Finance | HR |
|---|---|---|---|---|---|---|---|---|---|
| Use case approval (strategic fit) | **A** | I | C | C | I | R | I | I | C |
| Risk classification (high and critical) | C | **A** | C | C | C | R | C | I | I |
| Build or buy (which way to go) | **A** | C | C | C | C | C | I | C | I |
| Vendor AI tool approval | **A** | C | C | C | C | R | C | I | I |
| Vendor contract (AI terms) | C | C | I | I | C | I | **A** | C | I |
| Deployment authorization (low and medium risk) | I | I | C | C | C | R/**A** | I | I | I |
| Deployment authorization (high risk) | **A** | C | C | C | C | R | C | I | I |
| Deployment authorization (critical risk) | C | **A** | C | C | C | R | C | I | I |
| AI budget allocation (enterprise) | **A** | I | C | I | I | C | I | C | I |
| AI budget allocation (BU-level) | C | I | I | I | I | **A** | I | C | I |
| Model monitoring standards | **A** | C | C | C | C | I | I | I | I |
| Answering for serious AI incidents | **A** | C | C | I | C | I | C | I | I |
| Data governance for AI (standards) | C | C | I | **A** | C | I | I | I | I |
| Data access for AI models | C | C | C | **A** | C | I | C | I | I |
| AI policy (draft for the board) and new regulation | **A** | C | I | I | C | I | C | I | I |
| Workforce impact decisions | C | I | I | I | I | C | I | C | **A** |

A few notes on reading it:

- **CAIO** stands for whoever leads AI in your company. The open AI Governance Framework calls this role the Head of AI.
- **Risk** stands for the independent risk function, and for critical decisions the risk committee that the head of risk chairs. The person who wants the portfolio to grow should not be the only one who grades its risk.
- **A second signature** is needed as the risk rises. The business owner signs too at medium risk, the head of the business unit at high risk, and the CISO at critical risk. If a critical system uses personal data, the data protection officer signs as well.
- **The AI policy** is prepared by the CAIO with Legal and approved by the board.
- **Incidents:** the CAIO answers to the executive team for the consequences. The response itself is run by AI operations, with one named person in charge.
- **Money:** the CFO sets the overall limit. Within it, the CAIO divides the enterprise AI budget, and each business unit runs its own.

[Operating Architecture](../architecture/operating-architecture.md#decision-ownership) shows the same decisions for the four teams that build and run AI. There, governance holds what the risk committee holds here.

**Ask for:** this list with real names in it. The framework has one to start from: [who approves what](https://github.com/sunilp/ai-governance-framework/blob/main/framework/operating-model/roles-responsibilities.md#approvals-by-tier).

**For your team:** [step 8 of the governance guide](https://agenticlab.sunilprakash.com/governance/08-owners-and-decision-rights/) on the Agentic Lab names the owners and their decision rights.

---

## Decision Categories in Detail

### Use Case Approval

Every AI use case that enters the enterprise portfolio requires two separate approvals: strategic fit and risk classification. These are different decisions and should not be conflated.

Strategic fit is a portfolio decision. Does this use case align with enterprise AI priorities? Is this the right sequence given dependencies and resource constraints? The CAIO owns this decision because it requires a cross-portfolio view that no single function has.

Risk classification is a governance decision. How much harm could a mistake do, to whom, and can it be undone? The team that wants to build proposes a level. For low and medium risk the team lead confirms it. For high risk the independent risk function does, and for critical risk the risk committee. The level then decides who signs the release.

:::insight
**Risk Classification Framework**

Define risk levels before you need them. The open AI Governance Framework uses four. Low: ranking results in an internal search. Medium: routing chats or sorting documents. High: grouping customers for pricing, or deciding which fraud alerts an analyst sees first. Critical: decisions about credit. The worst answer sets the level, not the average.
:::

---

### Model Selection

The build vs. buy vs. partner decision for AI models is frequently made by whoever has the most momentum. Business units favor buying because it is faster. Engineering teams favor building because it is more controllable. Vendors propose partnership models that lock in relationships.

The CAIO owns this decision because model selection has downstream consequences that individual functions cannot fully assess. A purchased model becomes part of the model inventory and must be monitored, documented, and potentially explained to regulators. A built model requires ongoing engineering and data science resources. A partnership model creates vendor dependency and data sharing obligations. 

Which model a team then uses follows the risk. At low and medium risk the team lead picks one from the approved list. At high risk the CAIO decides. For a critical system the risk committee does, and the CISO signs too.

---

### Vendor AI Tool Approval

The CAIO owns this approval, because a tool you buy joins the same portfolio and the same list of models as one you build.

One thing comes first: clearance from the CISO. What data does the vendor tool access, where does it go, how is it retained, and what are the breach notification obligations? Without that clearance there is no approval.

The CIO is consulted because the tool must be compatible with the enterprise architecture. Legal owns the contract terms.

:::warning
**The Vendor AI Clause Problem**

Most enterprise software contracts now include AI processing terms buried in data processing addenda. These terms frequently include model training rights over customer data. Legal must review AI-specific contract language, not just standard SaaS terms. This review should happen before the business unit has already committed to the vendor.
:::

---

### Deployment Authorization

Deployment authorization is the final gate before a model goes into production. The higher the risk, the further the signature moves from the team that built it:

- **Low risk:** the team lead signs.
- **Medium risk:** the team lead signs, and so does the business owner.
- **High risk:** the CAIO signs, and so does the head of the business unit.
- **Critical risk:** the risk committee signs, and so does the CISO. If personal data is involved, the data protection officer signs too.

The critical design principle: there must be a defined authorization checklist that the accountable party executes, not a judgment call made in isolation. What tests were run? What monitoring is configured? What is the rollback plan? These questions must have documented answers before authorization is granted.

---

### AI Budget Allocation

The CFO sets the overall limit. Within it, enterprise-level AI investment decisions sit with the CAIO. This includes the platform budget, the CoE or hub staffing, and the allocation of AI investment capacity across the portfolio.

Business-unit-level AI budgets are owned by the business unit, with Finance input and CAIO consultation. The CAIO consultation ensures that BU-level investments align with enterprise architecture and do not create duplicate capability.

This split creates the right incentive structure: business units own their execution budgets and are accountable for their results, but enterprise infrastructure is not held hostage to BU politics.

---

## Decision Rights for Agentic Systems

Agentic AI systems, those that take sequences of actions autonomously, require a separate decision rights layer. The decisions they make in operation are not fully specified at deployment time. This creates accountability gaps that static RACI frameworks do not address.

For agentic systems, the following decisions require explicit authority assignment before deployment:

```mermaid
graph TD
    Auth["Who authorizes agent deployment?"]
    Scope["Who defines the action boundary?"]
    Escalate["Who is the escalation owner?"]
    Audit["Who reviews action logs?"]
    Kill["Who can terminate the agent?"]
    Incident["Who answers if the agent causes harm?"]

    Auth -->|"an agent counts as high risk at least"| A1["Accountable: CAIO\nRisk committee if critical"]
    Scope -->|"must be documented before deployment"| A2["Accountable: CAIO\nRisk committee if critical"]
    Escalate -->|"real-time human override path"| A3["Accountable: BU lead\nEscalation to: CAIO"]
    Audit -->|"post-hoc review of actions taken"| A4["Accountable: CAIO\nExecuted by: Risk/Compliance"]
    Kill -->|"emergency stop authority"| A5["On-call operator, incident lead\nor system owner: no approval"]
    Incident -->|"harm caused by autonomous action"| A6["Accountable: CAIO\nProcess: AI Incident Response"]
```

:::warning
**The Agentic Accountability Gap**

When an AI agent takes an action that causes harm, the instinct is to treat it as a technology failure. It is not. It is a governance failure. Someone authorized the agent. Someone defined its action boundary. Someone decided the monitoring was sufficient. Those people are accountable. The decision rights framework must name them before deployment, not after the incident.
:::

---

### Action Boundary Authorization

Every agentic system must have a documented action boundary: the set of actions it is authorized to take autonomously, the conditions under which it must escalate to a human, and the hard stops that prevent it from taking certain actions regardless of the task.

The CAIO owns the authorization of this boundary. For a critical agent, the risk committee does. In the AI Governance Framework, every agent counts as high risk at least, even one that only schedules meetings, because it acts instead of advising. It counts as critical as soon as it may change live systems, move money, contact customers or change who has access.

The action boundary must be reviewed whenever the agent's task scope changes. A boundary set for one use case does not automatically extend to a modified use case.

---

### Human Escalation Path

Every agentic system must have a named human escalation path: the specific person or role who receives escalation when the agent encounters a situation outside its defined boundary.

This is not a generic "contact the IT helpdesk" instruction. It is a named person, with a backup, who understands the agent's task domain and has the authority to make decisions in real time. For customer-facing agents, this is typically the BU lead. For enterprise process agents, this is the process owner.

---

### Stop Authority

Three people can stop an agent, without asking anyone first: the operator on call, the person who leads the incident and the owner of the system. The [stop takes effect within 15 minutes](https://github.com/sunilp/ai-governance-framework/blob/main/framework/llm-lifecycle/agent-identity-and-tool-governance.md#8-kill-switch) and is tested every quarter. Someone who has to look for a signature first will not stop it in time.

---

## Enforcement Mechanisms

Decision rights without enforcement are suggestions. The enforcement mechanisms that work in practice:

**Intake gates.** Use case intake forms that route to the correct approval authority based on risk tier. No intake, no resource allocation. Business units that bypass intake do not receive platform access.

**Deployment checklists.** Deployment authorization requires a signed checklist. Missing line items block promotion to production. The checklist is not optional for high-risk deployments.

**Model registry enforcement.** Models that are not registered in the model inventory do not receive production infrastructure. The platform enforces this technically, not just by policy.

**Quarterly rights review.** Decision rights assignments are reviewed quarterly as the portfolio evolves. Rights that made sense at 10 models in production may need recalibration at 100.

:::note
**Rights vs. Process**

Decision rights define who is accountable. Process defines how the decision is made. Both are necessary. Rights without process produce decisions that are owned but not made well. Process without rights produces decisions that are made but not owned. Most governance frameworks build extensive process and neglect rights assignment.
:::

---

## Sources

1. World Economic Forum. "How we can balance AI overcapacity and talent shortages." 3 October 2025.

For the complete source list and methodology, see [Sources & Methodology](../sources.md).

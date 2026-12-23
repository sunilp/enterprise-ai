---
title: Structural Models
description: Comparing centralized, federated, and hub-and-spoke AI operating models, and the signals that tell you to move from one to the next.
layout: standard
slug: structural-models
discipline: organize
order: 2
dek: "Centralized CoE, hub-and-spoke or federated: when each model fits, how each breaks, and how to move between them."
summary:
  decide: Which structural model fits your stage now (centralized early, hub-and-spoke at growth, federated only for mature units) and which signal triggers the transition.
  cost: Staying centralized too long turns the CoE into a bottleneck that business units route around; shadow AI accumulates and has to be remediated later, at higher cost.
  metric: CoE backlog in weeks and shadow AI prevalence; where the CAIO drives a centralized or hub-and-spoke model, IBM reports up to 36% higher AI ROI than in decentralized structures (IBM IBV, 2025).
---
# Structural Models for Enterprise AI

How you structure AI ownership is one of the most consequential decisions in an AI transformation. Structure determines who has authority, where decisions get made, how fast the organization can move, and how well governance actually holds. Many organizations choose their structure by default rather than by design. The result is a structure that fits their early stage but creates serious problems as the portfolio scales.

There are three dominant models. Each has a legitimate use case and a specific failure mode. Knowing when to use each, and when to transition between them, separates organizations that scale AI successfully from those that plateau or regress.

---

## The Three Models

### Model 1: Centralized CoE

A single central team controls AI strategy, development, deployment, and governance. Business units submit requests. The CoE prioritizes, builds, and delivers.

**When it works:** Early-stage organizations that need to establish capability, set standards, and avoid the chaos of distributed experimentation. The CoE builds the first wave of production systems, establishes the reference architecture, and demonstrates what good looks like before handing the playbook to the business.

**When it breaks:** Once the portfolio grows beyond what a single team can handle without becoming a bottleneck. Business units with high-frequency AI needs will route around the CoE. Shadow AI appears. Talent concentrates in the center while the organization fails to build distributed capability.

:::warning
**The Bottleneck Failure Mode**

A centralized CoE that cannot process use case demand fast enough becomes the primary obstacle to AI adoption. Business units stop submitting requests and start finding workarounds. By the time leadership recognizes the problem, a significant shadow AI footprint has already developed.
:::

---

### Model 2: Hub-and-Spoke

A central governance and capability function (the hub) sets standards, owns the platform, manages the model inventory, and coordinates across functions. Embedded AI teams within each business unit or major function (the spokes) own execution within the governance framework.

**When it works:** At mid-to-large scale, where the portfolio is too large for centralized delivery but too complex for distributed ownership without governance guardrails. IBM's survey of more than 600 CAIOs found that where the CAIO drives a centralized or hub-and-spoke operating model, ROI on AI initiatives can be up to 36% higher than in decentralized structures (IBM Institute for Business Value, 2025). IBM groups centralized and hub-and-spoke together in that comparison, so the finding argues for a central point of control rather than for hub-and-spoke over a CoE.

**When it breaks:** When the hub becomes administrative rather than enabling, issuing checklists instead of accelerators. When spoke teams lack sufficient AI expertise to execute without excessive hub involvement. When the governance framework is so heavy that spoke teams treat it as overhead rather than infrastructure.

:::note
**Why Hub-and-Spoke Outperforms Decentralized Ownership**

IBM's survey reports the advantage over decentralized structures (IBM IBV, 2025) but not its cause. Three effects are likely: shared infrastructure reduces duplication costs; consistent governance reduces rework; people inside the units shorten the way from an idea to production. The first two apply to a centralized CoE as well. The third is what hub-and-spoke adds once the portfolio outgrows a single team.
:::

---

### Model 3: Federated

AI ownership is distributed across business units with minimal central coordination. Each unit hires its own AI talent, selects its own tools, and sets its own priorities. A nominal central function may exist but has limited authority.

Some guides use the word federated for what is called hub-and-spoke here: rules in the center, delivery in the units. On this page, federated means that every unit runs its own AI. Even then, keep one set of rules, one independent risk function and one list of all AI systems for the whole company.

**When it works:** In organizations where business units operate highly independently, have differentiated AI needs, and have sufficient AI maturity to govern themselves. Fast-moving consumer-facing divisions, for example, often cannot wait for central processes. Some highly regulated sectors run federated models within business-unit-level compliance structures.

**When it breaks:** When the organization needs a consolidated view of AI risk, when regulators ask for enterprise-wide AI documentation, or when redundant investments across units become visible to the CFO. Federated models also make it nearly impossible to build shared platform capability, because no single unit will fund infrastructure that benefits others.

---

## Comparison Table

| Dimension | Centralized CoE | Hub-and-Spoke | Federated |
|---|---|---|---|
| Decision authority | Central team | Hub governance, spoke execution | Business units |
| Speed to deploy | Slow at scale | Moderate, accelerates over time | Fast |
| Governance quality | High | High | Variable |
| Innovation surface | Narrow | Broad | Broad |
| Duplication risk | Low | Low | High |
| Talent distribution | Concentrated | Distributed with center of excellence | Fully distributed |
| Bottleneck risk | High | Moderate | Low |
| Regulatory readiness | High | High | Low to moderate |
| Best stage | Early | Growth | Specialized/mature BUs |
| IBM ROI finding | Up to +36% vs decentralized | Up to +36% vs decentralized | Decentralized baseline |

IBM's survey measured centralized and hub-and-spoke operating models together against decentralized ownership, so the two left-hand columns share one finding (IBM IBV, 2025). Every other row in this table is a judgement about how each model behaves, not a survey result.

---

## Structural Diagrams

### Centralized CoE

```mermaid
graph TD
    CoE["Central AI CoE\n(Strategy, Build, Govern)"]
    BU1["Business Unit A"]
    BU2["Business Unit B"]
    BU3["Business Unit C"]
    BU4["Business Unit D"]

    BU1 -- "request" --> CoE
    BU2 -- "request" --> CoE
    BU3 -- "request" --> CoE
    BU4 -- "request" --> CoE

    CoE -- "deliver" --> BU1
    CoE -- "deliver" --> BU2
    CoE -- "deliver" --> BU3
    CoE -- "deliver" --> BU4
```

---

### Hub-and-Spoke

```mermaid
graph TD
    Hub["CAIO Hub\n(Governance, Platform, Standards, Portfolio)"]

    Spoke1["AI Lead\nBusiness Unit A"]
    Spoke2["AI Lead\nBusiness Unit B"]
    Spoke3["AI Lead\nFinance"]
    Spoke4["AI Lead\nOperations"]
    Spoke5["AI Lead\nCustomer"]

    Hub -- "standards & enablement" --> Spoke1
    Hub -- "standards & enablement" --> Spoke2
    Hub -- "standards & enablement" --> Spoke3
    Hub -- "standards & enablement" --> Spoke4
    Hub -- "standards & enablement" --> Spoke5

    Spoke1 -- "portfolio signal & incidents" --> Hub
    Spoke2 -- "portfolio signal & incidents" --> Hub
    Spoke3 -- "portfolio signal & incidents" --> Hub
    Spoke4 -- "portfolio signal & incidents" --> Hub
    Spoke5 -- "portfolio signal & incidents" --> Hub
```

---

### Federated

```mermaid
graph TD
    Central["Nominal AI Council\n(advisory only)"]
    Common["Common to all units\n(rules, independent risk function,\nlist of all AI systems)"]
    BU1["Business Unit A\n(owns AI end-to-end)"]
    BU2["Business Unit B\n(owns AI end-to-end)"]
    BU3["Finance\n(owns AI end-to-end)"]
    BU4["Operations\n(owns AI end-to-end)"]

    Central -. "guidance (non-binding)" .-> BU1
    Central -. "guidance (non-binding)" .-> BU2
    Central -. "guidance (non-binding)" .-> BU3
    Central -. "guidance (non-binding)" .-> BU4
    BU1 -- "must follow" --> Common
    BU2 -- "must follow" --> Common
    BU3 -- "must follow" --> Common
    BU4 -- "must follow" --> Common
```

---

## Transition Paths

### Centralized CoE to Hub-and-Spoke

Most programs that grow need this transition. Watch for three signals: the CoE has a multi-month backlog, business units are building outside the process, or the CoE talent is overwhelmed and attrition risk is high.

These signals count more than the calendar. The open AI Governance Framework plans in years: a [central team in the first](https://github.com/sunilp/ai-governance-framework/blob/main/framework/operating-model/ai-coe-design.md), hub-and-spoke in the second, and after that the central team dissolves into permanent functions. Your own pace may differ. What stays in every case is one set of rules and one list of all AI systems.

The transition requires:

1. Auditing the existing portfolio to identify which capabilities can be productized as shared services vs. which require embedded expertise
2. Identifying and hiring AI leads within major business units, ideally from people who already understand the domain
3. Transferring execution accountability to the spokes while retaining governance and platform ownership in the hub
4. Defining the escalation path from spoke to hub for risk decisions, model approvals, and incidents

Plan 9 to 18 months for this transition to stabilize. The governance framework must be ready before spokes go independent, or they will develop local variants that are incompatible with each other.

```mermaid
graph LR
    A["Centralized CoE\n(early)"]
    B["Hub-and-Spoke\n(growth)"]
    A -- "portfolio growth\nbottleneck signal\nshadow AI emergence" --> B
```

---

### Hub-and-Spoke to Federated (Partial)

Full federation is rarely the right outcome. What more commonly happens is that mature, large business units develop sufficient AI capability to operate more independently within the governance framework. The hub retains governance authority but reduces operational involvement.

This is not a transition to full federation. It is hub-and-spoke with lighter hub touch for mature spokes. The governance framework remains mandatory. The platform remains shared. The model inventory remains centrally tracked.

```mermaid
graph LR
    B["Hub-and-Spoke\n(central governance\n+ distributed execution)"]
    C["Mature Hub-and-Spoke\n(heavy governance\n+ autonomous spoke execution)"]
    B -- "spoke maturity\nproven track record\nestablished local governance" --> C
```

---

### Federated to Hub-and-Spoke (Remediation)

Organizations that started federated often reach a point where the governance gaps become unacceptable, usually triggered by a regulatory event, a significant model failure, or a CFO-level reckoning with duplicate investments.

This transition is harder than building hub-and-spoke from the start. Business units have already established local processes, local vendor relationships, and local talent with local loyalties. Introducing central governance retroactively is a political exercise as much as an operational one.

The remediation path requires executive mandate, not persuasion. The CAIO must have authority to require model inventory registration, set minimum standards for new deployments, and sunset non-compliant systems on a defined timeline.

---

## Maturity Indicators

Use these indicators to assess where your organization currently sits and whether the structural model is appropriate for your maturity level.

| Indicator | Centralized CoE Fit | Hub-and-Spoke Fit | Federated Fit |
|---|---|---|---|
| Models in production | Under 10 | 10 to 100+ | Varies by unit |
| Business unit AI literacy | Low | Moderate to high | High |
| Governance framework maturity | Building | Established | Established per unit |
| Regulatory pressure | Moderate | High | Varies |
| CoE backlog weeks | Under 4 | Under 2 | N/A |
| Shadow AI prevalence | Low | Low to moderate | High |
| Dedicated spoke AI leads | None | Yes, in major units | Yes, in all units |

:::insight
**Structural Misalignment**

An easy mistake is staying in centralized CoE mode past the point where it serves the organization. The CoE becomes a prestige function that controls access rather than enabling capability. Business units route around it. By the time the transition to hub-and-spoke happens, there is a significant remediation effort to bring shadow AI into the governance framework.
:::

---

For team roles and decision ownership within these structures, see [Operating Architecture](../architecture/operating-architecture.md).

**For your team:** [step 19 of the governance guide](https://agenticlab.sunilprakash.com/governance/19-federate-standards-and-delivery/) on the Agentic Lab writes down what the center decides and what each unit runs.

---

## Sources

1. IBM Institute for Business Value. "How Chief AI Officers Deliver AI ROI." 2025. Survey of more than 600 CAIOs across 22 countries and 21 industries, conducted Q1 2025 with Oxford Economics and the Dubai Future Foundation.

For the complete source list and methodology, see [Sources & Methodology](../sources.md).

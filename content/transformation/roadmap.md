---
title: 12-Month Roadmap
description: A four-phase enterprise AI transformation roadmap from foundation through optimization, with phase gates and risk signals.
layout: showcase
slug: roadmap
discipline: sustain
order: 1
dek: A four-phase, milestone-driven twelve-month plan with owners, deliverables, cadences, risk factors, and a gate between phases.
summary:
  decide: "How to sequence the program: how long Foundation runs before any pilot launches, how many pilots to run, and when to promote, rebalance, and hand over to permanent owners."
  cost: "Rushing Foundation produces pilots without baselines, governance, or alignment: pilot purgatory, and problems that take far longer to untangle than the time saved."
  metric: "Whether the program is self-sustaining by Month 12: portfolio review, measurement cadence, governance, and workforce development running without central oversight driving every decision."
---
# 12-Month Roadmap

Enterprise AI transformation does not happen through a series of unconnected pilots. It requires a structured program with clear phases, defined deliverables, and deliberate decision points. This roadmap gives you a concrete 12-month plan organized around four phases, each with a specific purpose and a clear gate before proceeding to the next.

The phases are not calendar-driven. They are milestone-driven. An organization that completes the Foundation phase in two months is not ahead; it is probably cutting corners. An organization that takes five months is not behind; it may be doing the hard work that makes Scale possible.

---

## Speed vs. Foundation: The Core Tradeoff

It is tempting, and expensive, to rush Phase 1 to get to Phase 2 faster. Phase 1 feels slow. It produces assessments, not AI. But skipping it means Phase 2 pilots lack baselines, governance, and operating model alignment, producing the pilot purgatory described in [The Problem](../position/the-problem.md). The pilots run. The results are unmeasurable. The board asks what was learned. The honest answer is: not much. Phase 1 is not overhead. It is the investment that makes everything downstream credible.

---

## Overview

```mermaid
gantt
    title 12-Month Enterprise AI Transformation Roadmap
    dateFormat  YYYY-MM
    axisFormat  Month %-m

    section Phase 1: Foundation
    Current state assessment         :2025-01, 6w
    AI operating model design         :2025-01, 8w
    Governance framework              :2025-02, 6w
    Baseline measurement setup        :2025-02, 4w
    Leadership alignment              :2025-01, 12w

    section Phase 2: Focus
    Portfolio prioritization          :2025-04, 4w
    Use case selection (3-5)          :2025-04, 3w
    Pilot launch                      :2025-05, 6w
    Workforce planning                :2025-04, 8w

    section Phase 3: Scale
    Pilots to production              :2025-07, 8w
    Measurement in production         :2025-07, 6w
    Governance automation             :2025-08, 6w
    Agent strategy definition         :2025-08, 4w
    Board reporting set up            :2025-08, 6w

    section Phase 4: Optimize
    Portfolio rebalancing             :2025-10, 4w
    Quarterly board reports           :2025-10, 12w
    Agentic deployment                :2025-10, 8w
    Continuous improvement system     :2025-11, 6w
```

---

## Phase 1: Foundation (Months 1-3)

**Purpose:** Understand where you are. Build the structures that make everything else possible. Do not launch pilots yet. An approved AI tool for everyday work is something else. Offer it now, so that people do not have to [find their own](../governance/shadow-ai.md).

**Phase owner:** CAIO, supported by CIO and Legal. CEO accountability for leadership alignment deliverable.

It is easy to skip this phase or to treat it as overhead. Going straight to pilots without this work creates problems that take far longer to untangle than the time it saved.

### Key Activities

**Current State Assessment**

Conduct an honest inventory of your AI landscape. This includes approved tools, unapproved tools (shadow AI), data infrastructure maturity, process documentation quality, and talent capability gaps. Use the [AI Readiness Assessment checklist](../proof/checklists.md#ai-readiness-assessment) as a starting structure.

The assessment should produce findings that are uncomfortable. If the assessment produces only positive findings, it was not honest.

**AI Operating Model Design**

Decide how your organization will make AI decisions, fund AI initiatives, deploy AI safely, and scale what works. The three primary models are centralized, hub-and-spoke, and federated. Choose based on your organizational structure and governance culture, not on what is fashionable.

See the [Operating Model](../operating-model/structural-models.md) section for the full decision framework.

**Governance Framework**

Establish the minimum viable governance required to deploy AI responsibly. This includes: an AI policy, a use case intake process, a risk classification framework, and an incident response protocol. Aim for a first version within three months, and improve it from there.

**Baseline Measurement Setup**

Document baselines for every process area targeted by Phase 2 pilots. This is non-negotiable. See [Measurement Design](../measurement/design.md) for methodology.

**Leadership Alignment**

Get explicit, documented commitment from the C-suite on: the operating model, the investment level, the timeline, the success criteria, and the tolerance for failure during pilot phases. Ambiguity at the leadership level becomes confusion at the delivery level.

### Deliverables

| Deliverable | Owner | Description |
|---|---|---|
| AI Readiness Report | CAIO / CTO | Current state assessment with gap analysis and prioritized findings |
| Operating Model Decision | CEO / CIO | Documented model selection with rationale |
| AI Policy v1.0 | CAIO / Legal | Policy on use, risk, and employee obligations, approved by the board |
| Use Case Registry | CAIO | Initial inventory of proposed use cases with risk classification |
| Baseline Measurement Set | Finance / CAIO | Documented baselines for Phase 2 target processes |
| Leadership Charter | CEO | Signed commitment to transformation program scope and investment |

### Governance Cadence

| Cadence | Forum | Purpose |
|---|---|---|
| Monthly | Steering Committee | Progress against Phase 1 milestones, decision escalations, blocker resolution |
| End of Phase | Phase-Gate Review | Go/no-go decision with CAIO, CIO, CFO, and at least one business unit leader |

Board visibility in Phase 1 is through the CEO, not a formal board report. The first board AI update occurs at the Phase 2 gate.

### Decision Points

- Operating model: centralized vs. hub-and-spoke vs. federated
- Governance: build, buy, or hybrid
- Phase 2 candidate use cases: initial long-list for prioritization in Phase 2

### Risk Factors

:::warning
**Foundation Phase Risks**

- **Assessment fatigue:** Assessment becomes a multi-month consulting engagement with no clear endpoint. Cap the assessment at six weeks with a hard deadline.
- **Governance paralysis:** The governance design process gets caught in legal and compliance review cycles. Time-box it. Version 1.0 needs to be deployable, not perfect.
- **Leadership ambiguity:** Executive sponsors are supportive in principle but unavailable for decisions. This phase requires active executive time, not passive endorsement.
:::

---

## Phase 2: Focus (Months 4-6)

**Purpose:** Select the right use cases. Launch controlled pilots. Learn what works before committing to scale.

**Phase owner:** CAIO for portfolio and measurement. Business unit leaders for use case design and workforce planning. Platform team for technical deployment infrastructure.

### Key Activities

**Portfolio Prioritization**

Apply explicit criteria to the use case long-list from Phase 1. Select 3 to 5 use cases for pilot based on: business value potential, data readiness, process clarity, and implementation complexity. Do not select based on executive enthusiasm alone.

See [Portfolio Logic](../portfolio/prioritization.md) for the prioritization framework.

**Pilot Launch**

Launch pilots with full measurement infrastructure in place. Each pilot requires: a documented baseline, a measurement owner, a defined success threshold, and a scheduled evaluation date. Pilots without these elements are not pilots. They are experiments without controls. Before Gate 2, Finance confirms that the measurement is reliable and reviews the results.

**Workforce Planning**

Begin the skills gap analysis and learning path design. Identify roles most affected by each pilot use case. Start change management engagement with frontline managers before deployment, not after.

**Use Case Design**

Work with process owners to redesign workflows before deployment. Time saved by AI must have a designated use. This is where most productivity gains are won or lost.

### Deliverables

| Deliverable | Owner | Description |
|---|---|---|
| Prioritized Portfolio | CAIO | 3-5 selected use cases with scoring rationale |
| Pilot Plans | Use Case Owners | Per-pilot plan including measurement framework, timeline, success criteria |
| Workflow Redesign Specs | Process Owners | Documented future-state workflows for each pilot |
| Skills Gap Analysis | HR / CAIO | Capability gaps by role, with learning path recommendations |
| Pilot Results Report | CAIO | End of Phase 2: measured results against the baseline, reviewed by Finance, plus adoption and issues |

### Governance Cadence

| Cadence | Forum | Purpose |
|---|---|---|
| Monthly | Steering Committee | Pilot status, measurement readings, risk flags, workforce planning progress |
| Quarterly | Board Update | First board AI update: program status, Phase 1 findings, Phase 2 pilot portfolio |
| End of Phase | Phase-Gate Review | Gate 2 decision: which pilots proceed to Scale, with CAIO, business unit leaders, and CFO |

### Decision Points

- Which 3-5 use cases proceed to pilot (explicit selection and rejection decisions)
- Whether to proceed to Phase 3 at Gate 2 (see [Phase Gates](phase-gates.md))

### Risk Factors

:::warning
**Focus Phase Risks**

- **Pilot sprawl:** Pressure from business units causes the pilot count to expand beyond 5. More than 5 concurrent pilots overwhelms measurement capacity and dilutes focus. Hold the line.
- **Vendor-led selection:** Use cases are selected because a vendor has a ready solution, not because the use case is high priority. Selection criteria must come first.
- **Workflow redesign skipped:** Deployment happens before workflow redesign is complete. Time saved evaporates. Make redesign a launch prerequisite.
:::

---

## Phase 3: Scale (Months 7-9)

**Purpose:** Promote pilots that passed Gate 2 to production. Check that the results hold in production. Begin governance automation. Define the agent strategy.

**Phase owner:** CTO and CAIO jointly for production deployment and agent strategy. Finance for measurement in production. Legal / Compliance for governance systematization.

### Key Activities

**Pilots to Production**

Apply the [Production Deployment Gate checklist](../proof/checklists.md#production-deployment-gate) to each pilot candidate. Not every pilot will graduate. That is expected. Force the decision explicitly rather than letting pilots linger indefinitely.

**Measurement in Production**

Gate 2 has confirmed that the pilots were measured reliably. Now compare pilot-phase measurements against production-phase measurements. Look for confounds, collection errors, and attribution gaps. Fix them before the quarterly board report.

**Governance Automation**

Manual governance does not scale. By Phase 3, the intake process, risk classification, and deployment approval steps should be systematized. This does not require sophisticated tooling. A well-designed workflow in existing platforms is sufficient.

**Agent Strategy**

As production deployments mature, the natural next question is: where do agents make sense? Define the criteria for agent deployment, the authorization model, and the human oversight requirements before any agent deployment occurs. See [Agentic Strategy](../agentic-strategy/the-shift.md).

**Board Reporting**

Make AI a standing item on the board agenda before Gate 3, and draft the first full report. See [Board Reporting](../measurement/board-reporting.md).

### Deliverables

| Deliverable | Owner | Description |
|---|---|---|
| Production Deployment Reports | Use Case Owners | Outcome vs. baseline for each production deployment |
| Production Measurement Report | Finance / CAIO | Pilot and production results compared, attribution and data quality confirmed |
| Governance Playbook | CAIO / Legal | Systematized intake, classification, and approval process |
| Agent Strategy Document | CTO / CAIO | Criteria, authorization model, and oversight framework for agents |
| Workforce Transition Update | HR | Progress against skills development and role transition plans |
| Gate 3 Papers | CAIO | Proposal for the portfolio, draft of the Year 2 roadmap, and draft of the first full board report |

### Governance Cadence

| Cadence | Forum | Purpose |
|---|---|---|
| Monthly | Steering Committee | Production deployment status, measurement in production, governance audit results |
| Quarterly | Board Update | Q3 board AI report: production outcomes, measurement actuals vs. projections, agent strategy |
| End of Phase | Phase-Gate Review | Gate 3 decision: portfolio proposal, draft of the Year 2 roadmap, agent authorization, Phase 4 investment level |

### Decision Points

- Which of the pilots that got more time at Gate 2 now go to production
- Agent deployment authorization model
- Portfolio rebalancing candidates for Phase 4

### Risk Factors

:::warning
**Scale Phase Risks**

- **Governance lag:** Production deployments outpace governance capacity. Every deployment that bypasses governance creates a precedent that undermines the framework. Do not deploy faster than governance can keep up.
- **Measurement drift:** Production measurement diverges from pilot methodology. Results become incomparable. Maintain consistent measurement infrastructure across both phases.
- **Agent premature deployment:** Agent enthusiasm leads to deployment before authorization framework is established. Treat agent deployment with the same rigor as production deployment.
:::

---

## Phase 4: Optimize (Months 10-12)

**Purpose:** Rebalance the portfolio based on evidence. Make board reporting routine. Deploy agents where authorized. Build the continuous improvement system.

**Phase owner:** CAIO for portfolio management and board reporting. CFO for the overall investment limit. CTO for agent deployment. Business unit leaders for continuous improvement embedding within their functions.

### Key Activities

**Portfolio Rebalancing**

Review the portfolio against performance data. Make explicit decisions: which use cases to continue, which to accelerate, which to redirect, and which to exit. Portfolio management is not a set-it-and-forget-it activity. It requires quarterly decisions based on evidence.

**Board Reporting Cadence**

By Month 10, the quarterly board AI report should be a standard agenda item. See [Board Reporting](../measurement/board-reporting.md) for format and content guidance. The first two quarters of reports are the hardest. Keep to the cadence, so that it is routine by Year 2.

**Agentic Deployment**

Deploy agents in use cases that meet the authorization criteria defined in Phase 3. Maintain human oversight at the boundaries defined in the agent strategy. Do not deploy agents in customer-facing contexts without established escalation protocols.

**Continuous Improvement System**

By the end of Month 12, the transformation program should be self-sustaining: a portfolio review cycle, a measurement cadence, a governance process, and a workforce development program that operate without a dedicated transformation team driving every decision. If the program still requires the same intensity of central oversight in Month 12 as in Month 1, the operating model was not embedded successfully.

### Deliverables

| Deliverable | Owner | Description |
|---|---|---|
| Portfolio Rebalance Decision | CAIO | Documented investment decisions by use case, within the CFO's limit |
| Q4 Board AI Report | CAIO | First full-format board report with actuals vs. projections |
| Agentic Deployment Record | CTO | Deployed agents with authorization documentation |
| Year 2 Roadmap | CAIO | Final plan for the next 12 months, from the draft agreed at Gate 3 |
| Transformation Retrospective | CAIO | Honest assessment of what worked, what did not, and what changed |

### Governance Cadence

| Cadence | Forum | Purpose |
|---|---|---|
| Monthly | Steering Committee | Portfolio performance review, continuous improvement prioritization, Year 2 planning |
| Quarterly | Board Update | Q4 full-format board AI report: Year 1 actuals, Year 2 roadmap, investment recommendation |
| End of Phase | Annual Retrospective | CAIO-led review of Year 1: what worked, what did not, operating model assessment |

### Decision Points

- Portfolio investment decisions: continue, accelerate, redirect or exit per use case
- Agent deployment approvals
- Year 2 scope and investment level

### Risk Factors

:::warning
**Optimize Phase Risks**

- **Premature declaration of success:** Leadership declares transformation complete at Month 12. AI transformation is a continuous program, not a project with an end date. Much of the value comes later.
- **Portfolio inertia:** Use cases that underperformed are maintained because stopping feels like failure. Exits are healthy portfolio management. Celebrate them.
- **Governance decay:** With the transformation team attention moving to Year 2, governance process quality degrades. Assign a permanent owner for governance operations before the transformation team disbands.
:::

---

## Adapting the Roadmap

This roadmap is a template, not a prescription. Adjust it based on:

- **Organizational scale:** Larger organizations need more stakeholder alignment time in Phase 1 and more parallel workstreams in Phase 2.
- **AI maturity:** Organizations with existing AI programs can compress Phase 1. Organizations with no AI experience should extend it.
- **Sector context:** Regulated industries (financial services, healthcare) need more governance time in Phase 1 and stricter gates at each transition.
- **Urgency:** Competitive pressure may justify compressing the timeline. Understand the tradeoffs. Compressed timelines produce compressed measurement and compressed governance. Name those tradeoffs explicitly before accepting them.

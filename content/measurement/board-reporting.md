---
title: Board Reporting
description: What boards need to see on AI, covering metrics that matter, shadow AI disclosure, and the two-cadence reporting model.
layout: standard
slug: board-reporting
discipline: operate
order: 3
dek: "What boards need to see on AI: portfolio health, risk posture, realized value and strategic alignment, on a two-cadence reporting cycle."
summary:
  decide: "What goes in front of the board each quarter, including shadow AI exposure, and which portfolio decision each initiative gets: continue, accelerate, redirect or exit."
  cost: Boards get model performance instead of business performance, lose confidence in pilot-only updates, and learn about shadow AI through a breach or audit finding.
  metric: Each quarterly review ends in a documented decision per initiative, and every reported value carries a baseline, delta and attribution confidence.
---
# Board Reporting

Less than 30% of AI leaders report that their CEO is happy with the return on AI investment, despite an average spend of $1.9 million on GenAI initiatives in 2024 (Gartner, 2025). Part of the problem is what gets reported. Too many updates describe model performance instead of business performance, pilot counts instead of P&L impact, and activity trends instead of strategic progress.

Boards do not need to know your model accuracy. They need to know whether the business is better off.

---

## What Boards Actually Need

A board's job is to oversee the organization's strategic trajectory, risk posture, and resource allocation. AI reporting must connect to all three.

| Board Concern | What They Are Asking | What Bad AI Reports Provide |
|---|---|---|
| Strategic value | Is AI improving our competitive position? | Pilot counts and adoption rates |
| Financial return | Are we getting a return on this investment? | Projected savings and model benchmarks |
| Risk exposure | What could go wrong and are we managing it? | No risk section at all |
| Resource allocation | Should we invest more, less, or differently? | No portfolio view or prioritization logic |

The gap between what boards need and what AI teams typically report is wide. Closing it requires treating AI reporting as a business reporting problem, not a technology communication problem.

---

## The Board-Ready AI Dashboard

A board-ready AI report is not a slide deck full of charts. It is a structured view of four things: portfolio health, risk posture, value delivered, and strategic alignment. Each section should fit on one page. Put the decisions you need on a page of their own, in front. That makes five pages at most, readable in fifteen minutes.

For a filled-in sample, see the [Board AI Status Memo](../proof/decision-artifacts.md#board-ai-status-memo). For the risk page, the open AI Governance Framework has a [quarterly AI risk report](https://github.com/sunilp/ai-governance-framework/blob/main/templates/board-ai-risk-report.md) with the fields a risk committee needs.

### Section 1: Portfolio Health

Show the current state of the AI initiative portfolio in a single view.

| Metric | Description |
|---|---|
| Initiatives by stage | How many are in discovery, POC, pilot, production, scale |
| Investment to date | Cumulative spend by initiative or category |
| Spend vs. budget | Actual spend against budget, large overruns and the latest forecast |
| Investment vs. return | Side-by-side of spend and realized value by cohort |
| Portfolio age | How long initiatives have been at each stage (flags stalled pilots) |

```mermaid
quadrantChart
    title AI Portfolio: Investment vs. Return
    x-axis Low Investment --> High Investment
    y-axis Low Return --> High Return
    quadrant-1 Continue
    quadrant-2 Accelerate
    quadrant-3 Exit
    quadrant-4 Redirect
    Customer Support AI: [0.3, 0.7]
    Contract Review: [0.6, 0.8]
    Demand Forecasting: [0.7, 0.4]
    Code Assistant: [0.4, 0.5]
    Document Processing: [0.2, 0.6]
```

### Section 2: Risk Posture

Boards have fiduciary responsibility for risk. AI introduces risk categories that traditional risk frameworks did not anticipate. Boards need a structured view of:

- **Incident history:** AI-related errors, failures, or unintended outputs in the reporting period. Count, severity, and resolution status.
- **Compliance status:** Regulatory requirements applicable to AI deployments and current compliance posture against each.
- **Shadow AI exposure:** Estimate of unapproved AI tool usage across the organization. This is uncomfortable to report. It is also essential.
- **Data exposure:** Known instances of sensitive data processed by AI systems outside approved boundaries.

:::warning
**Reporting Shadow AI to the Board**

Most AI leaders are reluctant to report shadow AI exposure because it implies loss of control. The alternative is worse: boards discover the exposure through a breach, an audit finding, or a regulatory inquiry. Proactive disclosure with a mitigation plan builds credibility. Reactive disclosure after an incident destroys it.
:::

### Section 3: Value Delivered

This is the easiest section to get wrong. Present realized value only. Show projections separately, and never add the two together.

For each production use case, report:

- Business outcome targeted
- Baseline value (pre-AI)
- Current value (post-AI)
- Delta (the measured improvement)
- Confidence level in the attribution
- The line of the accounts it is meant to move: revenue, cost or margin

The numbers in this example are invented.

| Use Case | Baseline | Current | Delta | Attribution Confidence | Target Line |
|---|---|---|---|---|---|
| Contract review | 4.2 hrs/contract | 1.6 hrs/contract | -62% cycle time | High (controlled pilot) | Cost |
| Support resolution | 14.3 min MTTR | 9.1 min MTTR | -36% resolution time | Medium (matched cohort) | Cost |
| Invoice processing | $11.80/invoice | $4.20/invoice | -64% process cost | Low (before and after only, nobody left to compare with) | Cost |

Hours and minutes show that the work has changed. They are not a financial result yet. Add the amount in money once finance has signed it.

When results are not yet visible, report leading indicators explicitly labeled as such. See the section below on pre-result reporting.

### Section 4: Strategic Alignment

Show how the AI portfolio connects to stated business priorities. This is the most important section for boards who question whether AI investment is being directed toward the right problems.

Map each major AI initiative to a named strategic priority. If an initiative cannot be mapped to a strategic priority, it should not be in the portfolio.

| AI Initiative | Strategic Priority | Stage | Target Outcome |
|---|---|---|---|
| Customer support AI | Improve NPS by 15 points | Production | 36% reduction in resolution time |
| Contract review AI | Legal cost reduction target | Scaling | $2.1M annual cost avoidance |
| Demand forecasting AI | Supply chain resilience | Pilot | 8% reduction in forecast error |

---

## Reporting Cadence

:::insight
**Two-Cadence Model**

Board-level and executive committee AI reporting works best on two distinct cycles: quarterly portfolio reviews for strategic decisions and monthly operational reviews for tactical management. Conflating them leads to boards drowning in operational detail and executives lacking the operational visibility to intervene early.
:::

### Quarterly Portfolio Review (Board Level)

Agenda:
1. The decisions needed today, stated up front (5 minutes)
2. Portfolio health snapshot (10 minutes)
3. Risk posture update (5 minutes)
4. Value delivered vs. investment (10 minutes)
5. Strategic alignment review (5 minutes)
6. Resource and investment decisions (10 minutes)

Output: a documented portfolio decision for each initiative: continue, accelerate, redirect or exit. Management makes it and reports it. The board decides what is reserved for it, such as large investments and the limits of risk.

### Monthly Operational Review (Executive Committee)

Agenda:
1. Deployment velocity: initiatives moved between stages
2. Measurement update: outcome metrics vs. targets
3. Risk incidents and open issues
4. Workforce and change management progress
5. Upcoming decisions and dependencies

Output: an action log with owners and deadlines.

### When a Serious Incident Happens

A serious AI incident does not wait for the quarter. In the AI Governance Framework, the board's risk committee hears of [material incidents](https://github.com/sunilp/ai-governance-framework/blob/main/framework/operating-model/board-reporting.md#material-incident-criteria) within 24 hours. The list covers every incident of the highest severity, harm to customers, large losses, long outages of critical systems, safety controls that were bypassed, and anything that has to be reported to a regulator. Press coverage, a story spreading on social media or a question from a regulator goes to the committee at once. A breach of personal data follows the notification policy you already have. Agree on your own list before you need it.

---

## Reporting When Results Are Not Yet Visible

Only 6% of respondents report AI payback in under a year, and most report reaching satisfactory ROI on a typical use case in two to four years (Deloitte, 2025). Boards who receive only "we are still in pilot" updates across that span will lose confidence. The solution is a structured approach to leading indicator reporting.

Leading indicators are early signals that the program is on track to deliver results. They do not replace lagging indicators (actual results), but they give boards something to evaluate before results materialize.

| Leading Indicator | What It Signals | How to Measure |
|---|---|---|
| Baseline completion | Measurement discipline is in place | % of active pilots with documented baselines |
| Pilot velocity | Deployment capability is improving | Days from pilot approval to first user |
| Adoption trajectory | Users are engaging with the tool | Week-over-week active user growth |
| Workflow redesign completion | There is a plan for the time saved | % of use cases with redesigned workflows |
| Finance partnership | Finance has agreed how to measure the gain | % of pilots with finance partner sign-off |

When leading indicators are strong and lagging indicators are absent, report it clearly: "These pilots are 90 days from first measurable outcomes. The leading indicators are tracking at or above plan. Here is what we expect to see, and here is when."

:::insight
**The Honest Report**

A board report that says "results are not yet visible, here is why, here is what we are measuring, and here is when we expect to see them" is stronger than a report that inflates progress. Boards respect honesty about timelines. They lose trust in programs that promise results that do not materialize quarter after quarter.
:::

---

## Reporting Format Principles

**One page per section.** If a section requires more than one page to explain, you do not have a reporting problem. You have a clarity problem.

**Actuals before projections.** Always separate measured results from forward projections. Never blend them in the same number.

**Named risks.** Every risk section should name specific risks, not generic categories. "Model hallucination in customer-facing deployments" is a named risk. "AI risks" is not.

**Decisions first.** Structure board material around decisions the board is being asked to make or ratify. "Here is what happened" is an update. "Here is what happened and here is what we need from you" is a board-ready report.

**Consistent format.** Use the same report structure every quarter. Boards develop the ability to read reports quickly when the format is stable. Format changes force re-orientation and suggest the team is uncertain about what matters.

---

## Sources

1. Gartner. "The Latest Hype Cycle for Artificial Intelligence Goes Beyond GenAI." 2025.
2. Deloitte. "AI ROI: The Paradox of Rising Investment and Elusive Returns." October 2025. Survey of 1,854 executives across Europe and the Middle East.

For the complete source list and methodology, see [Sources & Methodology](../sources.md).

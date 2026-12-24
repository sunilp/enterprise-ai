---
title: Decision Artifacts
description: Templates and frameworks for the key decision artifacts in enterprise AI transformation.
layout: standard
slug: decision-artifacts
group: proof
order: 3
dek: Worked board memo, investment scorecard, model inventory, phase-gate review and risk classification worksheet, each with a downloadable template.
summary:
  decide: Decide what goes to the board, which use cases earn pilot funding, what risk level each system carries, and whether a program clears its phase gate.
  cost: Without them, board updates blend projections with actuals, no inventory exists to attest against, and governance is discovered after deployment, if at all.
  metric: Every value figure labelled measured or projected, payback computed on finance-signed actuals only, and every production system in the inventory with a risk level.
---
# Decision Artifacts

Strategy is expressed through decisions. These artifacts are the working documents of an AI transformation office. Each is shown inline as a worked example and available as a downloadable template.

Every company, name, figure and date in the worked examples below is invented. They are sized to look realistic so the format is legible on the page. None of them is a research finding, a benchmark, or a result from any real program. Take the structure, not the numbers.

For architectural decision rationale (why we chose this approach), see [Decision Records](decision-records.md). This page provides operational templates for executing and governing the approach.

---

## Board AI Status Memo

<div class="board-document">
<div class="doc-header">
  <span class="doc-type">Executive Template</span>
  <span class="doc-classification">Sample</span>
</div>
<div class="doc-body">

**TO:** Board of Directors  
**FROM:** Chief AI Officer  
**DATE:** Q1 2026  
**RE:** AI Program Status, Quarterly Update

### Decisions We Need From You

1. **Approve the updated AI policy** with the new risk levels, so that the company is ready for the next EU AI Act obligations for high-risk systems. Legal and the head of risk have reviewed it. Requires a board resolution by the end of Q2.
2. **Approve $4.2M** to take the credit underwriting program to all regions. The CFO has reviewed the case and recommends approval. The money is released only when the outside fairness audit is clean and the risk committee has signed.
3. **Settle who decides on agents that work across borders.** The current policy says nothing about it. The CAIO and the General Counsel have drafted the wording.

**In short:** AI brought in $18.2M in Q1, signed by finance, against $11.4M spent. Three use cases are live. One is paused until its data is repaired.

### Portfolio Health

| Use Case | Stage | Spend (YTD) | Budget (YTD) | Risk Level | Value So Far, or an Early Sign |
|---|---|---|---|---|---|
| Credit underwriting assist | Production, two regions | $4.1M | $4.0M | Critical | $9.1M |
| Claims triage | Production | $2.9M | $3.2M | High | $5.6M |
| Procurement spend analysis | Production | $1.2M | $1.3M | Medium | $3.5M |
| Customer churn prediction | Pilot | $1.6M | $1.8M | High | Finds 7 of 10 customers who are about to leave |
| Contract review assist | Paused (data quality) | $0.9M | $1.0M | Critical | None yet |
| Shared platform and governance | Running | $0.7M | $0.7M | | |
| **Total** | | **$11.4M** | **$12.0M** | | **$18.2M** |

### Risk Posture

| Risk | What We Are Doing |
|---|---|
| Unequal treatment in the credit model | In December, approval rates for two customer groups differed by more than our limit. No breach in Q1. Our own team has explained the difference. Confirmation from outside is still missing. The audit has been brought forward and reports on 3 April. No new regions until then. |
| Shadow AI in the legal department | Controls in place since January. Incidents fell from 14 (Q4) to 3 (Q1). An approved tool is available to 180 people. We estimate that about 60 still use others, from network logs and a survey in February. The count for the other departments follows in Q2. |
| Data quality in contract review | Use case paused. Repair plan approved. New start planned for Q2, week 6. |

| Jurisdiction | Status | Notes |
|---|---|---|
| EU AI Act | Compliant with today's obligations | The next obligations for high-risk systems need the updated policy (decision 1) |
| MAS (Singapore) | Compliant | Own assessment against the MAS FEAT principles completed in February 2026 |
| GDPR | Compliant | Data handling agreements in place for all live systems |

### Value Delivered

| Use Case | Before | Now | Measured in Q1, Signed by Finance | Line of the Accounts | How Sure Are We? |
|---|---|---|---|---|---|
| Credit underwriting assist | Decision in 4 days | 1.5 days | $9.1M | Margin | High: compared with regions that do not use it yet |
| Claims triage | Simple claim closed in 8 days | 5 days | $5.6M | Cost | Medium: compared with similar claims from the same quarter last year |
| Procurement spend analysis | 3.1% of invoices above contract price | 1.2% | $3.5M | Cost | High: finance checked the invoices against contract prices itself |
| **Total** | | | **$18.2M** | | |

Measured value is 1.6 times what was spent. Expected value for Q2 to Q4 is $26M to $36M, if both open use cases go live by Q3. It is shown here on its own and is not part of the 1.6.

### Strategic Alignment

| Use Case | Strategic Priority | Target |
|---|---|---|
| Credit underwriting assist | Grow lending to small companies at the same risk | Decision within one day |
| Claims triage | Customers who stay after a claim | Simple claims closed within three days |
| Procurement spend analysis | Cost program | 4% less spent on suppliers |
| Customer churn prediction | Keep existing customers | Go-live decision in Q2 |
| Contract review assist | Faster deals | On hold |

[Download template](templates/board-memo-template.md)

</div>
<div class="doc-footer">The Enterprise AI Operating System | Decision Artifact</div>
</div>

**On the order.** It is the one from [Board Reporting](../measurement/board-reporting.md): decisions first, then portfolio, risk, value and strategy, one page each.

**On the regulatory row.** The sample above is set in Q1 2026, when the high-risk obligations of the EU AI Act were still expected to apply from 2 August 2026. They no longer do. Regulation (EU) 2026/1744, the AI Omnibus, entered into force on 27 July 2026 and moved the high-risk obligations for Annex III systems to 2 December 2027 and for AI embedded in regulated products under Annex I to 2 August 2028. The Article 50 transparency duties and the Article 4 AI literacy duty were not moved. Use the current dates when you build your own version, and re-check them each quarter: the board is approving a policy against a deadline, and the deadline moved once already.

---

## AI Investment Scorecard

<div class="board-document">
<div class="doc-header">
  <span class="doc-type">Executive Template</span>
  <span class="doc-classification">Sample</span>
</div>
<div class="doc-body">

Use this scorecard to evaluate and compare AI use case candidates before committing to pilot investment. Score each criterion 1 to 5. Aggregate scores guide prioritization, not replace judgment.

### Scoring Guide

| Criterion | 1 (Low) | 3 (Moderate) | 5 (High) |
|---|---|---|---|
| Strategic alignment | Tangential to strategy | Supports a strategic priority | Core to top-3 strategic objective |
| Data readiness | Data does not exist or is inaccessible | Data exists with known quality issues | Clean, accessible, documented data |
| Process readiness | Process undefined or highly variable | Process documented, some exceptions | Stable, well-documented, measurable process |
| Expected value | Under $500K annual | $500K–$2M annual | Over $2M annual |
| Governance complexity | Multiple jurisdictions, high-risk category | Single jurisdiction, medium risk | Low risk, standard controls sufficient |
| Time to value | 18+ months to first measurement | 6–18 months | Under 6 months to measurable outcome |

### Scored Use Cases

| Criterion | Credit Underwriting | HR Screening | Inventory Forecast | Internal IT Helpdesk |
|---|---|---|---|---|
| Strategic alignment | 5 | 3 | 4 | 2 |
| Data readiness | 4 | 2 | 5 | 4 |
| Process readiness | 4 | 3 | 5 | 5 |
| Expected value | 5 | 2 | 4 | 2 |
| Governance complexity | 2 | 1 | 4 | 5 |
| Time to value | 3 | 3 | 5 | 5 |
| **Total** | **23** | **14** | **27** | **23** |
| **Recommendation** | Invest with conditions (high value, settle governance first) | Defer (data and governance gaps) | Invest now (strong on every point) | Invest with conditions (quick, but little value) |

**Note on governance complexity:** Lower scores indicate higher complexity, not lower importance. A score of 2 on governance complexity means governance requirements are substantial and must be factored into sequencing and resource allocation.

[Download template](templates/investment-scorecard-template.md)

</div>
<div class="doc-footer">The Enterprise AI Operating System | Decision Artifact</div>
</div>

---

## Model Inventory Template

The model inventory is a living register of all AI systems in production or active pilot. It is the foundation for governance coverage reporting, regulatory attestation, and incident tracking. Every AI system the organization operates should have an entry. The inventory owner is the CAIO's office; business owners are responsible for keeping their entries current.

The five rows below are sample entries, filled in to show the level of detail an entry needs.

| Model / System | Business Owner | Technical Owner | Data Sources | Risk Level | Deployment Status | Last Evaluated | Incidents (12 mo) | Regulatory Scope |
|---|---|---|---|---|---|---|---|---|
| Credit underwriting assist | VP Credit Risk | ML Engineering Lead | Core banking, bureau feeds, CRM | Critical | Production, two regions | 2026-02-15 | 1 (explained, outside check open) | EU AI Act (high-risk), banking supervision, GDPR |
| Claims triage | VP Claims | ML Engineering Lead | Claims system, policy data | High | Production | 2026-01-20 | 0 | Insurance supervision, GDPR |
| Customer churn prediction | VP Growth | Analytics Platform | CRM, product usage, support tickets | High | Pilot | 2026-01-28 | 0 | GDPR |
| Procurement spend analysis | CPO | Data Engineering | ERP, vendor master, purchase orders (added up by supplier, no names, no single invoices) | Medium | Production | 2025-12-10 | 0 | None directly |
| Contract review assist | General Counsel | Legal Tech Team | Contract repository, SharePoint | Critical | Paused | 2026-02-01 | 0 | Confidentiality duties, GDPR. EU AI Act checked: not high-risk |

Contract review is critical although a lawyer reads every result: a missed clause can do direct legal harm, and the contracts name people.

**The four risk levels** are low, medium, high and critical. The [risk sheet](#risk-classification-worksheet) below shows how a system gets its level, and [Decision Rights](../operating-model/decision-rights.md#deployment-authorization) who signs at each one.

[Download template](templates/model-inventory-template.md)

---

## Phase-Gate Review Template

A completed gate review is one page of evidence and one decision. The example below is a sample: the program, the dates, the percentages and the findings are all invented, and they are there to show what a reviewer should be able to see before signing.

**Program:** Enterprise Credit Intelligence (sample)  
**Gate:** From two regions to all regions  
**Risk Level:** Critical  
**Review Date:** 2026-02-20  
**Reviewers:** CAIO, VP Credit Risk, CFO representative, head of risk, CISO, data protection officer  
**Decision:** Not yet. Six more weeks

### What the First Phase Had to Show

| Objective | Met? | Evidence |
|---|---|---|
| Underwriters decide better | Yes | 18% fewer overrides by hand over 90 days. That alone could also mean that people stopped looking, so senior underwriters checked 400 files without knowing who had decided. Wrong decisions fell from 9% to 6% |
| The data can be trusted from end to end | Yes | Data quality audit completed. 2 issues found and resolved before the gate |
| The legal position is clear | Yes | EU AI Act: high-risk, because many of the small companies belong to one person, and it helps to assess whether that person is creditworthy |
| Monitoring works | Yes | Dashboard running. Limits set and tested on 60 days of live data |
| More than 75% of the underwriters use it | Yes | 84% use it for most of the cases it is made for |
| Customer groups are treated equally | Not yet | A difference above our limit in December. Explained by our own team, not confirmed from outside |

### Risks Surfaced

- **Unequal approval rates (Severity: High):** In December, approval rates for two customer groups differed by more than our limit. Our own investigation found legitimate credit reasons. Nobody outside the team has checked that yet.
- **Data quality in a bureau feed (Severity: Medium):** One credit bureau had 3.2% missing fields in November. Cause found and fixed in January 2026. No effect on the model, confirmed by a performance review.

### Governance Compliance

- [x] Data handling agreement in place and current
- [x] Risk level documented and approved by the risk committee
- [x] Monitoring and alerting operational
- [x] Incident response runbook tested
- [x] Everyone who uses it is trained (94% of the team. The other 6% get access after the training)
- [x] Rollback procedure documented and tested
- [ ] Outside fairness audit complete

### Decision

**Not yet.** Five of six objectives are met, and the numbers are good. But for a critical system it is not enough that the team explains a difference between customer groups itself. Someone outside has to confirm it. The system stays in the two regions where it runs, with a person deciding every case.

### What Has to Happen, and By When

1. The outside fairness audit is brought forward from June and reports by 2026-04-03. Owner: head of risk.
2. The same reviewers meet again as soon as the report is in. If the audit confirms the explanation, the risk committee and the CISO sign the release, and the data protection officer signs too. If not, the model goes back to the team.
3. If fields go missing in a bureau feed again, the CAIO hears about it within 24 hours.

[Download template](templates/phase-gate-review-template.md)

---

## Risk Classification Worksheet

Use this sheet for every AI use case before work starts. **First ask whether it is allowed at all.** What the law or your own policy [prohibits](../governance/regulatory-readiness.md) gets no level. It is turned down, and the reason is written down.

Then come five questions. **The worst answer sets the level.** Do not add the answers up: four good answers do not make up for one bad one. The questions, the levels and the signatures are those of the open [AI Governance Framework](https://github.com/sunilp/ai-governance-framework/blob/main/framework/risk-classification/risk-matrix.md#classification-criteria), in plainer words.

### Five Questions

| Question | Low | Medium | High | Critical |
|---|---|---|---|---|
| **How much does it decide alone?** | Background work, no direct effect on a decision | Gives input. A person decides | Recommends, and people nearly always follow | Decides, and nobody checks |
| **What data does it use?** | Public or synthetic data | Internal or pseudonymized data | Personal data, customer behavior, transactions | Highly sensitive data: financial records, health, biometric data |
| **Which rules apply?** | None | It supports a regulated process from a distance | General supervision, data protection law | EU AI Act high-risk, model risk rules for banks, laws against discrimination |
| **Can a mistake be undone?** | Easily | With some effort, little harm done | Yes, but customers or the business feel it | No, or only at great cost |
| **How far does it reach?** | Fewer than 1,000 customers and less than $1M | More than 1,000 customers or $1M | More than 10,000 customers or $10M | More than 100,000 customers or $100M |

**Three kinds of system need a few questions more:** those that [write, summarize or talk](https://github.com/sunilp/ai-governance-framework/blob/main/framework/risk-classification/genai-risk-matrix.md), those that [make or read pictures, sound or video](https://github.com/sunilp/ai-governance-framework/blob/main/framework/risk-classification/multimodal-risk-matrix.md), and [agents](https://github.com/sunilp/ai-governance-framework/blob/main/framework/risk-classification/agentic-ai-risk.md). The framework has them. They ask what a wrong answer can do, whether the system can be tricked, and how much you depend on the supplier. The higher of the two results counts.

### Exceptions That Only Go Up

**Always critical, whatever the answers say:**

- It decides or directly influences who gets credit or insurance and at what price, who gets a job, or who is stopped by checks for money laundering and sanctions.
- It sends customers content that no person has read.
- It is an agent that may change live systems, move money, contact customers or change who has access.
- It recognizes or sorts people by their body or voice, can imitate a real person, or works with medical images.
- It sends personal data of customers to an outside language model, and one of the four safeguards on the form is missing.

**At least high:** every agent that uses tools, even one that only reads.

The full list is in the [framework](https://github.com/sunilp/ai-governance-framework/blob/main/framework/risk-classification/genai-risk-matrix.md#tier-override-rules). The approver may raise a level, with a written reason. Nobody may lower it.

### What Each Level Means

| Level | Who Confirms the Level | Who Signs the Release | What It Needs |
|---|---|---|---|
| Low | Team lead | Team lead | Short documentation, a yearly self-check |
| Medium | Team lead | Team lead and business owner | Review by colleagues, automatic monitoring, a yearly review |
| High | Independent risk function | CAIO and head of the business unit | Validation by the independent risk function in reduced scope, weekly look at the numbers, review twice a year |
| Critical | Risk committee | Risk committee and CISO, plus the data protection officer if personal data is involved | Full validation by model risk management, which also checks the level, daily monitoring, review every quarter, report to the board |

Answer the questions again at every review, and whenever the model, the supplier, the instructions, the purpose, the data, the freedom to act or the rules change.

### Worked Example: A Sheet That Changed the Plan

An insurer plans a system that sorts incoming claims for car damage by severity and sends them to the right team. Claims below $5,000 are to be paid automatically. The company and the numbers are invented.

| Question | Answer | Why |
|---|---|---|
| How much does it decide alone? | Critical | Below $5,000 it pays, and nobody checks |
| What data does it use? | High | Names and details of the insured |
| Which rules apply? | High | Insurance supervision and data protection law. Not high-risk under the EU AI Act |
| Can a mistake be undone? | High | Money can be claimed back, but customers feel it |
| How far does it reach? | High | About 35,000 customers and $60M in claims a year |
| **Level** | **Critical** | One critical answer is enough |

**What the $5,000 limit does, and what it doesn't.** It keeps the damage of a single mistake small. It does not lower the level, because the system still pays without anyone looking.

**What changed.** The team redesigned the step. The system sorts every claim and prepares the payment, but it can no longer move money. A claims officer checks each one and pays. All five questions were answered again: “how much does it decide alone” went from critical to high, because officers will nearly always follow a prepared payment. The other four stayed high, and no exception applies. So the level is high, and the CAIO and the head of claims sign the release.

If somebody later wants the automatic payment back, the system is critical again. Then the risk committee and the CISO sign, and the data protection officer too, because claims are full of personal data.

[Download template](templates/risk-classification-worksheet.md)

---

## Before/After Program Redesign

The table below contrasts the structural patterns of ad-hoc AI programs with the patterns of a mature AI operating model. This is not one organization's story. It shows what changes when a program moves from reactive to structured.

| Dimension | Before: Ad-Hoc AI | After: Structured Operating Model |
|---|---|---|
| **Team Structure** | Data scientists embedded in business units, no central function, no shared standards, duplicated capability across teams | Hub with central governance, standards, and shared infrastructure; spokes with qualified practitioners in major business units; clear lines of escalation |
| **Decision Rights** | Use case approvals handled informally by local IT or business unit management; no threshold-based escalation; governance discovered after deployment, if at all | Defined intake process; the risk level decides who signs; the CAIO runs the program; the board approves the policy and the largest investments |
| **Governance Process** | Post-hoc review when incidents occur; risk assessment ad-hoc and inconsistent; no model inventory; regulatory compliance handled by legal as one-off requests | Pre-deployment risk classification at intake; living model inventory with governance coverage tracked; regulatory obligations mapped to use cases; quarterly governance review |
| **Measurement** | Activity metrics (models deployed, users trained); projected savings cited in board updates; no finance sign-off; no baseline documentation; actuals rarely measured | Three-layer measurement (activity, outcome, value); finance sign-off on all value claims; documented baselines before pilots launch; actuals and projections reported separately |
| **Incident Handling** | No defined escalation path; incidents surfaced by business unit to IT without standard classification; post-mortems inconsistent; no cross-program learning | Classified incident taxonomy (model, data, process, governance); defined escalation by severity; post-mortem format standardized; findings fed back into governance policy |
| **Portfolio Management** | No portfolio view; each use case self-reported by its sponsor; redundant initiatives not visible; no mechanism to exit failed use cases | Quarterly portfolio review against strategic alignment, value delivered, and governance compliance; consolidation and exit decisions made at program level; no exceptions to exit criteria |
| **Regulatory Posture** | Regulatory requirements identified reactively; legal engaged when problems arise; no mapping of obligations to specific use cases; single-jurisdiction thinking | Regulatory horizon scanning embedded in governance calendar; obligations mapped to use cases by jurisdiction; attestation readiness maintained continuously; multi-jurisdiction programs flagged at intake |

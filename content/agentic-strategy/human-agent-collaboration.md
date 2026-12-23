---
title: Human-Agent Collaboration
description: Designing effective human-agent collaboration patterns, avoiding the full autonomy trap, and managing delegation levels.
layout: standard
slug: human-agent-collaboration
discipline: organize
order: 8
dek: Five collaboration patterns from copilot to full autonomy, how to match each to the task, and what always waits for a person.
summary:
  decide: Which of the five patterns each task starts in, based on error reversibility, stakes, frequency, agent reliability and regulatory exposure, and what criteria move it rightward.
  cost: Over-scoped agents act where human judgment was needed and make expensive mistakes; under-scoped ones add little; full autonomy deployed early produces embarrassing failures.
  metric: Documented reliability rate over a defined period, with audit coverage, that justifies moving a task to the next pattern; reviewed by governance, not decided ad hoc.
---
# Human-Agent Collaboration

The wrong question organizations ask when designing agentic systems is: "What should we automate?"

That framing assumes a binary: either humans do the task or agents do. It leads to agent deployments that are either under-scoped (the agent just suggests things humans already knew) or over-scoped (the agent acts autonomously in situations that require human judgment, and makes expensive mistakes).

The right question is: "What combination of human judgment and agent execution produces the best outcome for this task?"

That is a design question, not a deployment question. The answer depends on the nature of the task, the consequences of errors, and the operating context. Getting it right requires a framework.

---

## Five Collaboration Patterns

### 1. Agent Assists, Human Decides (Copilot Model)

The agent provides analysis, drafts, recommendations, or research. A human reviews everything and makes all decisions and actions.

**When to use:** High-stakes decisions where the cost of an error is significant. Novel situations where the agent lacks sufficient context. Decisions with reputational or legal exposure. Early-stage trust-building when you do not yet have confidence in agent reliability for a given task type.

**Examples:** Contract review where a lawyer makes the final call. Investment recommendations where a portfolio manager decides. Medical diagnosis support where a clinician interprets and acts.

**Risk:** Human review becomes rubber-stamping if the agent is consistently right. Automation bias sets in and the "human decides" becomes nominal.

---

### 2. Agent Proposes, Human Approves (Approval Gate)

The agent proposes a course of action and does not execute until a human explicitly approves. The agent may prepare everything needed for execution: drafts written, parameters set, systems ready. Approval triggers execution.

**When to use:** Consequential but well-understood decisions. Actions that are difficult but not impossible to reverse. Situations where the value is in agent preparation, not agent decision-making.

**Examples:** Procurement orders above a threshold requiring manager approval. Customer communications drafted by an agent and sent only after marketing review. Code changes proposed by an agent and deployed only after engineer sign-off.

**Risk:** Approval fatigue. If every agent action requires approval, the human becomes a bottleneck and the agent provides little efficiency gain. Approval gates work only when they are selective.

---

### 3. Agent Executes, Human Monitors (Supervised Autonomy)

The agent acts. Humans watch dashboards, review logs, and intervene when something looks wrong. Intervention capability is present and accessible, but not the default state.

**When to use:** High-volume, repetitive tasks where errors are detectable and correctable before material harm. Processes where human review of every action is cost-prohibitive. Mature deployments with demonstrated reliability.

**Examples:** Customer service agents that draft answers to routine questions. A person reads and sends them, or a fixed program does, not another agent, once the [five safeguards](https://github.com/sunilp/ai-governance-framework/blob/main/framework/responsible-ai/human-in-loop-patterns.md#pattern-selection-matrix) of the AI Governance Framework are in place. One of them is a sample that people read every day. Document processing agents with human QA sampling. Scheduling and logistics optimization running autonomously with operations staff on alert.

**Risk:** Alert fatigue. Humans stop paying attention. By the time they notice a problem, the agent has propagated the error across thousands of cases.

---

### 4. Agent Executes, Human Handles Exceptions (Exception-Based)

The agent handles the normal case autonomously. When it encounters something outside its confidence or authorization boundary, it escalates to a human. Humans are not monitoring continuously; they are on-call for exceptions.

**When to use:** Well-defined tasks with a clear exception boundary. High-volume workflows where the exception rate is low. Situations where the cost of human monitoring exceeds the value in the normal case.

**Examples:** Accounts payable processing where the agent prepares standard invoices for payment and escalates anomalies. IT ticket triage where the agent resolves L1 issues and routes complex cases to engineers. Onboarding workflows where the agent completes standard steps and flags non-standard situations.

**Risk:** Exception boundaries erode. Agents either escalate too much (defeating the efficiency gain) or too little (hiding problems that humans should see). Exception handling requires ongoing calibration.

---

### 5. System Executes Autonomously (Full Autonomy)

No human in the loop. The system acts, completes tasks, and reports results. Human involvement is retrospective (reviewing logs, auditing outcomes) rather than prospective (approving or monitoring).

**When to use:** Rarely. Appropriate only for well-bounded, reversible, low-stakes tasks with a mature system that has demonstrated high reliability. Requires strong monitoring and rollback capability even if humans are not actively watching.

**Examples:** Log analysis and alert generation. Summaries of internal documents that a person edits anyway.

**For agents:** Not this pattern. In the AI Governance Framework it is for systems of low or medium risk, and an agent that uses tools counts as high risk at least. An agent can still handle routine cases alone, within a set limit, as long as people read samples and can stop it. That is supervised autonomy or exception-based work.

**Risk:** Everything. This pattern is for a few tasks, not the goal for all of them. Deploying full autonomy before establishing reliability is how organizations create expensive, embarrassing failures.

:::warning
**The Full Autonomy Trap**

Full autonomy looks best in a demo and is easy to deploy too early. Working with less supervision is something an agent earns, not a design choice for a new one. Start with a person who decides or approves.
:::

---

## Choosing the Right Pattern

Use this decision matrix to map task characteristics to collaboration patterns.

| Task Characteristic | Copilot | Approval Gate | Supervised Autonomy | Exception-Based | Full Autonomy |
|---|---|---|---|---|---|
| **Error reversibility** | Low (hard to reverse) | Medium | Medium-High | High | High |
| **Stakes of error** | Very high | High | Medium | Low-Medium | Low |
| **Task frequency** | Low | Medium | High | Very high | Very high |
| **Reliability so far** | Unproven | Emerging | Demonstrated | Mature | Proven, long track record |
| **Regulatory exposure** | High | Medium-High | Medium | Low | Very low |
| **Task novelty** | High | Medium | Low | Low | Very low |

Tasks can move to the right as an agent proves reliable, but only as far as their risk allows. The last column is for simple systems of low or medium risk, not for agents that use tools. A task that starts in the copilot model can migrate to approval-gate, then supervised autonomy, as the agent proves itself.

:::insight
**Pattern Migration**

Define explicit criteria for moving a task from one collaboration pattern to the next. What reliability rate, over what time period, with what audit coverage, justifies moving from approval-gate to supervised autonomy? Those criteria should be documented and reviewed by your governance team, not decided ad hoc.
:::

### What Always Waits for a Person

Some actions never move to the right. A payment that has gone out or a record that has been deleted does not come back. What cannot be undone, or could do serious harm, waits for a person, however good the agent has become. What it may do alone has a limit: how much, and how often. The open AI Governance Framework makes this [a rule](https://github.com/sunilp/ai-governance-framework/blob/main/framework/governance-operations/when-to-say-no.md#3-no-autonomous-write-that-cannot-be-undone-or-capped). And in every pattern, the operator on call can [stop the agent](../operating-model/decision-rights.md#stop-authority) without asking first.

**Ask for:** a list of your AI systems with the check each one gets. The framework says [how much a person must check](https://github.com/sunilp/ai-governance-framework/blob/main/framework/responsible-ai/human-in-loop-patterns.md#pattern-selection-matrix) at each level of risk.

**For your team:** [step 15 of the governance guide](https://agenticlab.sunilprakash.com/governance/15-make-human-oversight-real/) on the Agentic Lab tests whether a person really checks.

---

## Choosing a Pattern, Step by Step

```mermaid
flowchart TD
    Start([New Agent Use Case]) --> Rev{Reversible, and\nlittle harm done?}

    Rev -->|No| Stakes{Stakes\nof Error?}
    Stakes -->|Very High| Copilot[Copilot Model\nAgent assists, human decides]
    Stakes -->|High or lower| Gate[Approval Gate\nAgent proposes, human approves]

    Rev -->|Yes| Freq{Task\nFrequency?}
    Freq -->|Low-Medium| Gate
    Freq -->|High| Maturity{Agent\nMaturity?}

    Maturity -->|Unproven or emerging| Gate
    Maturity -->|Demonstrated| Supervised[Supervised Autonomy\nAgent executes, human monitors]
    Maturity -->|Mature| Exception[Exception-Based\nAgent executes, human handles exceptions]

    style Copilot fill:#5a3a3a,color:#fff
    style Gate fill:#5a4a2a,color:#fff
    style Supervised fill:#3a4a3a,color:#fff
    style Exception fill:#2a4a5a,color:#fff
```

Full autonomy is not in this chart, because an agent that uses tools counts as high risk at least.

---

## The Trust Calibration Problem

One of the most persistent challenges in human-agent collaboration is that humans are poor at calibrating trust in systems they do not fully understand.

The two failure modes are common and opposite:

**Over-trust:** Humans accept agent outputs without scrutiny. Automation bias sets in. The "human in the loop" becomes a rubber stamp. Errors propagate because no one catches them.

**Under-trust:** Humans second-guess agent outputs even when the agent is demonstrably more accurate than the human alternative. The efficiency gain evaporates. Teams revert to manual processes and report that "the AI doesn't work."

Neither is correct calibration. The goal is trust proportional to demonstrated reliability in a specific domain, for a specific task type, over a meaningful sample of cases.

Correct calibration requires:

- Visible track records. Users need to see how often the agent is right and wrong, not just be told it is "accurate."
- Clear exception signals. Agents should communicate their own uncertainty. "I am confident in this" and "I am uncertain, please review" are different outputs that should be designed explicitly.
- Gradual exposure. Users who see agents get easy cases right before handling hard cases develop better-calibrated trust than those who are handed full autonomy from day one.

---

## The Moderna Reference: Structural Redesign Around Collaboration

Moderna merged HR and IT in 2025 under a single Chief People and Digital Technology Officer. That is not primarily a story about efficiency. It is a story about recognizing that workforce design and technology design are the same problem when agents are involved.

You cannot design how agents and humans collaborate if the people accountable for your workforce and the people accountable for your technology stack are optimizing independently. The seam between those two functions is exactly where collaboration patterns break down.

Organizations that keep HR and technology in separate silos will design agent systems in one room and workforce structures in another, and then wonder why the two do not fit together.

---

## What Is Coming

Gartner forecasts that by 2028, **at least 15% of day-to-day work decisions will be made autonomously through agentic AI**, up from 0% in 2024 (Gartner, 2025). The same forecast puts 33% of enterprise software applications on agentic AI by 2028, and predicts that over 40% of agentic AI projects will be cancelled by the end of 2027 on cost, unclear value or weak risk controls. Both halves matter: more decisions will be made by agents, and many of today's projects will not get there.

The organizations that will handle that well are the ones building the collaboration infrastructure now: defining patterns, establishing trust criteria, designing exception boundaries, and creating the governance mechanisms that make autonomous decision-making auditable.

The organizations that will struggle are the ones treating collaboration patterns as implementation details to be figured out later.

Human-agent collaboration is a design discipline. It requires the same intentionality as user experience design, system architecture, or process engineering. Treat it that way.

---

## Sources

1. Gartner. "Gartner Predicts Over 40% of Agentic AI Projects Will Be Canceled by End of 2027." Press release, 25 June 2025.
2. Moderna. Leadership: Tracey Franklin, Chief People and Digital Technology Officer. 2025.

For the complete source list and methodology, see [Sources & Methodology](../sources.md).

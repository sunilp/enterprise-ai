# AI Risk Classification Worksheet -- Template

**System name:** _[Name of the AI system being classified]_
**Assessed by:** _[Name, Role]_
**Date:** _[Date]_
**Next check of the level due:** _[Date -- critical: every quarter, high: twice a year, medium and low: once a year]_

---

## How to Use This Worksheet

First check whether the law or your own policy prohibits this use (for the EU: Article 5 of the AI Act). If it does, it gets no level. Turn it down and write down why. Nobody can waive this check.

Then answer five questions about the system. Each answer is low, medium, high or critical. **The worst answer sets the level.** Do not add the answers up.

Three kinds of system need a few questions more. The higher of the two results counts:

- It writes, summarizes or talks: https://github.com/sunilp/ai-governance-framework/blob/main/framework/risk-classification/genai-risk-matrix.md
- It makes or reads pictures, sound or video: https://github.com/sunilp/ai-governance-framework/blob/main/framework/risk-classification/multimodal-risk-matrix.md
- It is an agent: https://github.com/sunilp/ai-governance-framework/blob/main/framework/risk-classification/agentic-ai-risk.md

Answer again at every formal review, and whenever the model, the supplier, the instructions, the purpose, the data, the freedom to act or the rules change.

Complete one worksheet per AI system. If one platform hosts several uses with different risks, complete a separate worksheet for each.

The questions, levels and signatures are those of the open AI Governance Framework: https://github.com/sunilp/ai-governance-framework/blob/main/framework/risk-classification/risk-matrix.md

---

## Step 1: Is It Allowed, and Five Questions

**Is this use prohibited by law or by our own policy?** _[ No / Yes: stop here ]_. Checked by: _[Name, date]_

| Question | Low | Medium | High | Critical |
|---|---|---|---|---|
| **How much does it decide alone?** | Background work, no direct effect on a decision | Gives input. A person decides | Recommends, and people nearly always follow | Decides, and nobody checks |
| **What data does it use?** | Public or synthetic data | Internal or pseudonymized data | Personal data, customer behavior, transactions | Highly sensitive data: financial records, health, biometric data |
| **Which rules apply?** | None | It supports a regulated process from a distance | General supervision, data protection law | EU AI Act high-risk, model risk rules for banks, laws against discrimination |
| **Can a mistake be undone?** | Easily | With some effort, little harm done | Yes, but customers or the business feel it | No, or only at great cost |
| **How far does it reach?** | Fewer than 1,000 customers and less than $1M | More than 1,000 customers or $1M | More than 10,000 customers or $10M | More than 100,000 customers or $100M |

**Your answers**

| Question | Answer | Why (one sentence) |
|---|---|---|
| How much does it decide alone? | _[Low / Medium / High / Critical]_ | |
| What data does it use? | _[Low / Medium / High / Critical]_ | |
| Which rules apply? | _[Low / Medium / High / Critical]_ | |
| Can a mistake be undone? | _[Low / Medium / High / Critical]_ | |
| How far does it reach? | _[Low / Medium / High / Critical]_ | |
| **Worst answer** | _[Low / Medium / High / Critical]_ | |
| **Extra questions (language, pictures and sound, agents)** | _[Not needed / Low / Medium / High / Critical]_ | |

---

## Step 2: Exceptions That Only Go Up

Tick what applies. One tick in the first group makes the system **critical**. One tick in the second makes it **at least high**.

**Always critical**

- [ ] It decides or directly influences who gets credit or insurance and at what price, who gets a job, or who is stopped by checks for money laundering and sanctions
- [ ] It sends customers content that no person has read
- [ ] It sends personal data of customers to an outside language model, and one of these is missing: nothing is stored there, the right region, a signed data processing agreement, personal details removed or reduced first
- [ ] It is an agent that may change live systems, move money, contact customers or change who has access
- [ ] It recognises or sorts people by their body or voice, can imitate a real person or a voice, or works with medical images

**At least high**

- [ ] It is an agent that uses tools, even if it only reads, or several agents that work together
- [ ] It sends personal data of customers to an outside language model, with all four safeguards in place
- [ ] It makes other artificial pictures, sound or video
- [ ] It works with pictures that show personal data

The full list: https://github.com/sunilp/ai-governance-framework/blob/main/framework/risk-classification/genai-risk-matrix.md#tier-override-rules

---

## Step 3: The Level

**Level:** _[ Low / Medium / High / Critical ]_

| Level | Who Confirms the Level | Who Signs the Release | What It Needs |
|---|---|---|---|
| Low | Team lead | Team lead | Short documentation, a yearly self-check |
| Medium | Team lead | Team lead and business owner | Review by colleagues, automatic monitoring, a yearly review |
| High | Independent risk function | CAIO and head of the business unit | Validation by the independent risk function in reduced scope, weekly look at the numbers, review twice a year |
| Critical | Risk committee | Risk committee and CISO, plus the data protection officer if personal data is involved | Full validation by model risk management, which also confirms the level, daily monitoring, review every quarter, report to the board |

The approver may raise the level, with a written reason. Nobody may lower it.

Raised by the approver: _[ Yes / No ]_. If yes, why: _[Reason]_

---

## Sign-off

| Role | Name | Date |
|---|---|---|
| Prepared by (product owner, who leads the work until it goes live) | | |
| Level confirmed by (see the table above) | | |
| Business Owner | | |

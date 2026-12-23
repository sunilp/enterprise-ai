---
title: Protocol Landscape
description: The emerging protocol landscape for multi-agent systems, including MCP, A2A, and the role of trust and provenance protocols.
layout: standard
slug: protocol-landscape
discipline: design
order: 7
dek: How MCP for tools, A2A for agents and an identity layer compose into a multi-agent stack that is vendor-portable, auditable and interoperable, and in what order to adopt them.
summary:
  decide: Which protocols to standardize on for tool access, coordination and identity, and in what sequence, before proprietary integrations set the switching cost.
  cost: Point-to-point agent integrations become technical debt; proprietary orchestration makes the switching cost your whole multi-agent estate; identity is the costliest layer to retrofit.
  metric: Share of agents in production and pilot whose tool access, coordination and delegation run on standard protocols, with the delegation chain preserved as the audit trail.
---
# Protocol Landscape

Multi-agent systems without protocols are point-to-point integrations at scale. Every agent talks to every other agent in a custom, undocumented, unauditable way. That is not an architecture. That is technical debt accumulating at the speed of your development team.

Protocols give multi-agent systems the same thing HTTP gave the web: a shared language that lets independently built components compose without requiring prior coordination. Enterprises that adopt protocol standards early will have infrastructure that is vendor-portable, auditable, and interoperable. Those that build proprietary integration layers will rebuild everything when they change vendors.

---

## The Emerging Protocol Stack

Two open protocols have broad backing and neutral governance: MCP for tools and A2A for agents. A third part, who is acting and with whose authority, is not settled yet. AIP and LDP are two proposals for it, both by the author of this playbook. The layers are complementary, not competing.

### MCP: Model Context Protocol

Developed by Anthropic and donated in December 2025 to the Agentic AI Foundation, a directed fund under the Linux Foundation co-founded with Block and OpenAI, MCP defines how agents access tools and share context. It is the interface layer between an agent and the resources it needs: databases, APIs, file systems, code execution environments.

**What MCP handles:**
- Tool discovery and invocation
- Context sharing across tool calls
- Structured resource access with defined permissions
- Consistent interface regardless of underlying tool implementation

**Why it matters for enterprises:** Without a standard like MCP, every agent-to-tool integration is a custom implementation. MCP makes tools pluggable. You build a tool once with an MCP interface, and any MCP-compatible agent can use it. That is infrastructure leverage.

### A2A: Agent-to-Agent Protocol

Developed by Google and donated to the Linux Foundation in June 2025, where it runs as the Agent2Agent project with backing from AWS, Cisco, Microsoft, Salesforce, SAP and ServiceNow, A2A defines how agents communicate with each other, delegate tasks, and coordinate on multi-step workflows.

**What A2A handles:**
- Task delegation between agents
- Capability discovery (what can this agent do?)
- Status reporting and handoff
- Structured communication between heterogeneous agent systems

**Why it matters for enterprises:** Complex workflows involve multiple agents with specialized capabilities. A2A means your orchestration agent does not need to be built by the same team as your execution agents. It enables composition across independently developed systems, which is how large organizations actually build software.

### AIP: Agent Identity Protocol

AIP is written by the author of this playbook. It is an open proposal, not a standard.

[AIP](https://sunilprakash.com/aip/) addresses a question MCP and A2A intentionally leave open: when an agent calls a tool or hands a task to another agent, who is acting, with what authority, and how is that authority verified at the boundary. The protocol defines signed identity tokens for agents, cryptographically chained delegation, scoped attenuation as authority moves down the chain, and policy verification at hook boundaries in the runtime.

**What AIP handles:**
- Signed agent identity tokens with explicit issuer, subject, and scope
- Delegation chains that cryptographically bind each handoff to its predecessor
- Scoped attenuation, so a delegated agent cannot widen the authority it received
- Hook-level policy verification inside the agent runtime, before a tool call or task handoff executes
- A2A task verification middleware that validates the inbound identity and chain on every received task

**Why it matters for enterprises:** Regulators, internal audit, and risk functions all need to answer the same question: who authorized this action, and what was the chain of authority behind it. AIP makes that question answerable with cryptographic evidence rather than log archaeology. It also removes the need for bilateral pre-coordination between agent systems. Two agents from different teams, or different vendors, can establish trust through a verifiable chain rather than through a private contract negotiated in advance.

**How AIP composes with MCP and A2A:** The three protocols sit at different layers and are designed to compose, not compete. MCP defines the tool and resource interface. A2A defines the agent-to-agent task interface. AIP defines the identity and policy layer that runs underneath both. An agent issuing an MCP tool call carries an AIP identity that the runtime can verify before the call reaches the tool. An agent sending an A2A task attaches a delegation chain that the receiving agent's middleware verifies before accepting the work. Identity and policy are concerns AIP handles once, instead of being re-invented inside each protocol.

**Implementation maturity:** Reference implementations cover the three languages enterprise agent work lands in. Python (`agent-identity-protocol` and `aip-agents` on PyPI) and TypeScript (`@aip-sdk/*` on npm) are published; the Rust crates (`aip-core`, `aip-token`, `aip-mcp`) ship in the protocol repository. An OpenClaw plugin and a Claude Code plugin demonstrate the hook-level policy verification model inside real agent runtimes. A separate policy gateway (`aip-gateway`) acts as a drop-in MCP and A2A proxy that enforces YAML-defined policy, which is the pattern most useful for retrofitting existing deployments without changing application code.

**Standards path:** AIP is published as an individual Internet-Draft at the IETF (the `draft-prakash-aip-NN` series), with the specification developed in the open. An individual draft is a proposal by its author, and no working group has adopted it. The IETF working group on [workload identity](https://datatracker.ietf.org/group/wimse/about/) is developing its own draft for AI agents, so expect this layer to change. The open process matters for enterprise adoption because the identity and authorization layer for autonomous systems is the part of the stack least tolerable as a proprietary dependency. An identity protocol that one vendor controls is not a trust layer; it is a single point of failure.

### LDP: LLM Delegate Protocol

LDP is research by the author of this playbook. It is a design proposal with a reference implementation, not a standard.

LDP addresses the governance layer that MCP and A2A leave open: identity, authorization, and provenance in multi-agent systems. When Agent A delegates a task to Agent B, and Agent B calls a tool, the audit trail needs to answer: who authorized this action, under what conditions, and what is the chain of delegation that led here?

**What LDP handles:**
- Cryptographically verifiable delegation chains
- Agent identity and authorization scope
- Provenance tracking for actions taken by autonomous systems
- Governance-compatible audit trails

**Why it matters for enterprises:** Regulators do not accept "the agent did it" as an explanation. LDP makes the delegation chain auditable and verifiable. Regulated industries need such a chain, whichever protocol provides it.

:::insight
**LDP Research Background**

LDP is grounded in research on the provenance paradox in multi-agent systems: the challenge of maintaining meaningful human accountability when chains of agent delegation obscure who authorized what. See the preprints: arXiv:2603.08852 (protocol) and arXiv:2603.18043 (provenance paradox).
:::

---

## How the Protocols Compose

These protocols operate at different layers of the stack. They are designed to work together.

```mermaid
graph TD
    subgraph "Governance Layer"
        AIP["AIP<br/>Identity · Delegation · Policy Enforcement"]
        LDP["LDP<br/>Provenance · Authorization Research"]
    end

    subgraph "Coordination Layer"
        A2A["A2A<br/>Agent Communication · Task Delegation · Capability Discovery"]
    end

    subgraph "Resource Layer"
        MCP["MCP<br/>Tool Access · Context Sharing · Resource Management"]
    end

    subgraph "Infrastructure Layer"
        Tools["Tools, APIs, Databases, Services"]
    end

    Human["Human / Orchestrator"] --> AIP
    AIP --> A2A
    AIP -.-> LDP
    A2A --> Agent1["Specialized Agent"]
    A2A --> Agent2["Specialized Agent"]
    Agent1 --> MCP
    Agent2 --> MCP
    MCP --> Tools

    style AIP fill:#4a4a6a,color:#fff
    style LDP fill:#4a4a6a,color:#fff
    style A2A fill:#3a5a4a,color:#fff
    style MCP fill:#5a3a3a,color:#fff
    style Tools fill:#3a3a5a,color:#fff
```

**Reading the diagram:**

- A human or orchestrating system initiates a workflow. AIP attaches a signed identity and a scoped delegation to that initiation.
- A2A handles the coordination between agents: who does what, in what sequence, with what handoff conditions. Each handoff carries the AIP chain forward.
- MCP handles each agent's access to the tools and data it needs to execute. Each tool call carries the AIP identity that the runtime can verify at the hook boundary.
- LDP sits alongside AIP at the governance layer as a second research proposal, on provenance and authorization in multi-agent systems.
- Every layer is observable and auditable.

This composition gives you a multi-agent system where every action can be traced, every delegation is on record, and every tool call goes through a defined interface. The checks still have to run on every call. A protocol carries the proof, it does not enforce the limits.

---

## Why Protocol Choice Has Strategic Consequences

### Interoperability

Proprietary agent-to-agent communication locks you into a single vendor's ecosystem. When you need to swap a model provider, integrate an acquired company's agent infrastructure, or adopt a new specialized tool, proprietary protocols make every integration a bespoke project.

Standard protocols make your infrastructure composable by default.

### Vendor Independence

The AI vendor landscape is moving fast. The model that is best for your use case today may not be best in eighteen months. Organizations that build on standard protocols can swap components without rebuilding orchestration layers.

This is not theoretical. Organizations that built deeply proprietary RAG pipelines in 2023 are now rebuilding them to be model-agnostic.

### Audit Trails

In regulated environments, audit trails are non-negotiable. An identity layer that sits on open protocols makes the delegation chain part of the audit trail. Proprietary systems require custom audit infrastructure built on top of an opaque foundation.

:::warning
**The Proprietary Lock-In Risk**

Several major platform vendors are offering "managed agent orchestration" with proprietary communication protocols. The switching cost of these platforms is the entire multi-agent infrastructure you build on them. Evaluate carefully before committing.
:::

---

## The Integration Question

The practical question for most enterprises is not which protocol to adopt in isolation. It is how to introduce protocol-aware infrastructure into an existing technology estate.

One thing comes before any protocol: every agent gets its own identity and its own limits before it gets its first tool.

Most organizations will start with MCP because tool access is the immediate need. A2A becomes relevant when you have multiple agents coordinating on complex tasks. An identity layer, the part AIP and LDP propose, becomes non-negotiable when you need to answer regulators, auditors, or executives about who authorized an action taken by an autonomous system, and the audit trail needs to be cryptographically verifiable rather than reconstructed from logs.

The sequencing typically looks like this:

1. **MCP first:** Standardize tool access for your first agent deployments. Build your tool library against MCP interfaces from day one.
2. **A2A when coordinating:** As you build workflows that span multiple specialized agents, adopt A2A for coordination rather than building custom orchestration.
3. **Identity from the start for regulated workloads:** Identity, delegation, and policy enforcement are the parts of the stack that are most expensive to retrofit. Introduce signed identity and verifiable delegation chains before the first production agent ships, not after. A policy gateway in front of existing MCP and A2A endpoints is the lowest-friction starting point.

---

## What Enterprises Should Do Now

**Adopt standards early.** MCP and A2A are not speculative. They have production implementations, active development communities, and growing enterprise adoption. Early adoption means your infrastructure is forward-compatible. The identity layer is younger, so ask for what it must do, not for a brand.

**Audit your current agent builds for protocol alignment.** If you have agents in production or pilots underway, map what protocols they use for tool access, coordination, and governance. Identify where proprietary dependencies exist and assess the switching cost.

**Build protocol-aware infrastructure.** Your developer platforms, CI/CD pipelines, and monitoring infrastructure should be designed to work with these protocols natively, not as afterthoughts.

**Require protocol compliance in vendor evaluations.** When evaluating agent platforms, orchestration tools, or managed agent services, require MCP compatibility, A2A support, signed agent identity, and audit trails that preserve the delegation chain. Vendors who resist this are selling proprietary lock-in. The open AI Governance Framework has the [contract clauses for AI vendors](https://github.com/sunilp/ai-governance-framework/blob/main/framework/compliance/ai-procurement-clauses.md), including notice before a model changes and a way out.

**For your team:** [step 18 of the governance guide](https://agenticlab.sunilprakash.com/governance/18-agents-identity-and-bounded-authority/) on the Agentic Lab gives agents an identity and bounded authority.

The protocol layer is boring infrastructure work. It is also the foundation that determines whether your multi-agent architecture is maintainable, auditable, and vendor-portable five years from now.

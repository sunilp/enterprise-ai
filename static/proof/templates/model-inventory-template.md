# AI Model Inventory -- Template

**Organisation:** _[Organisation name]_
**Inventory owner:** _[Name, Role]_
**Last updated:** _[Date]_
**Next scheduled review:** _[Date]_

---

## Model Inventory

_Add one row per deployed or actively piloted AI model. Include both purchased/vendor models and internally developed models._

| Model ID | Model Name | Model Type | Vendor / Developer | Business Owner | Technical Owner | Use Case Description | Deployment Environment | Risk Level | Regulatory Exposure | Data Classification | Training Data Cutoff | Last Validation Date | Next Review Date | Status | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| _[ID]_ | | | | | | | | | | | | | | | |
| | | | | | | | | | | | | | | | |
| | | | | | | | | | | | | | | | |
| | | | | | | | | | | | | | | | |

---

## Field Definitions

Use these definitions to ensure consistent, comparable entries across the inventory.

**Model ID**
A unique identifier for the model entry. Use a structured format such as `AI-[YEAR]-[SEQUENCE]` (e.g., `AI-2026-001`). Do not reuse IDs if a model is decommissioned.

**Model Name**
The internal or vendor-assigned name of the model. If using a foundation model (e.g., GPT-4o, Claude 3.5), record the specific version in the Notes field.

**Model Type**
The primary category of the model. Common values: `Generative / LLM`, `Predictive / Classification`, `Predictive / Regression`, `Computer Vision`, `NLP / Text Analysis`, `Recommendation`, `Optimisation`, `Other`.

**Vendor / Developer**
The organisation that built or supplied the model. For internal builds, record `Internal`. For open-source models, record the originating project or lab.

**Business Owner**
The accountable business leader responsible for the outcomes produced by this model. This is not the technical owner -- it is the person who owns the business process the model operates within.

**Technical Owner**
The engineer, data scientist, or team responsible for model deployment, monitoring, and maintenance.

**Use Case Description**
One to two sentences describing what decision or process the model supports. Be specific: "Scores inbound loan applications for default risk" is better than "Credit risk model."

**Deployment Environment**
Where the model runs. Values: `Production`, `Staging`, `Pilot`, `Development`, `Decommissioned`.

**Risk Level**
`Low`, `Medium`, `High` or `Critical`. Take it from the Risk Classification Worksheet: the worst answer sets the level, and some uses are critical whatever the answers say.

**Regulatory Exposure**
List applicable regulations or frameworks. Examples: `EU AI Act (High-Risk)`, `SR 26-2`, `GDPR`, `FCA`, `HIPAA`, `None`. Record "None" explicitly rather than leaving blank.

**Data Classification**
The sensitivity classification of data the model processes. Align to your data classification policy. Common values: `Public`, `Internal`, `Confidential`, `Restricted`.

**Training Data Cutoff**
For models with a fixed training corpus, record the cutoff date (e.g., `2024-04`). For continuously updated or fine-tuned models, record `Rolling`. For vendor models where this information is unavailable, record `Unknown`.

**Last Validation Date**
The date the model was last formally validated against its performance thresholds. This includes both technical validation (accuracy, drift) and business validation (outcome quality). Leave blank if not yet validated.

**Next Review Date**
The scheduled date for the next formal review. Derive from the Review Cadence table below.

**Status**
Current operational state. Values: `Active`, `Pilot`, `Under Review`, `Suspended`, `Decommissioned`.

**Notes**
Any material information not captured in other fields. Examples: known limitations, pending audits, regulatory exemptions, version specifics.

---

## Review Cadence

_Set review frequency based on risk level. Adjust to fit your organisation's governance calendar, but do not go below it._

| Risk Level | Minimum Review Frequency | Trigger for Immediate Review |
|---|---|---|
| Critical | Every quarter | Any performance degradation, or a material incident |
| High | Twice a year | Performance degradation exceeding defined thresholds, or a material incident |
| Medium | Once a year | Change to the business process the model supports, or a material incident |
| Low | Once a year, as a self-check | Change in where or how it is used, or a material incident |

**At every level, check the risk level again at each review and as soon as one of these changes:** the model, the supplier, the instructions, the purpose, the data, the freedom to act, or the rules that apply.

_A "material incident" includes: model output causing customer harm, regulatory inquiry, significant accuracy degradation, or identification of bias affecting a protected characteristic._

---

## Inventory Change Log

_Record significant changes to the inventory itself -- not model-level changes, which belong in individual model records._

| Date | Changed by | Change description |
|---|---|---|
| | | |

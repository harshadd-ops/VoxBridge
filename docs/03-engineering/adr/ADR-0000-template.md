# ADR-0000: Markdown Architectural Decision Record (MADR) Template
> Project: VoxBridge · Owner: Architecture Board · Status: Accepted (Template) · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../../00-overview/PROJECT_BRIEF.md) · [ARCHITECTURE](../ARCHITECTURE.md)

---

## Status
`<Proposed | Accepted | Superseded by ADR-XXXX | Deprecated>` — `<YYYY-MM-DD>`

## Context & Problem Statement
Describe the technical, clinical, regulatory, or SDK constraint forcing an architectural decision in **VoxBridge** (`#BuildHybridAI 2026`). Cite specific Firebase AI Logic documentation rules (`Last updated 2026-11-18`), hardware limits (Chrome 139+ 22 GB disk gate, Android AICore 4,000-token / `<=256` output limit), or statutory requirements (India DPDP Act 2023, US HIPAA Safe Harbor, EU AI Act Art. 50).

## Decision Drivers
- **Driver 1:** Quantitative latency, cost, or privacy target (`KPI-xx`, `F-xx`).
- **Driver 2:** Official `#BuildHybridAI 2026` Stage 1 / Stage 2 judging criteria (`Tie-Breaker #1: Technological Implementation`).
- **Driver 3:** Operational resilience across offline hospital dead zones and evaluator hardware.

## Considered Options
1. **Option A:** Summary of first alternative.
2. **Option B:** Summary of second alternative.
3. **Option C (Chosen):** Summary of selected architecture.

## Decision Outcome
Chosen option: **Option C**, because `<concise justification linking back to decision drivers>`.

### Positive Consequences
- Bullet list of measurable improvements (`latencyMs`, `$0.00` local cost, `0B PII` egress, compile safety).

### Negative Consequences & Mitigations
- Bullet list of trade-offs and how VoxBridge mitigates them at runtime.

## Verification & Compliance Check
Exact unit test, Gradle task, or static check verifying this ADR remains enforced in CI (`ci-voxbridge.yml`).

# ADR-0002: Stateless Single-Turn Rolling State Compaction Instead of `startChat()`
> Project: VoxBridge · Owner: AI & Systems Architect · Status: Accepted · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../../00-overview/PROJECT_BRIEF.md) · [ARCHITECTURE](../ARCHITECTURE.md) · [ADR-0001](./ADR-0001-four-mode-firebase-ai-logic.md)

---

## Status
**Accepted** — `2026-11-27` (Implements `F-04`, Mitigates `R-02`)

## Context & Problem Statement
Official Firebase AI Logic documentation for both **Web (`firebase/ai`)** and **Android (`firebase-ai-ondevice`)** (`Last updated 2026-11-18`) explicitly documents a critical platform constraint:
> **Multi-turn chat (`startChat()`) is NOT supported by on-device models on Web or Android.** Calling `startChat()` on a model configured with `InferenceMode.PREFER_ON_DEVICE` forces **100% of calls to fall back to the cloud**, and calling `startChat()` with `InferenceMode.ONLY_ON_DEVICE` throws an immediate runtime exception.

Furthermore, Android AICore caps total on-device context at **4,000 tokens** (with `<=256` recommended output tokens), and academic research (`arXiv:2611.27216`) demonstrates that long uncompacted multi-turn histories degrade small 2B–4B edge model instruction adherence.

## Decision Drivers
- **True On-Device Execution:** Ensure multi-turn AAC conversations execute `ON_DEVICE` on both Android AICore and Desktop Chrome 139+ (`KPI-03 >= 86%` local offload).
- **Token Budget Discipline:** Stay strictly inside Android AICore's 4,000-token input window and `<=180` output token budget.

## Considered Options
1. **Option A:** Use `model.startChat()` and accept cloud fallback. *(Rejected: Defeats on-device hybrid inference completely on Web and Android.)*
2. **Option B:** Send no conversation history (stateless zero-context prompts). *(Rejected: Loses conversational continuity across consecutive turns.)*
3. **Option C (Chosen):** Ban `startChat()` across the repository and implement a **Stateless Single-Turn Rolling State Compactor (`RollingStateCompactor`, `<=150 tokens`)** passed into single-turn `model.generateContent()`.

## Decision Outcome
Chosen option: **Option C — Stateless Single-Turn Rolling State Compaction (`F-04`)**.
Before every `generateContent()` call on `M-02` or `M-03`, `RollingStateCompactor` constructs a deterministic, bounded JSON object (`<= 150 tokens` / `<= 600 characters`) containing:
- `recentUtterances`: Ring buffer of the last 3 spoken phrases (`max 80 chars` each)
- `facialTone`: Resolved enum from `ClinicalContextHelper.resolveFacialTone()` (`WARM_HAPPY`, `NEUTRAL_CALM`, `URGENT_DISTRESS`)
- `urgencyLevel`: Resolved enum from `ClinicalContextHelper.detectUrgencyLevel()` (`LOW`, `MEDIUM`, `CRITICAL`)
- `timeOfDay` & `coarsePlace`: Situational anchor (`MORNING`, `"Apollo Pharmacy"`)

### Positive Consequences
- Multi-turn conversations execute **100% on-device** (`inferenceSource == "ON_DEVICE"`) in `<140ms` p50 on both Android and Chrome 139+.
- Eliminates unbounded context-window growth and prevents AICore thermal/memory throttling.

### Negative Consequences & Mitigations
- Very old turns (>3 turns ago) drop out of the immediate 150-token window → Mitigated by persisting all `UtteranceEvent` (`E-02`) and `LexiconEntry` (`E-05`) records in **Cloud Firestore Offline Persistence**, where the SLP Chrome 139+ Workbench uses its larger **9,216-token** local window to analyze longitudinal history (`F-08`).

## Verification & Compliance Check
Enforced via CI grep check (`0` occurrences of `startChat` in `VoxBridge/app/src/` and `VoxBridge/web/src/`) and unit tests in `FirebaseHybridAIManagerTest.kt` and `rollingStateCompactor.test.ts`.

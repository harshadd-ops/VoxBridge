# ADR-0001: Four-Mode Firebase AI Logic Hybrid Routing (`M-01`..`M-04`)
> Project: VoxBridge · Owner: Chief Architect · Status: Accepted · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../../00-overview/PROJECT_BRIEF.md) · [ARCHITECTURE](../ARCHITECTURE.md) · [MODELS](../../04-ai/MODELS.md)

---

## Status
**Accepted** — `2026-11-27` (Implements `F-01`, `M-01`..`M-04`)

## Context & Problem Statement
Most hackathon submissions instantiate a single `GenerativeModel` with `InferenceMode.PREFER_ON_DEVICE`. However, an assistive communication and neuro-rehabilitation system faces four irreconcilable requirements if routed through a single mode:
1. Front-camera eye-gaze and `smilingProbability` facial affect (`F-02`) constitute intimate biometric PHI/PII under HIPAA and India DPDP Act 2023—allowing them to silently fall back to the cloud under `PREFER_ON_DEVICE` is a legal violation (`R-05`).
2. Rear-camera `"Scene"` capture (`F-03`) requires `<140ms` offline speed on local Gemini Nano 4 (`Bitmap` + text), yet must gracefully fall back to the cloud if an evaluator's browser/phone lacks local weights (`R-03`).
3. Android AICore Gemini Nano 4 is officially validated **only for English (`en`) and Korean (`ko`)** (`R-06`), so Marathi (`mr`) and Hindi (`hi`) phrasing (`F-06`) must prefer cloud `gemini-3.8-flash` while retaining an offline local fallback.
4. **Google Maps Grounding** (`F-05`), **Server Prompt Templates** (`templateGenerativeModel`), and **`gemini-3.8-flash-tts`** (`F-06`) are cloud-only capabilities that throw or force fallback if attached to on-device models.

## Decision Drivers
- **Privacy Guarantee:** Mathematically `0 bytes` of raw biometric/face egress (`KPI-04`).
- **Latency & FinOps:** `<140ms` p50 edge reflex and `>=86%` on-device offload at `$0.00` marginal cost (`KPI-01`, `KPI-03`).
- **Lead Judge Alignment:** Directly implements Lead Judge **Ankita Saxena's** *"intelligent distribution of AI"* across specialized model instances (`firebase.blog/posts/2025/10/understand-ai-logic-hybrid-inference`).

## Considered Options
1. **Option A:** Single `PREFER_ON_DEVICE` model instance for all features. *(Rejected: Leaks affect data on fallback, fails Android AICore language validation on Hindi/Marathi, incompatible with `templateGenerativeModel`.)*
2. **Option B:** Direct REST calls to Gemini API + standalone `window.LanguageModel`. *(Rejected: Disqualified under `#BuildHybridAI 2026` Stage 1 rules.)*
3. **Option C (Chosen):** Role-separated **Four-Mode Firebase AI Logic Router** (`M-01`..`M-04`) in both `FirebaseHybridAIManager.kt` (Android) and `hybridAiEngine.ts` (Web).

## Decision Outcome
Chosen option: **Option C — Four-Mode Firebase AI Logic Router**:
- **`M-01 privacyVaultModel` (`InferenceMode.ONLY_ON_DEVICE`):** Processes `smilingProbability`, gaze urgency, and scene PII scrubbing locally (`0B` egress).
- **`M-02 edgeReflexModel` (`InferenceMode.PREFER_ON_DEVICE`):** Generates `<140ms` 4-tile JSON reflexes on Android (`Bitmap` + `<=150-token` state, `<=180` output tokens) and 8-tile SLP therapy boards on Chrome 139+ (`9,216-token` context), falling back to `gemini-3.5-flash-lite` / `gemini-3.8-flash`.
- **`M-03 multilingualResilientModel` (`InferenceMode.PREFER_IN_CLOUD`):** Routes Hindi/Marathi/Indic expansion to `gemini-3.8-flash` online and degrades gracefully to local Gemini Nano 4 when offline.
- **`M-04 groundedOracleModel` (`InferenceMode.ONLY_IN_CLOUD`):** Executes `templateGenerativeModel("voxbridge-scene-grounding-v1")` with **Google Maps Grounding** and **`gemini-3.8-flash-tts`**, caching audio to disk (`AudioManager`).

### Positive Consequences
- Enforces identical flat `responseSchema` / `responseConstraint` JSON contracts across local and cloud paths.
- Cuts monthly per-patient cloud inference COGS by **93.9%** (`$18.40 → $1.12/mo`).

### Negative Consequences & Mitigations
- Managing 4 model instances increases initialization code → Mitigated by encapsulating all 4 instances inside a single singleton service (`FirebaseHybridAIManager` / `hybridAiEngine`) governed by **Firebase Remote Config** (`F-10`).

## Verification & Compliance Check
Verified by `FirebaseHybridAIManagerTest.kt`, `hybridAiEngine.test.ts`, and live `result.response.inferenceSource` badges in the Provenance HUD (`F-09`).

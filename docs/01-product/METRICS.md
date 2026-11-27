# Product Metrics, FinOps Telemetry & Analytics Taxonomy — VoxBridge
> Project: VoxBridge · Owner: Product Analytics & FinOps Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [VISION](../00-overview/VISION.md) · [PRD](./PRD.md) · [OBSERVABILITY](../05-ops/OBSERVABILITY.md) · [COST](../05-ops/COST.md)

---

## 1. North-Star Metric & Input Metrics Tree

```mermaid
flowchart TD
    NSM["North-Star Metric:\nTime-to-Contextual-Utterance (TTCU) < 1,200ms\n(Baseline: 8,500ms–14,000ms on legacy AAC grids)"]
    I1["Input 1: Edge Reflex Latency (M-02)\np50 < 140ms · p95 < 240ms"] --> NSM
    I2["Input 2: Tile Hit Rate in Top-4\n>= 78% of scenes solved in 1 tap/dwell"] --> NSM
    I3["Input 3: On-Device Offload Ratio\n>= 86% of calls run ON_DEVICE ($0.00)"] --> NSM
    I4["Input 4: Offline Audio Cache Hit Rate\n>= 70% of repeat TTS phrases served from disk (<15ms)"] --> NSM
```

---

## 2. AARRR Pirate Funnel Metrics (Patient + Clinician Viral Loop)

| Funnel Stage | Primary Metric | Target (MVP / Pilot) | Measurement Mechanism |
|---|---|---|---|
| **Acquisition** | **Clinician-Led Patient Invites (`k-factor`)** | `k >= 1.8` (1 SLP invites ~12 patients + 12 family caregivers via `roomCode`) | Count of unique `E-01 RoomSession` codes generated and paired across Chrome 139+ and Android. |
| **Activation** | **First `<140ms` Scene-to-Speech Utterance (`TTFV`)** | `< 45 seconds` from app open (zero signup friction via Anonymous Auth) | Time from `session_started` to first `utterance_spoken` (`E-02`). |
| **Retention** | **D7 / D30 Daily Communicator Retention** | `D7 >= 68%` · `D30 >= 54%` (daily assistive utility) | Daily active `roomCode` sessions logging `>= 5` `UtteranceEvent` documents (`E-02`). |
| **Referral** | **Caregiver Yes/No Loop Adoption** | `>= 65%` of paired rooms exchange `>= 3` `CaregiverPrompt` (`E-03`) messages/day | Ratio of rooms with answered `E-03` prompts to total active rooms. |
| **Revenue** | **SLP Chrome Workbench Seat Conversion** | `18%` free-to-paid SLP conversion at ₹3,999/mo ($49/mo) while COGS stays `< ₹95/patient/mo` | Active clinician seats managing `>= 3` patient rooms on Chrome 139+. |

---

## 3. Clinical & Social Impact Metrics

1. **Conversational Velocity Lift (WPM Equivalent):** Increases effective contextual communication speed from **8–12 WPM** (folder navigation) to **42–55 WPM equivalent** (1-dwell/tap full contextual sentence selection).
2. **Caregiver Response Time Reduction:** Cuts remote caregiver safety-check latency (`"Are you in pain?"` / `"Did you take your medicine?"`) from **minutes/hours** (missed phone calls) to **`< 2.5 seconds` median** via the live `YesNoOverlay` loop (`F-07`).
3. **SLP Preparation Time Saved:** Reduces custom 8-tile therapy board creation time from **45 minutes** (manual symbol layout) to **`< 10 seconds`** using Chrome 139+'s 9,216-token on-device Gemini Nano 4 (`F-08`).
4. **Hardware Cost Democratization:** Saves families **₹20,000 to ₹12,50,000 ($249–$15,000)** per communicator by running on existing Android phones and Chromebooks.

---

## 4. Solving the Firebase Console Blind Spot: Analytics & Telemetry Event Taxonomy (`E-06`)

> [!IMPORTANT]
> **Why Custom Firestore Telemetry (`E-06`) Is Essential:** Official Firebase AI Logic documentation (`Last updated 2026-11-18`) warns that *"AI monitoring in the Firebase console only tracks cloud calls—it has no visibility into on-device inference."* VoxBridge bridges this gap by writing structured `HybridTelemetryEvent` (`E-06`) documents to `rooms/{roomCode}/hybridTelemetry/{eventId}` and rendering them live in the **Hybrid Provenance & FinOps HUD (`F-09`)**.

| Event Name | Firestore Collection | Key Properties Logged (PII-Free) | Trigger Condition |
|---|---|---|---|
| `hybrid_inference_completed` | `rooms/{roomCode}/hybridTelemetry` (`E-06`) | `eventId`, `platform` (`ANDROID`\|`WEB_CHROME`), `modelId` (`M-01`..`M-04`), `inferenceMode`, `inferenceSource` (`ON_DEVICE`\|`IN_CLOUD`), `latencyMs`, `inputTokensEst`, `outputTokensEst`, `costSavedUsd`, `rawPiiEgressBytes` (`0`), `fallbackReason`, `thermalTier` | Fired immediately after every `generateContent()` call across all 4 models (`F-01`, `F-09`). |
| `scene_capture_reflex` | `rooms/{roomCode}/hybridTelemetry` (`E-06`) | `bitmapWidth`, `bitmapHeight`, `lensSwitchMs`, `inferenceLatencyMs`, `inferenceSource`, `confidenceScore`, `lowLightTriggered` | Fired when user taps `"Scene"` (`F-03`) on Android or selects a Sample Scene on Web (`F-08`). |
| `utterance_spoken` | `rooms/{roomCode}/utterances` (`E-02`) | `utteranceId`, `language` (`en`\|`hi`\|`mr`), `tone`, `urgencyLevel`, `inferenceSource`, `latencyMs`, `audioCacheHit` (`boolean`), `placeContext` | Fired when a user gazes/taps a tile to speak aloud (`F-02`, `F-03`, `F-06`). |
| `caregiver_prompt_dispatched` | `rooms/{roomCode}/caregiverPrompts` (`E-03`) | `promptId`, `senderRole` (`CAREGIVER`\|`SLP`), `status` (`PENDING`), `createdAt` | Fired when caregiver clicks `"Send Yes/No Prompt"` on Chrome 139+ Workbench (`F-08`). |
| `caregiver_prompt_answered` | `rooms/{roomCode}/caregiverPrompts` (`E-03`) | `promptId`, `status` (`ANSWERED`), `response` (`YES`\|`NO`), `responseLatencyMs`, `answeredAt` | Fired when `YesNoController.accept()` completes on Android (`F-07`). |
| `therapy_board_published` | `rooms/{roomCode}/therapyBoards` (`E-04`) | `boardId`, `scenarioTag`, `tileCount` (`8`), `generatedBySource` (`ON_DEVICE`\|`IN_CLOUD`), `generationLatencyMs`, `contextTokensUsed` | Fired when SLP generates and pushes a board from Chrome 139+ to Android `QuickChatManager` (`F-08`). |
| `typing_trial_completed` | `rooms/{roomCode}/typingTrials` (`E-05`) | `trialId`, `wpm`, `dwellMs`, `errorCount`, `completedAt` | Fired when `UserDataManager` logs a completed gaze/tap typing benchmark on Android (`F-07`). |

---

## 5. Live Dashboards Built Into the Product (`F-08`, `F-09`)

1. **Communicator Top Provenance Pill (Android & Web):** Real-time badge displaying `🟢 ON_DEVICE · Gemini Nano 4 · 118ms · $0.00 · 0B PII` or `🔵 IN_CLOUD · Gemini 3.8 Flash + Maps + TTS · 410ms`.
2. **Chrome 139+ FinOps & Telemetry Ledger Panel (`VoxBridge/web/`):** Displays live session and cumulative metrics synced from `rooms/{roomCode}/hybridTelemetry`:
   - **On-Device Offload %** (`ON_DEVICE` calls / total AI calls)
   - **Median Latency Comparison** (`118ms` On-Device vs `640ms` Cloud)
   - **Estimated Cloud Cost Saved ($ USD / ₹ INR)** (`$0.00` local execution + TTS disk cache hits)
   - **Zero-Egress Privacy Audit Counter** (`0 Bytes Raw Camera/Face PII Transmitted`).

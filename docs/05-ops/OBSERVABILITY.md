# Observability, Hybrid AI Telemetry & Audit Logging (`OBSERVABILITY.md`)
> Project: VoxBridge · Owner: SRE & FinOps Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [MODELS](../04-ai/MODELS.md) · [COST](./COST.md) · [RUNBOOK](./RUNBOOK.md)

## 1. Solving the Firebase Console AI Monitoring Blind Spot (`F-09`)

> [!IMPORTANT]
> **Official Documentation Finding:** The official Firebase AI Logic documentation for Web, Android, and iOS warns: *"AI monitoring in the Firebase console only tracks cloud calls—it has no visibility into on-device inference."*

To give clinicians, SREs, and `#BuildHybridAI 2026` judges complete real-time visibility into both `ON_DEVICE` and `IN_CLOUD` execution, `VoxBridge` implements a **Live Hybrid Provenance & FinOps Telemetry HUD (`F-09`)** backed by the `E-06 HybridTelemetryEvent` (`rooms/{roomCode}/hybridTelemetry`) collection in Cloud Firestore.

```mermaid
sequenceDiagram
    participant UI as Android / Chrome 139+ UI
    participant Router as F-01: FirebaseHybridAIManager
    participant SDK as Firebase AI Logic SDK
    participant HUD as F-09: Live Provenance HUD
    participant FS as E-06: Firestore hybridTelemetry

    UI->>Router: generateSceneTiles(bitmap, compactedState)
    Router->>SDK: model.generateContent(...)
    SDK-->>Router: GenerateContentResponse (inferenceSource = ON_DEVICE | IN_CLOUD)
    Router->>HUD: Render Badge ("🟢 ON_DEVICE · 118ms · $0.00 · 0B PII")
    Router->>FS: Log E-06 HybridTelemetryEvent (PII-Redacted)
```

---

## 2. Structured PII-Redacted Telemetry Schema (`E-06 HybridTelemetryEvent`)

Every call through `M-01`, `M-02`, `M-03`, or `M-04` emits a structured, zero-PII telemetry event:

```json
{
  "eventId": "tel_20261127_015512_9f3a",
  "roomCode": "VX92K4",
  "timestamp": "2026-11-27T01:55:12.410Z",
  "platform": "ANDROID_AICORE",
  "featureId": "F-03",
  "modelId": "M-02",
  "configuredMode": "PREFER_ON_DEVICE",
  "inferenceSource": "ON_DEVICE",
  "engineIdentifier": "gemini-nano-4-aicore-e4b",
  "latencyMs": 118,
  "inputTokensEstimated": 142,
  "outputTokensEstimated": 96,
  "estimatedCostUsd": 0.0,
  "estimatedCloudSavingsUsd": 0.00018,
  "piiBytesEgressed": 0,
  "fallbackReason": null,
  "confidenceScore": 0.94,
  "performanceTier": "FULL"
}
```

### Mandatory PII Redaction Rules in Logs
- **Never logged:** Raw spoken utterance strings (`spokenText`), camera `Bitmap`/base64 payloads, exact GPS coordinates, or caregiver free-text questions.
- **Logged safely:** Feature ID (`F-01`..`F-10`), Model ID (`M-01`..`M-04`), `inferenceSource` (`ON_DEVICE` vs `IN_CLOUD`), latency (`ms`), token counts, `performanceTier` (`FULL` / `DEGRADED`), and enumerated fallback reason (`MODEL_DOWNLOADING`, `CHROME_FLAG_DISABLED`, `CONFIDENCE_BELOW_TAU`, `MULTILINGUAL_TTS_REQUIRED`, `AICORE_BUSY`).

---

## 3. SLIs, SLOs & Alert Thresholds

| Service Level Indicator (SLI) | Target SLO | Warning Threshold | Critical Alert Threshold | Automated Action |
|---|---|---|---|---|
| **On-Device Reflex Latency (`M-02` `ON_DEVICE`)** | p50 `<= 125ms` · p95 `<= 140ms` | p95 `> 160ms` | p95 `> 220ms` | `SensorHealthController` switches `PerformanceTier` to `DEGRADED` and trims prompt context to `<= 80 tokens`. |
| **Cloud Escalation Latency (`M-03` / `M-04`)** | p50 `<= 550ms` · p95 `<= 950ms` | p95 `> 1,200ms` | p95 `> 2,000ms` | Serve cached TTS audio / local `M-02` tiles immediately while cloud finishes asynchronously. |
| **Structured JSON Parse Success Rate** | `>= 99.5%` | `< 99.0%` | `< 95.0%` | Immediate fallback to deterministic `QuickChatManager` tiles + alert logged in `E-06`. |
| **Fleet On-Device Offload Ratio (`ON_DEVICE / Total`)** | `>= 80.0%` | `< 70.0%` | `< 50.0%` | Inspect `fallbackReason` distribution in Workbench FinOps panel. |
| **App Check Verification Success Rate (`F-10`)** | `>= 99.9%` | Any `403 PERMISSION_DENIED` spike `> 1%` | `> 5%` `403` errors | Trigger Runbook `RB-01` (verify App Check token / reCAPTCHA Enterprise domain). |

---

## 4. CERT-In 180-Day Security Log Retention & NTP Synchronization

In compliance with the ** Indian Computer Emergency Response Team (CERT-In) Directions of April 28, 2022**:
1. **180-Day Rolling Audit Trail:** All security-relevant metadata (`E-06 HybridTelemetryEvent`, App Check verification failures, and room session lifecycle events) are retained for **180 days** in Cloud Firestore (`asia-south1` region in production) with zero raw PII.
2. **NTP Clock Synchronization:** Both Google Cloud Firestore (`FieldValue.serverTimestamp()`) and Android/Chrome client timestamps are synchronized against Google Public NTP (`time.google.com`) so cross-device sequence correlation (`Android Pocket Communicator <-> Chrome 139+ Workbench`) is accurate to within `<10ms`.

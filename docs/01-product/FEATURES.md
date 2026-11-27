# Feature Matrix & Remote Config Flags — VoxBridge
> Project: VoxBridge · Owner: Product & Engineering Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [PRD](./PRD.md) · [USER_STORIES](./USER_STORIES.md) · [ARCHITECTURE](../03-engineering/ARCHITECTURE.md)

---

## 1. Canonical Feature Matrix (`F-01`..`F-10`)

| ID | Feature Name | Target Persona(s) | MoSCoW | MVP (Hackathon) | v1 (Production) | Dependencies | Owner |
|---|---|---|---|---|---|---|---|
| **`F-01`** | **4-Mode Firebase AI Logic Hybrid Router** (`ONLY_ON_DEVICE`, `PREFER_ON_DEVICE`, `PREFER_IN_CLOUD`, `ONLY_IN_CLOUD`) | `P-01`, `P-03`, `P-04` | **Must** | Yes (`M-01`..`M-04` on Android & Web) | Yes (+ iOS `HybridModel`) | `firebase-ai:18.2.0`, `firebase-ai-ondevice:16.0.0-beta08`, `firebase/ai` `v12.5.0+` | AI / Full-Stack |
| **`F-02`** | **Front-Camera Eye-Gaze Dwell & `smilingProbability` Tone Context** (`ONLY_ON_DEVICE` Privacy Vault, `0B PII` egress) | `P-01`, `P-04` | **Must** | Yes (`GoogleFaceDetector` + `ClinicalContextHelper.kt`) | Yes (+ multi-blendshape affect) | MediaPipe `0.10.14`, ML Kit Face Detection `16.1.5`, `M-01` | Android / AI |
| **`F-03`** | **Explicit Rear-Camera `"Scene"` Single-Bitmap Capture → `<140ms` On-Device 4-Tile JSON Reflex** (`PREFER_ON_DEVICE`) | `P-01`, `P-04` | **Must** | Yes (`LENS_FACING_BACK` 1-Bitmap snap → `M-02` → restore front gaze) | Yes (+ wearable camera relay) | CameraX `1.1.0`, `M-02`, `LowLightPolicy.kt` | Android / AI |
| **`F-04`** | **Stateless Single-Turn Rolling State Compactor** (`<=150 tokens`, no `startChat()`) | `P-01`, `P-03` | **Must** | Yes (JSON state compactor across Android & Web) | Yes (+ local vector episodic memory) | `F-01`, `E-02` | AI / Engineering |
| **`F-05`** | **Cloud Geospatial Enrichment** (`ONLY_IN_CLOUD` + Google Maps Grounding via Server Prompt Templates) | `P-01`, `P-02` | **Must** | Yes (`M-04` + `templateGenerativeModel` + Maps Grounding) | Yes (+ indoor hospital BLE beacons) | `play-services-location:21.3.0`, `M-04` | AI / Backend |
| **`F-06`** | **Language-Aware Multilingual & Expressive Voice Synthesis** (`PREFER_IN_CLOUD` + `gemini-3.8-flash-tts` + local `AudioManager` file cache) | `P-01`, `P-04` | **Must** | Yes (`en`, `hi`, `mr` + disk audio cache in `tts_cache/`) | Yes (22 Eighth Schedule languages + Bhashini) | `M-03`, `M-04`, `AudioManager.java` | AI / Android |
| **`F-07`** | **Cross-Platform Firestore Offline Sync** (`utterances`, `caregiverPrompts` ↔ `YesNoController`, `therapyBoards` → `QuickChatManager`, `lexicon`, `typingTrials`, `hybridTelemetry`) | `P-01`, `P-02`, `P-03`, `P-04` | **Must** | Yes (`rooms/{roomCode}` with `PersistentCacheSettings` & `persistentLocalCache`) | Yes (+ FHIR R4 `Communication` sync) | `firebase-firestore`, `E-01`..`E-06` | Full-Stack |
| **`F-08`** | **Chrome 139+ SLP & Caregiver Workbench** (`firebase/ai` v12.5.0+, 9,216-token on-device therapy board generator, user-gesture `initializeDeviceModel()`, live Caregiver Yes/No loop) | `P-02`, `P-03` | **Must** | Yes (`VoxBridge/web/` on Firebase Hosting + 4 sample scenes + Replay Bar) | Yes (+ clinic multi-patient roster & CPT billing export) | React 19, Vite, Tailwind v4, `F-01`, `F-07` | Web / Design |
| **`F-09`** | **Live Hybrid Provenance & FinOps Telemetry HUD** (`result.response.inferenceSource`, `ms`, `$0.00`, `0B PII`) | `P-02`, `P-03`, Judges | **Must** | Yes (Top HUD + per-tile badge + Firestore `E-06` ledger) | Yes (+ org-level FinOps & carbon dashboard) | `F-01`, `E-06` | Full-Stack / Ops |
| **`F-10`** | **Firebase App Check & Remote Config Control Plane** (`PlayIntegrity` / `Debug` split + Web `ReCaptchaEnterpriseProvider` + `useLimitedUseAppCheckTokens: true` + `gemini-3.8-flash`) | All Personas & SRE | **Must** | Yes (`AppCheckInstaller.kt` split + Web App Check + Remote Config) | Yes (+ automated spend-cap webhook alerts) | `firebase-appcheck`, `firebase-config` | Security / Ops |

---

## 2. Pre-Existing Vakyam Baseline vs. New `#BuildHybridAI 2026` VoxBridge Additions

To satisfy **Official Rules §6 & Stage 1 Transparency Requirements**, we maintain a clear architectural separation between our pre-existing open-source `Vakyam` eye-gaze communication base and our newly engineered `#BuildHybridAI 2026` `VoxBridge` modules:

| Subsystem | Pre-Existing `Vakyam` Baseline (Retained) | New `#BuildHybridAI 2026` `VoxBridge` Additions (Built for Hackathon) |
|---|---|---|
| **Eye-Gaze & Face Tracking** | MediaPipe Face Landmarker eye-gaze cursor, `GoogleFaceDetector.java` bounding-box detection, `YesNoOverlay` UI widget, `QuickChatManager` static grid, `LowLightPolicy.kt`. | Exposed `GoogleFaceDetector.getSmilingProbability()`, built `ClinicalContextHelper.kt` (`resolveFacialTone`, `detectUrgencyLevel`), added explicit rear-camera `"Scene"` `Bitmap` capture (`F-03`), fixed `MainActivity` mode guard via `handleRemoteCaregiverPrompt()`, and wired `YesNoController.accept()` Firestore callback (`F-07`). |
| **AI Inference Layer** | Legacy cloud-only `GeminiManager` / `GemmaManager` and Bolna/OpenAI/Sarvam voice calling (all Bolna/OpenAI/Sarvam code **completely removed**). | Built 4-mode `FirebaseHybridAIManager.kt` (`M-01`..`M-04` using `firebase-ai:18.2.0` + `firebase-ai-ondevice:16.0.0-beta08`), `RollingStateCompactor` (`<=150 tokens`, zero `startChat()`), Google Maps Grounding (`F-05`), `gemini-3.8-flash-tts` synthesis with `AudioManager` disk cache (`F-06`), and `SensorHealthController` thermal forwarding. |
| **Cross-Platform Sync & Web Workbench** | None (single-device Android only). | Built `FirestoreSyncRepository.kt` (`E-01`..`E-06`) and the complete **Chrome 139+ SLP & Caregiver Workbench (`VoxBridge/web/`)** using `firebase/ai` (`v12.5.0+`), 9,216-token local therapy board builder, live Caregiver Yes/No loop, and Firebase Hosting deployment (`F-07`, `F-08`). |
| **Security, Config & Observability** | None. | Built debug/release split `AppCheckInstaller.kt`, Web `ReCaptchaEnterpriseProvider` (`useLimitedUseAppCheckTokens: true`), Firebase Remote Config (`gemini-3.8-flash`), and the **Live Hybrid Provenance & FinOps HUD** (`F-09`, `F-10`). |

---

## 3. Firebase Remote Config Feature Flags & Dynamic Parameters (`F-10`)

Both `UserDataManager.java` (Android) and `remoteConfig.ts` (Web) initialize **Firebase Remote Config** with the following canonical keys and safe in-app defaults:

| Remote Config Key | Type | Default Value | Purpose & Operational Impact |
|---|---|---|---|
| `active_cloud_model` | `String` | `"gemini-3.8-flash"` | Primary cloud model for `M-02` fallback, `M-03`, and `M-04`. Immune to the Dec 1, 2026 legacy 2.5 retirement (`R-01`). |
| `fallback_cloud_model` | `String` | `"gemini-3.5-flash-lite"` | Ultra-fast, low-cost fallback model used when `SensorHealthController` reports `DEGRADED` or Free Tier RPM is constrained. |
| `reasoning_cloud_model` | `String` | `"gemini-4-hydrogen"` | Frontier reasoning model for complex clinical SLP board synthesis when escalated to cloud (`M-04`). |
| `tts_cloud_model` | `String` | `"gemini-3.8-flash-tts"` | Expressive neural speech synthesis model for Hindi, Marathi, and multilingual voice generation (`F-06`). |
| `confidence_threshold` | `Double` | `0.78` | Minimum `confidenceScore` (`0.0–1.0`) required from local Gemini Nano 4 (`M-02`) before suggesting optional cloud enrichment. |
| `force_on_device_only` | `Boolean` | `false` | Emergency FinOps circuit breaker: when flipped to `true`, blocks all non-essential cloud escalations to guarantee `$0.00` spend. |
| `max_rolling_state_tokens` | `Long` | `150` | Maximum token budget enforced by `RollingStateCompactor` (`F-04`) for single-turn `generateContent()` calls. |
| `enable_maps_grounding` | `Boolean` | `true` | Toggles Google Maps Grounding on `M-04` (`F-05`). |

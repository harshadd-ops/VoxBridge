# External Integrations & Platform Services — VoxBridge
> Project: VoxBridge · Owner: Integrations & Platform Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [TECH_STACK](./TECH_STACK.md) · [API_SPEC](./API_SPEC.md) · [SECURITY_ARCHITECTURE](../06-security-compliance/SECURITY_ARCHITECTURE.md)

---

## 1. Integration Summary Matrix

| Integration ID | External System / SDK | Purpose in VoxBridge | Auth & Security Mechanism | Cost Tier (MVP / Production) |
|---|---|---|---|---|
| **`INT-01`** | **Firebase AI Logic (`GoogleAIBackend`)** | Unified client SDK for 4-mode hybrid routing (`M-01`..`M-04`) across Android and Chrome 139+ (`F-01`). | Firebase App Check (`useLimitedUseAppCheckTokens: true`) + Firebase Project API Config. | **$0.00** (Gemini Developer API Free Tier, 15 RPM cloud; $0.00 unlimited on-device). |
| **`INT-02`** | **Android AICore & ML Kit GenAI (`firebase-ai-ondevice`)** | OS-managed on-device **Gemini Nano 4** (`PREVIEW` E4B / `PREVIEW_FAST` E2B) for single-`Bitmap` `<140ms` scene reflex (`F-03`). | OS-level Android AICore binder service (`minSdk 26`). | **$0.00** (0 MB APK bloat; runs on user NPU). |
| **`INT-03`** | **Chrome 139+ Built-in AI (`window.LanguageModel`)** | Browser-native on-device **Gemini Nano 4** (`9,216-token` context, inline `JPEG/PNG`, `responseConstraint`) for SLP Workbench (`F-08`). | Transient user-gesture activation (`initializeDeviceModel()`). | **$0.00** (Runs on clinician/caregiver desktop GPU/CPU). |
| **`INT-04`** | **Google Maps Grounding (via Firebase AI Logic)** | Grounds `M-04` (`ONLY_IN_CLOUD`) utterances in 250M+ real-world venues (pharmacies, hospitals, transit stations, `F-05`). | Server Prompt Template (`voxbridge-scene-grounding-v1`) + App Check. | Included in Gemini Developer API Free Tier (`GoogleAIBackend`). |
| **`INT-05`** | **Gemini Text-to-Speech (`gemini-3.8-flash-tts`)** | Generates warm, emotionally calibrated multilingual speech (`hi`, `mr`, `en`, `ta`) cached to local disk (`F-06`). | App Check + SHA-256 local `AudioManager` file cache. | Free Tier + ~70% cache hit reduction. |
| **`INT-06`** | **Cloud Firestore (Offline Persistence)** | Real-time cross-platform sync (`rooms/{roomCode}`, `E-01`..`E-06`) between Android and Chrome 139+ (`F-07`). | Firebase Anonymous Auth + `firestore.rules` + App Check. | Firebase Spark Free Tier (50k reads/day, 20k writes/day, 1 GiB storage). |
| **`INT-07`** | **Firebase App Check & Remote Config** | Mandatory client attestation (Nov 2, 2026 rule) & dynamic cloud model string management (`gemini-3.8-flash`, `F-10`). | `PlayIntegrity` / `Debug` split (Android) + `ReCaptchaEnterpriseProvider` (Web). | **$0.00** (Free across all Firebase plans). |
| **`INT-08`** | **MediaPipe Face Landmarker & ML Kit Face Detection** | 30 FPS front-camera eye-gaze tracking and `smilingProbability` facial tone extraction (`F-02`). | Local on-device camera pipeline (`0 bytes` network egress). | **$0.00** (Apache-2.0 on-device libraries). |
| **`INT-09`** | **Digital India Bhashini (ULCA) & ABDM (v1 Roadmap)** | Sovereign 22-language Indic ASR/TTS fallback and Ayushman Bharat Health Account (ABHA) FHIR R4 clinical summary export. | Bhashini ULCA API Key / ABDM Sandbox OAuth 2.0 (`sandbox.abdm.gov.in`). | Free Government DPI Sandbox / Sovereign Credits. |

---

## 2. Detailed Integration Setup, Data Exchanged & Failure Handling

### `INT-01` & `INT-02`: Firebase AI Logic + Android AICore (`VoxBridge/app/`)
- **Official Documentation Links:**
  - Android Hybrid Guide: `https://firebase.google.com/docs/ai-logic/hybrid/android/get-started`
  - Supported Models: `https://firebase.google.com/docs/ai-logic/models`
- **Setup Steps:**
  1. Place `google-services.json` inside `VoxBridge/app/google-services.json` (`package_name: "com.vakyam.app"`).
  2. Add `com.google.firebase:firebase-bom:34.14.0`, `com.google.firebase:firebase-ai`, and `com.google.firebase:firebase-ai-ondevice` in `VoxBridge/app/build.gradle`.
  3. Check status via `FirebaseAIOnDevice.checkStatus()`, trigger download if `DOWNLOADABLE`, and call `hybridModel.onDeviceExtension?.warmUp()` during screen entry.
- **Data Exchanged:**
  - `M-01` (`ONLY_ON_DEVICE`): Local text/affect metadata (`0 bytes` external egress).
  - `M-02` (`PREFER_ON_DEVICE`): 1 upright `Bitmap` (`<=1024px`) + `<=150-token` JSON state (`0 bytes` egress when AICore is `AVAILABLE`; sanitized text fallback to `gemini-3.8-flash` if `UNAVAILABLE`).
- **Failure Handling:** Catches `FirebaseAIException`, handles `ErrorCode.BUSY` with `1,500ms` debounce, and forwards `SensorHealthController.PerformanceTier` (`FULL`, `DEGRADED`, `SAFE_MODE`) so thermal throttling gracefully falls back to cached `QuickChatManager` boards.

### `INT-03`: Chrome 139+ Built-in AI (`VoxBridge/web/`)
- **Official Documentation Links:**
  - Web Hybrid Guide: `https://firebase.google.com/docs/ai-logic/hybrid/web/get-started`
  - Chrome Prompt API: `https://developer.chrome.com/docs/ai/prompt-api`
- **Setup Steps:**
  1. In Desktop Chrome `v139+` (`>=22 GB` free disk space), enable `chrome://flags/#optimization-guide-on-device-model` (`Enabled BypassPerfRequirement`), `chrome://flags/#prompt-api-for-gemini-nano`, and `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input`.
  2. Bind `await model.initializeDeviceModel(onProgress)` strictly to an `onClick` handler (`US-09`).
- **Failure Handling:** If evaluated on a browser without Chrome flags or disk space, `PREFER_ON_DEVICE` automatically routes to `gemini-3.8-flash` in the cloud without crashing, and the UI surfaces our **Simulated Offline/Online Replay Bar** (`R-03`).

### `INT-04` & `INT-05`: Google Maps Grounding & Gemini TTS (`M-04 groundedOracleModel`)
- **Official Documentation Links:**
  - Grounding with Google Maps: `https://firebase.blog/posts/2026/05/ai-logic-maps-grounding`
  - Gemini TTS in Firebase AI Logic: `https://firebase.blog/posts/2026/09/ai-logic-text-to-speech`
- **Data Exchanged:** Coarse GPS coordinates (`±100m` rounded lat/lng from `play-services-location` or Web Geolocation) + anonymous scene object tags (`["medication_blister_pack", "pharmacy_counter"]`)—never raw camera faces or patient names.
- **Failure Handling:** If offline or quota-limited, `AudioManager` plays cached `.wav` files from `context.cacheDir/tts_cache/` or falls back to Android's native offline `TextToSpeech` engine (`Locale("hi", "IN")` / `Locale("mr", "IN")`).

### `INT-09`: India DPI Rails — Digital India Bhashini & ABDM Sandbox (v1 Production Readiness)
- **Bhashini (`https://bhashini.gov.in/` / `https://ulca.bhashini.gov.in/`):** Provides sovereign fallback NMT (`IndicTrans2`) and TTS across all 22 Eighth Schedule Indian languages for rural district hospital deployments.
- **ABDM (`https://sandbox.abdm.gov.in/`):** Maps `E-02 UtteranceEvent` and `E-05 TypingTrial` longitudinal rehab progress into HL7 FHIR R4 `Communication` and `Observation` resources linked to a patient's consented ABHA ID.

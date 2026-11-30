<div align="center">

<img src="app/src/main/ic_launcher-playstore.png" alt="VoxBridge logo" width="160"/>

# VoxBridge (`#BuildHybridAI 2026`)

<sub><b>Scene- & Gaze-Aware Speculative Hybrid AAC & Speech-Language Pathology (SLP) Ecosystem</b></sub>

<br/>

**Front-Camera Gaze (`ONLY_ON_DEVICE`) · Rear-Camera `"Scene"` Reflex (`<140ms` `PREFER_ON_DEVICE`) · Cloud Maps Grounding & Expressive TTS (`PREFER_IN_CLOUD` / `ONLY_IN_CLOUD`) · Chrome 139+ SLP & Caregiver Workbench (`Cloud Firestore Offline Sync`)**

<br/>

[![Live Chrome 139+ Workbench](https://img.shields.io/badge/Live_Demo-voxbridge--vakyam--2026.web.app-1a73e8?style=for-the-badge&logo=firebase&logoColor=white)](https://voxbridge-vakyam-2026.web.app)
[![Firebase AI Logic](https://img.shields.io/badge/Firebase_AI_Logic-4--Mode_Hybrid_SDK-ffca28?style=for-the-badge&logo=firebase&logoColor=black)](#four-mode-firebase-ai-logic-architecture-f-01)
[![Android 8.0+](https://img.shields.io/badge/Android-8.0%2B_(AICore_Nano_4)-3ddc84?style=for-the-badge&logo=android&logoColor=white)](#android-pocket-communicator-setup)
[![Chrome 139+](https://img.shields.io/badge/Chrome_139%2B-Built--in_AI_(9,216_Tokens)-4285f4?style=for-the-badge&logo=googlechrome&logoColor=white)](#chrome-139-slp--caregiver-workbench-setup)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache_2.0-2ea44f?style=for-the-badge)](./LICENSE)

</div>

---

## Quick Navigation for `#BuildHybridAI 2026` Judges

- **Live Chrome 139+ SLP & Caregiver Workbench (Firebase Hosting):** [**https://voxbridge-vakyam-2026.web.app**](https://voxbridge-vakyam-2026.web.app) *(Includes 1-Click **Simulated Offline/Online Replay Bar** & **4 Multimodal Sample Scenes** so any judge laptop can test all 4 hybrid modes immediately—even without Chrome 139 flags or 22 GB free disk space!)*
- **Android Pocket Communicator APK (GitHub Release `v0.1.0`):** [**Download `VoxBridge-v0.1.0-android.apk`**](https://github.com/harshadd-ops/VoxBridge/releases/download/v0.1.0/VoxBridge-v0.1.0-android.apk) ([All Releases](https://github.com/harshadd-ops/VoxBridge/releases/tag/v0.1.0)) *(Android 8.0+ / API 26+. Runs `ONLY_ON_DEVICE`, `PREFER_ON_DEVICE`, and Firestore room sync immediately; for cloud fallback calls on a sideloaded debug build, register the Logcat `DebugAppCheckProvider` UUID per Section 4 below.)*
- **Master Repository & Documentation Index (start here):** [`MAP.md`](./MAP.md) · [`DEVPOST_SUBMISSION.md`](./DEVPOST_SUBMISSION.md) · [`PROJECT_BRIEF.md`](./docs/00-overview/PROJECT_BRIEF.md)
- **Jump To:**
  1. [Transparent Attribution: Pre-Existing `Vakyam` Foundation vs. New `#BuildHybridAI 2026` `VoxBridge` Additions](#1-transparent-attribution-pre-existing-vakyam-foundation-vs-new-buildhybridai-2026-voxbridge-additions)
  2. [Four-Mode Firebase AI Logic Hybrid Architecture (`F-01` .. `F-10`)](#2-four-mode-firebase-ai-logic-hybrid-architecture-f-01--f-10)
  3. [Quick Start: Building Android (`app/`) & Chrome 139+ Workbench (`web/`)](#3-quick-start-building-android-app--chrome-139-workbench-web)
  4. [Firebase App Check Debug Token Guide (Android Logcat & Chrome DevTools)](#4-firebase-app-check-debug-token-guide-f-10)
  5. [Android Eye-Gaze, Camera Multiplexing & Sensor Safeguards Deep-Dive](#5-android-eye-gaze-camera-multiplexing--sensor-safeguards-deep-dive)
  6. [Full `/bible` Documentation Index (55+ Files)](#6-full-bible-documentation-index)

---

## 1. Transparent Attribution: Pre-Existing `Vakyam` Foundation vs. New `#BuildHybridAI 2026` `VoxBridge` Additions

Per the **#BuildHybridAI 2026 Official Rules**, `VoxBridge` evolves our open-source `Vakyam` Android eye-gaze foundation (`com.vakyam.app`) into a multi-platform **Android + Chrome 139+ Web** hybrid AI ecosystem powered by **Firebase AI Logic** (`firebase-ai:18.2.0` + `firebase-ai-ondevice:16.0.0-beta08` on Android and `firebase/ai` `v12.5.0+` on Web) and **Cloud Firestore Offline Persistence**. Every newly built component is listed below:

| Architectural Layer | Pre-Existing in `Vakyam` Baseline | Newly Built in `VoxBridge` for `#BuildHybridAI 2026` (`100% New`) |
|---|---|---|
| **1. Hybrid AI Inference Spine (`F-01`, `F-04`)** | Standalone local LiteRT-LM (`GemmaManager.kt`) & legacy REST helpers (all legacy Bolna/OpenAI/Sarvam code purged). | **`FirebaseHybridAIManager.kt` (Android) & `web/src/lib/hybridAi.ts` (Web)** implementing **4 role-separated `GenerativeModel` instances (`M-01`..`M-04`)** across `ONLY_ON_DEVICE`, `PREFER_ON_DEVICE`, `PREFER_IN_CLOUD`, and `ONLY_IN_CLOUD`, plus a **Stateless Single-Turn Rolling State Compactor (`<= 150 tokens`, zero `startChat()`)** and identical flat `responseSchema` / `responseConstraint` JSON contracts. |
| **2. Front-Camera Affective Vault & Rear-Camera `"Scene"` Reflex (`F-02`, `F-03`)** | Front-camera 6-direction eye-gaze tracking (`JavaCamera2View`, `EyeDetection.java`, `GazeDwellSelector.kt`) & `LowLightPolicy.kt`. | Exposed `GoogleFaceDetector.smilingProbability` feeding `ClinicalContextHelper.kt` (`resolveFacialTone()`, `detectUrgencyLevel()`) inside `M-01` (`ONLY_ON_DEVICE`, **`0B` raw PII egress**); built explicit rear-camera **`"Scene"` (`LENS_FACING_BACK`) single-`Bitmap` (`<= 1024px`) capture** (`F-03`) generating 4 context-grounded AAC tiles in `<140ms` via `M-02` (`PREFER_ON_DEVICE`) before restoring `LENS_FACING_FRONT`; forwarded `SensorHealthController` `PerformanceTier` to `FirebaseHybridAIManager`. |
| **3. Cloud Geospatial Grounding & Expressive Voice Cache (`F-05`, `F-06`)** | Basic Android system `TextToSpeech` & offline Whisper ASR. | **`M-04 groundedOracleModel` (`ONLY_IN_CLOUD`)** with **Google Maps Grounding** (via **Firebase Server Prompt Templates**) and **`gemini-3.8-flash-tts`** neural speech synthesis; **`M-03 multilingualResilientModel` (`PREFER_IN_CLOUD`)** overcoming Android AICore's English/Korean local limit for Hindi, Marathi, Tamil & Spanish; SHA-256 content-addressable local audio file caching (`AudioManager.playAudio(File)` & IndexedDB). |
| **4. Cross-Platform Cloud Firestore Offline Sync (`F-07`)** | None (single-device local-only Android app). | **`FirestoreSyncRepository.kt` & `web/src/lib/sync.ts`** with `PersistentCacheSettings` / `persistentLocalCache` synced via a 6-character `roomCode` (`E-01 RoomSession`) across `utterances` (`E-02`), bidirectional `caregiverPrompts` <-> `YesNoController` (`E-03` via `MainActivity.handleRemoteCaregiverPrompt()`), `therapyBoards` -> `QuickChatManager` (`E-04`), `lexicon` / `typingTrials` (`E-05`), and `hybridTelemetry` (`E-06`). |
| **5. Chrome 139+ SLP & Caregiver Web Workbench (`F-08`)** | None. | **Complete 6-page `VoxBridge/web/` React 19 + TypeScript + HeroUI v3 + Vakyam Design System App (`F-08`)** deployed on **Firebase Hosting** (`https://voxbridge-vakyam-2026.web.app`), spanning `/` (`Overview`), `/scene-lab` (4-Mode Router + Sample Scenes), `/caregiver` (Live `Yes/No` Loop), `/slp-studio` (9,216-token `TherapyBoard` generator), `/telemetry` (FinOps Ledger & App Check inspector), and `/architecture` (`HowItWorks` + interactive `KeyboardDemo`), with Light/Dark themes and `EN / मराठी` localization. |
| **6. Provenance HUD, App Check Split & Remote Config (`F-09`, `F-10`)** | None. | **Live Hybrid Provenance & FinOps HUD** (`result.response.inferenceSource`, `ms`, `$0.00`, `0B PII`) styled seamlessly in both Vakyam Web and Android Sage Paper (`activity_main.xml` + `bg_hud_pill.xml`); build-variant split **`AppCheckInstaller.kt`** (`src/debug` vs `src/release`) + live Web `ReCaptchaEnterpriseProvider` (`useLimitedUseAppCheckTokens: true`); **Firebase Remote Config** (`gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-4-hydrogen`, `gemini-3.8-flash-tts` — zero legacy 2.x/2.5 strings). |

---

## 2. Four-Mode Firebase AI Logic Hybrid Architecture (`F-01` .. `F-10`)

```mermaid
flowchart TB
    subgraph AndroidEdge["Android Pocket Communicator (VoxBridge/app/ · com.vakyam.app)"]
        FrontCam["LENS_FACING_FRONT\n6-Direction Eye Gaze + smilingProbability"]
        RearCam["LENS_FACING_BACK\nExplicit 'Scene' 1-Bitmap Capture (<=1024px)"]
        YesNo["YesNoController & YesNoOverlay\n(handleRemoteCaregiverPrompt)"]
        QuickChat["QuickChatManager & PersonalLexicon\n+ Local AudioManager File Cache"]
    end

    subgraph HybridRouter["F-01: 4-Mode Firebase AI Logic Router (Android AICore + Chrome 139+)"]
        M01["M-01: privacyVaultModel\nInferenceMode.ONLY_ON_DEVICE\n- Gemini Nano 4 + ClinicalContextHelper\n- Facial Tone, Urgency & PII Scrubbing\n- Mathematically 0 Bytes Cloud Egress"]
        M02["M-02: edgeReflexModel\nInferenceMode.PREFER_ON_DEVICE\n- Gemini Nano 4 -> gemini-3.5-flash-lite / gemini-3.8-flash\n- <140ms 4-Tile JSON Reflex (<=180 out tokens)\n- Chrome 139+ 9,216-Token SLP Board Builder"]
        M03["M-03: multilingualResilientModel\nInferenceMode.PREFER_IN_CLOUD\n- gemini-3.8-flash -> Local Nano 4 Fallback\n- Hindi, Marathi, Tamil & Spanish Expansion"]
        M04["M-04: groundedOracleModel\nInferenceMode.ONLY_IN_CLOUD\n- Server Prompt Templates + Google Maps Grounding\n- gemini-3.8-flash-tts Expressive Audio Stream"]
    end

    subgraph SyncControl["F-07 / F-09 / F-10: Firebase Control & Offline Sync Plane"]
        Firestore["Cloud Firestore Offline Persistence\nrooms/{roomCode}/ (E-01..E-06)"]
        AppCheck["Firebase App Check\nPlayIntegrity / Debug Split + reCAPTCHA Enterprise\n(useLimitedUseAppCheckTokens: true)"]
        RemoteConfig["Firebase Remote Config\nactive_cloud_model = gemini-3.8-flash"]
        HUD["F-09: Live Hybrid Provenance & FinOps HUD\n(result.response.inferenceSource · ms · $0.00 · 0B PII)"]
    end

    subgraph ChromeWeb["F-08: Chrome 139+ SLP & Caregiver Workbench (VoxBridge/web/)"]
        SLPGen["9,216-Token On-Device TherapyBoard Generator\n+ User-Gesture initializeDeviceModel()"]
        CaregiverLoop["Live Caregiver Yes/No Prompt Sender\n& Real-Time Utterance / Mastery Feed"]
        ReplayBar["1-Click Simulated Offline/Online Replay Bar\n& 4 Pre-Loaded Multimodal Sample Scenes"]
    end

    FrontCam --> M01
    RearCam --> M02
    M01 -->|Scrubbed Tags + Tone| M02
    M01 -->|Scrubbed Tags + Coarse GPS| M04
    M02 --> HUD
    M03 --> HUD
    M04 -->|SHA-256 Cached MP3| QuickChat
    HUD --> Firestore
    AppCheck --> HybridRouter
    RemoteConfig --> HybridRouter
    Firestore <--> YesNo
    Firestore <--> QuickChat
    Firestore <--> SLPGen
    Firestore <--> CaregiverLoop
```

### Canonical 4-Model Routing Table (`M-01` .. `M-04`)

| Model ID | Instance Name | `InferenceMode` | Local Engine | Cloud Engine (Remote Config) | Why This Mode Is Required |
|---|---|---|---|---|---|
| **`M-01`** | `privacyVaultModel` | **`ONLY_ON_DEVICE`** | Android AICore Gemini Nano 4 / Chrome 139+ `window.LanguageModel` | *None (Throws before any network call)* | Guarantees **0 bytes** of raw patient faces, children, or prescription labels ever leave the device (`F-02`, HIPAA Safe Harbor & DPDP Act 2023). |
| **`M-02`** | `edgeReflexModel` | **`PREFER_ON_DEVICE`** | Gemini Nano 4 (`Bitmap` / `image/jpeg` + `<=150-token` rolling state) | `gemini-3.5-flash-lite` / `gemini-3.8-flash` | Delivers `<140ms` (`118ms` p50) 4-tile scene reflex offline at **$0.00 cost** (`F-03`) and 9,216-token SLP therapy board generation on Chrome 139+ (`F-08`), with seamless cloud fallback if local hardware is unavailable. |
| **`M-03`** | `multilingualResilientModel` | **`PREFER_IN_CLOUD`** | Gemini Nano 4 (Offline English bridge) | `gemini-3.8-flash` | Overcomes Android AICore's English/Korean validation boundary for culturally natural Hindi, Marathi, Tamil & Spanish phrasing when online, degrading gracefully to local tiles when offline (`F-06`). |
| **`M-04`** | `groundedOracleModel` | **`ONLY_IN_CLOUD`** | Local `AudioManager` file cache & Android `TextToSpeech` fallback | `gemini-3.8-flash` / `gemini-4-hydrogen` + **Google Maps Grounding** + **`gemini-3.8-flash-tts`** | Executes **Server Prompt Templates** with real-world venue context (250M+ Google Maps places, `F-05`) and synthesizes expressive speech cached to disk so repeat phrases play offline for free (`F-06`). |

---

## 3. Quick Start: Building Android (`app/`) & Chrome 139+ Workbench (`web/`)

### A. Android Pocket Communicator Setup (`VoxBridge/app/`)

> [!IMPORTANT]
> **Windows `JAVA_HOME` Requirement:** If your system `PATH` points to JDK 26, Gradle 8.13 will fail with `Unsupported class file major version 70`. Always point `JAVA_HOME` to Android Studio's bundled JBR (**JDK 17/21**) before running `./gradlew.bat`.

```powershell
cd d:\Hackathons\firebasehybridaihackathon_devpost\VoxBridge
$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"

# 1. Run all JVM unit tests (39+ suites, 311+ passing tests)
.\gradlew.bat :app:testDebugUnitTest --no-daemon

# 2. Build Debug APK (uses src/debug/.../AppCheckInstaller.kt)
.\gradlew.bat :app:assembleDebug --no-daemon

# 3. Build Release APK (verifies src/release/.../AppCheckInstaller.kt PlayIntegrity split)
.\gradlew.bat :app:assembleRelease --no-daemon

# 4. Install Debug APK onto connected Android 8.0+ (API 26+) device
adb install -r app\build\outputs\apk\debug\app-debug.apk
```

### B. Chrome 139+ SLP & Caregiver Workbench Setup (`VoxBridge/web/`)

#### Optional Chrome Flags for Local On-Device Gemini Nano 4 (`chrome://flags`)
*(Note: If these flags are not enabled or your laptop has `< 22 GB` free disk space, `VoxBridge` **never crashes**—`PREFER_ON_DEVICE` automatically routes to `gemini-3.8-flash` in the cloud and enables the 1-Click **Simulated Offline/Online Replay Bar**!)*
1. `chrome://flags/#optimization-guide-on-device-model` → **`Enabled BypassPerfRequirement`**
2. `chrome://flags/#prompt-api-for-gemini-nano` → **`Enabled`**
3. `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input` → **`Enabled`**

```powershell
cd d:\Hackathons\firebasehybridaihackathon_devpost\VoxBridge\web
npm install

# Run Vitest unit & structured schema eval suites
npm test -- --run

# Start local Vite dev server (http://localhost:5173)
npm run dev

# Build production bundle & deploy to Firebase Hosting
npm run build
cd ..
firebase deploy --only hosting,firestore:rules
```

---

## 4. Firebase App Check Debug Token Guide (`F-10`)

Since **November 2, 2026**, Firebase AI Logic enforces **Firebase App Check**. `VoxBridge` never commits debug tokens or `.env` files to Git (`R-05`). To test cloud calls (`M-03`, `M-04`, or `M-02` cloud fallback) on a local emulator or `localhost`:

1. **Android Debug Builds (`src/debug/.../AppCheckInstaller.kt`):**
   - Run the debug APK and inspect Logcat:
     ```powershell
     adb logcat | Select-String "DebugAppCheckProvider"
     ```
   - Copy the printed UUID (`Enter this debug secret into the allow list in the Firebase Console for your project: XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX`).
   - Add it in **Firebase Console -> App Check -> Apps -> `com.vakyam.app` -> Manage debug tokens**.
2. **Chrome Web Workbench Localhost (`http://localhost:5173`) & Production Hosting:**
   - Copy `.env.example` to `web/.env.local` and set `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY` (production) and/or `VITE_FIREBASE_APPCHECK_DEBUG_TOKEN="true"` (local development), or use the **"AppCheck & Config"** inspector in the Workbench header to save a debug token (which reloads the page to initialize App Check cleanly).
   - Register the printed debug token in **Firebase Console -> App Check -> Apps -> Web App -> Manage debug tokens**.
   - All Firestore `rooms/{roomCode}` reads and writes require Firebase Anonymous Authentication (`request.auth != null`) and deny room enumeration (`list`) and destructive deletes (`delete`).
   - All Firebase AI Logic calls pass `useLimitedUseAppCheckTokens: true` (`getAI(app, { backend: new GoogleAIBackend(), useLimitedUseAppCheckTokens: true })`).

---

## 5. Android Eye-Gaze, Camera Multiplexing & Sensor Safeguards Deep-Dive

`VoxBridge` builds upon the clinical eye-tracking and sensor-health engineering of `Vakyam`, where the front camera watches six eye gestures (**left, right, up, up-left, up-right, or eyes closed**) and an ambiguous 4-group keyboard turns minimal eye movements into full spoken sentences.

### Visual Gallery of the Android Communicator Surface

| | |
|---|---|
| ![calibrate](docs/assets/screenshots/calibrate.png) | ![letters](docs/assets/screenshots/type-letters.png) |
| **Calibrate** — 6 eye templates captured hands-free (`CalibrationStabilityGate.kt`) | **Type (Letter Layer)** — 1 eye gesture per letter group (`BlurryInput.java`) |
| ![words](docs/assets/screenshots/type-words.png) | ![sentence](docs/assets/screenshots/type-sentence.png) |
| **Type (Word Layer)** — Lexicon + bigram candidates for the selected group sequence | **Keyword + Context → Sentence** — Expanded into natural first-person speech |
| ![finish](docs/assets/screenshots/type-finish.png) | ![quick chat](docs/assets/screenshots/quick-chat.png) |
| **Finish & Sync** — Speak aloud via cached TTS & sync to Caregiver Workbench (`F-07`) | **Quick Chat & Synced Therapy Boards** — Categories + SLP-pushed `E-04` boards |
| ![phrases](docs/assets/screenshots/quick-chat-phrases.png) | ![spell](docs/assets/screenshots/spell.png) |
| **Quick Chat Phrases** — 1 more gesture speaks the phrase immediately | **Spell (Blink Keyboard)** — Row/column scanning via deliberate 350–1200ms blinks |
| ![sensor health](docs/assets/screenshots/sensor-health.png) | ![ring light](docs/assets/screenshots/ring-light.png) |
| **Sensor Health** — Thermal tiers forwarded to `FirebaseHybridAIManager` | **Low-Light Ring (`LowLightPolicy.kt`)** — Illuminates face in dark hospital rooms |

### Key Vision & Sensor Algorithms
- **Front/Rear Camera Lens Multiplexing (`F-02`, `F-03`, `ADR-0005`):** `MainActivity.java` binds `LENS_FACING_FRONT` continuously for eye-gaze classification and `GoogleFaceDetector.smilingProbability`. When the user triggers `"Scene"`, CameraX briefly switches to `LENS_FACING_BACK` inside a guarded `try/finally` block, captures 1 upright `<= 1024px` `Bitmap` for `<140ms` `M-02` 4-tile generation, and immediately restores `LENS_FACING_FRONT`.
- **Mean-Removed Eye-Crop Template Matching (`EyeDetection.java`) & Time-Based Dwell (`GazeDwellSelector.kt`):** Holds of `>= 300ms` (direction) or `>= 450ms` (eyes closed) trigger selection while rejecting natural `100–400ms` blinks.
- **Wheelchair & Transit Motion Circuit Breaker (`MotionSensorStabilizer.kt`, `OneEuroFilter.kt`):** Computes accelerometer jerk `J(t) = ‖da/dt‖` and opens a `300ms` motion-hold window during bumps so involuntary vestibulo-ocular eye movements never trigger false selections.
- **Thermal & Battery Safeguards (`SensorHealthController.kt`, `ThermalPolicy.kt`):** Monitors device thermal headroom and battery temperature, adjusting camera FPS (`30 -> 24 -> 20 fps`) and forwarding `PerformanceTier` to both `FirebaseHybridAIManager` and `GemmaManager`.

---

## 6. Full `/bible` Documentation Index

See [`MAP.md`](./MAP.md) for the complete directory tree, dependency graph, and role-based reading orders:

- **Overview & Pitch (`docs/00-overview/`):** [`PROJECT_BRIEF.md`](./docs/00-overview/PROJECT_BRIEF.md) · [`VISION.md`](./docs/00-overview/VISION.md) · [`PITCH.md`](./docs/00-overview/PITCH.md) · [`HACKATHON_PLAN.md`](./docs/00-overview/HACKATHON_PLAN.md)
- **Product (`docs/01-product/`):** [`PRD.md`](./docs/01-product/PRD.md) · [`PERSONAS.md`](./docs/01-product/PERSONAS.md) · [`USER_JOURNEYS.md`](./docs/01-product/USER_JOURNEYS.md) · [`USER_STORIES.md`](./docs/01-product/USER_STORIES.md) · [`FEATURES.md`](./docs/01-product/FEATURES.md) · [`ROADMAP.md`](./docs/01-product/ROADMAP.md) · [`METRICS.md`](./docs/01-product/METRICS.md) · [`COMPETITIVE_ANALYSIS.md`](./docs/01-product/COMPETITIVE_ANALYSIS.md)
- **Design & Accessibility (`docs/02-design/`):** [`DESIGN_SYSTEM.md`](./docs/02-design/DESIGN_SYSTEM.md) · [`UI_SPEC.md`](./docs/02-design/UI_SPEC.md) · [`ACCESSIBILITY.md`](./docs/02-design/ACCESSIBILITY.md) · [`LOCALIZATION.md`](./docs/02-design/LOCALIZATION.md)
- **Engineering & ADRs (`docs/03-engineering/`):** [`ARCHITECTURE.md`](./docs/03-engineering/ARCHITECTURE.md) · [`TECH_STACK.md`](./docs/03-engineering/TECH_STACK.md) · [`DATA_MODEL.md`](./docs/03-engineering/DATA_MODEL.md) · [`API_SPEC.md`](./docs/03-engineering/API_SPEC.md) · [`openapi.yaml`](./api/openapi.yaml) · [`INTEGRATIONS.md`](./docs/03-engineering/INTEGRATIONS.md) · [`FRONTEND.md`](./docs/03-engineering/FRONTEND.md) · [`BACKEND.md`](./docs/03-engineering/BACKEND.md) · [`MOBILE.md`](./docs/03-engineering/MOBILE.md) · [`TESTING.md`](./docs/03-engineering/TESTING.md) · [`PERFORMANCE.md`](./docs/03-engineering/PERFORMANCE.md) · [`ENVIRONMENT_SETUP.md`](./docs/03-engineering/ENVIRONMENT_SETUP.md) · [`adr/ADR-0001..0005`](./docs/03-engineering/adr/ADR-0001-four-mode-firebase-ai-logic.md)
- **AI Models, Prompts & Evals (`docs/04-ai/`):** [`MODELS.md`](./docs/04-ai/MODELS.md) · [`PROMPTS.md`](./docs/04-ai/PROMPTS.md) · [`AI_EVALS.md`](./docs/04-ai/AI_EVALS.md) · [`DATA_PIPELINE.md`](./docs/04-ai/DATA_PIPELINE.md) · [`RESPONSIBLE_AI.md`](./docs/04-ai/RESPONSIBLE_AI.md)
- **Ops, CI/CD & FinOps (`docs/05-ops/`):** [`CICD.md`](./docs/05-ops/CICD.md) · [`INFRASTRUCTURE.md`](./docs/05-ops/INFRASTRUCTURE.md) · [`DEPLOYMENT.md`](./docs/05-ops/DEPLOYMENT.md) · [`OBSERVABILITY.md`](./docs/05-ops/OBSERVABILITY.md) · [`RUNBOOK.md`](./docs/05-ops/RUNBOOK.md) · [`COST.md`](./docs/05-ops/COST.md)
- **Security, Privacy & Compliance (`docs/06-security-compliance/`):** [`SECURITY_ARCHITECTURE.md`](./docs/06-security-compliance/SECURITY_ARCHITECTURE.md) · [`THREAT_MODEL.md`](./docs/06-security-compliance/THREAT_MODEL.md) · [`PRIVACY.md`](./docs/06-security-compliance/PRIVACY.md) · [`COMPLIANCE.md`](./docs/06-security-compliance/COMPLIANCE.md) · [`RISK_REGISTER.md`](./docs/06-security-compliance/RISK_REGISTER.md) · [`MEDICAL_DEVICE.md`](./docs/06-security-compliance/MEDICAL_DEVICE.md)
- **Business, GTM & Project (`docs/07-business/` & `docs/08-project/`):** [`BUSINESS_MODEL.md`](./docs/07-business/BUSINESS_MODEL.md) · [`GTM.md`](./docs/07-business/GTM.md) · [`FINANCIALS.md`](./docs/07-business/FINANCIALS.md) · [`IMPACT.md`](./docs/07-business/IMPACT.md) · [`BACKLOG.md`](./docs/08-project/BACKLOG.md) · [`TEAM.md`](./docs/08-project/TEAM.md) · [`GLOSSARY.md`](./docs/08-project/GLOSSARY.md)

---

## 7. License

Licensed under the **Apache License, Version 2.0** — see [`LICENSE`](./LICENSE) for the full text. Third-party vendored components retain their respective open-source licenses (`opencv/etc/licenses/`, `sherpa-onnx` under Apache-2.0).

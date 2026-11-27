# VoxBridge — Product Requirements Document (`PRD.md`)

**Project Name:** `VoxBridge`  
**Hackathon:** Google Firebase Hybrid AI Hackathon (`#BuildHybridAI 2026`)  
**Target Prize Categories:** Grand Prize ($10,000 + Official `firebase.blog` Feature) + Best Android App ($3,000) / Best Web-Chrome App ($3,000) = **$13,000 USD Max Stack**  
**License:** `Apache-2.0`  
**Repository Root:** `d:\Hackathons\firebasehybridaihackathon_devpost\VoxBridge\`

---

## 1. App Overview, Objectives & Success Criteria

### 1.1 Problem Statement
Over **97 million** non-speaking individuals globally—including stroke survivors with expressive aphasia, children with non-speaking autism, and patients with ALS or cerebral palsy—rely on Augmentative and Alternative Communication (AAC). Existing solutions fail across three dimensions:
1. **Static Symbol Grid Bottleneck & Prohibitive Cost:** Legacy AAC suites (*Tobii Dynavox TD Snap*, *Proloquo2Go*) cost $249–$15,000+ or lock communication behind recurring subscriptions while forcing users through 4–6 nested folders at **8–12 words per minute** with zero awareness of the visual scene or physical location.
2. **Cloud-Only Latency, Dead Zones & Privacy Leaks:** Pure-cloud AI communicators suffer 1,500–2,800ms network round-trips ("the 5-second conversational silence gap"), fail completely in hospital basements, subways, and rural homes, leak raw camera photos of family members and medical labels to cloud servers, and expose developers to runaway token costs (`HN #47792521` €54k/13h spike).
3. **Single-Platform Silos:** Speech-Language Pathologists (SLPs) and family caregivers lack a zero-marginal-cost desktop workbench that synchronizes custom therapy boards, live Yes/No prompts, and vocabulary mastery telemetry with the patient's mobile communicator both online and offline.

### 1.2 Solution Overview
**VoxBridge** implements a **Four-Mode Split-Brain Hybrid AI Architecture** powered by **Firebase AI Logic** across an **Android Eye-Gaze & Scene-Aware Pocket Communicator** (`VoxBridge/app/`) and a **Chrome 139+ SLP & Caregiver Workbench** (`VoxBridge/web/`), unified by **Cloud Firestore Offline Persistence**:
- **86% On-Device Offload (`ONLY_ON_DEVICE` & `PREFER_ON_DEVICE`):** Facial tone extraction (`smilingProbability`), PII scrubbing, `<140ms` English phrase expansion, rear-camera `Bitmap` scene-to-4-tile generation, and Chrome 139+ `9,216-token` SLP therapy board generation run locally on **Gemini Nano 4** at **$0.00 marginal cost** and **0 bytes raw photo egress**.
- **14% Cloud Escalation (`PREFER_IN_CLOUD` & `ONLY_IN_CLOUD`):** Multilingual/Indic speech generation (Hindi, Marathi, Hinglish), **Google Maps Grounding**, and expressive **Gemini TTS (`gemini-3.8-flash-tts`)** execute in the cloud via **Firebase AI Logic** and cache back to local storage and Firestore so every cloud call permanently enriches the offline edge.

### 1.3 Measurable Success Criteria & KPIs
- **On-Device Reflex Latency:** `< 140ms` p50 (`<= 400ms` p95) for on-device tile predictions (`PREFER_ON_DEVICE`).
- **Offload Ratio & Unit Economics:** `>= 80%` of daily inference turns executed `ON_DEVICE` at `$0.00` cloud token cost.
- **Privacy Guarantee:** `0 bytes` of raw front-camera face frames or unredacted PII transmitted to cloud endpoints (`ONLY_ON_DEVICE` gate).
- **Cross-Platform Sync Latency:** `< 250ms` online Firestore sync between Android communicator and Chrome 139+ Workbench; `100%` automatic replay upon reconnection after Airplane Mode.
- **Quality & Build Gates:** `100%` pass rate across Android JUnit suites (`39+` suites, `311+` tests), `:app:assembleDebug`, `:app:assembleRelease`, and Web `tsc --noEmit` + `vitest run` + `vite build`.

---

## 2. Target Audience & Personas

1. **Ramesh (64, Post-Stroke Expressive Aphasia Communicator — Primary Mobile User):** Uses the Android Pocket Communicator (`com.vakyam.app`) via eye-gaze dwell or large-target touch at home, in clinics, and at pharmacies; needs instant offline English/Hindi phrases and 1-tap rear-camera scene tiles without navigating deep folders.
2. **Dr. Priya Nair (34, Speech-Language Pathologist — Primary Chrome 139+ Workbench User):** Manages 25+ AAC patients; uses the Chrome 139+ Workbench (`VoxBridge/web/`) to review de-identified utterance mastery metrics and generate customized 8-tile rehabilitation boards in 1 click using local 9,216-token Gemini Nano 4 at $0 clinic cost.
3. **Anita (58, Family Caregiver — Secondary Web/Mobile User):** Connects to Ramesh's 6-character `roomCode` from her browser to send quick Yes/No check-in prompts (which pop `YesNoOverlay` on Ramesh's Android screen) and monitor urgent communication alerts.
4. **Ankita Saxena, Cynthia Jiang & `#BuildHybridAI 2026` Judges (Evaluator Persona):** Evaluate the live Firebase Hosting URL and Android APK during Dec 10–16, 2026; require immediate proof of multi-instance hybrid inference (`inferenceSource`), offline-to-online transitions, Google Maps Grounding, Gemini TTS, and zero-crash fallback even if Chrome local AI flags are disabled on their review laptop.

---

## 3. Competitive Landscape & Differentiation

| Solution | Core Capability | Architectural Gap | VoxBridge Differentiation |
|---|---|---|---|
| **Tobii Dynavox `TD Snap` / `Proloquo2Go`** | Commercial AAC symbol grids | $249–$15,000+ cost; static nested folders; zero camera scene vision or Chrome-to-Android AI sync | Forever-free on-device Gemini Nano 4 reflex + `<140ms` camera scene-to-tile generation + live Chrome SLP sync |
| **`shayc/aac-board-ai`** *(Chrome 2025 1st Place)* | Chrome desktop built-in AI symbol board | Single-platform desktop only; text-only; breaks on mobile/non-Chrome browsers | Cross-platform Android + Chrome 139+ via Firebase AI Logic with multimodal camera vision & cloud fallback |
| **`Jonassunhk/Gaze-Link`** *(Gemini 2024 Best Android)* | Android eye-gaze + cloud Gemini 1.5 Flash | 100% cloud-dependent (2.5s latency, breaks offline); deprecated SDK; no caregiver web workbench | 4-mode `FirebaseHybridAIManager` + offline Nano 4 + Firestore Caregiver Yes/No loop & SLP Workbench |
| **`cboard-org/cboard` & `vocable-android`** | Open-source symbol grid / head tracking | Hardcoded phrases; no generative scene understanding, Maps Grounding, or expressive Gemini TTS | Dynamic scene/location-grounded tiles + `gemini-3.8-flash-tts` voice caching |

---

## 4. Core Features (`F-01`..`F-10`) & Task Mapping (`TASK-1`..`TASK-12`)

| Feature ID | Feature Name | Priority | Description & Acceptance Summary | Mapped Tasks |
|---|---|---|---|---|
| **`F-01`** | **4-Mode Firebase AI Logic Hybrid Router** | Must | Instantiates 4 distinct models across Android & Web: `M-01 privacyVaultModel` (`ONLY_ON_DEVICE`), `M-02 edgeReflexModel` (`PREFER_ON_DEVICE`), `M-03 multilingualResilientModel` (`PREFER_IN_CLOUD`), and `M-04 groundedOracleModel` (`ONLY_IN_CLOUD`). | `TASK-3`, `TASK-4`, `TASK-5`, `TASK-9` |
| **`F-02`** | **Front-Camera Eye-Gaze Dwell & `smilingProbability` Tone Context** | Must | Continuous `LENS_FACING_FRONT` eye-gaze tracking + ML Kit `smilingProbability` mapped via `ClinicalContextHelper.resolveFacialTone()` and `detectUrgencyLevel()` strictly on-device (`0B` PII egress). | `TASK-2`, `TASK-6` |
| **`F-03`** | **Explicit Rear-Camera `"Scene"` Single-Bitmap Capture** | Must | Explicit `"Scene"` button/dwell switches CameraX to `LENS_FACING_BACK`, captures 1 upright `<= 1024px` `Bitmap`, generates 4 structured JSON tiles via `PREFER_ON_DEVICE` (`<= 180` tokens), and restores `LENS_FACING_FRONT`. | `TASK-4`, `TASK-6` |
| **`F-04`** | **Stateless Single-Turn Rolling State Compactor** | Must | Eliminates unsupported `startChat()` on hybrid models by compacting recent utterances, clinical tone,urgency, and location into a `<= 150-token` JSON context passed to `generateContent()`. | `TASK-4`, `TASK-9` |
| **`F-05`** | **Cloud Geospatial Enrichment (Google Maps Grounding)** | Must | `ONLY_IN_CLOUD` (`M-04`) combines `gemini-3.8-flash` with Google Maps Grounding and Server Prompt Templates to generate location-specific communication tiles (e.g., pharmacy, hospital, cafe). | `TASK-4`, `TASK-9` |
| **`F-06`** | **Language-Aware Multilingual & Expressive Voice Synthesis** | Must | Routes Indic (Hindi, Marathi, Hinglish) expansion and expressive speech synthesis to `PREFER_IN_CLOUD` / `ONLY_IN_CLOUD` (`gemini-3.8-flash-tts`), caching audio files locally via `AudioManager.playAudio(File)` and Web IndexedDB. | `TASK-4`, `TASK-5`, `TASK-9` |
| **`F-07`** | **Cross-Platform Firestore Offline Sync** | Must | Synchronizes `rooms/{roomCode}` collections (`utterances`, `caregiverPrompts`, `therapyBoards`, `lexicon`, `typingTrials`, `hybridTelemetry`) with offline persistence enabled on both Android and Web. | `TASK-3`, `TASK-7`, `TASK-8`, `TASK-10`, `TASK-11` |
| **`F-08`** | **Chrome 139+ SLP & Caregiver Workbench** | Must | React 19 + TypeScript + Vite web app with user-gesture `initializeDeviceModel()`, 9,216-token on-device therapy board generator, 4 multimodal sample scenes, live Caregiver Yes/No prompt loop, and Offline/Online Replay Bar. | `TASK-8`, `TASK-9`, `TASK-10`, `TASK-11` |
| **`F-09`** | **Live Hybrid Provenance & FinOps Telemetry HUD** | Must | Displays real-time `result.response.inferenceSource` (`ON_DEVICE` vs `IN_CLOUD`), latency (`ms`), cost (`$0.00` vs cloud estimate), and `0B Raw PII` badge on both Android and Chrome Workbench. | `TASK-7`, `TASK-10`, `TASK-12` |
| **`F-10`** | **Firebase App Check & Remote Config Spine** | Must | Enforces `DebugAppCheckProviderFactory` (`src/debug`) vs `PlayIntegrityAppCheckProviderFactory` (`src/release`) on Android, `ReCaptchaEnterpriseProvider` (`useLimitedUseAppCheckTokens: true`) on Web, and Remote Config (`gemini-3.8-flash`, zero `gemini-2.5-*`). | `TASK-1`, `TASK-3`, `TASK-8`, `TASK-12` |

---

## 5. Conceptual Data Model (`E-01`..`E-06`) & AI Models (`M-01`..`M-04`)

### 5.1 Canonical Entities (`rooms/{roomCode}/...`)
- **`E-01 RoomSession` (`rooms/{roomCode}`):** `roomCode` (6-char uppercase alphanumeric ID), `createdAt`, `lastActiveAt`, `activeCloudModel`, `forceOnDeviceOnly`, `patientDisplayName`, `deviceTier` (`FULL_30FPS` | `REDUCED_15FPS` | `TEXT_ONLY_SAFE_MODE`).
- **`E-02 UtteranceEvent` (`rooms/{roomCode}/utterances/{id}`):** `id`, `text`, `language` (`en` | `hi` | `mr` | `hinglish`), `facialTone` (`warm/smiling` | `neutral` | `focused/serious`), `urgencyLevel` (`URGENT` | `ELEVATED` | `CALM`), `inferenceSource` (`ON_DEVICE` | `IN_CLOUD`), `inferenceMode`, `latencyMs`, `estimatedCostUsd`, `placeContext`, `timestamp`.
- **`E-03 CaregiverPrompt` (`rooms/{roomCode}/caregiverPrompts/{promptId}`):** `promptId`, `question`, `senderRole` (`caregiver` | `slp`), `status` (`PENDING` | `ANSWERED`), `answer` (`YES` | `NO` | `null`), `createdAt`, `answeredAt`.
- **`E-04 TherapyBoard` (`rooms/{roomCode}/therapyBoards/{boardId}`):** `boardId`, `title`, `scenarioTag`, `tiles` (array of `{ id, label, spokenPhrase, category, iconHint }`), `inferenceSource`, `generatedByModel`, `createdAt`.
- **`E-05 LexiconEntry / TypingTrial` (`rooms/{roomCode}/lexicon/{wordId}` & `typingTrials/{trialId}`):** Tracks personalized patient phrase frequencies, gaze dwell duration (`ms`), WPM, and selection accuracy.
- **`E-06 HybridTelemetryEvent` (`rooms/{roomCode}/hybridTelemetry/{eventId}`):** `eventId`, `platform` (`ANDROID` | `WEB`), `modelId` (`M-01`..`M-04`), `inferenceMode`, `inferenceSource` (`ON_DEVICE` | `IN_CLOUD`), `latencyMs`, `inputTokens`, `outputTokens`, `estimatedCostSavedUsd`, `piiBytesEgress` (`0`), `timestamp`.

### 5.2 Canonical Firebase AI Logic Models (`M-01`..`M-04`)
- **`M-01 privacyVaultModel` (`InferenceMode.ONLY_ON_DEVICE`):** Local Gemini Nano 4 (`AICore` / Chrome `LanguageModel`). Scrubs PII and classifies anonymous scene tags and facial affect with `0 bytes` network egress.
- **`M-02 edgeReflexModel` (`InferenceMode.PREFER_ON_DEVICE`):** Local Gemini Nano 4 primary (`<= 180` output tokens, structured JSON `responseSchema`) with automatic fallback to `gemini-3.5-flash-lite` / `gemini-3.8-flash` when local weights are unavailable.
- **`M-03 multilingualResilientModel` (`InferenceMode.PREFER_IN_CLOUD`):** Cloud `gemini-3.8-flash` primary for Hindi/Marathi/Hinglish and culturally nuanced phrasing, falling back to on-device English Nano 4 when offline.
- **`M-04 groundedOracleModel` (`InferenceMode.ONLY_IN_CLOUD`):** Cloud `gemini-3.8-flash` / `gemini-4-hydrogen` with **Google Maps Grounding**, **Server Prompt Templates**, and **`gemini-3.8-flash-tts`** expressive audio synthesis.

---

## 6. Prerequisites & Access (`TASK-1` Source of Truth)

- **Firebase Project & Services Status:** Provisioned and active in Firebase Console (`GoogleAIBackend` Free Tier enabled, Android app `com.vakyam.app` registered, Web app & Firebase Hosting registered, Anonymous Auth enabled, Cloud Firestore provisioned, Remote Config initialized).
- **Local CLI & SDK Readiness:**
  - `firebase-tools` CLI `v15.37.0` installed globally and authenticated (`firebase login` verified).
  - Android Studio JBR available at `C:\Program Files\Android\Android Studio\jbr` (required for `JAVA_HOME` with Gradle 8.13).
  - `google-services.json` present and placed at `VoxBridge/app/google-services.json`.
  - Web SDK configuration extracted via `firebase apps:sdkconfig WEB` into `VoxBridge/firebase-web-config.json`.
- **Environment Variable Names (`.env.example` / `.env.local` Placeholders Only — Never Commit Secrets):**
  - `VITE_FIREBASE_API_KEY`: Firebase Web API key; written to `VoxBridge/.env.example` and `VoxBridge/web/.env.local` as placeholder if overridden outside `firebase-web-config.json`.
  - `VITE_FIREBASE_AUTH_DOMAIN`: Firebase Auth domain.
  - `VITE_FIREBASE_PROJECT_ID`: Firebase Project ID.
  - `VITE_FIREBASE_STORAGE_BUCKET`: Firebase Storage bucket.
  - `VITE_FIREBASE_MESSAGING_SENDER_ID`: Firebase Messaging Sender ID.
  - `VITE_FIREBASE_APP_ID`: Firebase Web App ID.
  - `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY`: reCAPTCHA Enterprise site key for Web App Check; placeholder in `.env.example`, filled locally in `.env.local`.
  - `VITE_APPCHECK_DEBUG_TOKEN`: Optional local development App Check debug token (`true` or UUID placeholder; **never** committed to Git).
- **Test Users / Authentication:** Uses **Firebase Anonymous Authentication** (`signInAnonymously()`) paired with a 6-character uppercase alphanumeric `roomCode` shared between the Android app and Chrome Workbench—no password credentials required.

---

## 7. Technical Stack & Security Constraints

- **Android (`VoxBridge/app/`):** Java 17 + Kotlin, Android SDK 34/35, CameraX (`1.3.0`), MediaPipe Face Landmarker (`0.10.14`), ML Kit Face Detection (`16.1.6`), Google Play Services Location, `com.google.firebase:firebase-bom:34.14.0+`, `firebase-ai`, `firebase-ai-ondevice`, `firebase-firestore`, `firebase-config`, `firebase-auth`, `firebase-appcheck-playintegrity` (`release`), `firebase-appcheck-debug` (`debug`).
- **Web (`VoxBridge/web/`):** React 19, TypeScript 5.x, Vite 6.x, Tailwind CSS, `firebase` (`v12.5.0+` / `v13+` including `firebase/ai`, `firebase/app-check`, `firebase/firestore`, `firebase/remote-config`, `firebase/auth`), Lucide React icons, Vitest + React Testing Library.
- **Security & Privacy Guardrails:**
  - App Check enforced with `useLimitedUseAppCheckTokens: true` on Web and debug/release source-set split on Android.
  - Zero raw camera face images leave the device (`ONLY_ON_DEVICE` privacy gate).
  - Firestore Security Rules (`firestore.rules`) scope read/write access to authenticated sessions (`request.auth != null`) within valid 6-character `rooms/{roomCode}` paths and validate document schemas.

---

## 8. Development Phases & 12-Task Implementation Roadmap

- **Phase A — Clean Git + Firebase Core Spine:** `TASK-1` (Prerequisites, `google-services.json`, `LICENSE`, `.gitignore`, `firebase-web-config.json`), `TASK-2` (`ClinicalContextHelper.kt` + unit tests), `TASK-3` (Firebase BoM, `AppCheckInstaller.kt` debug/release split, `UserDataManager.onCreate()` init).
- **Phase B — Android 4-Mode Hybrid AI & Sync:** `TASK-4` (`FirebaseHybridAIManager.kt` + unit tests), `TASK-5` (`GeminiManager.java` & `SensorHealthController.kt` wiring), `TASK-6` (`GoogleFaceDetector.smilingProbability` + explicit `"Scene"` rear-camera 4-tile capture), `TASK-7` (`FirestoreSyncRepository.kt`, `"Send & Sync"` button, `YesNoController` callback, Android Provenance HUD).
- **Phase C — Chrome 139+ Caregiver & SLP Web Workbench:** `TASK-8` (Scaffold `VoxBridge/web/` + Firebase init), `TASK-9` (Web 4-Mode Hybrid AI Engine + 9,216-token Therapy Board generator + sample scenes + Replay Bar), `TASK-10` (Caregiver Yes/No loop, real-time utterance/mastery sync, FinOps HUD, Vitest tests, Firebase Hosting config).
- **Phase D — Deployment, E2E Sync & Submission Polish:** `TASK-11` (Firebase Hosting deployment & Android <-> Web E2E sync verification), `TASK-12` (`README.md` Pre-Existing vs `#BuildHybridAI 2026` table, App Check judge guide, & 3:00 video script verification).

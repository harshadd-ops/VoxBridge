# Project Brief — VoxBridge
> Project: VoxBridge · Owner: Architecture & Product Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [VISION](./VISION.md) · [PITCH](./PITCH.md) · [HACKATHON_PLAN](./HACKATHON_PLAN.md) · [PRD](../01-product/PRD.md) · [ARCHITECTURE](../03-engineering/ARCHITECTURE.md)

---

## 1. Identity & One-Liner

| Field | Value |
|---|---|
| **Product Name** | **VoxBridge** |
| **Android Application ID** | `com.vakyam.app` (evolved from our open-source Vakyam eye-gaze engine for `#BuildHybridAI 2026`) |
| **One-Liner** | Scene- & Gaze-Aware Speculative Hybrid AAC & Neuro-Rehab Ecosystem synchronizing an Android Pocket Communicator with a Chrome 139+ SLP & Caregiver Workbench via Firebase AI Logic and Cloud Firestore Offline Persistence. |
| **Hackathon Target** | **Firebase Hybrid AI Hackathon (`#BuildHybridAI 2026`)** (`https://firebasehybridaihackathon.devpost.com/`) |
| **Target Prize Stack** | **$13,000 USD Max Stack:** Grand Prize ($10,000 + Official `firebase.blog` Feature + Firebase Team Interview) + Best Android App ($3,000) OR Best Web/Chrome App ($3,000) |
| **Idea Type** | `0 → 1` Assistive Accessibility & Cross-Platform Clinical Rehabilitation Infrastructure (`Domain 4: PS-D4`) |

---

## 2. The Problem & Human Scale

1. **97 Million Voiceless Communicators & The 5-Second Conversational Death Valley:** Over 2.5 billion people globally require assistive technology (WHO/UNICEF), including **97+ million** non-speaking individuals living with post-stroke expressive aphasia, ALS/MND, cerebral palsy, and non-speaking autism (`arXiv:2503.17479`). Existing Augmentative and Alternative Communication (AAC) boards force users to navigate 4–6 nested symbol folders at **8–12 words per minute**, creating a 5-second silence gap during which conversation partners walk away.
2. **Predatory Hardware Paywalls & Zero Cross-Platform Sync:** Commercial AAC platforms (*Tobii Dynavox TD Snap*, *Proloquo2Go*) cost **$249 to $15,000+** or lock a patient's voice behind recurring subscriptions (`r/slp`), fail to synchronize vocabulary mastery between a Speech-Language Pathologist's (SLP) desktop browser and a patient's mobile phone, and break down for non-English/Indic speakers when offline.
3. **Why Pure-Cloud and Pure-Local AI Both Fail AAC:**
   - **Pure-Cloud Failure:** Sending every camera frame and gaze dwell to a cloud LLM adds 600–2,800ms latency, fails completely in hospital basements, subways, and rural clinics, violates HIPAA / India DPDP Act 2023 (up to ₹250 Cr penalty) by uploading raw bystander/patient faces, and exposes developers to catastrophic token billing spikes (`HN #47792521` €54,000 in 13 hours).
   - **Pure-On-Device Failure:** Roughly 60% of desktop browsers fail Chrome's 22 GB disk gate; Android AICore Gemini Nano 4 is strictly validated only for English (`en`) and Korean (`ko`) and caps context at 4,000 tokens (`<= 256` output tokens); and local 2B–4B models lack live **Google Maps Grounding** and expressive multilingual **Gemini Text-to-Speech (`gemini-3.8-flash-tts`)**.

---

## 3. The Secret (`0 → 1` Technical Insight)

**80% of human conversation is grounded in the immediate visual scene, facial affect, and physical place.**
VoxBridge applies **Split-Brain Hybrid AI (`SpecRelay` Dual-Stream Architecture)** using **Firebase AI Logic** across Android and Desktop Chrome 139+:
- **Sovereign Edge Reflex (`ONLY_ON_DEVICE` & `PREFER_ON_DEVICE` at `$0.00` cost, `<140ms`, `0 bytes` raw PII egress):** Front-camera eye-gaze dwell and `smilingProbability` facial tone stay strictly inside the local device (`M-01 privacyVaultModel`), while an explicit rear-camera `"Scene"` single-Bitmap capture generates 4 context-grounded JSON utterance tiles in `<140ms` via `M-02 edgeReflexModel`.
- **Cloud Geospatial & Multilingual Voice Escalation (`PREFER_IN_CLOUD` & `ONLY_IN_CLOUD`):** When online and the user requests Indic/multilingual expansion (Hindi, Marathi, Tamil, Spanish) or location-grounded speech, `M-03 multilingualResilientModel` and `M-04 groundedOracleModel` invoke `gemini-3.8-flash` / `gemini-4-hydrogen` with **Google Maps Grounding** and **`gemini-3.8-flash-tts`**, caching the resulting audio file locally via `AudioManager` and syncing metadata via **Cloud Firestore Offline Persistence** so every cloud call permanently enriches the offline edge!

---

## 4. Target Personas (`P-01`..`P-04`)

| ID | Persona | Role & Demographics | Primary Surface | Core Need |
|---|---|---|---|---|
| **`P-01`** | **Ramesh Kulkarni (64, Pune)** | Post-stroke expressive aphasia survivor; uses Android phone mounted on wheelchair/table; speaks Marathi, Hindi & English. | Android Pocket Communicator (`com.vakyam.app`) | `<140ms` offline scene-aware phrase tiles, eye-gaze dwell selection, and natural Hindi/Marathi voice output without navigating 5 nested menus. |
| **`P-02`** | **Ananya Kulkarni (34, Pune)** | Primary family caregiver (Ramesh's daughter); coordinates medications, hospital visits, and quick Yes/No checks from work or another room. | Chrome 139+ Caregiver Workbench & Mobile Web | Send live Yes/No questions to Ramesh's `YesNoOverlay` (`E-03`) and see real-time utterance logs (`E-02`) even across flaky hospital Wi-Fi. |
| **`P-03`** | **Dr. Meera Nair (38, Mumbai / Bengaluru)** | Speech-Language Pathologist (SLP) managing 35 neuro-rehab & pediatric AAC patients across clinic and home settings. | Desktop Chrome 139+ SLP Workbench (`VoxBridge/web/`) | Generate personalized 8-tile speech therapy boards (`E-04`) in 1 click using Chrome's 9,216-token on-device Gemini Nano 4 (`$0.00` cost) and push them live to patient devices via Firestore. |
| **`P-04`** | **Aarav Sharma (9, Delhi NCR)** | Child with non-speaking autism; communicates via tap & scene snapshots at school and home. | Android Tablet / Phone Communicator | High-contrast tactile tiles (`>=64dp`), zero-egress camera privacy (`0B PII` so classmates' faces never leave the tablet), and instant offline reliability. |

---

## 5. Canonical Feature Catalog (`F-01`..`F-10`)

| Feature ID | Title | MoSCoW | MVP (Hackathon) | v1 (Production) | Owner |
|---|---|---|---|---|---|
| **`F-01`** | **4-Mode Firebase AI Logic Hybrid Router** (`ONLY_ON_DEVICE`, `PREFER_ON_DEVICE`, `PREFER_IN_CLOUD`, `ONLY_IN_CLOUD`) | **Must** | 4 purpose-separated `GenerativeModel` instances (`M-01`..`M-04`) in Android `FirebaseHybridAIManager.kt` and Web `hybridAiEngine.ts` with identical flat `responseSchema` JSON contracts. | Dynamic per-tenant policy routing and automated latency-percentile circuit breaking. | AI / Android / Web |
| **`F-02`** | **Front-Camera Eye-Gaze Dwell & `smilingProbability` Tone Context** (`ONLY_ON_DEVICE` Privacy Vault, `0B PII` egress) | **Must** | Continuous `LENS_FACING_FRONT` eye-gaze tracking + `GoogleFaceDetector.smilingProbability` + `ClinicalContextHelper` (`resolveFacialTone`, `detectUrgencyLevel`) processed via `M-01` (`ONLY_ON_DEVICE`) with 0-byte network egress. | Full multi-expression affect blendshapes and personalized gaze calibration profiles synced locally. | Android / AI |
| **`F-03`** | **Explicit Rear-Camera `"Scene"` Single-Bitmap Capture → `<140ms` On-Device 4-Tile JSON Reflex** (`PREFER_ON_DEVICE`) | **Must** | Explicit `"Scene"` UI action cleanly unbinds front gaze camera, captures 1 upright `LENS_FACING_BACK` `Bitmap` (`<=1024px`), runs `M-02` (`PREFER_ON_DEVICE` Gemini Nano 4) to produce 4 context tiles in `<140ms`, and restores front gaze camera. | Continuous wearable/smart-glasses ambient scene framing via Bluetooth companion. | Android / AI |
| **`F-04`** | **Stateless Single-Turn Rolling State Compactor** (`<=150 tokens`, zero `startChat()`) | **Must** | Bans `startChat()` across all hybrid flows; compacts recent utterances, facial tone, urgency, and time-of-day into a `<=150-token` JSON state passed to stateless single-turn `generateContent()`. | Local vector-compacted episodic memory with automatic semantic pruning. | AI / Engineering |
| **`F-05`** | **Cloud Geospatial Enrichment** (`ONLY_IN_CLOUD` + Google Maps Grounding via Server Prompt Templates) | **Must** | Uses coarse device coordinates + `templateGenerativeModel` (`voxbridge-scene-grounding-v1`) on `M-04` (`ONLY_IN_CLOUD`) with Google Maps Grounding to inject real place context (pharmacy, clinic, café). | Indoor beacon + geofenced hospital department vocabularies. | AI / Backend |
| **`F-06`** | **Language-Aware Multilingual & Expressive Voice Synthesis** (`PREFER_IN_CLOUD` + `gemini-3.8-flash-tts` + local `AudioManager` file cache) | **Must** | Routes English intent locally (`AICore` English/Korean validation rule) and escalates Hindi/Marathi/Indic generation (`M-03`) + expressive speech (`gemini-3.8-flash-tts` on `M-04`), caching audio in `context.cacheDir/tts_cache/` (`AudioManager.playAudio(File)`). | 22 Eighth Schedule Indian languages with custom patient voice-banking clones. | AI / Android |
| **`F-07`** | **Cross-Platform Firestore Offline Sync** (`utterances`, `caregiverPrompts` ↔ `YesNoController`, `therapyBoards` → `QuickChatManager`, `lexicon`, `typingTrials`, `hybridTelemetry`) | **Must** | Real-time bidirectional sync over a 6-char `roomCode` (`E-01`) with Firestore `PersistentCacheSettings` (Android) and `persistentLocalCache` (Web); fixes `MainActivity` mode guard via `handleRemoteCaregiverPrompt()` and hooks `YesNoController.accept()`. | End-to-end encrypted multi-clinic FHIR `Communication` & `Observation` sync. | Engineering / Full-Stack |
| **`F-08`** | **Chrome 139+ SLP & Caregiver Workbench** (`firebase/ai` v12.5.0+, 9,216-token on-device therapy board generator, user-gesture `initializeDeviceModel()`, live Caregiver Yes/No loop) | **Must** | React 19 + TypeScript + Vite + Tailwind v4 web app (`VoxBridge/web/`) deployed on Firebase Hosting; includes user-gesture `initializeDeviceModel()` progress bar, 9,216-token local therapy board builder, 4 sample scenes, and Offline/Online Replay Bar. | Multi-patient SLP clinic roster, CPT `92607`/`92608` insurance billing export, and IEP goal tracking. | Web / Design |
| **`F-09`** | **Live Hybrid Provenance & FinOps Telemetry HUD** (`result.response.inferenceSource`, `ms`, `$0.00`, `0B PII`) | **Must** | Every Android & Web screen displays a live badge reading `response.inferenceSource` (`ON_DEVICE` vs `IN_CLOUD`), latency (`ms`), `$0.00` local cost, and `0B PII` egress, persisted to Firestore `hybridTelemetry` (`E-06`). | Organization-wide FinOps dashboard with automated spend-cap alerts and carbon-saved ledger. | Full-Stack / Ops |
| **`F-10`** | **Firebase App Check & Remote Config Control Plane** (`PlayIntegrity` / `Debug` split + Web `ReCaptchaEnterpriseProvider` + `useLimitedUseAppCheckTokens: true` + `gemini-3.8-flash` Remote Config) | **Must** | Build-variant split `AppCheckInstaller.kt` (`src/debug` vs `src/release`), Web `ReCaptchaEnterpriseProvider`, `useLimitedUseAppCheckTokens: true`, and Remote Config (`active_cloud_model: "gemini-3.8-flash"`, zero legacy deprecated model strings). | Automated token rotation, anomaly rate-limiting, and regional Vertex AI failover. | Security / Ops |

---

## 6. Canonical Data Entities (`E-01`..`E-06`)

All entities live under Cloud Firestore root collection `rooms/{roomCode}` with offline persistence enabled on both Android and Web:

| Entity ID | Name | Firestore Path / Storage | Primary Key | Description & Key Fields |
|---|---|---|---|---|
| **`E-01`** | **`RoomSession`** | `rooms/{roomCode}` + Android `SharedPreferences("voxbridge_prefs")` | `roomCode` (`String`, 6-char uppercase alphanumeric, e.g., `VX94KP`) | Links the Android Pocket Communicator with the Chrome 139+ SLP/Caregiver Workbench. Fields: `roomCode`, `createdAt`, `lastActiveAt`, `activeLanguage` (`en`, `hi`, `mr`), `activeCloudModel`, `patientAlias`, `deviceStatus`. |
| **`E-02`** | **`UtteranceEvent`** | `rooms/{roomCode}/utterances/{utteranceId}` | `utteranceId` (`UUID`) | Spoken or selected phrase event. Fields: `utteranceId`, `text`, `localizedText`, `language`, `tone` (`WARM_HAPPY`, `NEUTRAL_CALM`, `URGENT_DISTRESS`), `urgencyLevel` (`LOW`, `MEDIUM`, `CRITICAL`), `inferenceSource` (`ON_DEVICE` \| `IN_CLOUD`), `InferenceMode`, `latencyMs`, `estimatedCostUsd`, `piiBytesEgress` (`0`), `placeContext`, `audioCacheKey`, `createdAt`. |
| **`E-03`** | **`CaregiverPrompt`** | `rooms/{roomCode}/caregiverPrompts/{promptId}` | `promptId` (`UUID`) | Live Yes/No question pushed from Chrome Workbench to Android `YesNoOverlay`. Fields: `promptId`, `questionText`, `senderRole` (`CAREGIVER` \| `SLP`), `status` (`PENDING` \| `ANSWERED`), `response` (`YES` \| `NO` \| `null`), `createdAt`, `answeredAt`, `responseLatencyMs`. |
| **`E-04`** | **`TherapyBoard`** | `rooms/{roomCode}/therapyBoards/{boardId}` | `boardId` (`UUID`) | 8-tile contextual speech rehab board generated on Chrome 139+ (`9,216-token` Nano 4) and synced into Android `QuickChatManager`. Fields: `boardId`, `title`, `scenarioTag` (`Pharmacy`, `Hospital`, `Transit`, `Dinner`), `tiles` (`Array<{id, label, spokenPhrase, category, iconTag}>`), `generatedBySource` (`ON_DEVICE` \| `IN_CLOUD`), `createdAt`. |
| **`E-05`** | **`LexiconEntry` / `TypingTrial`** | `rooms/{roomCode}/lexicon/{wordId}` & `rooms/{roomCode}/typingTrials/{trialId}` | `wordId` / `trialId` | Personalized word bank frequency/mastery (`word`, `frequency`, `lastUsedAt`, `language`) and motor/gaze typing telemetry (`trialId`, `targetPhrase`, `wpm`, `dwellMs`, `errorCount`, `completedAt`) synced from `UserDataManager`. |
| **`E-06`** | **`HybridTelemetryEvent`** | `rooms/{roomCode}/hybridTelemetry/{eventId}` | `eventId` (`UUID`) | Per-call observability record bridging Firebase Console's on-device monitoring blind spot. Fields: `eventId`, `platform` (`ANDROID` \| `WEB_CHROME`), `modelId` (`M-01`..`M-04`), `inferenceMode`, `inferenceSource` (`ON_DEVICE` \| `IN_CLOUD`), `latencyMs`, `inputTokensEst`, `outputTokensEst`, `costSavedUsd`, `rawPiiEgressBytes` (`0`), `fallbackReason`, `thermalTier` (`FULL`, `DEGRADED`, `SAFE_MODE`), `timestamp`. |

---

## 7. Canonical AI Models (`M-01`..`M-04`)

| Model ID | Instance Name | Firebase `InferenceMode` | Local Engine (Web / Android) | Cloud Engine (via Remote Config) | Max Context / Output Budget | Primary Task & Guardrail |
|---|---|---|---|---|---|---|
| **`M-01`** | **`privacyVaultModel`** | `InferenceMode.ONLY_ON_DEVICE` | Chrome 139+ Gemini Nano 4 / Android AICore Gemini Nano 4 (`PREVIEW`) | *None (Throws on cloud fallback — mathematically 0B egress)* | 4,000 in / `<=120` out tokens | Scrubs raw PII/PHI, extracts anonymous scene object tags (`["inhaler_blue", "water_glass"]`), and classifies `smilingProbability` + gaze urgency locally. |
| **`M-02`** | **`edgeReflexModel`** | `InferenceMode.PREFER_ON_DEVICE` | Chrome 139+ Gemini Nano 4 (9,216 ctx) / Android AICore Gemini Nano 4 (`Bitmap` + text) | `gemini-3.5-flash-lite` or `gemini-3.8-flash` | 4,000 in (Android) / 9,216 in (Web); `<=180` out tokens | `<140ms` speculative 4-tile JSON reflex from rear-camera `Bitmap` + 150-token rolling state; 9,216-token SLP therapy board generation on Chrome 139+. |
| **`M-03`** | **`multilingualResilientModel`** | `InferenceMode.PREFER_IN_CLOUD` | Chrome 139+ / Android AICore Gemini Nano 4 (offline English fallback) | `gemini-3.8-flash` | 1M cloud ctx / 4,000 local fallback ctx; `<=220` out tokens | Culturally nuanced Hindi, Marathi, Tamil, and multilingual utterance expansion when online; gracefully degrades to local English tiles if offline. |
| **`M-04`** | **`groundedOracleModel`** | `InferenceMode.ONLY_IN_CLOUD` | *None (Cloud-only capabilities)* | `gemini-3.8-flash` / `gemini-4-hydrogen` + **Google Maps Grounding** + **`gemini-3.8-flash-tts`** | 1M cloud ctx; audio PCM/MP3 stream + grounded JSON | Executes `templateGenerativeModel` (`voxbridge-scene-grounding-v1`) with Google Maps Grounding and synthesizes expressive neural voice cached to disk. |

---

## 8. Canonical Client-to-Edge/Cloud API Surface (`API-01`..`API-08`)

Because VoxBridge is a zero-middleman **Firebase AI Logic + Cloud Firestore** architecture (eliminating custom Node/Python backend servers as celebrated in `firebase.blog` Customer Spotlights), our API surface comprises **4 Firebase AI Logic SDK Contracts (`API-01`..`API-04`)** and **4 Real-Time Firestore Sync Contracts (`API-05`..`API-08`)**, all documented in `docs/03-engineering/API_SPEC.md` and `api/openapi.yaml`:

- **`API-01`**: `sanitizeSceneAndAffect` (`M-01 privacyVaultModel`, `ONLY_ON_DEVICE`) — Local face/PII scrubbing & facial tone JSON extraction.
- **`API-02`**: `generateReflexTiles` (`M-02 edgeReflexModel`, `PREFER_ON_DEVICE`) — Single-turn `<140ms` 4-tile structured JSON prediction from `Bitmap`/`JPEG` + 150-token rolling state.
- **`API-03`**: `expandMultilingualUtterance` (`M-03 multilingualResilientModel`, `PREFER_IN_CLOUD`) — Indic/multilingual conversational phrasing with offline local fallback.
- **`API-04`**: `groundLocationAndSynthesizeSpeech` (`M-04 groundedOracleModel`, `ONLY_IN_CLOUD`) — Server Prompt Template + Google Maps Grounding + `gemini-3.8-flash-tts` audio generation.
- **`API-05`**: `syncRoomSession` (`Firestore: rooms/{roomCode}`) — Pair Android Communicator and Chrome 139+ Workbench via 6-character `roomCode` (`E-01`).
- **`API-06`**: `publishUtteranceAndTelemetry` (`Firestore: rooms/{roomCode}/utterances` & `hybridTelemetry`) — Stream spoken tiles (`E-02`) and FinOps provenance (`E-06`).
- **`API-07`**: `dispatchAndAnswerCaregiverPrompt` (`Firestore: rooms/{roomCode}/caregiverPrompts/{promptId}`) — Bidirectional caregiver Yes/No prompt & `YesNoController` answer loop (`E-03`).
- **`API-08`**: `publishTherapyBoard` (`Firestore: rooms/{roomCode}/therapyBoards/{boardId}`) — Push 8-tile SLP rehabilitation board (`E-04`) from Chrome 139+ into Android `QuickChatManager`.

---

## 9. Tech Stack & External Integrations Summary

| Layer | Technology Choice | Verified Version | Purpose |
|---|---|---|---|
| **Android App (`VoxBridge/app/`)** | Java 11 + Kotlin `2.1.0` + Android Jetpack + CameraX `1.1.0` + MediaPipe `0.10.14` + ML Kit Face Detection `16.1.5` | `compileSdk 35`, `minSdk 26`, `targetSdk 34`, Gradle `8.13` (Android Studio JBR 21) | Native eye-gaze dwell, `smilingProbability`, explicit rear-camera `"Scene"` capture, `YesNoOverlay`, and local TTS cache. |
| **Android Firebase SDKs** | `firebase-bom` + `firebase-ai` + `firebase-ai-ondevice` + `firebase-firestore` + `firebase-config` + `firebase-auth` + `firebase-appcheck-playintegrity` / `debug` | `firebase-bom:34.14.0` (`firebase-ai:18.2.0`, `firebase-ai-ondevice:16.0.0-beta08`) | 4-mode hybrid inference via Android AICore Gemini Nano 4 & Cloud Gemini, offline Firestore sync, Remote Config, and App Check. |
| **Web Workbench (`VoxBridge/web/`)** | React `19.0.0` + TypeScript `5.7+` + Vite `6.x` + Tailwind CSS `v4.0` + Lucide Icons | Node `22+`, Chrome Desktop `v139+` | SLP & Caregiver Workbench with 9,216-token local therapy board generator, Live Yes/No loop, and FinOps HUD. |
| **Web Firebase SDK** | `firebase` (modular JS SDK: `firebase/ai`, `firebase/firestore`, `firebase/app-check`, `firebase/remote-config`, `firebase/auth`) | `v12.5.0+` / `v13.0.0+` | Chrome Built-in AI (`window.LanguageModel` Gemini Nano 4) hybrid wrapper, `persistentLocalCache`, and App Check (`ReCaptchaEnterpriseProvider`). |
| **External Integrations** | **Google Maps Grounding** (via Firebase AI Logic), **Gemini TTS (`gemini-3.8-flash-tts`)**, **Google Play Services Location (`21.3.0`)**, **Digital India Bhashini** (v1 roadmap) | Production APIs (Nov 2026) | Location-grounded vocabulary, natural expressive voice synthesis, and offline audio caching. |
| **Hosting & CI/CD** | **Firebase Hosting** + **GitHub Actions** (`ci-voxbridge.yml`) | `firebase-tools v15.37.0` | Live testable URL for judges + automated Android unit test, release/debug build, and Web Vitest verification. |

---

## 10. Top Risks (`R-01`..`R-08`) & Architecture Decisions (`ADR-0001`..`ADR-0005`)

### Risk Register Summary
- **`R-01` (Tech — Critical):** Legacy Gemini 2.5 series deprecation on December 1, 2026 (9 days before judging). *Mitigation:* Zero legacy model strings in repo; Remote Config defaults to `gemini-3.8-flash`, `gemini-3.5-flash-lite`, and `gemini-4-hydrogen`.
- **`R-02` (Tech — High):** Multi-turn `startChat()` unsupported on-device on Web and Android (forces 100% cloud fallback). *Mitigation:* Stateless single-turn `generateContent()` with `<=150-token` rolling JSON state compactor (`F-04`, `ADR-0002`).
- **`R-03` (Hardware — High):** Judge laptop lacks Chrome 139 flags or `<22 GB` free disk space. *Mitigation:* `PREFER_ON_DEVICE` seamlessly falls back to `gemini-3.8-flash` in cloud + built-in **Simulated Offline/Online Replay Bar** & 4 pre-loaded sample scenes.
- **`R-04` (Security — Critical):** Mandatory App Check enforcement (Nov 2, 2026) causing `403 PERMISSION_DENIED` or debug token leak in Git. *Mitigation:* Debug/Release source-set split (`ADR-0004`), `.gitignore` enforcement, and `useLimitedUseAppCheckTokens: true`.
- **`R-05` (Privacy/Legal — High):** Raw camera frames of bystanders/patients leaking to cloud during fallback (HIPAA / DPDP Act ₹250 Cr violation). *Mitigation:* Upstream `M-01 privacyVaultModel` (`ONLY_ON_DEVICE`) guarantees 0-byte raw photo egress; rear camera is only triggered on explicit `"Scene"` tap (`ADR-0005`).
- **`R-06` (Platform — Medium):** Android AICore validated only for English and Korean; throttles on outputs `>256 tokens` or high thermal state. *Mitigation:* Keep local output `<=180 tokens`, forward `SensorHealthController.PerformanceTier` to `FirebaseHybridAIManager`, and route Indic speech to `M-03`/`M-04` with local file caching (`F-06`).
- **`R-07` (UX/Sync — Medium):** Android `MainActivity.onSentenceForPatient()` ignores caregiver prompts outside `"Text"` mode. *Mitigation:* Dedicated `handleRemoteCaregiverPrompt()` UI-thread handler + `YesNoController.accept()` Firestore callback (`ADR-0003`).
- **`R-08` (Quota — Medium):** Gemini Developer API Free Tier (`GoogleAIBackend`) 15 RPM limit during judging. *Mitigation:* 86% of calls execute on-device at 0 RPM; cloud TTS and phrase expansions are cached in local storage and Firestore.

### Architecture Decision Records (`docs/03-engineering/adr/`)
- **`ADR-0000`**: MADR Decision Record Template
- **`ADR-0001`**: Four-Mode Firebase AI Logic Hybrid Routing (`ONLY_ON_DEVICE`, `PREFER_ON_DEVICE`, `PREFER_IN_CLOUD`, `ONLY_IN_CLOUD`)
- **`ADR-0002`**: Stateless Single-Turn Rolling State Compaction Instead of `startChat()`
- **`ADR-0003`**: Cross-Platform Cloud Firestore Offline Sync & Bidirectional `YesNoOverlay` Loop
- **`ADR-0004`**: Firebase App Check Debug/Release Source-Set Split & Limited-Use Token Protection
- **`ADR-0005`**: Front-Camera Eye-Gaze / Affect Vault vs. Explicit Rear-Camera Single-Bitmap Scene Capture

---

## 11. Non-Goals & Hackathon Constraints

- **Explicit Non-Goals:**
  1. No native Windows or macOS desktop binaries (ineligible under `#BuildHybridAI 2026` rules).
  2. No direct calls to OpenAI (`gpt-4o-mini`), Bolna, Sarvam, Plivo, or raw REST Gemini endpoints (all legacy Bolna code has been purged from `VoxBridge/`).
  3. No bundled multi-gigabyte `.tflite` or `WebLLM` weights when OS-shared AICore and Chrome Prompt API provide 0 MB bundle bloat.
- **Hackathon Constraints:**
  - **Submission Deadline:** November 30, 2026 @ 2:00 PM PT.
  - **Judging Window:** December 10–16, 2026 (Two-Stage Gate + 4 equally weighted 25% criteria broken sequentially by Tech Implementation → Design → Potential Impact → Quality of Idea).
  - **Mandatory Artifacts:** Live Firebase Hosting URL, Public GitHub repo with `Apache-2.0` `LICENSE` visible in About widget, and `<=3:00` YouTube demo video showing the user, problem, and live `ON_DEVICE` vs `IN_CLOUD` provenance HUD within the **first 30 seconds**.

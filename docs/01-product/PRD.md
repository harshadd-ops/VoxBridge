# Product Requirements Document (PRD) — VoxBridge
> Project: VoxBridge · Owner: Product Management · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [PERSONAS](./PERSONAS.md) · [USER_STORIES](./USER_STORIES.md) · [FEATURES](./FEATURES.md) · [ARCHITECTURE](../03-engineering/ARCHITECTURE.md)

---

## 1. Background & Problem Statement (Grounded in Data)

1. **Global Assistive Technology Deficit:** According to the WHO & UNICEF *Global Report on Assistive Technology*, **2.5 billion people** require one or more assistive products, rising to 3.5 billion by 2050, yet access drops below 10% in low- and middle-income regions. Over **97 million** individuals globally experience severe speech impairments due to stroke-induced expressive aphasia, ALS/MND, traumatic brain injury, cerebral palsy, or non-speaking autism (`arXiv:2503.17479`).
2. **The Conversational Turn-Taking Breakdown:** Natural spoken human conversation operates on a **200ms–500ms** turn-taking window. Traditional symbol-grid AAC apps force motor- or speech-impaired users (`P-01`, `P-04`) to navigate 4–6 nested taxonomy levels at **8–12 words per minute (WPM)** (`aclanthology.org/2025.findings-emnlp.826`), resulting in an 8–14 second delay ("conversational death valley") during which conversation partners interrupt or walk away.
3. **Prohibitive Cost & Subscription Backlash:** Proprietary eye-gaze and symbol AAC hardware/software (*Tobii Dynavox TD Snap*, *Proloquo2Go*) costs **₹20,000 to ₹12,50,000 ($249 to $15,000+)** and has increasingly shifted to recurring monthly subscriptions, sparking widespread practitioner revolt on `r/slp` (`reddit.com/r/slp/comments/1d3f8vz`).
4. **The Cloud vs. Edge Architectural Deadlock:**
   - **Pure-Cloud Wrappers Fail:** Cloud-only LLM AAC prototypes (*Gaze Link*) suffer 1,500–2,800ms network round-trips, fail completely in hospital radiology basements, elevators, and rural clinics (`PMC12829281`), risk €54,000/13h billing spikes (`HN #47792521`), and violate HIPAA Safe Harbor and India's DPDP Act 2023 (up to ₹250 Cr penalty) by streaming unredacted camera frames of family members and medical labels.
   - **Pure-Edge SLMs Fail:** Roughly 60% of desktop browsers fail Chrome's 22 GB free-disk gate (`HN #40834600`); Android AICore Gemini Nano 4 is validated strictly for English (`en`) and Korean (`ko`) and caps context at 4,000 tokens (`<=256` output tokens); and local SLMs lack live **Google Maps Grounding** and expressive multilingual **Gemini TTS (`gemini-3.8-flash-tts`)**.

---

## 2. Goals & Non-Goals

### Goals
1. **Sub-140ms Offline Scene-to-Speech Reflex:** Deliver 4 contextually grounded conversational tiles in `<140ms` p50 on-device (`M-02 edgeReflexModel`) from an explicit rear-camera `"Scene"` capture (`F-03`) + 150-token compacted conversation state (`F-04`) at `$0.00` marginal cost.
2. **Mathematically Zero Biometric Egress:** Process front-camera eye-gaze dwell and ML Kit `smilingProbability` facial tone exclusively via `M-01 privacyVaultModel` (`InferenceMode.ONLY_ON_DEVICE`, `F-02`) with `0 bytes` of raw camera/face cloud egress.
3. **Cloud Geospatial & Multilingual Voice Flywheel:** Escalate sanitized intent tags to `M-03` (`PREFER_IN_CLOUD`) and `M-04` (`ONLY_IN_CLOUD` + Google Maps Grounding + `gemini-3.8-flash-tts`) for Hindi, Marathi, and location-aware speech (`F-05`, `F-06`), caching audio locally via `AudioManager` and Firestore so repeat phrases work offline forever.
4. **Cross-Platform Clinical Synchronization:** Synchronize the Android Pocket Communicator (`com.vakyam.app`) with the Desktop Chrome 139+ SLP & Caregiver Workbench (`VoxBridge/web/`) via **Cloud Firestore Offline Persistence** (`F-07`, `F-08`).
5. **Full Observability & Security Compliance:** Render a live `result.response.inferenceSource` FinOps HUD (`F-09`) and enforce **Firebase App Check** (`useLimitedUseAppCheckTokens: true`) + **Remote Config** (`gemini-3.8-flash`) (`F-10`).

### Non-Goals
1. Native Windows or macOS desktop applications (ineligible under `#BuildHybridAI 2026` Official Rules §5).
2. Direct REST calls to OpenAI, Bolna, Sarvam, Plivo, or raw `@google/generative-ai` endpoints bypassing **Firebase AI Logic**.
3. Bundling multi-gigabyte `.tflite` or `WebLLM` model weights inside the APK or web bundle.
4. Using `startChat()` on hybrid models (unsupported on-device on Web and Android) or any legacy Gemini 2.5 series model strings.

---

## 3. Success Metrics Summary

| Metric ID | Metric Name | Baseline | MVP Target (Hackathon) | v1 Target (Production) |
|---|---|---|---|---|
| **`KPI-01`** | **On-Device Scene-to-Tile Latency (p50 / p95)** | `2,500ms` (cloud-only) | **`< 140ms` p50 / `< 240ms` p95** | `< 100ms` p50 / `< 180ms` p95 |
| **`KPI-02`** | **Total Time-to-Contextual-Utterance (TTCU)** | `8,500ms – 14,000ms` | **`< 1,200ms`** (1 gaze dwell / tap) | `< 900ms` |
| **`KPI-03`** | **On-Device Inference Offload Ratio** | `0%` | **`>= 85%` (`86.4%` benchmarked)** | `>= 88%` |
| **`KPI-04`** | **Raw PII / Biometric Cloud Egress** | Unbounded | **`0 Bytes`** (`ONLY_ON_DEVICE` vault) | `0 Bytes` |
| **`KPI-05`** | **Cross-Platform Caregiver Yes/No Sync Latency** | N/A (No sync) | **`< 250ms` online / `100%` offline queue** | `< 150ms` |
| **`KPI-06`** | **Monthly Cloud AI COGS per Active Patient** | `₹1,540 ($18.40)` | **`₹94 ($1.12)` (`93.9%` reduction)** | `₹65 ($0.78)` |

---

## 4. Personas Summary (`P-01`..`P-04`)

- **`P-01` Ramesh Kulkarni (64, Pune — Post-Stroke Expressive Aphasia Communicator):** Uses Android phone (`com.vakyam.app`) via eye-gaze dwell and single-tap scene capture; speaks Marathi, Hindi, and English.
- **`P-02` Ananya Kulkarni (34, Pune — Family Caregiver):** Uses Chrome 139+ Caregiver Workbench to send remote Yes/No checks (`E-03`) to Ramesh's `YesNoOverlay` and monitor daily utterances (`E-02`).
- **`P-03` Dr. Meera Nair (38, Mumbai — Speech-Language Pathologist):** Uses Desktop Chrome 139+ SLP Workbench (`9,216-token` on-device Gemini Nano 4) to build custom 8-tile therapy boards (`E-04`) and review typing trial telemetry (`E-05`).
- **`P-04` Aarav Sharma (9, Delhi NCR — Pediatric Non-Speaking Autism Communicator):** Uses Android tablet/phone with high-contrast `>=64dp` tiles and strict zero-egress camera privacy (`0B PII`).

---

## 5. Scope Phasing: MVP (Hackathon) vs. v1 (Production) vs. v2 (Scale)

| Scope Tier | Included Capabilities |
|---|---|
| **MVP (Hackathon — Nov 30, 2026)** | All 10 Must-Have features (`F-01`..`F-10`), 6 Firestore entities (`E-01`..`E-06`), 4 Firebase AI Logic model instances (`M-01`..`M-04`), Android APK (`com.vakyam.app`) with 311+ passing unit tests, Chrome 139+ React 19 Workbench (`VoxBridge/web/`) deployed on Firebase Hosting, 4 pre-loaded sample scenes, and Simulated Offline/Online Replay Bar. |
| **v1 (Production — Q1 2027)** | Multi-patient SLP clinic roster, ABDM Health ID / FHIR `Communication` export, Bhashini 22-language voice-pack sync, CPT `92607`/`92608` reimbursement report generator, and iOS companion (`FirebaseAILogic` `HybridModel`). |
| **v2 (Scale — Q3 2027)** | Bluetooth smart-glasses ambient camera relay, personalized dysarthric voice banking, and school-district ChromeOS enterprise fleet provisioning. |

---

## 6. Functional Requirements (`F-01`..`F-10`)

### `F-01`: 4-Mode Firebase AI Logic Hybrid Router (Priority: Must)
- **Description:** Instantiate and orchestrate four distinct `GenerativeModel` instances (`M-01 privacyVaultModel` = `ONLY_ON_DEVICE`, `M-02 edgeReflexModel` = `PREFER_ON_DEVICE`, `M-03 multilingualResilientModel` = `PREFER_IN_CLOUD`, `M-04 groundedOracleModel` = `ONLY_IN_CLOUD`) across Android (`FirebaseHybridAIManager.kt`) and Web (`hybridAiEngine.ts`).
- **Mapped User Stories:** `US-01`, `US-02`, `US-09`
- **Acceptance Criteria:**
  1. Both Android and Web initialize `FirebaseAI` / `getAI` using `GoogleAIBackend` (Gemini Developer API Free Tier).
  2. Every hybrid model enforces a flat, 1-level `Schema.object` structured JSON output (`responseSchema` / `responseConstraint`) so fallback between local Gemini Nano 4 and cloud `gemini-3.8-flash` never breaks UI parsing.
  3. On Android, `FirebaseAIOnDevice.checkStatus()`, `download()`, and `onDeviceExtension?.warmUp()` are invoked on startup/screen entry; on Web, `initializeDeviceModel()` is bound strictly to a user click gesture.

### `F-02`: Front-Camera Eye-Gaze Dwell & `smilingProbability` Tone Context (Priority: Must)
- **Description:** Continuously bind `LENS_FACING_FRONT` in `MainActivity.java` for eye-gaze tracking (`MediaPipe`) and facial affect (`GoogleFaceDetector.smilingProbability`), classifying emotional tone (`WARM_HAPPY`, `NEUTRAL_CALM`, `URGENT_DISTRESS`) via `ClinicalContextHelper.kt` and `M-01` (`ONLY_ON_DEVICE`).
- **Mapped User Stories:** `US-03`, `US-04`
- **Acceptance Criteria:**
  1. `GoogleFaceDetector.java` exposes `getSmilingProbability()` (`Float`, `-1.0f` to `1.0f`).
  2. `ClinicalContextHelper.resolveFacialTone(smilingProb)` and `detectUrgencyLevel(text, smilingProb)` are annotated with `@JvmStatic` and covered by JUnit tests (`ClinicalContextHelperTest.kt`).
  3. Zero bytes of front-camera imagery or facial landmarks ever transmit over the network (`rawPiiEgressBytes == 0`).

### `F-03`: Explicit Rear-Camera `"Scene"` Single-Bitmap Capture → `<140ms` On-Device 4-Tile JSON Reflex (Priority: Must)
- **Description:** Provide an explicit `"Scene"` button in the Android communicator UI that pauses front-camera gaze binding, switches CameraX to `LENS_FACING_BACK` to capture a single upright `Bitmap` (`<=1024px`), invokes `M-02 edgeReflexModel` (`PREFER_ON_DEVICE`) to generate 4 contextually grounded utterance tiles in `<140ms`, and immediately restores `LENS_FACING_FRONT` gaze tracking.
- **Mapped User Stories:** `US-01`, `US-05`
- **Acceptance Criteria:**
  1. Camera lens switch completes cleanly on the UI thread without leaking `ProcessCameraProvider` sessions.
  2. Captured `Bitmap` is rotated upright via EXIF/sensor rotation and downscaled so `max(width, height) <= 1024px`.
  3. `M-02` returns 4 JSON tiles (`<=180` output tokens) in `<140ms` p50 on-device, working 100% offline in Airplane Mode.

### `F-04`: Stateless Single-Turn Rolling State Compactor (`<=150 tokens`, no `startChat()`) (Priority: Must)
- **Description:** Maintain multi-turn conversational continuity on-device without calling `startChat()` by compacting the last 3 utterances, active facial tone (`F-02`), urgency level, time-of-day, and coarse place label into a `<=150-token` JSON state passed into stateless single-turn `generateContent()`.
- **Mapped User Stories:** `US-02`, `US-05`
- **Acceptance Criteria:**
  1. Static analysis (`grep`) confirms zero occurrences of `startChat` in `VoxBridge/app/src/` and `VoxBridge/web/src/`.
  2. `RollingStateCompactor` guarantees serialized JSON context never exceeds 150 tokens (600 characters).

### `F-05`: Cloud Geospatial Enrichment (`ONLY_IN_CLOUD` + Google Maps Grounding via Server Prompt Templates) (Priority: Must)
- **Description:** When online and the user taps `"Ground in Location"`, invoke `M-04 groundedOracleModel` (`ONLY_IN_CLOUD`) via `templateGenerativeModel("voxbridge-scene-grounding-v1")` with **Google Maps Grounding** and coarse GPS coordinates (`play-services-location` / Web Geolocation API) to enrich tiles with real venue context.
- **Mapped User Stories:** `US-06`
- **Acceptance Criteria:**
  1. `templateGenerativeModel` is called strictly on the pure-cloud `M-04` instance (never on hybrid `OnDeviceConfig` models).
  2. Place-grounded tiles are cached in Firestore (`E-02`, `E-04`) so repeat visits to the same coordinate bounding box resolve offline.

### `F-06`: Language-Aware Multilingual & Expressive Voice Synthesis (`PREFER_IN_CLOUD` + `gemini-3.8-flash-tts` + local `AudioManager` cache) (Priority: Must)
- **Description:** Route English tile generation locally via `M-02`, and escalate Hindi (`hi`), Marathi (`mr`), and multilingual utterance expansion to `M-03` (`PREFER_IN_CLOUD`) and expressive audio generation to `M-04` (`gemini-3.8-flash-tts`), caching output audio files in `context.cacheDir/tts_cache/` (`AudioManager.playAudio(File)`).
- **Mapped User Stories:** `US-07`, `US-08`
- **Acceptance Criteria:**
  1. Selecting Hindi or Marathi never triggers an unsupported-language error on Android AICore.
  2. Synthesized TTS audio files are saved to disk keyed by content hash (`audioCacheKey`); re-tapping the same tile plays from disk in `<15ms` even in Airplane Mode.

### `F-07`: Cross-Platform Firestore Offline Sync (`rooms/{roomCode}`) (Priority: Must)
- **Description:** Synchronize `utterances` (`E-02`), `caregiverPrompts` (`E-03`) ↔ `YesNoController`, `therapyBoards` (`E-04`) → `QuickChatManager`, `lexicon` & `typingTrials` (`E-05`), and `hybridTelemetry` (`E-06`) across Android and Chrome 139+ using a 6-character alphanumeric `roomCode` (`E-01`) with offline persistence enabled.
- **Mapped User Stories:** `US-10`, `US-11`, `US-12`
- **Acceptance Criteria:**
  1. Android initializes `FirebaseFirestore` with `PersistentCacheSettings` inside `UserDataManager.onCreate()`; Web initializes Firestore with `persistentLocalCache({ tabManager: persistentMultipleTabManager() })`.
  2. `MainActivity.handleRemoteCaregiverPrompt(promptId, question)` displays `YesNoOverlay` regardless of whether the user is in `"Text"`, `"Gaze"`, or `"QuickChat"` mode.
  3. Answering `YES` or `NO` on `YesNoOverlay` triggers `YesNoController.accept()`'s callback and updates `rooms/{roomCode}/caregiverPrompts/{promptId}` to `status: "ANSWERED"`.

### `F-08`: Chrome 139+ SLP & Caregiver Workbench (`VoxBridge/web/`) (Priority: Must)
- **Description:** Desktop Chrome 139+ React 19 + TypeScript application using `firebase/ai` (`v12.5.0+`), featuring user-gesture `initializeDeviceModel()`, a 9,216-token on-device SLP Therapy Board generator (`E-04`), 4 pre-loaded multimodal sample scenes, a live Caregiver Yes/No prompt console (`E-03`), and a Simulated Offline/Online Replay Bar.
- **Mapped User Stories:** `US-09`, `US-10`, `US-11`
- **Acceptance Criteria:**
  1. Clicking `"Activate On-Device AI"` triggers `await model.initializeDeviceModel(onProgress)` with a `0%–100%` visual progress bar.
  2. With Chrome DevTools Network set to `Offline`, the SLP can generate an 8-tile structured JSON therapy board using local Gemini Nano 4 (`9,216-token` context).
  3. Includes 4 one-click sample scenes (`Pharmacy Counter`, `Transit Station`, `Hospital Triage`, `Family Dinner`) and the Replay Bar for laptops without Chrome flags.

### `F-09`: Live Hybrid Provenance & FinOps Telemetry HUD (Priority: Must)
- **Description:** Render a persistent top-bar HUD and per-card badge on both Android and Web displaying `result.response.inferenceSource` (`ON_DEVICE` vs `IN_CLOUD`), latency in `ms`, `$0.00` local cost, `0B PII` egress, and cumulative session offload percentage (`E-06`).
- **Mapped User Stories:** `US-13`
- **Acceptance Criteria:**
  1. Visible within the first 30 seconds of the demo and on every generated tile/board.
  2. Persists structured `HybridTelemetryEvent` (`E-06`) documents to `rooms/{roomCode}/hybridTelemetry`.

### `F-10`: Firebase App Check & Remote Config Control Plane (Priority: Must)
- **Description:** Protect all Firebase AI Logic and Firestore calls with **Firebase App Check** (`src/debug` `DebugAppCheckProviderFactory` vs `src/release` `PlayIntegrityAppCheckProviderFactory` on Android; `ReCaptchaEnterpriseProvider` + debug token support on Web; `useLimitedUseAppCheckTokens: true`) and govern cloud model names/thresholds via **Firebase Remote Config** (`active_cloud_model: "gemini-3.8-flash"`).
- **Mapped User Stories:** `US-14`, `US-15`
- **Acceptance Criteria:**
  1. `:app:assembleRelease` compiles cleanly with zero references to `DebugAppCheckProviderFactory`.
  2. Remote Config in-app defaults define `active_cloud_model: "gemini-3.8-flash"`, `fallback_cloud_model: "gemini-3.5-flash-lite"`, `reasoning_cloud_model: "gemini-4-hydrogen"`, `tts_cloud_model: "gemini-3.8-flash-tts"`, `confidence_threshold: 0.78`, and `force_on_device_only: false`.
  3. Zero legacy Gemini 2.5 series strings exist anywhere in the repository.

---

## 7. Non-Functional Requirements (NFRs)

- **Performance:** On-device 4-tile generation (`M-02`) `<140ms` p50 (`<240ms` p95); eye-gaze cursor rendering `>=30 FPS`; Firestore online sync `<250ms` p95.
- **Availability & Offline Continuity:** Core communication (`F-02`, `F-03`, `F-04`), cached therapy boards (`E-04`), and cached TTS audio (`F-06`) must operate with **100% availability in Airplane Mode / zero connectivity**.
- **Thermal & Battery Resilience:** Forward `SensorHealthController.PerformanceTier` (`FULL`, `DEGRADED`, `SAFE_MODE`) to `FirebaseHybridAIManager` to prevent Android AICore thermal throttling or battery quota exhaustion.
- **Accessibility:** WCAG 2.2 Level AAA contrast (`>=7:1`), touch/dwell targets `>=64dp × 64dp`, full keyboard/switch-access navigation, and compliance with India RPwD Act 2016 & GIGW 3.0 (`docs/02-design/ACCESSIBILITY.md`).
- **Security & Privacy:** 0-byte raw camera/biometric egress (`M-01 ONLY_ON_DEVICE`), mandatory App Check (`useLimitedUseAppCheckTokens: true`), Anonymous Auth session scoping, and full compliance with India DPDP Act 2023 and US HIPAA Safe Harbor (`docs/06-security-compliance/PRIVACY.md`).

---

## 8. Assumptions, Dependencies & Release Criteria

- **Assumptions:** Evaluators testing on laptops without Chrome 139 flags or 22 GB free disk space will rely on `PREFER_ON_DEVICE` automatic cloud fallback (`gemini-3.8-flash`) and our built-in Simulated Offline/Online Replay Bar.
- **Dependencies:** Firebase BoM `34.14.0+`, `firebase-ai:18.2.0`, `firebase-ai-ondevice:16.0.0-beta08`, Web `firebase` `v12.5.0+/v13+`, Android Studio JBR 21 for Gradle 8.13 builds.
- **Release Criteria (Definition of Done for Submission):**
  1. `.\gradlew.bat :app:testDebugUnitTest`, `:app:assembleDebug`, and `:app:assembleRelease` pass with 0 errors.
  2. `npm run test` and `npm run build` in `VoxBridge/web/` pass with 0 errors.
  3. Live Firebase Hosting deployment (`*.web.app`) is active and verified syncing with Android over a 6-character `roomCode`.
  4. Root `LICENSE` (`Apache-2.0`), updated `README.md`, and `<=3:00` YouTube video are live.

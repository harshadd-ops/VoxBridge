# User Stories & Gherkin Acceptance Criteria — VoxBridge
> Project: VoxBridge · Owner: Product Management · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [PRD](./PRD.md) · [FEATURES](./FEATURES.md) · [BACKLOG](../08-project/BACKLOG.md)

---

## Epic 1: Sovereign Edge Multimodal AAC Reflex (`F-01`, `F-02`, `F-03`, `F-04`)

### `US-01` — Explicit Rear-Camera Scene-to-4-Tiles Reflex (`F-01`, `F-03` · Priority: Must · Estimate: M)
> **As** Ramesh (`P-01`, aphasic communicator), **I want** to tap the `"Scene"` button to snap what is in front of me and see 4 relevant spoken sentences in under 140ms even when offline, **so that** I can converse naturally without hunting through nested symbol folders.
```gherkin
Scenario: Offline rear-camera scene capture generates 4 structured JSON tiles on-device
  Given the Android Communicator is in Airplane Mode and AICore Gemini Nano 4 is warmed up
  And the front camera is actively tracking eye gaze in MainActivity
  When Ramesh triggers the "Scene" action
  Then CameraX unbinds LENS_FACING_FRONT, captures 1 upright Bitmap (<=1024px) from LENS_FACING_BACK, and restores LENS_FACING_FRONT
  And M-02 (edgeReflexModel, PREFER_ON_DEVICE) executes generateContent() with the Bitmap and <=150-token rolling state
  And 4 structured JSON tiles (<=180 output tokens) render on screen in <140ms p50
  And the Provenance HUD displays "ON_DEVICE · $0.00 · 0B PII"
```

### `US-02` — Stateless Single-Turn Rolling Compaction (`F-04` · Priority: Must · Estimate: S)
> **As** a hybrid AI engineer, **I want** multi-turn conversational context compacted into a `<=150-token` JSON state passed to single-turn `generateContent()` instead of calling `startChat()`, **so that** multi-turn tile prediction executes on-device on both Android and Chrome 139+.
```gherkin
Scenario: Multi-turn conversation stays on-device without calling startChat()
  Given Ramesh has spoken 3 sequential utterances during a session
  When a 4th tile prediction is requested on M-02 (PREFER_ON_DEVICE)
  Then RollingStateCompactor serializes the last 3 utterances, facialTone, and urgencyLevel into <=150 tokens of JSON
  And single-turn generateContent() executes with inferenceSource == "ON_DEVICE"
```

### `US-03` — Zero-Egress Front-Camera Eye-Gaze & Facial Tone Vault (`F-02` · Priority: Must · Estimate: M)
> **As** Ramesh (`P-01`) and Aarav's parents (`P-04`), **I want** front-camera eye gaze and `smilingProbability` processed strictly inside `M-01 privacyVaultModel` (`ONLY_ON_DEVICE`), **so that** raw biometric images and faces never leave the device.
```gherkin
Scenario: Facial affect and gaze urgency are resolved with 0-byte network egress
  Given GoogleFaceDetector extracts smilingProbability = 0.84f from LENS_FACING_FRONT
  When ClinicalContextHelper.resolveFacialTone(0.84f) and M-01 (ONLY_ON_DEVICE) evaluate the context
  Then the resolved tone is "WARM_HAPPY" and rawPiiEgressBytes equals 0
  And if the local on-device model is unavailable, M-01 never falls back to the cloud
```

### `US-04` — Acute Distress & Urgency Detection (`F-02` · Priority: Must · Estimate: S)
> **As** Ramesh (`P-01`), **I want** urgent keywords (`"pain"`, `"help"`, `"dizzy"`) or distressed facial affect to automatically elevate my utterance urgency to `CRITICAL`, **so that** my caregiver is alerted immediately.
```gherkin
Scenario: Distress keyword and low smilingProbability trigger CRITICAL urgency
  Given Ramesh selects or drafts "Chest pain help" with smilingProbability = 0.05f
  When ClinicalContextHelper.detectUrgencyLevel("Chest pain help", 0.05f) runs
  Then UrgencyLevel.CRITICAL is returned and logged in UtteranceEvent (E-02)
```

### `US-05` — Thermal & Battery Quota Resilience (`F-01`, `F-03` · Priority: Must · Estimate: S)
> **As** an Android communicator (`P-01`), **I want** `SensorHealthController` to forward thermal tier changes (`FULL`, `DEGRADED`, `SAFE_MODE`) to `FirebaseHybridAIManager`, **so that** my phone never crashes on AICore battery quota or thermal limits.
```gherkin
Scenario: Thermal degradation adjusts hybrid routing gracefully
  Given SensorHealthController transitions from PerformanceTier.FULL to PerformanceTier.DEGRADED
  When SensorHealthController notifies FirebaseHybridAIManager
  Then local camera capture resolution scales down and AICore BUSY/quota errors fall back cleanly to cached tiles or gemini-3.5-flash-lite
```

---

## Epic 2: Cloud Geospatial & Multilingual Voice Flywheel (`F-05`, `F-06`)

### `US-06` — Google Maps Grounded Vocabulary Enrichment (`F-05` · Priority: Must · Estimate: M)
> **As** Ramesh (`P-01`), **I want** VoxBridge to enrich my communication tiles with my current real-world venue (e.g., pharmacy, clinic, café) using **Google Maps Grounding** on `M-04` (`ONLY_IN_CLOUD`), **so that** my phrases match my exact surroundings.
```gherkin
Scenario: Cloud escalation grounds tiles with Google Maps place context via Server Prompt Template
  Given the Android device is online with coarse location permission granted
  When Ramesh taps "Ground in Location"
  Then M-04 (ONLY_IN_CLOUD) invokes templateGenerativeModel("voxbridge-scene-grounding-v1") with Google Maps Grounding
  And 4 venue-specific tiles are returned with inferenceSource == "IN_CLOUD" and cached to Firestore (E-04)
```

### `US-07` — Language-Aware Hindi & Marathi Utterance Expansion (`F-06` · Priority: Must · Estimate: M)
> **As** Ramesh (`P-01`), **I want** Hindi and Marathi utterance requests to route through `M-03` (`PREFER_IN_CLOUD`, `gemini-3.8-flash`) instead of failing Android AICore's English/Korean local validation limit, **so that** I can speak my native language naturally.
```gherkin
Scenario: Marathi language selection routes cleanly to M-03 PREFER_IN_CLOUD
  Given activeLanguage is set to "mr" (Marathi) in RoomSession (E-01)
  When Ramesh taps an English intent tile to expand into polite Marathi
  Then FirebaseHybridAIManager routes the request to M-03 (PREFER_IN_CLOUD, gemini-3.8-flash)
  And if the device goes offline, M-03 gracefully falls back to local English tiles + cached Marathi phrases
```

### `US-08` — Expressive Gemini TTS with Local `AudioManager` Disk Cache (`F-06` · Priority: Must · Estimate: M)
> **As** Ramesh (`P-01`) and Aarav (`P-04`), **I want** spoken tiles synthesized via `gemini-3.8-flash-tts` (`M-04`) to be cached as local audio files in `context.cacheDir/tts_cache/`, **so that** repeat phrases play instantly offline at `$0.00` cost.
```gherkin
Scenario: Cloud TTS audio is cached locally and replayed offline in <15ms
  Given a phrase is synthesized online via gemini-3.8-flash-tts on M-04
  When the audio stream returns
  Then it is written to context.cacheDir/tts_cache/<sha256>.wav and played via AudioManager.playAudio(File)
  And when the same phrase is tapped later in Airplane Mode, AudioManager plays the cached file directly from disk with 0 cloud calls
```

---

## Epic 3: Chrome 139+ SLP & Caregiver Workbench & Firestore Sync (`F-07`, `F-08`)

### `US-09` — User-Gesture Chrome 139+ On-Device Model Initialization (`F-08` · Priority: Must · Estimate: S)
> **As** Dr. Meera (`P-03`, SLP), **I want** an explicit `"Activate On-Device AI"` button on the Chrome 139+ Workbench that calls `await model.initializeDeviceModel(onProgress)` with a live progress bar, **so that** Chrome's Prompt API initializes cleanly within a transient user gesture.
```gherkin
Scenario: SLP initializes Chrome 139+ Gemini Nano 4 via user click
  Given Dr. Meera opens VoxBridge/web/ in Desktop Chrome 139+
  When she clicks the "Activate On-Device AI Engine" button
  Then hybridModel.initializeDeviceModel() is invoked inside the click handler and updates progress from 0% to 100%
```

### `US-10` — 9,216-Token On-Device SLP Therapy Board Generator (`F-07`, `F-08` · Priority: Must · Estimate: M)
> **As** Dr. Meera (`P-03`), **I want** to generate a custom 8-tile `TherapyBoard` (`E-04`) using Chrome 139+'s 9,216-token local Gemini Nano 4 (`M-02`) and push it via Firestore into Ramesh's Android `QuickChatManager`, **so that** his home device updates automatically at `$0.00` AI cost.
```gherkin
Scenario: SLP generates an 8-tile board offline in Chrome and syncs to Android
  Given Chrome DevTools Network is set to Offline and local Gemini Nano 4 is initialized
  When Dr. Meera selects scenario "Cardiology Follow-up" and clicks "Generate 8-Tile Board"
  Then M-02 generates 8 structured JSON tiles with inferenceSource == "ON_DEVICE"
  And when network reconnects and she clicks "Sync to Patient", rooms/{roomCode}/therapyBoards/{boardId} updates Android QuickChatManager
```

### `US-11` — Live Bidirectional Caregiver Yes/No Prompt Loop (`F-07`, `F-08` · Priority: Must · Estimate: M)
> **As** Ananya (`P-02`, caregiver), **I want** to send a Yes/No question from the Chrome Workbench that triggers `YesNoOverlay` on Ramesh's Android phone and returns his `YES`/`NO` answer in real time, **so that** I can check on his safety from another room or work.
```gherkin
Scenario: Caregiver sends a Yes/No prompt and receives a live answer from Android YesNoOverlay
  Given Android and Chrome Workbench are paired on roomCode "VX94KP" and Android is in Gaze mode
  When Ananya submits "Are you feeling dizzy?" on Chrome Workbench
  Then Firestore creates CaregiverPrompt (E-03) with status = "PENDING"
  And Android MainActivity.handleRemoteCaregiverPrompt() displays YesNoOverlay on the UI thread
  And when Ramesh selects "NO", YesNoController.accept(false) updates Firestore to status = "ANSWERED", response = "NO"
```

### `US-12` — 1-Click Sample Scenes & Simulated Offline/Online Replay Bar (`F-08` · Priority: Must · Estimate: S)
> **As** a Devpost Hackathon Judge, **I want** 4 pre-loaded sample scenes and a Simulated Offline/Online Replay Bar in the Web Workbench, **so that** I can evaluate both `ON_DEVICE` and `IN_CLOUD` execution in 10 seconds even on a laptop without Chrome flags or 22 GB free disk space.
```gherkin
Scenario: Judge tests sample scene with fallback and Replay Bar
  Given a judge opens the live Firebase Hosting URL on a standard laptop
  When the judge clicks Sample Scene "Pharmacy Counter" or toggles the Replay Bar
  Then the Workbench executes PREFER_ON_DEVICE (falling back cleanly to gemini-3.8-flash if local Nano is absent) and displays verified ON_DEVICE vs IN_CLOUD telemetry
```

---

## Epic 4: FinOps Provenance HUD, App Check & Remote Config (`F-09`, `F-10`)

### `US-13` — Live Hybrid Provenance & FinOps Telemetry HUD (`F-09` · Priority: Must · Estimate: S)
> **As** a clinician, developer, or judge, **I want** every AI response on Android and Web to display `result.response.inferenceSource` (`ON_DEVICE` vs `IN_CLOUD`), latency in `ms`, `$0.00` local cost, and `0B PII` egress, **so that** Firebase Console's on-device monitoring blind spot is solved.
```gherkin
Scenario: Provenance HUD updates on every inference call and logs E-06 to Firestore
  When any model M-01..M-04 completes generateContent()
  Then the UI HUD displays inferenceSource, latencyMs, estimatedCostUsd, and piiBytesEgress
  And a HybridTelemetryEvent (E-06) document is written to rooms/{roomCode}/hybridTelemetry
```

### `US-14` — Build-Variant App Check Split & Limited-Use Tokens (`F-10` · Priority: Must · Estimate: S)
> **As** a security engineer, **I want** Android `AppCheckInstaller.kt` split across `src/debug` and `src/release` and Web configured with `ReCaptchaEnterpriseProvider` + `useLimitedUseAppCheckTokens: true`, **so that** `:app:assembleRelease` compiles cleanly and client keys are protected against billing abuse.
```gherkin
Scenario: Release APK builds cleanly with Play Integrity App Check
  When "./gradlew.bat :app:assembleRelease" is executed
  Then src/release/java/com/demo/opencv/firebase/AppCheckInstaller.kt installs PlayIntegrityAppCheckProviderFactory with 0 references to DebugAppCheckProviderFactory
```

### `US-15` — Remote Config Dynamic Model Governance (`F-10` · Priority: Must · Estimate: S)
> **As** an SRE, **I want** cloud model IDs (`gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-4-hydrogen`, `gemini-3.8-flash-tts`) and `confidence_threshold` (`0.78`) governed via **Firebase Remote Config** with zero legacy 2.5 model strings, **so that** the December 1, 2026 deprecation cutover never impacts production or judging.
```gherkin
Scenario: Remote Config supplies active cloud model strings with zero legacy 2.5 references
  When UserDataManager.onCreate() or Web init runs
  Then FirebaseRemoteConfig loads defaults with active_cloud_model = "gemini-3.8-flash" and repo grep finds 0 legacy 2.5 strings
```

# Changelog (`CHANGELOG.md`)

All notable changes to **`VoxBridge`** are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Planned for v0.2.0 (Post-Hackathon Clinical Pilot)
- Native iOS / iPadOS companion app using `FirebaseAILogic` `v12.13.0+` `HybridModel(primary: SystemLanguageModel.default, secondary: cloudModel)`.
- ABDM (`Ayushman Bharat Digital Mission`) health locker opt-in export for longitudinal speech therapy progress reports.
- Expanded offline Indic TTS voice packs for Bengali, Gujarati, Kannada, and Malayalam.

---

## [0.1.0] - 2026-11-27 (`#BuildHybridAI 2026` Submission Release)

### Added (`#BuildHybridAI 2026` New Features `F-01` .. `F-10`)
- **`F-01` 4-Mode Firebase AI Logic Hybrid Router (`FirebaseHybridAIManager.kt` & `web/src/services/hybridAiEngine.ts`):**
  - `M-01 privacyVaultModel` (`InferenceMode.ONLY_ON_DEVICE`): Zero-egress facial tone classification and scene PII scrubbing on Android AICore and Chrome 139+ Gemini Nano 4.
  - `M-02 edgeReflexModel` (`InferenceMode.PREFER_ON_DEVICE`): `<140ms` on-device 4-tile structured JSON generation (`ReflexTileResponseSchema`) with automatic cloud fallback to `gemini-3.5-flash-lite` / `gemini-3.8-flash`.
  - `M-03 multilingualResilientModel` (`InferenceMode.PREFER_IN_CLOUD`): Language-aware Hindi, Marathi, Tamil, and multilingual utterance synthesis with offline fallback.
  - `M-04 groundedOracleModel` (`InferenceMode.ONLY_IN_CLOUD`): Real-world venue enrichment via **Google Maps Grounding** + **Server Prompt Templates** and expressive voice synthesis via **`gemini-3.8-flash-tts`**.
- **`F-02` Front-Camera Affective Tone & Privacy Vault (`ClinicalContextHelper.kt` & `GoogleFaceDetector.java`):**
  - Exposed front-camera `smilingProbability` (`LENS_FACING_FRONT`) feeding `resolveFacialTone()` and `detectUrgencyLevel()` with `0 bytes` of raw photo/video egress.
- **`F-03` Explicit Rear-Camera `"Scene"` Single-Bitmap Reflex (`MainActivity.java`):**
  - Added `"Scene"` capture button that briefly switches CameraX to `LENS_FACING_BACK`, captures 1 upright `<= 1024px` `Bitmap`, generates 4 context-grounded AAC tiles in `<140ms` via `M-02`, and immediately restores `LENS_FACING_FRONT` eye-gaze tracking.
- **`F-04` Stateless Single-Turn Rolling State Compactor:**
  - Replaced unsupported multi-turn `startChat()` calls with single-turn `generateContent()` fed by a compacted `<= 150-token` JSON session state.
- **`F-05` & `F-06` Cloud Geospatial Enrichment & Local `AudioManager` Voice Caching:**
  - Integrated Google Maps Grounding (`M-04`) and `gemini-3.8-flash-tts` with SHA-256 content-addressable local audio file caching (`AudioManager.playAudio(File)` on Android and IndexedDB on Web).
- **`F-07` Cross-Platform Cloud Firestore Offline Sync (`FirestoreSyncRepository.kt` & `web`):**
  - Real-time bidirectional sync under a 6-character `roomCode` (`E-01 RoomSession`) across `utterances` (`E-02`), `caregiverPrompts` <-> `YesNoController` (`E-03`), `therapyBoards` -> `QuickChatManager` (`E-04`), `lexicon` / `typingTrials` (`E-05`), and `hybridTelemetry` (`E-06`).
  - Added `MainActivity.handleRemoteCaregiverPrompt(promptId, question)` and `YesNoController` `onAnswered` callback so remote caregiver `YES`/`NO` checks work seamlessly across all presenter modes.
- **`F-08` Chrome 139+ SLP & Caregiver Web Workbench (`VoxBridge/web/`):**
  - Built React 19 + TypeScript + Vite + Tailwind CSS v4 Workbench with user-gesture `initializeDeviceModel(onProgress)`, **9,216-token on-device `TherapyBoard` generator**, 4 pre-loaded multimodal sample scenes (*Pharmacy Counter*, *Transit Station*, *Hospital Triage*, *Family Dinner*), live Caregiver `Yes/No` loop, and **Simulated Offline/Online Replay Bar**.
- **`F-09` Live Hybrid Provenance & FinOps Telemetry HUD:**
  - Real-time UI badge displaying `result.response.inferenceSource` (`🟢 ON_DEVICE · ms · $0.00 · 0B PII` vs `🔵 IN_CLOUD · Gemini 3.8 Flash + Maps + TTS`) solving the Firebase Console on-device monitoring blind spot.
- **`F-10` Mandatory Firebase App Check Split & Remote Config Dynamic Model Governance:**
  - Split `AppCheckInstaller.kt` across `app/src/debug/` (`DebugAppCheckProviderFactory`) and `app/src/release/` (`PlayIntegrityAppCheckProviderFactory`) plus Web `ReCaptchaEnterpriseProvider` (`useLimitedUseAppCheckTokens: true`).
  - Configured **Firebase Remote Config** defaulting to `gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-4-hydrogen`, and `gemini-3.8-flash-tts` with zero legacy 2.5-generation strings.
- **Complete Company-Grade `/bible` Documentation Set (`docs/00-overview` .. `docs/08-project`), `api/openapi.yaml`, `.github/workflows/ci-voxbridge.yml`, and `/ralph-loop` Task Engine (`.agent/`).**

### Removed
- Purged all legacy third-party Bolna, OpenAI, Sarvam, and Plivo telephony classes and strings from the `VoxBridge/` workspace copy while preserving the untouched original `D:\Vakyam` reference repository.

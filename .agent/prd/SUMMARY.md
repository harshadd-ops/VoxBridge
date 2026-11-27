# VoxBridge — Executive & Architectural Summary (`SUMMARY.md`)

## Project Overview

**VoxBridge** is a **Scene- & Gaze-Aware Speculative Hybrid AAC (Augmentative and Alternative Communication) & Neuro-Rehabilitation Ecosystem** built for the **Google Firebase Hybrid AI Hackathon (`#BuildHybridAI 2026`)**. It bridges two synchronized client surfaces over **Cloud Firestore Offline Persistence**:
1. **Android Eye-Gaze & Scene-Aware Pocket Communicator (`VoxBridge/app/`, `com.vakyam.app`):** Enables non-speaking, aphasic, autistic, and ALS individuals to communicate via MediaPipe eye-gaze dwell, head tracking, or touch with sub-140ms on-device utterance prediction (`PREFER_ON_DEVICE`), zero-egress facial tone detection (`ONLY_ON_DEVICE`), explicit rear-camera scene-to-4-tile generation, and cloud escalation for Google Maps Grounding and expressive multilingual speech (`gemini-3.8-flash-tts`).
2. **Chrome 139+ Caregiver & SLP Workbench (`VoxBridge/web/`):** Enables Speech-Language Pathologists (SLPs) and family caregivers to send live Yes/No questions straight to the communicator's gaze overlay, monitor real-time utterance and vocabulary mastery telemetry, generate personalized therapy boards using Chrome 139+'s **9,216-token on-device Gemini Nano 4** at $0 cost, and inspect fleet-wide hybrid inference provenance (`ON_DEVICE` vs `IN_CLOUD`).

## Core Features (`F-01` – `F-10`)

- **`F-01` 4-Mode Firebase AI Logic Hybrid Router:** Dedicated model instances for `ONLY_ON_DEVICE` (`M-01 privacyVaultModel`), `PREFER_ON_DEVICE` (`M-02 edgeReflexModel`), `PREFER_IN_CLOUD` (`M-03 multilingualResilientModel`), and `ONLY_IN_CLOUD` (`M-04 groundedOracleModel`).
- **`F-02` Front-Camera Eye-Gaze Dwell & `smilingProbability` Tone Context:** Continuous `LENS_FACING_FRONT` gaze tracking and facial affect extraction (`resolveFacialTone()`, `detectUrgencyLevel()`) processed strictly on-device with `0 bytes` raw PII egress.
- **`F-03` Explicit Rear-Camera `"Scene"` Single-Bitmap Capture:** 1-tap/dwell `"Scene"` action briefly switches to `LENS_FACING_BACK`, captures 1 upright `<= 1024px` `Bitmap`, generates 4 context-grounded AAC tiles in `<140ms` via `PREFER_ON_DEVICE` JSON schema, and restores `LENS_FACING_FRONT`.
- **`F-04` Stateless Single-Turn Rolling State Compactor:** Replaces unsupported on-device `startChat()` with single-turn `generateContent()` fed by a compacted `<= 150-token` rolling JSON state.
- **`F-05` Cloud Geospatial Enrichment:** `ONLY_IN_CLOUD` (`gemini-3.8-flash` + Google Maps Grounding via Server Prompt Templates) injects real-world place context (clinics, pharmacies, cafes).
- **`F-06` Language-Aware Multilingual & Expressive Voice Synthesis:** Routes Indic (Hindi, Marathi, Hinglish) and expressive speech to `PREFER_IN_CLOUD` / `ONLY_IN_CLOUD` (`gemini-3.8-flash-tts`) and caches synthesized audio files locally (`AudioManager.playAudio(File)` / IndexedDB) for permanent offline replay.
- **`F-07` Cross-Platform Firestore Offline Sync:** Syncs `rooms/{roomCode}` subcollections (`utterances`, `caregiverPrompts`, `therapyBoards`, `lexicon`, `typingTrials`, `hybridTelemetry`) across Android (`PersistentCacheSettings`) and Web (`persistentLocalCache`).
- **`F-08` Chrome 139+ SLP & Caregiver Workbench:** React 19 + TypeScript + Vite + Tailwind app featuring user-gesture `initializeDeviceModel()`, 9,216-token local therapy board generation, 4 multimodal sample scenes, and an interactive **Simulated Offline/Online Replay Bar**.
- **`F-09` Live Hybrid Provenance & FinOps Telemetry HUD:** Surfaces `result.response.inferenceSource` (`ON_DEVICE` vs `IN_CLOUD`), latency (`ms`), marginal cost (`$0.00` edge vs cloud), and `0B PII` badges on both Android and Web.
- **`F-10` Firebase App Check & Remote Config Spine:** Enforces Play Integrity / Debug App Check split on Android, `ReCaptchaEnterpriseProvider` with `{ useLimitedUseAppCheckTokens: true }` on Web, and Remote Config dynamic model selection (`gemini-3.8-flash`, zero `gemini-2.5-*` strings).

## Key User Flows

1. **Offline Scene-to-Speech Reflex (`<140ms`):** Communicator triggers `"Scene"` or taps an intent tile in Airplane Mode -> `PREFER_ON_DEVICE` Gemini Nano 4 returns 4 structured utterance tiles -> communicator selects tile -> spoken aloud with `🟢 ON_DEVICE · $0.00 · 0B PII` provenance pill.
2. **Online Maps Grounding & Multilingual Gemini TTS Escalation:** Communicator requests location-aware or Hindi/Marathi expressive speech -> `ONLY_IN_CLOUD` / `PREFER_IN_CLOUD` (`gemini-3.8-flash` + Google Maps Grounding + `gemini-3.8-flash-tts`) synthesizes natural audio -> cached locally and synced to Firestore.
3. **Bidirectional Caregiver Yes/No Loop & SLP Therapy Board Sync:** Caregiver sends a question from Chrome 139+ Workbench -> pops `YesNoOverlay` on Android -> patient gazes at `YES`/`NO` -> answer syncs back to Chrome in `<200ms`. SLP generates a custom 8-tile therapy board via on-device Nano 4 (`9,216` tokens) -> syncs straight into Android `QuickChatManager`.

## Key Technical Requirements

- **Android Build:** Set `$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"` before running `.\gradlew.bat`. All `:app:testDebugUnitTest`, `:app:assembleDebug`, and `:app:assembleRelease` targets must pass.
- **Web Build:** React 19 + TypeScript + Vite (`VoxBridge/web/`) must pass `tsc --noEmit`, `vitest run`, and `vite build`.
- **SDK Compliance:** Zero `gemini-2.5-*` strings, zero `startChat()` on hybrid models, all Firebase initialization inside `UserDataManager.onCreate()` (never in field initializers), and root `Apache-2.0` `LICENSE`.

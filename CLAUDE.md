# CLAUDE.md — AI Coding Agent Instructions for `VoxBridge`
> Project: VoxBridge (`#BuildHybridAI 2026`) · Status: Active Implementation · Last updated: 2026-11-27
> Related: [MAP.md](./MAP.md) · [AGENTS.md](./AGENTS.md) · [PROJECT_BRIEF.md](./docs/00-overview/PROJECT_BRIEF.md) · [ARCHITECTURE.md](./docs/03-engineering/ARCHITECTURE.md)

## 1. Project Summary (10-Line Architecture Overview)

1. **`VoxBridge`** is a multi-platform, scene- and gaze-aware Augmentative and Alternative Communication (AAC) & Speech-Language Pathology (SLP) ecosystem built for the **Google Firebase Hybrid AI Hackathon (`#BuildHybridAI 2026`)**.
2. **Android Pocket Communicator (`VoxBridge/app/`):** Native Android (`com.vakyam.app`, `minSdk 26`, Java + Kotlin + CameraX + OpenCV + ML Kit + AICore) using **Firebase AI Logic** (`firebase-ai:18.2.0` + `firebase-ai-ondevice:16.0.0-beta08`).
3. **Chrome 139+ SLP & Caregiver Workbench (`VoxBridge/web/`):** React 19 + TypeScript + Vite + Tailwind CSS v4 + `firebase/ai` (`v12.5.0+` / `v13.0.0+`) harnessing Desktop Chrome 139+'s **9,216-token on-device Gemini Nano 4** (`window.LanguageModel`).
4. **4-Mode Firebase AI Logic Hybrid Router (`F-01`):**
   - `M-01 privacyVaultModel` (`InferenceMode.ONLY_ON_DEVICE`): Front-camera `smilingProbability` facial tone & PII scrubbing with **0 bytes** cloud egress (`F-02`).
   - `M-02 edgeReflexModel` (`InferenceMode.PREFER_ON_DEVICE`): Explicit rear-camera `"Scene"` single-`Bitmap` (`<= 1024px`) capture -> `<140ms` 4-tile structured JSON reflex (`F-03`) & 9,216-token SLP `TherapyBoard` generator (`F-08`).
   - `M-03 multilingualResilientModel` (`InferenceMode.PREFER_IN_CLOUD`): Language-aware Hindi/Marathi/Indic & multilingual synthesis with offline fallback (`F-06`).
   - `M-04 groundedOracleModel` (`InferenceMode.ONLY_IN_CLOUD`): **Google Maps Grounding** via **Server Prompt Templates** (`F-05`) + **`gemini-3.8-flash-tts`** audio synthesis cached locally via `AudioManager` / IndexedDB (`F-06`).
5. **Cross-Platform Firestore Offline Sync (`F-07`):** Real-time sync scoped under a 6-character `roomCode` (`E-01 RoomSession`) across `utterances` (`E-02`), `caregiverPrompts` <-> `YesNoController` (`E-03`), `therapyBoards` -> `QuickChatManager` (`E-04`), `lexicon` / `typingTrials` (`E-05`), and `hybridTelemetry` (`E-06`).
6. **Live Hybrid Provenance & FinOps HUD (`F-09`):** Displays `result.response.inferenceSource` (`ON_DEVICE` vs `IN_CLOUD`), latency (`ms`), `$0.00` local cost, and `0B PII` egress on every screen.
7. **Security & Dynamic Model Config (`F-10`):** Build-variant split `AppCheckInstaller.kt` (`src/debug` vs `src/release`), Web `ReCaptchaEnterpriseProvider` (`useLimitedUseAppCheckTokens: true`), and **Firebase Remote Config** (`gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-4-hydrogen`, `gemini-3.8-flash-tts`).

---

## 2. Build, Test, Lint & Deploy Commands

### Android (`VoxBridge/app/` — Windows PowerShell)
> [!IMPORTANT]
> System `PATH` has JDK 26.0.1 which breaks Gradle 8.13. **Always** set `JAVA_HOME` to Android Studio's JBR before running any `./gradlew.bat` command!

```powershell
$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"

# Run all JVM unit tests (39+ suites, 311+ tests)
.\gradlew.bat :app:testDebugUnitTest --no-daemon

# Build Debug APK (uses src/debug/.../AppCheckInstaller.kt)
.\gradlew.bat :app:assembleDebug --no-daemon

# Build Release APK (verifies src/release/.../AppCheckInstaller.kt has zero debug imports)
.\gradlew.bat :app:assembleRelease --no-daemon
```

### Chrome 139+ Web Workbench (`VoxBridge/web/`)
```powershell
cd web
npm install
npm run test -- --run      # Run Vitest unit & schema eval suites
npm run build              # Typecheck (tsc) + Vite production build
cd ..
firebase deploy --only hosting,firestore:rules
```

---

## 3. Code Conventions & Folder Ownership Rules

- **Untouched Reference Repo:** **NEVER** modify or touch `D:\Vakyam`. All work happens inside `d:\Hackathons\firebasehybridaihackathon_devpost\VoxBridge\`.
- **Android Package Structure (`VoxBridge/app/src/`):**
  - `main/java/com/demo/opencv/AI/`: `FirebaseHybridAIManager.kt`, `ClinicalContextHelper.kt`, `GeminiManager.java`, `GemmaManager.kt`, `PersonalLexicon.kt`, `QuickChatManager.java`.
  - `main/java/com/demo/opencv/firebase/`: `FirestoreSyncRepository.kt`.
  - `debug/java/com/demo/opencv/firebase/AppCheckInstaller.kt` vs. `release/java/com/demo/opencv/firebase/AppCheckInstaller.kt`.
- **Web Workbench Structure (`VoxBridge/web/src/`):**
  - `lib/firebase.ts` (Firebase App, App Check, Firestore `persistentLocalCache`, Remote Config, Anonymous Auth).
  - `services/hybridAiEngine.ts` (4-mode `firebase/ai` router, `initializeDeviceModel()`, `ReflexTileResponseSchema`).
  - `components/` (SLP Therapy Board Generator, Caregiver Yes/No Loop, Live FinOps & Provenance HUD, Simulated Offline/Online Replay Bar).

---

## 4. Strict Do / Don't Guardrails

| DO (Mandatory) | DON'T (Hard Failure Gate) |
|---|---|
| **DO** use `gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-4-hydrogen`, and `gemini-3.8-flash-tts` via **Firebase Remote Config** (`F-10`). | **DON'T** ever write legacy 2.5-generation Gemini model identifiers (retiring Dec 1, 2026). |
| **DO** use stateless single-turn `model.generateContent()` with a `<= 150-token` compacted JSON state (`F-04`). | **DON'T** ever call `startChat()` on hybrid models (unsupported on-device on Web & Android; forces 100% cloud fallback). |
| **DO** keep all `FirebaseApp.initializeApp()` and singleton calls inside `UserDataManager.onCreate()`. | **DON'T** put Firebase calls in `UserDataManager.java` field initializers (breaks JVM unit tests without Robolectric). |
| **DO** bind Web `await model.initializeDeviceModel(onProgress)` to a user click event (`onClick`, `F-08`). | **DON'T** call `initializeDeviceModel()` inside `useEffect` on page load without user activation. |
| **DO** use `templateGenerativeModel` only on `ONLY_IN_CLOUD` calls (`M-04`, `F-05`). | **DON'T** pass `OnDeviceConfig` to `templateGenerativeModel` (unsupported in Firebase AI Logic). |
| **DO** forward `PerformanceTier` from `SensorHealthController.kt:256` to `FirebaseHybridAIManager`. | **DON'T** commit `.env*` files, `local.properties`, or raw App Check debug tokens to Git. |

---

## 5. How to Run AI Evals & Security Checks

1. **Android AI & Clinical Context Evals:** Run `.\gradlew.bat :app:testDebugUnitTest --tests "com.demo.opencv.AI.*" --no-daemon`.
2. **Web Schema & Hybrid Router Evals:** Run `cd web && npm run test -- --run`.
3. **Static Guardrail Audit:** Verify zero `startChat(` and zero legacy 2.5 model strings in `app/src/main/` and `web/src/` (see [`docs/04-ai/AI_EVALS.md`](./docs/04-ai/AI_EVALS.md)).

---

## 6. Key Documentation Links

- **Navigation Index:** [`MAP.md`](./MAP.md)
- **Single Source of Truth:** [`docs/00-overview/PROJECT_BRIEF.md`](./docs/00-overview/PROJECT_BRIEF.md)
- **Ralph Task Engine:** [`.agent/PROMPT.md`](./.agent/PROMPT.md) · [`.agent/tasks.json`](./.agent/tasks.json)
- **Engineering & AI Specs:** [`ARCHITECTURE.md`](./docs/03-engineering/ARCHITECTURE.md) · [`DATA_MODEL.md`](./docs/03-engineering/DATA_MODEL.md) · [`MODELS.md`](./docs/04-ai/MODELS.md) · [`PROMPTS.md`](./docs/04-ai/PROMPTS.md)

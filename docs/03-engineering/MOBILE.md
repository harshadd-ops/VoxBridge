# Mobile Architecture (Android Native `com.vakyam.app`) — VoxBridge
> Project: VoxBridge · Owner: Android & Edge AI Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [ARCHITECTURE](./ARCHITECTURE.md) · [ADR-0004](./adr/ADR-0004-appcheck-debug-release-split.md) · [ADR-0005](./adr/ADR-0005-camera-lens-gaze-vs-scene.md)

---

## 1. Android Module Overview (`VoxBridge/app/`)

The Android Pocket Communicator (`applicationId "com.vakyam.app"`, `minSdk 26`, `targetSdk 34`, `compileSdk 35`) combines our proven open-source `Vakyam` MediaPipe eye-gaze engine (`311` passing JUnit unit tests) with the new `#BuildHybridAI 2026` **VoxBridge** hybrid AI and Firestore sync modules.

> [!WARNING]
> **Critical Build Environment Rule on Windows:** System `PATH` points to JDK 26, which breaks Gradle `8.13`. Always set `$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"` (JBR 21) before running any `.\gradlew.bat` command.

---

## 2. Package & Class Architecture

```text
VoxBridge/app/src/
├── main/java/com/demo/opencv/
│   ├── MainActivity.java                      # Dual-lens coordinator (Front Gaze vs Rear "Scene" snap) + handleRemoteCaregiverPrompt()
│   ├── UserDataManager.java                   # Application class: Firebase init, AppCheckInstaller, Firestore cache, Remote Config, Auth, roomCode strictly in onCreate()
│   ├── QuickChatManager.java                  # Syncs E-04 TherapyBoards from Firestore into QuickChat UI
│   ├── YesNoOverlay.java                      # Full-screen caregiver Yes/No modal
│   ├── AI/
│   │   ├── FirebaseHybridAIManager.kt         # F-01: 4-mode router (M-01..M-04), RollingStateCompactor (<=150 tok), AICore warmUp(), Maps Grounding, Gemini TTS
│   │   ├── ClinicalContextHelper.kt           # F-02: Pure @JvmStatic helpers resolveFacialTone() & detectUrgencyLevel()
│   │   ├── GeminiManager.java                 # Delegates to FirebaseHybridAIManager
│   │   ├── GemmaManager.java                  # Local fallback companion
│   │   └── AudioManager.java                  # F-06: Plays & caches synthesized TTS files in context.cacheDir/tts_cache/
│   ├── firebase/
│   │   └── FirestoreSyncRepository.kt         # F-07: Real-time sync for E-01..E-06 (utterances, caregiverPrompts, therapyBoards, lexicon, typingTrials, hybridTelemetry)
│   ├── face/
│   │   └── GoogleFaceDetector.java            # F-02: Exposes getSmilingProbability() from ML Kit Face Detection
│   └── pulse/
│       ├── YesNoController.kt                 # F-07: Invokes onAnswered("YES"|"NO") callback inside accept()
│       ├── SensorHealthController.kt          # Forwards PerformanceTier (FULL, DEGRADED, SAFE_MODE) to FirebaseHybridAIManager
│       └── LowLightPolicy.kt                  # Evaluates ambient luminance during camera capture
├── debug/java/com/demo/opencv/firebase/
│   └── AppCheckInstaller.kt                   # F-10: Installs DebugAppCheckProviderFactory.getInstance()
├── release/java/com/demo/opencv/firebase/
│   └── AppCheckInstaller.kt                   # F-10: Installs PlayIntegrityAppCheckProviderFactory.getInstance()
└── test/java/com/demo/opencv/
    ├── UserDataManagerTest.kt                 # Runs on pure JVM without Robolectric
    └── AI/
        ├── ClinicalContextHelperTest.kt       # Unit tests for resolveFacialTone() & detectUrgencyLevel()
        └── FirebaseHybridAIManagerTest.kt     # Unit tests for 4-mode routing, RollingStateCompactor & schema validation
```

---

## 3. Critical Android Implementation Guardrails

### 3.1 JVM Unit-Test Safety in `UserDataManager.java`
`UserDataManagerTest.kt` instantiates `new UserDataManager()` directly on the JVM without Robolectric. Therefore:
- **NEVER** call `FirebaseApp.getInstance()`, `FirebaseFirestore.getInstance()`, or `FirebaseRemoteConfig.getInstance()` inside field initializers!
- Keep **all** Firebase initialization (`FirebaseApp.initializeApp(this)`, `AppCheckInstaller.install(this)`, `PersistentCacheSettings`, `FirebaseRemoteConfig` defaults, `FirebaseAuth.getInstance().signInAnonymously()`, and 6-char `roomCode` generation) strictly inside `UserDataManager.onCreate()` wrapped in a safe `try / catch`.

### 3.2 Build-Variant Split for Firebase App Check (`ADR-0004`)
Because `firebase-appcheck-debug` is declared as `debugImplementation`, referencing `DebugAppCheckProviderFactory` inside `src/main/` causes `:app:assembleRelease` to fail compilation. We isolate provider installation into two source-set files with identical signatures (`AppCheckInstaller.install(context)`):
- `src/debug/.../AppCheckInstaller.kt` → `DebugAppCheckProviderFactory.getInstance()`
- `src/release/.../AppCheckInstaller.kt` → `PlayIntegrityAppCheckProviderFactory.getInstance()`

### 3.3 Camera Physics: Front Gaze (`F-02`) vs. Explicit Rear `"Scene"` Snap (`F-03`, `ADR-0005`)
- `MainActivity.java` binds `CameraSelector.LENS_FACING_FRONT` continuously for 30 FPS MediaPipe eye-gaze tracking and `GoogleFaceDetector.getSmilingProbability()`.
- When the user triggers `"Scene"`, `MainActivity` pauses front gaze analysis, binds `CameraSelector.LENS_FACING_BACK` (`ImageCapture`), captures **1 upright `Bitmap` (`<= 1024px`)**, passes it to `FirebaseHybridAIManager.generateSceneReflexTiles()` (`M-02 PREFER_ON_DEVICE`), and immediately re-binds `LENS_FACING_FRONT`.

### 3.4 Mode-Independent Caregiver `YesNoOverlay` Loop (`F-07`, `ADR-0003`)
- Legacy `MainActivity.onSentenceForPatient()` checked `if (!Objects.equals(presenter.getMode(), "Text")) return;`, silently dropping caregiver prompts when the patient was using Gaze or QuickChat mode.
- VoxBridge adds `MainActivity.handleRemoteCaregiverPrompt(String promptId, String question)` executed on `runOnUiThread(...)` without the mode guard, displays `YesNoOverlay`, and hooks `YesNoController.accept()` to write the patient's `YES` or `NO` answer back to `rooms/{roomCode}/caregiverPrompts/{promptId}`.

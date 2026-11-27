# VoxBridge — Active Human Steering & Execution Order (`STEERING.md`)

**Last Updated:** 2026-11-27  
**Target Hackathon:** Google Firebase Hybrid AI Hackathon (`#BuildHybridAI 2026`)  
**Submission Deadline:** November 30, 2026 @ 2:00 PM PT  
**Target Prize Stack:** **$13,000 USD Max** ($10,000 Grand Prize + Official `firebase.blog` Feature + $3,000 Best Android / Best Web-Chrome App)

---

## 1. Strict Phase Execution Order (`Phase A` → `Phase B` → `Phase C` → `Phase D`)

Execute the 12 atomic tasks in `.agent/tasks.json` strictly in phase sequence:

### Phase A — Clean Git + Firebase Core Spine (`TASK-1` to `TASK-3`)
- **`TASK-1` (Phase A.1):** Verify project prerequisites, move `google-services.json` to `VoxBridge/app/google-services.json`, extract Web `firebaseConfig` to `VoxBridge/firebase-web-config.json`, add root `Apache-2.0` `LICENSE`, and harden `.gitignore` + `.env.example` / `.env.local` placeholders.
- **`TASK-2` (Phase A.2):** Extract pure clinical tone/urgency helpers (`resolveFacialTone`, `detectUrgencyLevel`) from untouched `D:\Vakyam\...\BolnaManager.kt` into `ClinicalContextHelper.kt` with full JUnit coverage in `ClinicalContextHelperTest.kt`.
- **`TASK-3` (Phase A.3):** Wire Firebase BoM (`34.14.0+`), Firebase AI Logic (`firebase-ai`, `firebase-ai-ondevice`), Firestore, Remote Config, Auth, and build-variant split `AppCheckInstaller.kt` (`src/debug` vs `src/release`), initializing all Firebase singletons strictly inside `UserDataManager.onCreate()`.

### Phase B — Android 4-Mode Hybrid AI Engine, Camera Scene & Firestore Sync (`TASK-4` to `TASK-7`)
- **`TASK-4` (Phase B.1):** Implement the 4-mode `FirebaseHybridAIManager.kt` (`ONLY_ON_DEVICE` privacy vault, `PREFER_ON_DEVICE` `<140ms` scene/intent reflex, `PREFER_IN_CLOUD` Indic/multilingual synthesizer, `ONLY_IN_CLOUD` with Google Maps Grounding & `gemini-3.8-flash-tts`), plus unit tests (`FirebaseHybridAIManagerTest.kt`).
- **`TASK-5` (Phase B.2):** Wire `GeminiManager.java` to delegate to `FirebaseHybridAIManager` while preserving fallback chains, and update `SensorHealthController.kt` to forward thermal/sensor `PerformanceTier` changes to `FirebaseHybridAIManager`.
- **`TASK-6` (Phase B.3):** Expose `GoogleFaceDetector.smilingProbability` on the continuous front camera (`LENS_FACING_FRONT`, `ONLY_ON_DEVICE` 0B PII egress) and implement the explicit `"Scene"` rear-camera (`LENS_FACING_BACK`) single-Bitmap (`<= 1024px`) capture -> `PREFER_ON_DEVICE` 4-tile JSON reflex in `MainActivity.java`.
- **`TASK-7` (Phase B.4):** Implement `FirestoreSyncRepository.kt`, add the `"Send & Sync"` finish button, wire `MainActivity.handleRemoteCaregiverPrompt()` + `YesNoController` Firestore reply callback (fixing the `"Text"` mode guard), and render the Android Hybrid Provenance HUD (`inferenceSource`, `ms`, `$0.00`, `0B PII`).

### Phase C — Chrome 139+ Caregiver & SLP Web Workbench (`VoxBridge/web/`) (`TASK-8` to `TASK-10`)
- **`TASK-8` (Phase C.1):** Scaffold `VoxBridge/web/` (React 19 + TypeScript + Vite + Tailwind CSS + `firebase` v12.5.0+/v13+) using `firebase-web-config.json`, wiring App Check (`ReCaptchaEnterpriseProvider` + `{ useLimitedUseAppCheckTokens: true }` + dev debug token support), Remote Config (`gemini-3.8-flash`), Anonymous Auth, and Firestore `persistentLocalCache` with multi-tab synchronization.
- **`TASK-9` (Phase C.2):** Build the Web 4-Mode Hybrid AI Engine (`ONLY_ON_DEVICE`, `PREFER_ON_DEVICE`, `PREFER_IN_CLOUD`, `ONLY_IN_CLOUD`), including user-gesture `initializeDeviceModel()` progress UI, Chrome 139+ 9,216-token on-device SLP Therapy Board generator, 4 pre-loaded multimodal sample scenes (`Pharmacy Counter`, `Transit Station`, `Hospital Triage`, `Family Dinner`), and the interactive **Simulated Offline/Online Replay Bar**.
- **`TASK-10` (Phase C.3):** Build the Live Caregiver Yes/No Prompt Loop (`rooms/{roomCode}/caregiverPrompts`), Real-Time Utterance & Vocabulary Mastery Sync (`utterances`, `therapyBoards`, `lexicon`, `typingTrials`), and the **Live Hybrid FinOps & Provenance HUD** (`hybridTelemetry`), plus Vitest test suite and Firebase Hosting config (`firebase.json`, `.firebaserc`, `firestore.rules`).

### Phase D — Live Hosting Deployment, Cross-Platform Sync Verification & Submission Polish (`TASK-11` to `TASK-12`)
- **`TASK-11` (Phase D.1):** Build and deploy `VoxBridge/web/` to live Firebase Hosting, and verify end-to-end Firestore real-time + offline-to-online sync between the Android communicator (`com.vakyam.app`) and the Chrome 139+ Caregiver/SLP Workbench using a shared 6-character `roomCode`.
- **`TASK-12` (Phase D.2):** Finalize `VoxBridge/README.md` (with explicit **Pre-Existing Vakyam Foundation vs. `#BuildHybridAI 2026` VoxBridge Additions** disclosure table, App Check debug token setup guide for judges, architecture diagrams, and live Hosting URL) and verify the `<= 3:00` Demo Video Script choreography (first 30 seconds showing split-screen offline `ON_DEVICE` + online `IN_CLOUD` Maps/TTS + live `inferenceSource` HUD).

---

## 2. Non-Negotiable Steering Rules

1. **Zero `D:\Vakyam` Modifications:** Never write to or alter `D:\Vakyam`.
2. **Always Set `JAVA_HOME` on Windows:** `$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"` before running `.\gradlew.bat`.
3. **Zero `gemini-2.5-*` or `startChat()` Usage:** Enforce `gemini-3.8-flash` / `gemini-3.5-flash-lite` / `gemini-4-hydrogen` / `gemini-3.8-flash-tts` and stateless single-turn `generateContent()` with `<= 150-token` rolling state compaction.
4. **Zero Secrets in Git:** Never commit `.env.local`, App Check debug tokens, or raw API keys outside standard Firebase client config (`google-services.json` / `firebase-web-config.json` protected by App Check).

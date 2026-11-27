> ⛔ **ONE TASK PER INVOCATION** — Complete one task from `@.agent/tasks.json`, verify all build/test gates, commit using Conventional Commits, output `<promise>TASK-{ID}:DONE</promise>`, and STOP. Do NOT start the next task. Do NOT batch multiple tasks in a single invocation.

## Overview

You are implementing **VoxBridge** — a Split-Brain Hybrid AI Assistive Communication (AAC) & Neuro-Rehabilitation Ecosystem built for the **Google Firebase Hybrid AI Hackathon (`#BuildHybridAI 2026`)**, as specified in `@.agent/prd/SUMMARY.md`, `@.agent/prd/PRD.md`, and `@CLAUDE.md`.

VoxBridge unites an **Android Eye-Gaze & Scene-Aware Pocket Communicator** (`VoxBridge/app/`) with a **Chrome 139+ Speech-Language Pathologist (SLP) & Caregiver Workbench** (`VoxBridge/web/`) synchronized in real time and offline via **Cloud Firestore Offline Persistence**.

---

## Mandatory Environment & Build Guardrails (READ FIRST)

### 1. Windows `JAVA_HOME` Guardrail (CRITICAL FOR ALL GRADLE COMMANDS)
System `PATH` on this Windows machine points to JDK 26.0.1, which breaks Gradle 8.13. Before running **any** `.\gradlew.bat` command in PowerShell, you **MUST** set `JAVA_HOME` to Android Studio's bundled JBR:

```powershell
$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"
.\gradlew.bat :app:testDebugUnitTest --no-daemon
.\gradlew.bat :app:assembleDebug --no-daemon
.\gradlew.bat :app:assembleRelease --no-daemon
```

### 2. Untouched Reference Repository Rule
- **NEVER** modify, touch, or commit anything inside `D:\Vakyam`. It is a strictly read-only reference repository. All work happens inside `d:\Hackathons\firebasehybridaihackathon_devpost\VoxBridge\`.

### 3. The 12 Hackathon & Architecture Guardrails (`HANDOFF.md`)
1. **`google-services.json` Placement:** Must reside at `VoxBridge/app/google-services.json` so `com.google.gms.google-services` resolves it during `:app:assembleDebug` and `:app:assembleRelease`.
2. **Release Build App Check Split:** Never import `DebugAppCheckProviderFactory` in `src/main/`. Use the build-variant split:
   - `app/src/debug/java/com/demo/opencv/firebase/AppCheckInstaller.kt` -> `DebugAppCheckProviderFactory.getInstance()`
   - `app/src/release/java/com/demo/opencv/firebase/AppCheckInstaller.kt` -> `PlayIntegrityAppCheckProviderFactory.getInstance()`
3. **JVM Unit Test Safety (`UserDataManagerTest`):** Keep all `FirebaseApp.initializeApp(this)` and Firebase singleton calls strictly inside `UserDataManager.onCreate()` (wrapped in a safe `try/catch`), **never** in class field initializers, so JVM unit tests execute without Robolectric crashes.
4. **Extract Pure Helpers Only:** `ClinicalContextHelper.kt` (`resolveFacialTone()`, `detectUrgencyLevel()`) must remain pure, deterministic Kotlin functions with `@JvmStatic` support and 100% unit test coverage.
5. **Zero `gemini-2.5-*` Strings Anywhere:** `gemini-2.5-flash`, `gemini-2.5-pro`, and `gemini-2.5-flash-lite` deprecate on **December 1, 2026** (before judging on Dec 10–16). Exclusively use `gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-4-hydrogen` (without legacy `thinkingBudget`), and `gemini-3.8-flash-tts`, dynamically configurable via **Firebase Remote Config**.
6. **Never Call `startChat()` on Hybrid Models:** Multi-turn `startChat()` is unsupported on-device on both Web and Android AICore and silently forces 100% cloud fallback. Always use single-turn `generateContent()` with a compacted `<= 150-token` rolling JSON state (`F-04`).
7. **Server Prompt Templates Scope:** `templateGenerativeModel` is NOT supported on hybrid (`OnDeviceConfig`) models. Use **Remote Config** for hybrid models (`ONLY_ON_DEVICE`, `PREFER_ON_DEVICE`, `PREFER_IN_CLOUD`) and reserve `templateGenerativeModel` for pure-cloud `ONLY_IN_CLOUD` calls.
8. **Android AICore Language & Output Token Limits:** Android Gemini Nano is validated only for English and Korean and recommends `<= 256` output tokens. Keep `PREFER_ON_DEVICE` English expansions and rear-camera scene-to-tile JSON outputs `<= 180` tokens; route Hindi/Marathi/Hinglish generation and `gemini-3.8-flash-tts` audio synthesis through `PREFER_IN_CLOUD` / `ONLY_IN_CLOUD` with local file caching (`AudioManager.playAudio(File)`).
9. **Thermal & Sensor Forwarding:** `SensorHealthController.kt` must forward `PerformanceTier` changes (`FULL_30FPS`, `REDUCED_15FPS`, `TEXT_ONLY_SAFE_MODE`) to `FirebaseHybridAIManager` (not just `GemmaManager`).
10. **Camera Lens Physics (`LENS_FACING_FRONT` vs `LENS_FACING_BACK`):** `MainActivity.java` binds `LENS_FACING_FRONT` continuously for MediaPipe eye-gaze tracking and `GoogleFaceDetector.smilingProbability` (`ONLY_ON_DEVICE`, 0 bytes PII egress). Rear-camera scene capture must be an explicit `"Scene"` action that briefly switches to `LENS_FACING_BACK`, captures 1 upright `Bitmap` (`<= 1024px`), runs `PREFER_ON_DEVICE` 4-tile JSON inference, and immediately restores `LENS_FACING_FRONT`.
11. **`YesNoOverlay` Mode Guard & Bidirectional Firestore Sync:** Bypass the `"Text"` mode guard in `MainActivity.onSentenceForPatient()` via `handleRemoteCaregiverPrompt(promptId, question)` on the UI thread, and wire `YesNoController.accept()` to write `YES` / `NO` answers back to Firestore `rooms/{roomCode}/caregiverPrompts/{promptId}`.
12. **Web Chrome 139+ User-Gesture & Fallback Resilience:** Bind `initializeDeviceModel()` strictly to an explicit user click (`onClick`) with live download progress, provide an interactive **Simulated Offline/Online Replay Bar** + 4 pre-loaded multimodal sample scenes (`Pharmacy Counter`, `Transit Station`, `Hospital Triage`, `Family Dinner`), and surface `result.response.inferenceSource` (`ON_DEVICE` vs `IN_CLOUD`) in the **Live Hybrid Provenance & FinOps HUD**.

---

## Before Starting Each Iteration

1. Check `@.agent/STEERING.md` for current human steering priorities and phase ordering (`Phase A` -> `Phase B` -> `Phase C` -> `Phase D`).
2. Read the last 5 entries in `@.agent/logs/LOG.md` to understand recent changes and verification status.
3. Read `@.agent/tasks.json` and select the first task where `"passes": false`.
4. Read the detailed task specification in `@.agent/tasks/TASK-${ID}.json`.

---

## Task Execution & Quality Gates

1. **Check Structure & Reuse:** Inspect `@.agent/STRUCTURE.md` and `@MAP.md`. Search existing classes before creating new files. Keep new modules modular (`<= 300` lines where practical).
2. **Implement Atomic Steps:** Complete every step in `.agent/tasks/TASK-${ID}.json` sequentially and update step `"pass": true` as verified.
3. **Android Verification Gates (for Tasks touching `VoxBridge/app/` or `build.gradle`):**
   - Set `$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"`
   - Run `.\gradlew.bat :app:testDebugUnitTest --no-daemon` (all unit test suites must pass with 0 failures)
   - Run `.\gradlew.bat :app:assembleDebug --no-daemon`
   - Run `.\gradlew.bat :app:assembleRelease --no-daemon`
   - Verify zero occurrences of `gemini-2.5` or `startChat` in `VoxBridge/app/src/`.
4. **Web Verification Gates (for Tasks touching `VoxBridge/web/`):**
   - Run `npm run typecheck` (`tsc --noEmit`) inside `VoxBridge/web/`
   - Run `npm test -- --run` (`vitest run`) inside `VoxBridge/web/`
   - Run `npm run build` inside `VoxBridge/web/`
   - **UI Tasks:** Start the Vite dev server, verify with Playwright / browser check that there are zero console/runtime errors, and capture verification screenshots in `.agent/screenshots/TASK-${ID}-1.png`.
5. **Update Task Status & Log:**
   - Set `"passes": true` for `TASK-${ID}` in `.agent/tasks.json` (and all steps in `.agent/tasks/TASK-${ID}.json`).
   - Prepend a dated entry at the top of `.agent/logs/LOG.md` with the task ID, summary of files changed, test counts, and screenshot paths (if UI).
   - Update `.agent/STRUCTURE.md` if directories or key architectural files were added.
6. **Git Commit:**
   - Stage changes inside `VoxBridge/` (ensuring `.env*`, debug tokens, and `build/` are never staged) and commit using Conventional Commits:
     ```bash
     git add .
     git commit -m "feat(scope): implement TASK-${ID} <concise description>"
     ```

---

## Loop Control & Promise Tags

- **CRITICAL**: Only work on **ONE task per invocation**. After committing the task, kill any background processes (e.g., Vite dev server), output:
  ```xml
  <promise>TASK-{ID}:DONE</promise>
  ```
  and **STOP immediately**. Do NOT start the next task.
- When **ALL** tasks in `.agent/tasks.json` have `"passes": true`, output:
  ```xml
  <promise>COMPLETE</promise>
  ```
  and nothing else.
- If blocked by an unresolvable external environment issue (missing credentials, network firewall, hardware unavailability), output:
  ```xml
  <promise>BLOCKED:brief description</promise>
  ```
- If an ambiguous architectural trade-off requires human decision, output:
  ```xml
  <promise>DECIDE:question (Option A vs Option B)</promise>
  ```

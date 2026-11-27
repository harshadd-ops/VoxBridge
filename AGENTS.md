# VoxBridge — Agent Instructions & Code Quality Standards (`AGENTS.md`)

Always apply these standards and guardrails when working on **VoxBridge** (`d:\Hackathons\firebasehybridaihackathon_devpost\VoxBridge\`).

## 1. Quick Navigation & Canonical Links

- **Engineering & Architectural Constitution:** [CLAUDE.md](./CLAUDE.md)
- **Master Documentation & Codebase Map:** [MAP.md](./MAP.md)
- **Ralph Loop Iteration Instructions:** [.agent/PROMPT.md](./.agent/PROMPT.md)
- **Active Human Steering & Phase Order:** [.agent/STEERING.md](./.agent/STEERING.md)
- **Executive & Architectural Summary:** [.agent/prd/SUMMARY.md](./.agent/prd/SUMMARY.md)
- **Full Product Requirements Document:** [.agent/prd/PRD.md](./.agent/prd/PRD.md)
- **Master 12-Task Checklist:** [.agent/tasks.json](./.agent/tasks.json)
- **Execution Log:** [.agent/logs/LOG.md](./.agent/logs/LOG.md)

---

## 2. Critical Project Guardrails

1. **Untouched Reference Repo (`D:\Vakyam`):** NEVER modify, write to, or run mutating git commands in `D:\Vakyam`. All edits happen strictly inside `d:\Hackathons\firebasehybridaihackathon_devpost\VoxBridge\`.
2. **Windows Gradle `JAVA_HOME` Requirement:** System `PATH` points to JDK 26, which fails Gradle 8.13. Always set `$env:JAVA_HOME = "C:\Program Files\Android\Android Studio\jbr"` before running any `.\gradlew.bat` command.
3. **Firebase AI Logic SDK Compliance (`#BuildHybridAI 2026`):**
   - **Zero `gemini-2.5-*` strings** anywhere in source, configs, or docs (deprecates Dec 1, 2026). Use `gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-4-hydrogen`, and `gemini-3.8-flash-tts` via **Firebase Remote Config**.
   - **Never call `startChat()`** on hybrid models (unsupported on-device on Web and Android; forces 100% cloud fallback). Always use single-turn `generateContent()` with a `<= 150-token` rolling JSON state compactor.
   - **Four Distinct `InferenceMode` Instances:** Maintain explicit separation between `ONLY_ON_DEVICE` (`M-01 privacyVaultModel`), `PREFER_ON_DEVICE` (`M-02 edgeReflexModel`), `PREFER_IN_CLOUD` (`M-03 multilingualResilientModel`), and `ONLY_IN_CLOUD` (`M-04 groundedOracleModel` with Google Maps Grounding + `gemini-3.8-flash-tts`).
4. **Android Build-Variant & JVM Test Safety:**
   - Keep `DebugAppCheckProviderFactory` strictly in `app/src/debug/java/com/demo/opencv/firebase/AppCheckInstaller.kt` and `PlayIntegrityAppCheckProviderFactory` in `app/src/release/java/com/demo/opencv/firebase/AppCheckInstaller.kt` so `:app:assembleRelease` compiles cleanly.
   - Keep all `FirebaseApp.initializeApp()` and Firebase singleton calls inside `UserDataManager.onCreate()` (never in field initializers) so JVM unit tests (`UserDataManagerTest`) run without Robolectric.

---

## 3. Code Quality & Modularity Standards

### Reuse Before Creating
1. **Search first** — inspect existing classes in `VoxBridge/app/src/main/java/com/demo/opencv/` and `VoxBridge/web/src/` before adding new utilities.
2. **Extend cleanly** — integrate with `GeminiManager.java`, `SensorHealthController.kt`, `YesNoController.kt`, `QuickChatManager.java`, and `GoogleFaceDetector.java` without breaking existing test contracts.

### File Size & Organization
- Keep new Kotlin and TypeScript/React files focused on a single responsibility (target **200–350 lines max** per new module).
- Separate Firebase SDK/repository logic (`FirestoreSyncRepository.kt`, `src/lib/hybridAi.ts`, `src/lib/firebase.ts`) from UI components and Activity/Fragment presentation logic.

### Task Execution Protocol (Ralph Loop)
- **One task per invocation** when running via `.agent/PROMPT.md`: select the first task with `"passes": false` in `.agent/tasks.json`, read `.agent/tasks/TASK-${ID}.json`, implement and verify all tests, update `.agent/tasks.json` and `.agent/logs/LOG.md`, commit with Conventional Commits, and emit `<promise>TASK-{ID}:DONE</promise>`.

---

## 4. Test to Verify Functionality

If you didn't test it, it doesn't work. Every change must pass its platform verification gates:
- **Android (`VoxBridge/`):**
  - `$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"`
  - `.\gradlew.bat :app:testDebugUnitTest --no-daemon`
  - `.\gradlew.bat :app:assembleDebug --no-daemon`
  - `.\gradlew.bat :app:assembleRelease --no-daemon`
- **Web (`VoxBridge/web/`):**
  - `npm run typecheck` (`tsc --noEmit`)
  - `npm test -- --run` (`vitest run`)
  - `npm run build` (`vite build`)
  - Smoke test in browser / Playwright with zero console errors.

# Hackathon Execution Plan — VoxBridge (`#BuildHybridAI 2026`)
> Project: VoxBridge · Owner: Delivery & Engineering Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](./PROJECT_BRIEF.md) · [PITCH](./PITCH.md) · [ROADMAP](../01-product/ROADMAP.md) · [TESTING](../03-engineering/TESTING.md)

---

## 1. Time Box & Submission Parameters

| Parameter | Verified Target |
|---|---|
| **Hackathon** | Firebase Hybrid AI Hackathon (`#BuildHybridAI 2026`) — `https://firebasehybridaihackathon.devpost.com/` |
| **Hard Submission Deadline** | **November 30, 2026 @ 2:00 PM Pacific Time (PT)** |
| **Active Execution Window** | **36-Hour Sprint (Nov 27 – Nov 30, 2026)** |
| **Active Workspace** | `d:\Hackathons\firebasehybridaihackathon_devpost\VoxBridge\` (`D:\Vakyam` untouched reference) |
| **Baseline Status at Sprint Start** | 39 JUnit test suites (311 unit tests) passing in `VoxBridge/`; Bolna/OpenAI/Sarvam legacy code purged; Firebase project & `google-services.json` provisioned. |

---

## 2. Hour-by-Hour Build Plan (4 Phases · 12 Atomic Tasks)

```mermaid
flowchart TD
    PA["Phase A (Hours 1–6): Clean Git & Firebase Core Spine\n• TASK-1: Git init, Apache-2.0 LICENSE, .gitignore, google-services.json\n• TASK-2: Extract ClinicalContextHelper.kt + unit tests\n• TASK-3: Firebase BoM 34.14.0, AppCheckInstaller split, UserDataManager.onCreate()"] --> PB["Phase B (Hours 7–18): Android 4-Mode Hybrid AI & Firestore Sync\n• TASK-4: FirebaseHybridAIManager.kt (M-01..M-04) + SensorHealthController\n• TASK-5: Front smilingProbability + explicit Rear 'Scene' Bitmap capture\n• TASK-6: FirestoreSyncRepository.kt + YesNoOverlay bidirectional loop\n• TASK-7: Android Hybrid Provenance & FinOps HUD + JUnit tests"]
    PB --> PC["Phase C (Hours 19–28): Chrome 139+ SLP & Caregiver Workbench\n• TASK-8: Scaffold VoxBridge/web/ (React 19 + TS + Vite + Firebase v12.5+/v13+)\n• TASK-9: Web 4-Mode Hybrid AI Engine + 9,216-token Therapy Board builder\n• TASK-10: Live Caregiver Yes/No loop, FinOps HUD, Vitest + Hosting config"]
    PC --> PD["Phase D (Hours 29–36): Live Hosting Deploy, README & <=3:00 Video\n• TASK-11: Deploy to Firebase Hosting & verify E2E Android <-> Chrome sync\n• TASK-12: Finalize README.md (Vakyam vs VoxBridge delta) & record 2:55 video"]
```

### Detailed Hour-by-Hour Schedule

| Hours | Phase & Task ID | Deliverable | Verification Command / Exit Gate |
|---|---|---|---|
| **H01–H02** | **Phase A · `TASK-1`** | Initialize clean Git repo in `VoxBridge/`, write root `Apache-2.0` `LICENSE`, move `google-services.json` to `VoxBridge/app/google-services.json`, export `firebase-web-config.json`, harden `.gitignore`. | `git status` shows zero `.env*` or debug tokens; `VoxBridge/LICENSE` present. |
| **H03–H04** | **Phase A · `TASK-2`** | Extract pure helpers `resolveFacialTone()` and `detectUrgencyLevel()` into `ClinicalContextHelper.kt` (`@JvmStatic`) and write `ClinicalContextHelperTest.kt`. | `.\gradlew.bat :app:testDebugUnitTest --tests "com.demo.opencv.AI.ClinicalContextHelperTest"` passes. |
| **H05–H06** | **Phase A · `TASK-3`** | Add `com.google.gms.google-services` & Firebase BoM `34.14.0+` (`firebase-ai`, `firebase-ai-ondevice`, `firestore`, `config`, `auth`, `appcheck`), create `src/debug` vs `src/release` `AppCheckInstaller.kt`, initialize Firebase + `roomCode` inside `UserDataManager.onCreate()`. | `:app:testDebugUnitTest`, `:app:assembleDebug`, and `:app:assembleRelease` all succeed. |
| **H07–H10** | **Phase B · `TASK-4`** | Build `FirebaseHybridAIManager.kt` implementing `M-01` (`ONLY_ON_DEVICE`), `M-02` (`PREFER_ON_DEVICE`), `M-03` (`PREFER_IN_CLOUD`), and `M-04` (`ONLY_IN_CLOUD` + Maps Grounding + `gemini-3.8-flash-tts`), plus `RollingStateCompactor` (`<=150 tokens`) and `SensorHealthController` forwarding. | Unit tests verify 4 modes, schema parsing, and zero `startChat()` or legacy 2.5 series usage. |
| **H11–H13** | **Phase B · `TASK-5`** | Expose `smilingProbability` in `GoogleFaceDetector.java` (`F-02`) and add explicit `"Scene"` action (`F-03`) switching to `LENS_FACING_BACK` for 1 upright `Bitmap` (`<=1024px`) → `<140ms` 4-tile reflex → restore `LENS_FACING_FRONT`. | Camera state machine test + UI verification of front gaze restoration. |
| **H14–H16** | **Phase B · `TASK-6`** | Build `FirestoreSyncRepository.kt` (`E-01`..`E-06`), fix `MainActivity` mode guard via `handleRemoteCaregiverPrompt()`, hook `YesNoController.accept()` callback, and wire `therapyBoards` into `QuickChatManager`. | Bidirectional caregiver prompt & board sync verified against Firestore. |
| **H17–H18** | **Phase B · `TASK-7`** | Add Android **Live Hybrid Provenance & FinOps HUD** (`F-09`: `ON_DEVICE` vs `IN_CLOUD`, `ms`, `$0.00`, `0B PII`) and local TTS file cache (`AudioManager.playAudio(File)`). | Full Android JUnit suite (`311+` tests) + `:app:assembleDebug` + `:app:assembleRelease` pass. |
| **H19–H21** | **Phase C · `TASK-8`** | Scaffold `VoxBridge/web/` (React 19 + TypeScript + Vite + Tailwind v4 + `firebase` v12.5.0+/v13+) with `firebase-web-config.json`, App Check (`ReCaptchaEnterpriseProvider` + `useLimitedUseAppCheckTokens: true`), Remote Config, Anonymous Auth, and Firestore `persistentLocalCache`. | `npm run build` and `npm run typecheck` pass in `VoxBridge/web/`. |
| **H22–H25** | **Phase C · `TASK-9`** | Implement Web 4-Mode Hybrid AI Engine (`hybridAiEngine.ts`), user-gesture `initializeDeviceModel()` progress bar, 9,216-token SLP Therapy Board generator (`E-04`), 4 pre-loaded sample scenes, and Simulated Offline/Online Replay Bar. | Local Chrome 139+ Prompt API + automatic cloud fallback verified. |
| **H26–H28** | **Phase C · `TASK-10`** | Build Web Live Caregiver Yes/No Prompt Loop (`E-03`), Real-Time Utterance & Mastery Sync (`E-02`, `E-05`), Live Hybrid FinOps HUD (`E-06`), Vitest test suite, and Firebase Hosting config (`firebase.json`, `.firebaserc`, `firestore.rules`). | `npm run test` (Vitest) and `npm run build` pass with 0 errors. |
| **H29–H32** | **Phase D · `TASK-11`** | Deploy `VoxBridge/web/` to live **Firebase Hosting** (`firebase deploy --only hosting,firestore:rules`) and run end-to-end Android ↔ Chrome 139+ real-time sync verification over a shared 6-char `roomCode`. | Live `*.web.app` URL responds `200 OK` with working hybrid inference and Firestore sync. |
| **H33–H36** | **Phase D · `TASK-12`** | Finalize root `README.md` (explicit **Pre-Existing Vakyam Baseline vs. `#BuildHybridAI 2026` VoxBridge Additions** table, App Check debug token guide, Mermaid diagrams), record & caption `2:55` YouTube video, and submit on Devpost. | All Stage 1 & Stage 2 checklist gates verified green at least 2 hours before deadline. |

---

## 3. Team Roles & Swarm Ownership Matrix

| Role / Swarm Agent | Responsibilities | Owned Paths |
|---|---|---|
| **Android & Firebase Spine Engineer (`@phase-a-android`)** | Gradle BoM `34.14.0+`, `AppCheckInstaller` debug/release split, `ClinicalContextHelper.kt`, `UserDataManager.onCreate()`, Android hybrid AI & camera/sync wiring. | `VoxBridge/app/`, `VoxBridge/build.gradle`, `VoxBridge/LICENSE`, `VoxBridge/.gitignore` |
| **Product, Design & Systems Architect (`@bible-architect`)** | Canonical IDs (`PROJECT_BRIEF.md`), Product specs (`01-product`), Design/Accessibility (`02-design`), Engineering architecture, ADRs & OpenAPI (`03-engineering`, `api/openapi.yaml`). | `VoxBridge/docs/00-overview/` .. `03-engineering/`, `VoxBridge/api/openapi.yaml` |
| **AI, Ops, Security & Business Lead (`@bible-ai-ops-sec`)** | AI models/prompts/evals (`04-ai`), CI/CD & FinOps (`05-ops`), DPDP/HIPAA/App Check security (`06-security-compliance`), Business/GTM (`07-business`), Backlog (`08-project`), root governance files & `MAP.md`. | `VoxBridge/docs/04-ai/` .. `08-project/`, `.github/workflows/`, `MAP.md`, `CLAUDE.md`, root policy docs |
| **Autonomous Loop Planner (`@ralph-planner`)** | `.agent/` task definitions (`TASK-1`..`TASK-12`), `PROMPT.md`, `STEERING.md`, and `AGENTS.md`. | `VoxBridge/.agent/`, `VoxBridge/AGENTS.md` |
| **Independent Quality Verifier (`@verifier`)** | Verifies `D:\Vakyam` is untouched, runs Gradle & Web builds/tests, checks zero `startChat()` / legacy model strings, and audits doc completeness. | Read-only verification across workspace |

---

## 4. What Is Real vs. Simulated / Fallback-Protected

| Component | Implementation Status in MVP | Why / Judge Experience |
|---|---|---|
| **4-Mode `Firebase AI Logic` SDK Routing (`F-01`)** | **100% Real** (`firebase/ai` on Web, `firebase-ai` + `firebase-ai-ondevice` on Android) | Executes real on-device Gemini Nano 4 when hardware/flags are present and real cloud `gemini-3.8-flash` / `gemini-3.5-flash-lite` on fallback. |
| **Front-Camera Eye Gaze & `smilingProbability` (`F-02`)** | **100% Real** (MediaPipe Face Landmarker + ML Kit Face Detection + `ClinicalContextHelper`) | Runs live at 30 FPS on the Android front camera with 0 bytes of cloud egress. |
| **Rear-Camera `"Scene"` Capture (`F-03`)** | **100% Real** on Android + **4 Pre-Loaded Sample Scenes** on Web/Android | Real camera capture works on device; pre-loaded sample scenes (`Pharmacy`, `Transit`, `Hospital`, `Dinner`) let laptop judges test in 1 click without physical props. |
| **Cloud Firestore Offline Sync & Yes/No Loop (`F-07`)** | **100% Real** (`rooms/{roomCode}` with `PersistentCacheSettings` & `persistentLocalCache`) | Real-time bidirectional sync between Chrome 139+ and Android `YesNoOverlay` / `QuickChatManager`. |
| **Google Maps Grounding & Gemini TTS (`F-05`, `F-06`)** | **100% Real** (`M-04` `ONLY_IN_CLOUD` + `AudioManager` disk cache) | Generates real grounded utterances and caches real synthesized audio files locally. |
| **Simulated Offline/Online Replay Bar (`F-08`)** | **Interactive Diagnostic Overlay** alongside real inference | Allows a judge whose corporate laptop lacks 22 GB free disk space or Chrome flags to inspect verified `ON_DEVICE` vs `IN_CLOUD` execution side-by-side without crashing. |

---

## 5. Cut List (If Behind Schedule at Hour 26)

1. **Never Cut (Sacred Core — Required for $13,000 Stack):**
   - Root `Apache-2.0` `LICENSE`, **Firebase App Check** (`useLimitedUseAppCheckTokens: true` + debug/release split), **Remote Config** (`gemini-3.8-flash`), 4-mode `Firebase AI Logic` router (`F-01`), Android ↔ Chrome Firestore sync (`F-07`), Live `inferenceSource` HUD (`F-09`), and the `<=3:00` YouTube video with the first-30-seconds hook.
2. **Safe to Simplify if Needed (De-scope Priority):**
   - *Cut 1:* Limit pre-loaded sample scenes from 8 to 4 core scenarios (`Pharmacy Counter`, `Transit Station`, `Hospital Triage`, `Family Dinner`).
   - *Cut 2:* Keep Bhashini secondary fallback as a documented v1 integration while running MVP Hindi/Marathi synthesis 100% through `gemini-3.8-flash` and `gemini-3.8-flash-tts` (`F-06`).
   - *Cut 3:* Use automated synthetic typing trials in the Chrome Workbench analytics chart alongside live Android typing trial sync (`E-05`).

---

## 6. Submission Gate Checklist Mapped to Official Rules (§6 & §8)

| Gate # | Official Requirement | VoxBridge Verification Check | Status |
|---|---|---|---|
| **G-01** | Runtime use of **Firebase AI Logic** hybrid inference (`ON_DEVICE` + `IN_CLOUD`) | Both `FirebaseHybridAIManager.kt` and `hybridAiEngine.ts` instantiate `M-01`..`M-04` via official Firebase AI Logic SDKs. | Planned / Enforced |
| **G-02** | **Firebase App Check** active; zero leaked debug tokens or `.env` files in repo | `AppCheckInstaller` debug/release split + Web `ReCaptchaEnterpriseProvider` + `git status`/`grep` secret audit. | Planned / Enforced |
| **G-03** | Open-source license visible in GitHub "About" section | Root `VoxBridge/LICENSE` contains full `Apache-2.0` text in Commit #1. | Planned / Enforced |
| **G-04** | Multi-platform target (Web/Chrome + Android; no native Windows/macOS apps) | Android APK (`com.vakyam.app`) + Chrome 139+ Web Workbench (`VoxBridge/web/`) on Firebase Hosting. | Planned / Enforced |
| **G-05** | Transparent disclosure of pre-existing code vs. new hackathon code | Root `README.md` features an explicit architectural table comparing pre-existing Vakyam eye-gaze code vs. new `#BuildHybridAI 2026` VoxBridge modules. | Planned / Enforced |
| **G-06** | Zero deprecated legacy model strings before Dec 1, 2026 cutover | Automated grep confirms zero legacy 2.5 strings; Remote Config defaults to `gemini-3.8-flash` / `gemini-3.5-flash-lite`. | Planned / Enforced |
| **G-07** | Public English YouTube video `<= 3:00` minutes showing hybrid AI in first 30s | `2:50–2:55` video with burned-in English captions showing split-screen `ON_DEVICE` (Airplane Mode) + `IN_CLOUD` HUD by `0:28`. | Planned / Enforced |

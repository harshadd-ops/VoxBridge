# Contributing to `VoxBridge` (`CONTRIBUTING.md`)
> Project: VoxBridge · Licence: Apache-2.0 · Last updated: 2026-11-27
> Related: [CLAUDE.md](./CLAUDE.md) · [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) · [CODING_STANDARDS.md](./docs/03-engineering/CODING_STANDARDS.md) · [GIT_WORKFLOW.md](./docs/03-engineering/GIT_WORKFLOW.md)

Thank you for contributing to **`VoxBridge`**—an open-source, scene- and gaze-aware hybrid AI AAC and Speech-Language Pathology ecosystem built on **Firebase AI Logic**.

---

## 1. Local Development Setup

### Prerequisites
- **Android Studio Ladybug / Meerkat+** with bundled JBR (**JDK 17/21**) and **Android SDK 34** (`minSdk 26`).
- **Node.js `20.x` or `22.x` LTS** and `npm`.
- **Desktop Chrome `v139+`** with Built-in AI flags enabled (`chrome://flags/#optimization-guide-on-device-model` -> `Enabled BypassPerfRequirement`, `#prompt-api-for-gemini-nano` -> `Enabled`, `#prompt-api-for-gemini-nano-multimodal-input` -> `Enabled`).
- **Firebase CLI (`firebase-tools` `v15.37.0+`)** for Hosting and Firestore rules deployment.

### Quick Verification
```powershell
# 1. Android unit tests & dual-variant build (always set JAVA_HOME to Android Studio JBR on Windows)
$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"
.\gradlew.bat :app:testDebugUnitTest :app:assembleDebug :app:assembleRelease --no-daemon

# 2. Chrome 139+ Web Workbench
cd web
npm install
npm run test -- --run
npm run build
```

---

## 2. Branch Naming & Commit Convention (Conventional Commits)

### Branch Naming
- `feat/<feature-id>-<short-slug>` (e.g., `feat/F-01-firebase-hybrid-router`, `feat/F-08-chrome-slp-workbench`)
- `fix/<issue-or-risk-id>-<short-slug>` (e.g., `fix/R-08-camera-lens-multiplex`)
- `docs/<section>-<short-slug>` (e.g., `docs/04-ai-models-and-evals`)
- `test/<component>-<short-slug>`

### Commit Message Format
We follow the **Conventional Commits** specification:
```text
<type>(<scope>): <concise imperative summary>

[Optional body referencing F-xx, E-xx, M-xx, or TASK-x]
```
- **Allowed `<type>` values:** `feat`, `fix`, `perf`, `refactor`, `test`, `docs`, `ci`, `chore`.
- **Examples:**
  - `feat(F-01): implement 4-mode FirebaseHybridAIManager with ON_DEVICE provenance`
  - `fix(F-07): bypass presenter Text mode guard in handleRemoteCaregiverPrompt`
  - `feat(F-08): add Chrome 139+ 9216-token TherapyBoard generator and replay bar`

---

## 3. Pull Request Template & Review Checklist

Every Pull Request must satisfy all items in the checklist below before merge:

- [ ] **Canonical ID Alignment:** Code and docs reference canonical IDs (`F-01`..`F-10`, `E-01`..`E-06`, `M-01`..`M-04`) defined in [`docs/00-overview/PROJECT_BRIEF.md`](./docs/00-overview/PROJECT_BRIEF.md).
- [ ] **Hybrid AI Guardrails (`F-04`, `F-10`):**
  - [ ] Zero legacy 2.5-generation Gemini model strings anywhere in code or config.
  - [ ] Zero `startChat()` calls on hybrid models (uses single-turn `generateContent()` with `<= 150-token` rolling state).
  - [ ] Web `initializeDeviceModel()` is triggered strictly inside a user click gesture (`onClick`).
- [ ] **Privacy & App Check (`F-02`, `F-10`):**
  - [ ] Zero raw camera photos or biometric frames transmitted to cloud endpoints (`M-01` uses `InferenceMode.ONLY_ON_DEVICE`).
  - [ ] Zero `.env*` files, API secrets, or App Check debug tokens committed to Git.
  - [ ] Android `AppCheckInstaller.kt` split preserves clean `:app:assembleRelease` compilation.
- [ ] **Automated Test Gates:**
  - [ ] `./gradlew :app:testDebugUnitTest :app:assembleDebug :app:assembleRelease` passes with `0` errors.
  - [ ] `cd web && npm test -- --run && npm run build` passes with `0` errors.

---

## 4. Definition of Done (DoD)

A feature or task (`TASK-1`..`TASK-12` in `.agent/tasks.json`) is **Done** when:
1. Implementation is complete on Android (`VoxBridge/app/`) and/or Web (`VoxBridge/web/`).
2. Unit and schema validation tests are written and passing in CI (`.github/workflows/ci-voxbridge.yml`).
3. The `F-09` Hybrid Provenance HUD accurately reflects `result.response.inferenceSource` (`ON_DEVICE` vs `IN_CLOUD`).
4. Accessibility requirements (`>= 64dp` gaze targets, `>= 7:1` AAA contrast, offline fallback) are verified.
5. Documentation in `docs/` and task status in `.agent/tasks.json` are updated.

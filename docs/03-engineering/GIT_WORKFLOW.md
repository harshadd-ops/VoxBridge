# Git Workflow, Branching & Release Governance — VoxBridge
> Project: VoxBridge · Owner: Release Engineering Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [CODING_STANDARDS](./CODING_STANDARDS.md) · [CICD](../05-ops/CICD.md) · [CONTRIBUTING](../../CONTRIBUTING.md)

---

## 1. Repository & License Gate (`Official Rules §6`)

- **Repository Root:** `d:\Hackathons\firebasehybridaihackathon_devpost\VoxBridge\`
- **Mandatory Commit #1 (`Apache-2.0` License Gate):** Per `#BuildHybridAI 2026` Stage 1 baseline viability rules, the public GitHub repository must display an open-source license in the GitHub "About" widget. Commit #1 includes the root `VoxBridge/LICENSE` file (`Apache-2.0`) and hardened `.gitignore`.

---

## 2. Branching Strategy (Trunk-Based Hackathon Flow)

During the 36-hour `#BuildHybridAI 2026` build sprint and subsequent production releases, VoxBridge follows **Trunk-Based Development** with short-lived feature branches:
- `main`: Always buildable, green across Android JUnit tests (`:app:testDebugUnitTest`), Android Debug/Release APK assembly, and Web Vitest/Vite build (`ci-voxbridge.yml`).
- Feature / Phase Branches (when working across isolated worktrees):
  - `feat/phase-a-firebase-spine` (`TASK-1`..`TASK-3`)
  - `feat/phase-b-android-hybrid-ai` (`TASK-4`..`TASK-7`)
  - `feat/phase-c-chrome-workbench` (`TASK-8`..`TASK-10`)
  - `docs/bible-architecture-spec` (`/bible` documentation suite)
  - `fix/<short-slug>` (bug fixes and edge-case patches)

---

## 3. Conventional Commits Specification

All commits must follow the **Conventional Commits 1.0.0** specification referencing the canonical Task or Feature ID:

```text
<type>(<scope>): <concise imperative summary> [<TASK-ID / F-ID>]

Types:
- feat:     New hybrid AI feature, UI screen, or Firestore sync flow
- fix:      Bug fix (e.g., MainActivity mode guard, AppCheck release split)
- docs:     Documentation in docs/, README.md, MAP.md, CLAUDE.md, or api/openapi.yaml
- test:     Adding or updating JUnit or Vitest tests
- chore:    Build scripts, Gradle BoM updates, CI workflows, .gitignore
- refactor: Extracting pure helpers (e.g., ClinicalContextHelper.kt) without behavior change

Examples:
- chore(repo): initialize clean git repo with Apache-2.0 LICENSE and hardened .gitignore [TASK-1]
- feat(android-ai): implement 4-mode FirebaseHybridAIManager and RollingStateCompactor [TASK-4][F-01][F-04]
- feat(web): add Chrome 139+ 9,216-token SLP therapy board studio and FinOps HUD [TASK-9][F-08][F-09]
```

---

## 4. Secret & Debug-Token Prevention Rules (`.gitignore`)

The official `#BuildHybridAI 2026` FAQ explicitly warns: *"Never commit raw App Check debug tokens, `.env` files, or private keys to your public repository."*
Our `VoxBridge/.gitignore` strictly excludes:
- `.env`, `.env.*` (except `.env.example`)
- `local.properties`, `*.jks`, `*.keystore`
- `*debug-token*`, `appcheck-debug.txt`
- `.gradle/`, `build/`, `app/build/`, `web/node_modules/`, `web/dist/`, `.firebase/`

> **Note on `app/google-services.json` and `firebase-web-config.json`:** Per Firebase documentation, client configuration identifiers (`appId`, `projectId`, client `apiKey` protected by **Firebase App Check** and **Firestore Security Rules**) are safe and required for reproducible judge builds, whereas App Check debug tokens and service-account private keys must **never** be committed.

---

## 5. Semantic Versioning & Release Tagging

- **`v0.1.0-alpha`:** Phase A & B complete (Android 4-mode hybrid router + Firestore sync).
- **`v0.2.0-beta`:** Phase C complete (Chrome 139+ SLP & Caregiver Workbench integrated).
- **`v1.0.0-hackathon`:** Final `#BuildHybridAI 2026` submission tag before November 30, 2026 @ 2:00 PM PT.

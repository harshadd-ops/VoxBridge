# Team Structure, Roles & RACI Governance (`TEAM.md`)
> Project: VoxBridge · Owner: Project Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [HACKATHON_PLAN](../00-overview/HACKATHON_PLAN.md) · [BACKLOG](./BACKLOG.md)

## 1. Core Team & Swarm Agent Operating Model

`VoxBridge` is architected and executed by **Harshad** (Lead Full-Stack, Android & AI Systems Architect) orchestrated alongside specialized engineering workstreams covering Native Android (`CameraX` + `AICore` + `OpenCV`), Chrome 139+ Web (`React 19` + `firebase/ai`), Firebase Cloud & Security (`Firestore`, `App Check`, `Remote Config`, `Server Prompt Templates`), and Clinical AAC Validation.

| Role / Workstream | Responsibilities | Owned Code & Documentation Paths |
|---|---|---|
| **1. Lead Architect & Product Owner (Harshad)** | End-to-end system architecture, 4-mode Firebase AI Logic routing (`F-01`), clinical AAC UX, final verification, and 3:00 demo video delivery. | `VoxBridge/README.md`, `MAP.md`, `CLAUDE.md`, `docs/00-overview/*`, `docs/01-product/*` |
| **2. Android & Edge Vision Workstream (`@phase-a-android` / Phase B)** | Android Gradle build system, `AppCheckInstaller.kt` (`debug`/`release` split), `UserDataManager.java`, `ClinicalContextHelper.kt`, `FirebaseHybridAIManager.kt`, `GoogleFaceDetector.smilingProbability`, rear-camera `"Scene"` 1-Bitmap capture, `YesNoController` callback, and `FirestoreSyncRepository.kt`. | `VoxBridge/app/src/main/*`, `VoxBridge/app/src/debug/*`, `VoxBridge/app/src/release/*`, `VoxBridge/app/src/test/*` |
| **3. Chrome 139+ Web Workbench & Hosting Workstream (Phase C / D)** | React 19 + TypeScript + Vite + Tailwind Workbench, `firebase/ai` v12.5.0+ 4-mode router, user-gesture `initializeDeviceModel()`, 9,216-token `E-04 TherapyBoard` generator, Caregiver `Yes/No` prompt loop, Offline/Online Replay Bar, and Firebase Hosting deployment. | `VoxBridge/web/*`, `firebase.json`, `firestore.rules`, `docs/02-design/*`, `docs/03-engineering/*` |
| **4. AI Evals, FinOps, Security & Compliance Workstream (`@bible-ai-ops-sec`)** | Prompt contracts (`ReflexTileResponseSchema`), `VoxBench-AAC-2026` evals, GitHub Actions CI/CD (`.github/workflows/ci-voxbridge.yml`), App Check & STRIDE threat modeling, DPDP Act 2023 / HIPAA / CDSCO compliance, and FinOps cost modeling. | `VoxBridge/docs/04-ai/*` .. `docs/08-project/*`, `.github/workflows/*`, `SECURITY.md`, `CONTRIBUTING.md` |
| **5. Independent Verification & Ralph Loop Gatekeeper (`@verifier` / `@ralph-planner`)** | Enforces `.agent/tasks.json` pass criteria, verifies `D:\Vakyam` remains 100% untouched, runs `:app:testDebugUnitTest`, `:app:assembleDebug`, `:app:assembleRelease`, and `web` Vitest gates, and audits zero legacy 2.x model / `startChat()` regressions. | `VoxBridge/.agent/*`, `VoxBridge/AGENTS.md` |

---

## 2. RACI Matrix Across All Deliverables

*(**R** = Responsible · **A** = Accountable · **C** = Consulted · **I** = Informed)*

| Workstream / Deliverable | Lead Architect | Android & Edge Lead | Chrome 139+ Web Lead | AI, Ops & Security Lead | Independent Verifier |
|---|:---:|:---:|:---:|:---:|:---:|
| **`F-01` 4-Mode Firebase AI Logic Hybrid Router (`M-01`..`M-04`)** | **A** | **R** (Android) | **R** (Web) | **C** (Prompts/Schemas) | **C** (Gate Check) |
| **`F-02` Front-Cam Gaze + `smilingProbability` (`ONLY_ON_DEVICE`)** | **A** | **R** | **I** | **C** (Privacy Audit) | **C** |
| **`F-03` Rear-Cam `"Scene"` 1-Bitmap `<140ms` 4-Tile Reflex** | **A** | **R** | **C** | **C** (Latency SLO) | **C** |
| **`F-04` Stateless `<=150-Token` Rolling State Compactor** | **A** | **R** | **R** | **R** (`PROMPTS.md`) | **C** |
| **`F-05` & `F-06` Cloud Maps Grounding + `gemini-3.8-flash-tts` Cache** | **A** | **R** | **R** | **C** (`COST.md`) | **C** |
| **`F-07` Cross-Platform Firestore Offline Sync (`E-01`..`E-06`)** | **A** | **R** | **R** | **C** (`firestore.rules`) | **C** |
| **`F-08` Chrome 139+ SLP Workbench & 9,216-Token Board Generator** | **A** | **I** | **R** | **C** | **C** |
| **`F-09` Live Hybrid Provenance & FinOps HUD (`inferenceSource`)** | **A** | **R** | **R** | **R** (`OBSERVABILITY.md`) | **C** |
| **`F-10` App Check (`debug`/`release` split + Web) & Remote Config** | **A** | **R** | **R** | **R** (`SECURITY_ARCHITECTURE.md`) | **C** |
| **CI/CD Pipeline & 180-Second Demo Video Submission** | **A / R** | **C** | **C** | **R** (`ci-voxbridge.yml`) | **R** (Final Sign-Off) |

---

## 3. Communication Cadence & Decision Protocol

1. **Single Source of Truth:** All architectural constants (Feature IDs `F-01`..`F-10`, Entity IDs `E-01`..`E-06`, Model IDs `M-01`..`M-04`, and Remote Config keys) are locked in [`docs/00-overview/PROJECT_BRIEF.md`](../00-overview/PROJECT_BRIEF.md) and tracked in [`.agent/tasks.json`](../../.agent/tasks.json).
2. **Atomic Test-Gated Commits:** No task in `.agent/tasks.json` transitions to `"passes": true` until its automated Gradle / Vitest verification command exits with code `0` and `@verifier` confirms zero regressions.
3. **Architecture Decision Records (ADRs):** Any structural trade-off (such as banning `startChat()` in `ADR-0002` or splitting `AppCheckInstaller.kt` in `ADR-0004`) is recorded under `docs/03-engineering/adr/`.

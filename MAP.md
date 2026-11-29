# `VoxBridge` Repository & Documentation Map (`MAP.md`)
> Project: VoxBridge (`#BuildHybridAI 2026`) · Owner: Lead Architect · Status: Complete v0.1 · Last updated: 2026-11-29
> Related: [README.md](./README.md) · [CLAUDE.md](./CLAUDE.md) · [AGENTS.md](./AGENTS.md) · [PROJECT_BRIEF.md](./docs/00-overview/PROJECT_BRIEF.md)

Welcome to **`VoxBridge`**—the scene- and gaze-aware hybrid AI Augmentative and Alternative Communication (AAC) and Speech-Language Pathology (SLP) ecosystem built on **Firebase AI Logic** across **Android (`AICore` Gemini Nano 4)** and **Desktop Chrome 139+ (`window.LanguageModel` Gemini Nano 4)**, synchronized via **Cloud Firestore Offline Persistence**.

This file is the master navigation index for **Hackathon Judges**, **Developers**, **Clinicians/Designers**, and **AI Coding Agents**.

---

## 1. Full Directory Tree (With One-Line Purpose per Folder & File)

```text
VoxBridge/
├── README.md                                  # Front door: problem, Pre-Existing Vakyam vs #BuildHybridAI 2026 additions, setup & demo guide
├── MAP.md                                     # Master navigation index, directory tree, dependency graph & role-based reading orders
├── CLAUDE.md                                  # Instructions, commands, architecture rules & guardrails for AI coding agents
├── AGENTS.md                                  # Multi-agent & Ralph loop pointer linking CLAUDE.md, .agent/PROMPT.md & .agent/tasks.json
├── LICENSE                                    # Apache License 2.0 (visible in GitHub About widget per #BuildHybridAI 2026 Stage 1 gate)
├── CONTRIBUTING.md                            # Local setup, branch naming, Conventional Commits, PR checklist & Definition of Done
├── SECURITY.md                                # Security policy, App Check attestation, 0B PII egress guarantee & vulnerability reporting SLAs
├── CHANGELOG.md                               # Keep a Changelog history (v0.1.0 #BuildHybridAI 2026 release)
├── CODE_OF_CONDUCT.md                         # Contributor Covenant v2.1 adapted for assistive communication & disability inclusion
├── .env.example                               # Documented environment variable template (zero real secrets or debug tokens)
├── .gitignore                                 # Blocks .env*, debug tokens, local.properties, .gradle/ and build/ artifacts
├── build.gradle                               # Root Android Gradle configuration (Google Services 4.4.2 & Kotlin plugins)
├── settings.gradle                            # Gradle module registry (:app, :sdk)
├── firebase.json                              # Firebase Hosting CDN headers/rewrites & Cloud Firestore rules/indexes binding
├── .firebaserc                                # Firebase project alias configuration
├── firestore.rules                            # Least-privilege roomCode (`^[A-Z0-9]{6}$`) & Anonymous Auth security rules
├── firestore.indexes.json                     # Composite Firestore indexes for utterances, caregiverPrompts & hybridTelemetry
├── firebase-web-config.json                   # Extracted Firebase Web SDK config for Chrome 139+ Workbench
│
├── .github/
│   └── workflows/
│       └── ci-voxbridge.yml                   # GitHub Actions CI/CD: guardrails (zero legacy 2.x/startChat), Android JVM tests/APKs & Web Vitest/Hosting
│
├── .agent/                                    # Autonomous `/ralph-loop` Task & Verification Engine
│   ├── PROMPT.md                              # Ralph iteration instructions & Windows JAVA_HOME + Firebase AI Logic guardrails
│   ├── STEERING.md                            # Phase A -> Phase B -> Phase C -> Phase D execution order
│   ├── tasks.json                             # Master 12-task checklist (TASK-1..TASK-12) with pass/fail status
│   ├── prd/
│   │   ├── PRD.md                             # Complete Ralph implementation specification
│   │   └── SUMMARY.md                         # Compact architectural context injected per iteration
│   ├── tasks/
│   │   └── TASK-1.json .. TASK-12.json        # Atomic per-task specs with file paths, acceptance criteria & verification commands
│   └── logs/
│       └── LOG.md                             # Chronological build & test verification log
│
├── api/
│   └── openapi.yaml                           # OpenAPI 3.1 contract for Firebase AI Logic hybrid schemas & Firestore REST/sync payloads
│
├── app/                                       # Native Android Pocket Communicator (`com.vakyam.app`, minSdk 26)
│   ├── build.gradle                           # Android dependencies: firebase-bom, firebase-ai, firebase-ai-ondevice, firestore, config, appcheck
│   ├── google-services.json                   # Android Firebase configuration for com.vakyam.app
│   └── src/
│       ├── debug/java/com/demo/opencv/firebase/
│       │   └── AppCheckInstaller.kt           # Debug build-variant App Check installer (DebugAppCheckProviderFactory)
│       ├── release/java/com/demo/opencv/firebase/
│       │   └── AppCheckInstaller.kt           # Release build-variant App Check installer (PlayIntegrityAppCheckProviderFactory)
│       ├── main/java/com/demo/opencv/
│       │   ├── MainActivity.java              # Eye-gaze communicator host, rear-camera "Scene" 1-Bitmap capture & handleRemoteCaregiverPrompt
│       │   ├── UserDataManager.java           # Application singleton: onCreate() Firebase init, App Check, Firestore cache, Remote Config & roomCode
│       │   ├── YesNoController.java           # Gaze-driven binary Yes/No overlay with Firestore reply callback (E-03)
│       │   ├── LowLightPolicy.kt              # Ambient luminance resilience for eye-gaze tracking
│       │   ├── SensorHealthController.kt      # Thermal/battery monitor forwarding PerformanceTier to FirebaseHybridAIManager
│       │   ├── firebase/
│       │   │   └── FirestoreSyncRepository.kt # Bidirectional Firestore sync across E-01..E-06 collections
│       │   └── AI/
│       │       ├── FirebaseHybridAIManager.kt # 4-Mode Firebase AI Logic router (M-01..M-04), <=150-token compactor & TTS audio cache
│       │       ├── ClinicalContextHelper.kt   # Pure on-device resolveFacialTone() & detectUrgencyLevel() helpers
│       │       ├── GeminiManager.java         # Predictive tile bridge delegating to FirebaseHybridAIManager
│       │       ├── GemmaManager.kt            # Local SLM fallback manager
│       │       ├── QuickChatManager.java      # Offline category & synced E-04 TherapyBoard phrase manager
│       │       └── PersonalLexicon.kt         # Personalized user vocabulary & recency/frequency ranker (E-05)
│       └── test/java/com/demo/opencv/         # 39+ JVM unit test suites (311+ passing baseline + new hybrid AI & clinical tests)
│
├── web/                                       # Chrome 139+ SLP & Caregiver Web Workbench (React 19 + HeroUI v3 + Vakyam Design System + firebase/ai)
│   ├── package.json                           # Web dependencies (firebase v13+, react 19, react-router-dom, @heroui/react, motion, vitest)
│   └── src/
│       ├── context/VoxBridgeContext.tsx       # Shared Firebase, Firestore offline sync, 4-mode AI & FinOps state across all 6 routes
│       ├── lib/firebase.ts                    # Web Firebase init, ReCaptchaEnterpriseProvider App Check, persistentLocalCache & Remote Config
│       ├── lib/hybridAi.ts                    # Web 4-mode firebase/ai router, user-gesture initializeDeviceModel() & 9,216-token board generator
│       ├── pages/                             # 6 dedicated pages: OverviewPage, SceneLabPage, CaregiverPage, SlpStudioPage, TelemetryPage, ArchitecturePage
│       ├── components/                        # Vakyam Navbar, Footer, WorkbenchControlStrip, IrisMark, PhoneMockup, KeyboardDemo & 5 workbench panels
│       └── App.tsx                            # Multi-page router shell wrapping VoxBridgeProvider, Navbar, Routes & Footer
│
└── docs/                                      # Complete `/bible` Company-Grade Documentation Set (55+ Files)
    ├── 00-overview/
    │   ├── PROJECT_BRIEF.md                   # Single source of truth: F-01..F-10, E-01..E-06, M-01..M-04, P-01..P-04, API-01..API-08, R-01..R-08
    │   ├── VISION.md                          # North-star mission, 1/5/10-year roadmap & Split-Brain Hybrid AI thesis
    │   ├── PITCH.md                           # 180-second video script (30s Cynthia Jiang hook), fallback plan & 20+ judge Q&A bank
    │   └── HACKATHON_PLAN.md                  # Hour-by-hour execution plan, critical path & Devpost submission checklist
    ├── 01-product/
    │   ├── PRD.md                             # Functional (F-01..F-10) & non-functional requirements, acceptance criteria & release gates
    │   ├── PERSONAS.md                        # P-01 Ramesh (aphasia), P-02 Ananya (caregiver), P-03 Dr. Meera (SLP), P-04 Aarav (pediatric autism)
    │   ├── USER_JOURNEYS.md                   # Current vs future state journeys & emotional curves across Android & Chrome 139+
    │   ├── USER_STORIES.md                    # Epics & Gherkin user stories (US-01..US-15) mapped to F-01..F-10
    │   ├── FEATURES.md                        # MoSCoW feature matrix, dependencies & Remote Config feature flags
    │   ├── ROADMAP.md                         # Hackathon MVP -> 30/60/90-day clinical pilots -> 1-year national DPI rollout
    │   ├── METRICS.md                         # North Star, latency/offload SLIs, AARRR funnel & E-06 telemetry taxonomy
    │   └── COMPETITIVE_ANALYSIS.md            # Comparison vs Tobii Dynavox, Proloquo2Go, aac-board-ai, Cboard & Gaze-Link
    ├── 02-design/
    │   ├── DESIGN_SYSTEM.md                   # High-contrast tactile tokens, Noto Indic typography, 64dp gaze targets & Provenance badges
    │   ├── UI_SPEC.md                         # Wireframes & states for Android Communicator, Scene Reflex, YesNoOverlay & Chrome Workbench
    │   ├── ACCESSIBILITY.md                   # WCAG 2.2 AA/AAA, RPwD Act 2016, GIGW 3.0, eye-gaze dwell & low-light resilience
    │   └── LOCALIZATION.md                    # Language-aware hybrid routing (English/Korean local vs Indic/global cloud TTS + cache)
    ├── 03-engineering/
    │   ├── ARCHITECTURE.md                    # C4 diagrams, 4-mode sequence flows, camera lens multiplexing & offline sync topology
    │   ├── TECH_STACK.md                      # Verified versions, rationale & rejected alternatives across Android, Web & Firebase
    │   ├── DATA_MODEL.md                      # Mermaid ER diagram & field-level schemas for E-01..E-06 in Cloud Firestore
    │   ├── API_SPEC.md                        # API-01..API-08 contracts for Firebase AI Logic & Firestore real-time listeners
    │   ├── INTEGRATIONS.md                    # Firebase AI Logic, Google Maps Grounding, Gemini TTS, AICore, Chrome Prompt API & App Check
    │   ├── FRONTEND.md                        # Chrome 139+ React 19 Workbench architecture, state management & offline IndexedDB cache
    │   ├── BACKEND.md                         # Zero-middleware serverless Firebase control plane, Server Prompt Templates & security rules
    │   ├── MOBILE.md                          # Android CameraX front/rear multiplexing, AICore lifecycle, SensorHealthController & JVM test safety
    │   ├── CODING_STANDARDS.md                # Kotlin, Java & TypeScript conventions, lint rules & PII logging bans
    │   ├── GIT_WORKFLOW.md                    # Trunk-based workflow, Conventional Commits & pre-merge CI gates
    │   ├── TESTING.md                         # 311+ Android JVM unit tests, Vitest web tests & manual 2-device demo script
    │   ├── PERFORMANCE.md                     # <140ms on-device reflex SLO, token budgets, battery/thermal tiers & caching
    │   ├── ENVIRONMENT_SETUP.md               # Windows/macOS/Linux setup, Android Studio JBR rule, Chrome 139 flags & App Check debug tokens
    │   └── adr/
    │       ├── ADR-0000-template.md           # MADR decision template
    │       ├── ADR-0001-four-mode-firebase-ai-logic.md
    │       ├── ADR-0002-stateless-compaction-no-startchat.md
    │       ├── ADR-0003-firestore-offline-sync.md
    │       ├── ADR-0004-appcheck-debug-release-split.md
    │       └── ADR-0005-camera-lens-gaze-vs-scene.md
    ├── 04-ai/
    │   ├── MODELS.md                          # M-01..M-04 model cards, token limits, latency, ₹/$ cost & Indic routing
    │   ├── PROMPTS.md                         # Versioned prompts, ReflexTileResponseSchema, Server Prompt Templates & injection defences
    │   ├── AI_EVALS.md                        # VoxBench-AAC-2026 dataset, latency/schema/KSR benchmarks & 100-case red-team suite
    │   ├── DATA_PIPELINE.md                   # Dual-camera normalization, <=150-token rolling compactor & SHA-256 TTS audio cache
    │   └── RESPONSIBLE_AI.md                  # Fairness (skin tone, facial palsy, Indic honorifics), HITL gates, MeitY & EU AI Act Art. 50
    ├── 05-ops/
    │   ├── CICD.md                            # GitHub Actions pipeline stages, guardrail checks & Firebase Hosting preview/prod deploy
    │   ├── INFRASTRUCTURE.md                  # Zero-middleware edge+cloud topology, asia-south1 residency, firebase.json & firestore.rules
    │   ├── DEPLOYMENT.md                      # Step-by-step Android & Web build/deploy, Remote Config hot-swap & <60s rollback
    │   ├── OBSERVABILITY.md                   # Solving the Firebase Console on-device blind spot via F-09 HUD & E-06 telemetry (CERT-In 180d)
    │   ├── RUNBOOK.md                         # SEV-1..4 SLAs, Top 10 failure playbooks (RB-01..RB-10) & CERT-In 6h / DPDP breach procedures
    │   └── COST.md                            # Monthly FinOps model at 100 / 10k / 1M users (₹1.91 AI COGS/user/mo via 86.2% local offload)
    ├── 06-security-compliance/
    │   ├── SECURITY_ARCHITECTURE.md           # App Check split, Anonymous Auth, encryption & OWASP LLM Top 10 mitigations
    │   ├── THREAT_MODEL.md                    # Trust boundary DFD, STRIDE matrix & Denial-of-Wallet / visual injection abuse cases
    │   ├── PRIVACY.md                         # Field-level PII inventory, DPDP Act 2023 consent notice, children's data & 1-tap erasure
    │   ├── COMPLIANCE.md                      # India + global regulatory matrix (DPDP, RPwD, CERT-In, HIPAA, FTC §5, EU AI Act, ADA Title II)
    │   ├── RISK_REGISTER.md                   # Munger pre-mortem & mitigations for R-01..R-12
    │   └── MEDICAL_DEVICE.md                  # CDSCO Class A / non-diagnostic & FDA 21 CFR §890.3710 Class I 510(k)-exempt SaMD boundaries
    ├── 07-business/
    │   ├── BUSINESS_MODEL.md                  # Lean canvas, ₹0 Citizen tier + ₹1,499/mo ($49/mo) SLP Pro SaaS & monopoly moat
    │   ├── GTM.md                             # Beachhead clinics, 10->100->10k viral roomCode loop, ISHA/AIISH partnerships & GeM path
    │   ├── FINANCIALS.md                      # Unit economics (92% gross margin, 12.8x LTV:CAC), 3-year P&L & Accel/Google AI Futures thesis
    │   └── IMPACT.md                          # Theory of change, WHO/UNICEF assistive gap, SDG 3/4/10 mapping & patient stories
    └── 08-project/
        ├── BACKLOG.md                         # Epics EPIC-A..D & tickets TASK-1..TASK-12 mapped to .agent/tasks.json
        ├── TEAM.md                            # Workstream ownership & RACI governance matrix
        └── GLOSSARY.md                        # Clinical AAC, Indian DPI/regulatory & Firebase AI Logic technical glossary
```

---

## 2. "Where Do I Find...?" Quick-Lookup Table

| If You Want to Find... | Go Directly to This Document |
|---|---|
| **What was pre-existing in `Vakyam` vs. newly built for `#BuildHybridAI 2026`?** | [`README.md`](./README.md) & [`CHANGELOG.md`](./CHANGELOG.md) |
| **Canonical Feature (`F-01`..`F-10`), Entity (`E-01`..`E-06`) & Model (`M-01`..`M-04`) IDs** | [`docs/00-overview/PROJECT_BRIEF.md`](./docs/00-overview/PROJECT_BRIEF.md) |
| **Why `VoxBridge` uses 4 `InferenceMode` instances instead of 1 model** | [`docs/03-engineering/adr/ADR-0001-four-mode-firebase-ai-logic.md`](./docs/03-engineering/adr/ADR-0001-four-mode-firebase-ai-logic.md) & [`docs/04-ai/MODELS.md`](./docs/04-ai/MODELS.md) |
| **Why `startChat()` is banned and how the `<= 150-token` rolling compactor works (`F-04`)** | [`docs/03-engineering/adr/ADR-0002-stateless-compaction-no-startchat.md`](./docs/03-engineering/adr/ADR-0002-stateless-compaction-no-startchat.md) & [`docs/04-ai/DATA_PIPELINE.md`](./docs/04-ai/DATA_PIPELINE.md) |
| **How front-camera eye gaze (`LENS_FACING_FRONT`) coexists with rear-camera `"Scene"` capture (`F-02`, `F-03`)** | [`docs/03-engineering/adr/ADR-0005-camera-lens-gaze-vs-scene.md`](./docs/03-engineering/adr/ADR-0005-camera-lens-gaze-vs-scene.md) & [`docs/03-engineering/MOBILE.md`](./docs/03-engineering/MOBILE.md) |
| **How to configure Chrome 139+ flags or test on a laptop without 22 GB free disk space (`F-08`)** | [`docs/03-engineering/ENVIRONMENT_SETUP.md`](./docs/03-engineering/ENVIRONMENT_SETUP.md) & [`docs/05-ops/RUNBOOK.md`](./docs/05-ops/RUNBOOK.md) (`RB-02`) |
| **How Firebase App Check is split between `debug` and `release` builds (`F-10`)** | [`docs/03-engineering/adr/ADR-0004-appcheck-debug-release-split.md`](./docs/03-engineering/adr/ADR-0004-appcheck-debug-release-split.md) & [`docs/06-security-compliance/SECURITY_ARCHITECTURE.md`](./docs/06-security-compliance/SECURITY_ARCHITECTURE.md) |
| **How `VoxBridge` solves the Firebase Console on-device AI monitoring blind spot (`F-09`)** | [`docs/05-ops/OBSERVABILITY.md`](./docs/05-ops/OBSERVABILITY.md) |
| **Exact prompts, `ReflexTileResponseSchema` JSON contract & Server Prompt Templates** | [`docs/04-ai/PROMPTS.md`](./docs/04-ai/PROMPTS.md) & [`api/openapi.yaml`](./api/openapi.yaml) |
| **Unit economics proving 86.2% on-device offload = ₹1.91 ($0.023)/user/mo AI cost** | [`docs/05-ops/COST.md`](./docs/05-ops/COST.md) & [`docs/07-business/FINANCIALS.md`](./docs/07-business/FINANCIALS.md) |
| **DPDP Act 2023, HIPAA Safe Harbor, FTC Act §5 & CDSCO/FDA Class I compliance** | [`docs/06-security-compliance/PRIVACY.md`](./docs/06-security-compliance/PRIVACY.md), [`COMPLIANCE.md`](./docs/06-security-compliance/COMPLIANCE.md) & [`MEDICAL_DEVICE.md`](./docs/06-security-compliance/MEDICAL_DEVICE.md) |
| **180-second demo script (first 30s hook) & answers to 20+ judge questions** | [`docs/00-overview/PITCH.md`](./docs/00-overview/PITCH.md) |

---

## 3. Documentation Dependency Graph

```mermaid
flowchart TD
    Brief["docs/00-overview/PROJECT_BRIEF.md\n(Single Source of Truth:\nF-01..F-10 · E-01..E-06 · M-01..M-04)"]

    Brief --> PRD["01-product/PRD.md &\nFEATURES.md / PERSONAS.md"]
    Brief --> Arch["03-engineering/ARCHITECTURE.md &\nadr/ADR-0001..0005"]
    Brief --> Models["04-ai/MODELS.md &\nPROMPTS.md / AI_EVALS.md"]

    PRD --> Design["02-design/UI_SPEC.md &\nACCESSIBILITY.md / LOCALIZATION.md"]
    Arch --> DataAPI["03-engineering/DATA_MODEL.md,\nAPI_SPEC.md & api/openapi.yaml"]
    Arch --> MobileWeb["03-engineering/MOBILE.md &\nFRONTEND.md / BACKEND.md"]

    Models --> ObsCost["05-ops/OBSERVABILITY.md,\nCOST.md & RUNBOOK.md"]
    DataAPI --> SecPriv["06-security-compliance/SECURITY_ARCHITECTURE.md,\nTHREAT_MODEL.md, PRIVACY.md & COMPLIANCE.md"]

    ObsCost --> Biz["07-business/BUSINESS_MODEL.md,\nGTM.md, FINANCIALS.md & IMPACT.md"]
    MobileWeb --> CICD["05-ops/CICD.md, DEPLOYMENT.md &\n.github/workflows/ci-voxbridge.yml"]
    CICD --> Backlog["08-project/BACKLOG.md &\n.agent/tasks.json (TASK-1..12)"]
```

---

## 4. Recommended Reading Orders by Role

### A. For `#BuildHybridAI 2026` Judges (5-Minute Rapid Technical & Impact Audit)
1. [`README.md`](./README.md) — Overview, live Firebase Hosting link, and Pre-Existing vs. `#BuildHybridAI 2026` table.
2. [`docs/00-overview/PROJECT_BRIEF.md`](./docs/00-overview/PROJECT_BRIEF.md) — The 4-mode `Firebase AI Logic` architecture (`M-01`..`M-04`) and feature matrix (`F-01`..`F-10`).
3. [`docs/04-ai/MODELS.md`](./docs/04-ai/MODELS.md) & [`docs/04-ai/PROMPTS.md`](./docs/04-ai/PROMPTS.md) — How `ONLY_ON_DEVICE`, `PREFER_ON_DEVICE`, `PREFER_IN_CLOUD`, and `ONLY_IN_CLOUD` work together with `ReflexTileResponseSchema`, Maps Grounding, and `gemini-3.8-flash-tts`.
4. [`docs/05-ops/OBSERVABILITY.md`](./docs/05-ops/OBSERVABILITY.md) & [`docs/05-ops/COST.md`](./docs/05-ops/COST.md) — Live `result.response.inferenceSource` HUD (`F-09`) and 86.2% on-device cost offload proof.
5. [`docs/00-overview/PITCH.md`](./docs/00-overview/PITCH.md) — 180-second video walkthrough and Judge Q&A bank.

### B. For Android & Web Developers
1. [`CLAUDE.md`](./CLAUDE.md) — Build commands (`JAVA_HOME` rule on Windows), folder layout, and strict guardrails.
2. [`docs/03-engineering/ENVIRONMENT_SETUP.md`](./docs/03-engineering/ENVIRONMENT_SETUP.md) — Local Android Studio, Chrome 139 flags, and App Check debug token setup.
3. [`docs/03-engineering/ARCHITECTURE.md`](./docs/03-engineering/ARCHITECTURE.md) & [`docs/03-engineering/DATA_MODEL.md`](./docs/03-engineering/DATA_MODEL.md) — C4 diagrams, sequence flows, and `E-01`..`E-06` Firestore schemas.
4. [`docs/03-engineering/MOBILE.md`](./docs/03-engineering/MOBILE.md) & [`docs/03-engineering/FRONTEND.md`](./docs/03-engineering/FRONTEND.md) — Implementation details for `VoxBridge/app/` and `VoxBridge/web/`.
5. [`docs/08-project/BACKLOG.md`](./docs/08-project/BACKLOG.md) — Atomic tasks (`TASK-1`..`TASK-12`).

### C. For Speech-Language Pathologists (SLPs), Clinicians & Accessibility Reviewers
1. [`docs/01-product/PERSONAS.md`](./docs/01-product/PERSONAS.md) & [`docs/01-product/USER_JOURNEYS.md`](./docs/01-product/USER_JOURNEYS.md) — Clinical personas (`P-01`..`P-04`) and rehabilitation workflows.
2. [`docs/02-design/ACCESSIBILITY.md`](./docs/02-design/ACCESSIBILITY.md) & [`docs/02-design/LOCALIZATION.md`](./docs/02-design/LOCALIZATION.md) — WCAG 2.2 AAA high-contrast tokens, `64dp` gaze targets, and Indic speech synthesis.
3. [`docs/04-ai/RESPONSIBLE_AI.md`](./docs/04-ai/RESPONSIBLE_AI.md) & [`docs/06-security-compliance/MEDICAL_DEVICE.md`](./docs/06-security-compliance/MEDICAL_DEVICE.md) — Human-in-the-loop guarantees, zero-egress privacy, and CDSCO/FDA Class I boundaries.
4. [`docs/07-business/IMPACT.md`](./docs/07-business/IMPACT.md) — Clinical outcome metrics (`KSR %`, `WPM`, turn-taking latency).

### D. For Autonomous AI Coding Agents (`/ralph-loop` & Swarm Workers)
1. [`CLAUDE.md`](./CLAUDE.md) & [`AGENTS.md`](./AGENTS.md)
2. [`.agent/PROMPT.md`](./.agent/PROMPT.md) & [`.agent/STEERING.md`](./.agent/STEERING.md)
3. [`.agent/prd/SUMMARY.md`](./.agent/prd/SUMMARY.md) & [`.agent/tasks.json`](./.agent/tasks.json)
4. [`docs/00-overview/PROJECT_BRIEF.md`](./docs/00-overview/PROJECT_BRIEF.md)

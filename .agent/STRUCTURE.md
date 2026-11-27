# VoxBridge — Repository Structure (`STRUCTURE.md`)

```
VoxBridge/
├── .agent/                         # Ralph Loop autonomous agent state & task engine
│   ├── PROMPT.md                   # Per-iteration instructions & 12 hackathon guardrails
│   ├── STEERING.md                 # Phase A -> Phase B -> Phase C -> Phase D steering
│   ├── STRUCTURE.md                # Repository directory map
│   ├── tasks.json                  # Master 12-task checklist (TASK-1..TASK-12)
│   ├── tasks/                      # Detailed atomic JSON task specs (TASK-1.json..TASK-12.json)
│   ├── prd/
│   │   ├── PRD.md                  # Full Product Requirements Document
│   │   └── SUMMARY.md              # Concise architectural summary injected per iteration
│   ├── logs/
│   │   └── LOG.md                  # Chronological execution log (newest first)
│   ├── screenshots/                # UI verification screenshots
│   └── history/                    # Iteration transcripts
├── app/                            # Native Android Communicator (`com.vakyam.app`)
│   ├── build.gradle                # Android module Gradle config (Firebase BoM, AI Logic, CameraX, MediaPipe)
│   ├── google-services.json        # Firebase Android configuration
│   └── src/
│       ├── debug/java/com/demo/opencv/firebase/
│       │   └── AppCheckInstaller.kt # DebugAppCheckProviderFactory installer
│       ├── release/java/com/demo/opencv/firebase/
│       │   └── AppCheckInstaller.kt # PlayIntegrityAppCheckProviderFactory installer
│       ├── main/java/com/demo/opencv/
│       │   ├── MainActivity.java    # Core eye-gaze & explicit rear-camera "Scene" activity
│       │   ├── UserDataManager.java # Application singleton (Firebase init inside onCreate())
│       │   ├── AI/
│       │   │   ├── ClinicalContextHelper.kt   # Pure facial tone & urgency helpers
│       │   │   ├── FirebaseHybridAIManager.kt # 4-mode Firebase AI Logic hybrid router
│       │   │   ├── GeminiManager.java         # AI orchestrator delegating to FirebaseHybridAIManager
│       │   │   └── GemmaManager.kt            # Local fallback manager
│       │   ├── firebase/
│       │   │   └── FirestoreSyncRepository.kt # Offline-persistent Firestore sync spine
│       │   ├── care/
│       │   │   ├── YesNoController.kt         # Gaze-driven Yes/No overlay controller
│       │   │   └── SensorHealthController.kt  # Thermal/sensor PerformanceTier monitor
│       │   └── vision/
│       │       └── GoogleFaceDetector.java    # ML Kit face landmarks & smilingProbability
│       └── test/java/com/demo/opencv/         # 39+ JUnit test suites (311+ unit tests)
├── web/                            # Chrome 139+ SLP & Caregiver Workbench (React 19 + TS + Vite)
│   ├── package.json
│   ├── vite.config.ts
│   └── src/
│       ├── lib/
│       │   ├── firebase.ts         # Firebase App, App Check, Auth, Remote Config, Firestore persistentLocalCache
│       │   └── hybridAi.ts         # 4-mode Web Firebase AI Logic (`firebase/ai`) router
│       └── components/             # Therapy Board Generator, Caregiver Yes/No Loop, FinOps HUD, Replay Bar
├── docs/                           # Complete `/bible` company-grade documentation (00-overview..08-project)
├── api/
│   └── openapi.yaml                # OpenAPI 3.1 contract for hybrid AI & Firestore sync schemas
├── AGENTS.md                       # AI coding standards & Ralph Loop entry point
├── CLAUDE.md                       # Engineering & architectural constitution
├── MAP.md                          # Master documentation & codebase navigation map
├── README.md                       # Judge-facing setup guide & Pre-Existing vs #BuildHybridAI 2026 disclosure
├── LICENSE                         # Apache-2.0 License
├── firebase.json                   # Firebase Hosting & Firestore configuration
├── firestore.rules                 # Firestore security rules for rooms/{roomCode}
└── build.gradle                    # Root Android Gradle configuration
```

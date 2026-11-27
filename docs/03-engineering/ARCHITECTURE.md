# System Architecture — VoxBridge
> Project: VoxBridge · Owner: Chief Architect · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [TECH_STACK](./TECH_STACK.md) · [DATA_MODEL](./DATA_MODEL.md) · [API_SPEC](./API_SPEC.md) · [ADR-0001](./adr/ADR-0001-four-mode-firebase-ai-logic.md)

---

## 1. Architectural Thesis: Zero-Middleman Split-Brain Hybrid AI

VoxBridge is architected as a **multi-platform, offline-first, zero-middleman client-to-edge/cloud ecosystem** built natively on **Firebase AI Logic** (`firebase-ai:18.2.0` + `firebase-ai-ondevice:16.0.0-beta08` on Android and `firebase/ai` `v12.5.0+` on Desktop Chrome 139+) synchronized via **Cloud Firestore Offline Persistence** (`F-01`, `F-07`).

By eliminating custom Node/Python intermediate proxy servers (mirroring `firebase.blog` Customer Spotlights *Finnish it* and *Jojo Apps*), VoxBridge routes **86% of daily visual scene-to-tile turns locally on the user's NPU/GPU at `$0.00` marginal cost and `0 bytes` raw PII egress**, while escalating to **Cloud Gemini (`gemini-3.8-flash` / `gemini-4-hydrogen` + Google Maps Grounding + `gemini-3.8-flash-tts`)** only for geospatial enrichment and expressive multilingual speech (`F-05`, `F-06`)—and caching every cloud response back to the local device for permanent offline reuse.

---

## 2. C4 Level 1 — System Context Diagram

```mermaid
flowchart TB
    P01["P-01 Ramesh / P-04 Aarav\n(Non-Speaking Communicator)"]
    P02["P-02 Ananya\n(Family Caregiver)"]
    P03["P-03 Dr. Meera Nair\n(Speech-Language Pathologist)"]

    subgraph VoxBridge["VoxBridge Ecosystem (#BuildHybridAI 2026)"]
        AndroidApp["Android Pocket Communicator\n(com.vakyam.app · API 26+)"]
        WebWorkbench["Chrome 139+ SLP & Caregiver Workbench\n(VoxBridge/web/ · Firebase Hosting)"]
    end

    subgraph OnDevice["Sovereign Local Silicon ($0.00 · 0B PII)"]
        AICore["Android AICore\n(Gemini Nano 4 · Single Bitmap + Text)"]
        ChromeAI["Chrome 139+ Built-in Prompt API\n(Gemini Nano 4 · 9,216-Token Context)"]
    end

    subgraph FirebaseCloud["Google Firebase & Gemini Cloud Plane"]
        AppCheck["Firebase App Check & Remote Config\n(PlayIntegrity / reCAPTCHA / gemini-3.8-flash)"]
        Firestore["Cloud Firestore\n(rooms/{roomCode} · Offline Persistence)"]
        GeminiCloud["Firebase AI Logic (GoogleAIBackend)\n(gemini-3.8-flash · Maps Grounding · gemini-3.8-flash-tts)"]
    end

    P01 -->|"Eye-Gaze / Tap / Scene Snap"| AndroidApp
    P02 -->|"Live Yes/No Prompts (E-03)"| WebWorkbench
    P03 -->|"8-Tile Therapy Boards (E-04)"| WebWorkbench

    AndroidApp <-->|"M-01 ONLY_ON_DEVICE\nM-02 PREFER_ON_DEVICE (<140ms)"| AICore
    WebWorkbench <-->|"M-01 / M-02 (9,216-tok Local Nano 4)"| ChromeAI

    AndroidApp <-->|"App-Check Attested Sync & Cloud Escalation"| AppCheck
    WebWorkbench <-->|"Limited-Use App Check Tokens"| AppCheck
    AppCheck --> Firestore
    AppCheck --> GeminiCloud
```

---

## 3. C4 Level 2 — Container & 4-Mode Hybrid Routing Architecture

```mermaid
flowchart LR
    subgraph Android["Android Container (VoxBridge/app/)"]
        CamFront["Front Camera (LENS_FACING_FRONT)\nMediaPipe Gaze + ML Kit smilingProbability"]
        CamRear["Explicit 'Scene' Action (LENS_FACING_BACK)\n1 Upright Bitmap (<=1024px)"]
        StateComp["RollingStateCompactor (F-04)\n<=150 Tokens JSON (No startChat)"]
        HybridMgr["FirebaseHybridAIManager.kt (F-01)\n• M-01 privacyVaultModel (ONLY_ON_DEVICE)\n• M-02 edgeReflexModel (PREFER_ON_DEVICE)\n• M-03 multilingualResilientModel (PREFER_IN_CLOUD)\n• M-04 groundedOracleModel (ONLY_IN_CLOUD)"]
        AudioCache["AudioManager File Cache (F-06)\ncontext.cacheDir/tts_cache/*.wav"]
        SyncRepo["FirestoreSyncRepository.kt (F-07)\nPersistentCacheSettings + YesNoController Hook"]
    end

    subgraph Web["Chrome 139+ Container (VoxBridge/web/)"]
        WebInit["User-Gesture initializeDeviceModel() (F-08)"]
        WebEngine["hybridAiEngine.ts (M-01..M-04)\n9,216-Token SLP Board Builder"]
        WebCare["Caregiver Yes/No Console & Replay Bar"]
        WebHud["Live FinOps & Provenance HUD (F-09)"]
    end

    subgraph Cloud["Firebase Managed Cloud Services"]
        FS[("Cloud Firestore\nrooms/{roomCode}\nE-01..E-06")]
        RC["Firebase Remote Config\nactive_cloud_model='gemini-3.8-flash'"]
        ServerTpl["Server Prompt Template\nvoxbridge-scene-grounding-v1"]
        MapsTTS["Google Maps Grounding\n+ gemini-3.8-flash-tts"]
    end

    CamFront --> HybridMgr
    CamRear --> HybridMgr
    StateComp --> HybridMgr
    HybridMgr --> AudioCache
    HybridMgr --> SyncRepo
    SyncRepo <--> FS
    WebInit --> WebEngine
    WebEngine <--> FS
    WebCare <--> FS
    WebHud <--> FS
    RC --> HybridMgr
    RC --> WebEngine
    HybridMgr --> ServerTpl --> MapsTTS
```

---

## 4. C4 Level 3 — Key Component Interactions & Sequence Diagrams

### 4.1 Sequence 1: Explicit Rear-Camera `"Scene"` Reflex → Cloud Maps/TTS Escalation (`F-01`..`F-06`)

```mermaid
sequenceDiagram
    autonumber
    actor User as P-01 Ramesh (Android)
    participant Main as MainActivity & CameraX
    participant Helper as ClinicalContextHelper (M-01 ONLY_ON_DEVICE)
    participant Hybrid as FirebaseHybridAIManager (M-02..M-04)
    participant AICore as Android AICore (Gemini Nano 4)
    participant Cloud as Cloud Gemini 3.8 Flash + Maps + TTS
    participant Cache as AudioManager & Firestore Cache

    Main->>Helper: Front-camera smilingProbability (0.84f) + Gaze dwell
    Helper-->>Main: FacialTone = WARM_HAPPY, Urgency = LOW (0B Egress)
    User->>Main: Taps "📷 Scene" Button (F-03)
    Main->>Main: Pause Front Gaze -> Switch to LENS_FACING_BACK -> Capture 1 Bitmap (<=1024px) -> Restore Front Gaze
    Main->>Hybrid: generateSceneReflexTiles(bitmap, compacted150TokState) [API-02]
    Hybrid->>AICore: M-02 (PREFER_ON_DEVICE) single-turn generateContent(bitmap, prompt, responseSchema)
    AICore-->>Hybrid: 4 Structured JSON Tiles in 118ms (inferenceSource = ON_DEVICE)
    Hybrid->>Cache: Log E-06 HybridTelemetryEvent (ON_DEVICE, 118ms, $0.00, 0B PII)
    Hybrid-->>Main: Render 4 Tiles + Update Top Provenance HUD
    User->>Main: Taps "Speak in Marathi with Location Context" (F-05, F-06)
    Main->>Hybrid: groundAndSynthesizeSpeech(selectedTile, lang="mr", coarseLatLng) [API-04]
    Hybrid->>Cloud: M-04 (ONLY_IN_CLOUD) templateGenerativeModel + Maps Grounding + gemini-3.8-flash-tts
    Cloud-->>Hybrid: Grounded Marathi Phrase + PCM/WAV Audio Stream (inferenceSource = IN_CLOUD)
    Hybrid->>Cache: Save to context.cacheDir/tts_cache/<sha256>.wav & Firestore E-02 UtteranceEvent
    Cache-->>Main: AudioManager.playAudio(File) speaks aloud (cached for 0ms offline replay)
```

---

## 5. Offline & Cross-Platform Synchronization Strategy (`F-07`, `ADR-0003`)

1. **Dual-Side Persistent Local Cache:**
   - **Android:** `UserDataManager.onCreate()` enables `FirebaseFirestoreSettings.Builder().setLocalCacheSettings(PersistentCacheSettings.newBuilder().build())`.
   - **Web:** `VoxBridge/web/src/lib/firebase.ts` enables `initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) })`.
2. **6-Character `roomCode` Pairing (`E-01`):**
   - `UserDataManager.onCreate()` generates and persists a 6-character uppercase alphanumeric `roomCode` in `SharedPreferences("voxbridge_prefs")`. Entering that code in the Chrome 139+ Workbench binds live `onSnapshot` listeners across all 6 subcollections (`E-01`..`E-06`).
3. **Mode-Independent Caregiver Interrupt:**
   - `MainActivity.handleRemoteCaregiverPrompt(promptId, question)` runs on the Android UI thread and invokes `YesNoOverlay` regardless of whether `presenter.getMode()` is `"Text"`, `"Gaze"`, or `"QuickChat"`. When answered, `YesNoController.accept(isYes)` fires an `onAnswered` callback that updates Firestore `rooms/{roomCode}/caregiverPrompts/{promptId}` to `ANSWERED`.

---

## 6. Failure Modes, Resilience & Architectural Trade-Offs

| Failure Mode | Detection Signal | Automated Mitigation | Linked ADR / Risk |
|---|---|---|---|
| **Browser lacks Chrome 139 flags or `<22 GB` free disk** | `chromeAdapter.languageModelProvider.availability() !== "available"` | `M-02` (`PREFER_ON_DEVICE`) falls back automatically to `gemini-3.8-flash` in cloud; UI enables **Simulated Offline/Online Replay Bar**. | `ADR-0001`, `R-03` |
| **Android AICore `BUSY` or `PER_APP_BATTERY_USE_QUOTA_EXCEEDED`** | Exception or `SensorHealthController` `DEGRADED`/`SAFE_MODE` | Token-bucket debouncing (`1,500ms`), `<=180` output token cap, and automatic fallback to cached `QuickChatManager` boards or `gemini-3.5-flash-lite`. | `ADR-0001`, `R-06` |
| **Legacy Gemini 2.5 series retirement (Dec 1, 2026)** | Cloud `404`/`400` on deprecated model strings | Zero legacy 2.5 strings in repo; `FirebaseRemoteConfig` supplies `gemini-3.8-flash` / `gemini-3.5-flash-lite` / `gemini-4-hydrogen`. | `R-01` |
| **`startChat()` forces 100% cloud fallback on Web/Android** | `inferenceSource === "IN_CLOUD"` on every turn | Banned `startChat()`; implemented stateless single-turn `RollingStateCompactor` (`<=150 tokens`). | `ADR-0002`, `R-02` |
| **Unprotected client key billing spike (`HN #47792521`)** | High RPM / automated scraping | Mandatory **Firebase App Check** (`PlayIntegrity` / `ReCaptchaEnterpriseProvider` + `useLimitedUseAppCheckTokens: true`) + Remote Config `force_on_device_only` kill-switch. | `ADR-0004`, `R-04` |

---

## 7. Index of Architecture Decision Records (`docs/03-engineering/adr/`)

- [ADR-0000: MADR Decision Record Template](./adr/ADR-0000-template.md)
- [ADR-0001: Four-Mode Firebase AI Logic Hybrid Routing](./adr/ADR-0001-four-mode-firebase-ai-logic.md)
- [ADR-0002: Stateless Single-Turn Rolling State Compaction Instead of `startChat()`](./adr/ADR-0002-stateless-compaction-no-startchat.md)
- [ADR-0003: Cross-Platform Cloud Firestore Offline Sync & Bidirectional `YesNoOverlay` Loop](./adr/ADR-0003-firestore-offline-sync.md)
- [ADR-0004: Firebase App Check Debug/Release Source-Set Split & Limited-Use Token Protection](./adr/ADR-0004-appcheck-debug-release-split.md)
- [ADR-0005: Front-Camera Eye-Gaze / Affect Vault vs. Explicit Rear-Camera Single-Bitmap Scene Capture](./adr/ADR-0005-camera-lens-gaze-vs-scene.md)

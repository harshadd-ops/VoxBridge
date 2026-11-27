# AI Data Pipeline, Compaction & Caching Architecture (`DATA_PIPELINE.md`)
> Project: VoxBridge · Owner: Data & Sync Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [DATA_MODEL](../03-engineering/DATA_MODEL.md) · [MODELS](./MODELS.md) · [PRIVACY](../06-security-compliance/PRIVACY.md)

## 1. End-to-End Hybrid Data & Context Pipeline

Unlike server-heavy RAG pipelines that upload gigabytes of user media to cloud vector databases, `VoxBridge` implements an **Edge-Sovereign Split-Brain Data Pipeline** designed around **Cloud Firestore Offline Persistence** (`PersistentCacheSettings` on Android, `persistentLocalCache` + `persistentMultipleTabManager` on Web) and **Stateless Single-Turn Context Compaction (`F-04`)**.

```mermaid
flowchart LR
    subgraph Edge["On-Device Edge Capture (0B Raw Egress)"]
        FrontCam["Front Camera (LENS_FACING_FRONT)\nEye Gaze + smilingProbability"] --> M01["M-01: privacyVaultModel\n(ONLY_ON_DEVICE + ClinicalContextHelper)"]
        RearCam["Rear Camera (LENS_FACING_BACK)\nExplicit 'Scene' 1-Bitmap Capture\n<=1024px Upright JPEG/Bitmap"] --> M02["M-02: edgeReflexModel\n(PREFER_ON_DEVICE <140ms)"]
        M01 -->|Tone + Urgency + Scrubbed Tags| M02
    end

    subgraph Compactor["F-04: Stateless Rolling Compactor"]
        State["Compacted Session JSON\n(<=150 Tokens · No startChat)"] <--> M02
    end

    subgraph Sync["F-07: Cloud Firestore Offline Cache (rooms/{roomCode})"]
        M02 -->|Selected Tile| E02["E-02: utterances"]
        E03["E-03: caregiverPrompts"] <-->|YesNoOverlay| FrontCam
        E04["E-04: therapyBoards"] -->|QuickChatManager| M02
        E05["E-05: lexicon & typingTrials"] --> Compactor
        E06["E-06: hybridTelemetry"] --> HUD["F-09: Provenance & FinOps HUD"]
    end

    subgraph Cloud["Cloud Enrichment & Voice Cache (M-03 / M-04)"]
        M01 -->|Scrubbed Tags + Coarse GPS| M04["M-04: groundedOracleModel\n(Google Maps Grounding + gemini-3.8-flash-tts)"]
        M04 -->|MP3/WAV Audio File| AudioCache["Local AudioManager File Cache\n& Web IndexedDB"]
    end
```

---

## 2. Data Sources & Licensing Inventory

| Source ID | Data Source | Purpose in `VoxBridge` | Licence / Legal Basis | Storage Location |
|---|---|---|---|---|
| **`DS-01`** | **Live Front-Camera Frame Stream (`LENS_FACING_FRONT`)** | Real-time eye-gaze coordinate tracking (`JavaCamera2View`) and `GoogleFaceDetector.smilingProbability` affective tone detection (`F-02`). | Ephemeral in-RAM processing only; explicit user accessibility permission (`android.permission.CAMERA`). | **RAM only (`0ms` disk retention, `0B` network egress)** |
| **`DS-02`** | **Explicit Rear-Camera `"Scene"` Snapshot (`LENS_FACING_BACK`)** | Single upright `Bitmap` (`<= 1024px`) captured only when user triggers `"Scene"` button for `<140ms` 4-tile generation (`F-03`). | Ephemeral in-RAM `Bitmap` garbage-collected immediately after `M-02` inference completes. | **RAM only (`0B` disk/cloud persistence of raw photos)** |
| **`DS-03`** | **Personal Lexicon & Mastery Corpus (`E-05 LexiconEntry` / `TypingTrial`)** | Tracks user's frequent words, custom family/clinician terms, WPM, and gaze dwell accuracy (`PersonalLexicon.kt` + Firestore). | User-owned data under DPDP Act 2023 explicit consent; synced via `rooms/{roomCode}/lexicon`. | Android `SharedPreferences` + Firestore Offline Cache |
| **`DS-04`** | **Bilingual Core AAC Seed Vocabulary (`strings.xml` + `QuickChatManager`)** | Pre-seeded clinical, daily-living, and emergency phrases in English, Hindi, and Marathi for instant zero-network startup. | Apache-2.0 (`VoxBridge` original + open AAC core vocabulary). | Compiled app assets + `rooms/{roomCode}/therapyBoards` |
| **`DS-05`** | **Google Maps Grounding Corpus (250M+ Places)** | Real-world place categories, accessibility attributes, and local context via Firebase AI Logic `ONLY_IN_CLOUD` (`F-05`). | Google Maps Platform / Firebase AI Logic Grounding Terms of Service. | Ephemeral cloud grounding context; place category cached in `E-02` |

---

## 3. Ingestion, Transcoding & Normalization Stages

1. **Stage 1 — Dual-Camera Lens Multiplexing & Image Normalization (`F-02`, `F-03`):**
   - `MainActivity.java` continuously binds `LENS_FACING_FRONT` for low-latency eye-gaze tracking and `GoogleFaceDetector.smilingProbability`.
   - When the user activates the `"Scene"` action (`F-03`), the camera pipeline briefly switches to `LENS_FACING_BACK`, captures **1 frame**, applies EXIF rotation correction, downscales to `<= 1024px` max dimension, and encodes as an upright Android `Bitmap` (or `image/jpeg` inline base64 on Web, avoiding `image/webp` and `image/heic` which trigger unwanted cloud fallbacks), then immediately restores `LENS_FACING_FRONT`.
2. **Stage 2 — Stateless Single-Turn Rolling State Compaction (`F-04`):**
   - Because `startChat()` breaks on-device inference on Web and Android, `VoxBridge` maintains a deterministic JSON state object (`CompactedSessionState`) capped strictly at **`<= 150 tokens`**:
     - Last 3 spoken utterances (`E-02 UtteranceEvent`)
     - Top 8 personalized high-frequency words from `PersonalLexicon` (`E-05`)
     - Active `E-04 TherapyBoard` title and category
     - Current `facialTone` and `urgencyLevel` from `ClinicalContextHelper.kt` (`M-01`)
3. **Stage 3 — Local-First RAG over Personal Lexicon & Therapy Boards (`F-07`, `F-08`):**
   - Instead of paying for a cloud vector database for a single patient's 500-word vocabulary, `VoxBridge` performs `<2ms` on-device prefix + recency-weighted frequency retrieval (`PersonalLexicon.kt`) combined with active `E-04 TherapyBoard` category filtering, injecting the top-K relevant entries into the `<= 150-token` prompt context.
4. **Stage 4 — Content-Addressable TTS Audio Caching (`F-06`):**
   - When `M-04` (`gemini-3.8-flash-tts`) synthesizes expressive audio for an utterance `(spokenText, languageCode, ttsEmotionHint)`, the client computes `sha256(spokenText + "|" + languageCode + "|" + ttsEmotionHint)` and writes the resulting `.mp3`/`.wav` file to `context.filesDir/tts_cache/<hash>.mp3` (Android `AudioManager.playAudio(File)`) or IndexedDB (`web`).
   - Subsequent selections of the same tile play in **`<15ms` completely offline at ₹0.00 cost**.

---

## 4. Data Lineage & Retention Cadence

| Entity ID | Firestore Collection Path | Local Offline Store | Refresh / Sync Cadence | Retention Policy |
|---|---|---|---|---|
| **`E-01`** | `rooms/{roomCode}` | `SharedPreferences` + Firestore IndexedDB/SQLite | Real-time `onSnapshot` listener (`<200ms` online; queued offline) | Active session metadata retained 30 days; `roomCode` rotatable in 1 tap |
| **`E-02`** | `rooms/{roomCode}/utterances/{id}` | Firestore `PersistentCacheSettings` | Appended on `"Send & Sync"` finish action (`F-07`) | 90 days rolling clinical history (user-erasable anytime) |
| **`E-03`** | `rooms/{roomCode}/caregiverPrompts/{id}` | Firestore `PersistentCacheSettings` | Real-time push to `MainActivity.handleRemoteCaregiverPrompt()` -> `YesNoController` | Auto-archived 24 hours after `YES`/`NO` answer |
| **`E-04`** | `rooms/{roomCode}/therapyBoards/{id}` | `QuickChatManager` JSON + Firestore local cache | Generated on Chrome 139+ Workbench (`F-08`), synced to Android | Retained until clinician/user deletes |
| **`E-05`** | `rooms/{roomCode}/lexicon/{word}` & `typingTrials/{id}` | `PersonalLexicon.kt` + `TrialLogManager` | Batched sync after each completed typing trial | User-controlled; 1-click DPDP erasure supported |
| **`E-06`** | `rooms/{roomCode}/hybridTelemetry/{id}` | In-memory ring buffer + Firestore collection | Written after every `M-01`..`M-04` invocation (`F-09`) | Aggregated daily; raw event logs retained 180 days (CERT-In alignment) |

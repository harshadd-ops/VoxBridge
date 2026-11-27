# Data Model & Firestore Schema Specification — VoxBridge
> Project: VoxBridge · Owner: Data & Sync Architect · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [ARCHITECTURE](./ARCHITECTURE.md) · [API_SPEC](./API_SPEC.md) · [PRIVACY](../06-security-compliance/PRIVACY.md) · [ADR-0003](./adr/ADR-0003-firestore-offline-sync.md)

---

## 1. Entity-Relationship Diagram (`E-01`..`E-06`)

All cross-platform entities are rooted under the Cloud Firestore document path `rooms/{roomCode}` (`E-01 RoomSession`) with local disk persistence enabled on both Android (`PersistentCacheSettings`) and Web (`persistentLocalCache`).

```mermaid
erDiagram
    ROOM_SESSION ||--o{ UTTERANCE_EVENT : "logs spoken tiles (E-02)"
    ROOM_SESSION ||--o{ CAREGIVER_PROMPT : "dispatches Yes/No loop (E-03)"
    ROOM_SESSION ||--o{ THERAPY_BOARD : "syncs SLP boards (E-04)"
    ROOM_SESSION ||--o{ LEXICON_TYPING_TRIAL : "tracks mastery & WPM (E-05)"
    ROOM_SESSION ||--o{ HYBRID_TELEMETRY_EVENT : "records FinOps & provenance (E-06)"

    ROOM_SESSION {
        string roomCode PK "6-char uppercase alphanumeric (e.g., VX94KP)"
        timestamp createdAt
        timestamp lastActiveAt
        string activeLanguage "en | hi | mr | ta"
        string activeCloudModel "gemini-3.8-flash"
        string patientAlias "De-identified display label"
        string androidUid "Anonymous Auth UID"
        string workbenchUid "Anonymous Auth UID"
    }

    UTTERANCE_EVENT {
        string utteranceId PK "UUID v4"
        string text "English intent text"
        string localizedText "Spoken Devanagari / English phrase"
        string language "en | hi | mr"
        string tone "WARM_HAPPY | NEUTRAL_CALM | URGENT_DISTRESS"
        string urgencyLevel "LOW | MEDIUM | CRITICAL"
        string inferenceSource "ON_DEVICE | IN_CLOUD"
        string inferenceMode "ONLY_ON_DEVICE | PREFER_ON_DEVICE | PREFER_IN_CLOUD | ONLY_IN_CLOUD"
        int latencyMs
        float estimatedCostUsd
        int piiBytesEgress "Strictly 0"
        string placeContext "Optional Maps Grounding label"
        string audioCacheKey "SHA-256 disk cache key"
        timestamp createdAt
    }

    CAREGIVER_PROMPT {
        string promptId PK "UUID v4"
        string questionText "Yes/No question from Caregiver/SLP"
        string senderRole "CAREGIVER | SLP"
        string status "PENDING | ANSWERED"
        string response "YES | NO | null"
        int responseLatencyMs
        timestamp createdAt
        timestamp answeredAt
    }

    THERAPY_BOARD {
        string boardId PK "UUID v4"
        string title "Board title"
        string scenarioTag "Pharmacy | Transit | Hospital | Dinner | Custom"
        json tiles "Array of 8 Tile objects {id, label, spokenPhrase, category, iconTag}"
        string generatedBySource "ON_DEVICE | IN_CLOUD"
        int generationLatencyMs
        timestamp createdAt
    }

    LEXICON_TYPING_TRIAL {
        string entryId PK "wordId or trialId"
        string recordType "LEXICON | TYPING_TRIAL"
        string wordOrPhrase
        int frequencyOrWpm
        int dwellMs
        int errorCount
        timestamp updatedAt
    }

    HYBRID_TELEMETRY_EVENT {
        string eventId PK "UUID v4"
        string platform "ANDROID | WEB_CHROME"
        string modelId "M-01 | M-02 | M-03 | M-04"
        string inferenceMode
        string inferenceSource "ON_DEVICE | IN_CLOUD"
        int latencyMs
        int inputTokensEst
        int outputTokensEst
        float costSavedUsd
        int rawPiiEgressBytes "Strictly 0"
        string fallbackReason "NONE | CHROME_FLAGS_ABSENT | OFFLINE | THERMAL_DEGRADED"
        string thermalTier "FULL | DEGRADED | SAFE_MODE"
        timestamp timestamp
    }
```

---

## 2. Detailed Entity Specifications, Constraints & PII Classification

### `E-01`: `RoomSession` (`rooms/{roomCode}`)
| Field | Type | Constraints | PII Classification | Retention |
|---|---|---|---|---|
| `roomCode` | `String` | Primary Key; regex `^[A-Z0-9]{6}$` (generated in `UserDataManager.onCreate()`) | **Non-PII** (Ephemeral pairing token) | 90 days of inactivity |
| `createdAt` | `Timestamp` | Server timestamp; required | Non-PII | 90 days |
| `lastActiveAt` | `Timestamp` | Server timestamp; indexed descending | Non-PII | 90 days |
| `activeLanguage` | `String` | Enum: `"en"`, `"hi"`, `"mr"`, `"ta"`, `"ko"` | Non-PII | 90 days |
| `activeCloudModel` | `String` | Default `"gemini-3.8-flash"` (synced from Remote Config) | Non-PII | 90 days |
| `patientAlias` | `String` | Max 32 chars; de-identified first name or alias (e.g., `"Patient-R"`) | **Pseudonymous** (No legal surname/Aadhaar/MRN) | User-erasable |

### `E-02`: `UtteranceEvent` (`rooms/{roomCode}/utterances/{utteranceId}`)
| Field | Type | Constraints | PII Classification | Retention |
|---|---|---|---|---|
| `utteranceId` | `String` | UUID v4 | Non-PII | 30 days (rolling clinical log) |
| `text` | `String` | `1..280` chars; English canonical phrase | **De-identified Clinical Communication** | 30 days (1-click purge supported) |
| `localizedText` | `String` | `1..400` chars; Hindi/Marathi/localized spoken text | De-identified Clinical Communication | 30 days |
| `tone` | `String` | Enum: `"WARM_HAPPY"`, `"NEUTRAL_CALM"`, `"URGENT_DISTRESS"` (from `ClinicalContextHelper`) | **Derived Affect Tag** (Raw `smilingProbability` float & face bitmap never leave device) | 30 days |
| `urgencyLevel` | `String` | Enum: `"LOW"`, `"MEDIUM"`, `"CRITICAL"` | Non-PII | 30 days |
| `inferenceSource` | `String` | Enum: `"ON_DEVICE"`, `"IN_CLOUD"` | Non-PII | 30 days |
| `latencyMs` | `Integer` | `>= 0` | Non-PII | 30 days |
| `piiBytesEgress` | `Integer` | Constant `0` (verified by `M-01 ONLY_ON_DEVICE` gate) | Non-PII | 30 days |
| `placeContext` | `String?` | Optional coarse venue name (e.g., `"Apollo Pharmacy"` via `F-05`); never exact home street address | Coarse Context | 30 days |
| `audioCacheKey` | `String?` | SHA-256 hash pointing to local `context.cacheDir/tts_cache/<hash>.wav` | Non-PII | Local disk LRU (max 50 MB) |

### `E-03`: `CaregiverPrompt` (`rooms/{roomCode}/caregiverPrompts/{promptId}`)
| Field | Type | Constraints | PII Classification | Retention |
|---|---|---|---|---|
| `promptId` | `String` | UUID v4 | Non-PII | 14 days |
| `questionText` | `String` | `1..200` chars; Yes/No question | De-identified Caregiver Message | 14 days |
| `senderRole` | `String` | Enum: `"CAREGIVER"`, `"SLP"` | Non-PII | 14 days |
| `status` | `String` | Enum: `"PENDING"`, `"ANSWERED"` (indexed for Android listener) | Non-PII | 14 days |
| `response` | `String?` | Enum: `"YES"`, `"NO"`, or `null` when `PENDING` | De-identified Patient Response | 14 days |
| `responseLatencyMs`| `Integer?` | Milliseconds from Android overlay display to `YesNoController.accept()` | Non-PII | 14 days |

### `E-04`: `TherapyBoard` (`rooms/{roomCode}/therapyBoards/{boardId}`)
| Field | Type | Constraints | PII Classification | Retention |
|---|---|---|---|---|
| `boardId` | `String` | UUID v4 | Non-PII | 180 days |
| `title` | `String` | `1..80` chars | Non-PII | 180 days |
| `scenarioTag` | `String` | Enum: `"Pharmacy"`, `"Transit"`, `"Hospital"`, `"Dinner"`, `"Custom"` | Non-PII | 180 days |
| `tiles` | `Array<Map>`| Exactly 4 or 8 items: `{id, label, spokenPhrase, category, iconTag}` | Non-PII | 180 days |
| `generatedBySource`| `String` | Enum: `"ON_DEVICE"`, `"IN_CLOUD"` | Non-PII | 180 days |

### `E-05`: `LexiconEntry` & `TypingTrial` (`rooms/{roomCode}/lexicon/{wordId}` & `typingTrials/{trialId}`)
- Syncs word-usage frequency counts (`word`, `frequency`, `language`, `lastUsedAt`) and gaze typing speed trials (`wpm`, `dwellMs`, `errorCount`, `completedAt`) from `UserDataManager.java` so the SLP Chrome 139+ Workbench (`F-08`) can personalize next-day therapy boards using the 9,216-token local context window.

### `E-06`: `HybridTelemetryEvent` (`rooms/{roomCode}/hybridTelemetry/{eventId}`)
- Stores strictly non-PII operational metrics (`platform`, `modelId`, `inferenceMode`, `inferenceSource`, `latencyMs`, `inputTokensEst`, `outputTokensEst`, `costSavedUsd`, `rawPiiEgressBytes: 0`, `fallbackReason`, `thermalTier`, `timestamp`) to power the **Live Hybrid Provenance & FinOps HUD (`F-09`)**.

---

## 3. Indexes, Security Rules & Schema Evolution Strategy

1. **Composite Indexes:**
   - `rooms/{roomCode}/caregiverPrompts`: `(status ASC, createdAt DESC)` so Android's `FirestoreSyncRepository` immediately resolves the latest `PENDING` prompt.
   - `rooms/{roomCode}/utterances` & `hybridTelemetry`: `(createdAt DESC)` / `(timestamp DESC)` with `.limit(25)` to bound memory and bandwidth.
2. **Firestore Security Rules (`VoxBridge/firestore.rules`):**
   - Requires `request.auth != null` (Anonymous Auth UID) and validates that `roomCode` matches `^[A-Z0-9]{6}$` and `piiBytesEgress == 0`.
3. **Backward-Compatible Schema Evolution:**
   - All Kotlin/TypeScript deserializers use default field values (`@JvmOverloads` / optional TypeScript properties with nullish coalescing `??`) so adding v1 fields never breaks cached offline documents in IndexedDB or SQLite.

# ADR-0003: Cross-Platform Cloud Firestore Offline Sync & Bidirectional `YesNoOverlay` Loop
> Project: VoxBridge · Owner: Data & Mobile Lead · Status: Accepted · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../../00-overview/PROJECT_BRIEF.md) · [DATA_MODEL](../DATA_MODEL.md) · [MOBILE](../MOBILE.md)

---

## Status
**Accepted** — `2026-11-27` (Implements `F-07`, `E-01`..`E-06`, Mitigates `R-07`)

## Context & Problem Statement
1. **Multi-Platform Grand Prize Requirement:** The `#BuildHybridAI 2026` overview states that multi-platform applications receive strong preference for the $10,000 Grand Prize. However, an app that runs on-device Gemini Nano 4 offline is broken if its synchronization layer crashes when offline.
2. **Legacy `MainActivity` Mode-Guard Bug (`R-07`):** Inspection of the pre-existing `MainActivity.java` revealed that `onSentenceForPatient()` contains a restrictive mode guard (`if (!Objects.equals(presenter.getMode(), "Text")) return;`), causing remote caregiver questions to be silently ignored whenever the patient is in `"Gaze"` or `"QuickChat"` mode! Additionally, `YesNoController.accept()` only spoke `"Yes"` or `"No"` locally without writing the patient's answer back to a remote caregiver.

## Decision Drivers
- **100% Offline-First Parity:** Both the AI layer (`M-01`, `M-02`) and the data layer (`E-01`..`E-06`) must operate seamlessly in Airplane Mode and synchronize automatically upon reconnection.
- **Sub-250ms Bidirectional Caregiver Loop:** Caregiver Yes/No prompts (`E-03`) must surface on the Android UI thread regardless of the active screen mode and write `YES`/`NO` answers back to Chrome 139+ in real time.

## Considered Options
1. **Option A:** Custom REST / WebSocket backend server on Cloud Run. *(Rejected: Adds server middleware cost, requires custom offline queueing, and departs from the zero-middleman Firebase AI Logic pattern.)*
2. **Option B (Chosen):** **Cloud Firestore with Offline Persistence** (`PersistentCacheSettings` on Android + `persistentLocalCache` on Web) keyed by a 6-character `roomCode` (`E-01`), paired with `MainActivity.handleRemoteCaregiverPrompt()` and an `onAnswered` callback in `YesNoController.accept()`.

## Decision Outcome
Chosen option: **Option B — Cloud Firestore Offline Sync + Mode-Independent `YesNoOverlay` Loop**:
- **Android (`UserDataManager.onCreate()`):** Configures `FirebaseFirestore` with `PersistentCacheSettings.newBuilder().build()` and generates/persists a 6-character uppercase alphanumeric `roomCode` in `SharedPreferences("voxbridge_prefs")`.
- **Web (`firestoreSyncService.ts`):** Configures `initializeFirestore` with `persistentLocalCache({ tabManager: persistentMultipleTabManager() })`.
- **Bidirectional `YesNoOverlay` Fix:**
  - `FirestoreSyncRepository.kt` listens to `rooms/{roomCode}/caregiverPrompts` where `status == "PENDING"`.
  - Invokes `MainActivity.handleRemoteCaregiverPrompt(promptId, question)` on the Android UI thread (bypassing the `"Text"` mode guard).
  - `YesNoController.accept(isYes)` invokes its registered `onAnswered` callback, updating `rooms/{roomCode}/caregiverPrompts/{promptId}` with `status: "ANSWERED"`, `response: "YES" | "NO"`, and `responseLatencyMs`.
- **Therapy Board Injection:** `rooms/{roomCode}/therapyBoards` (`E-04`) listeners automatically populate `QuickChatManager` on Android.

### Positive Consequences
- Delivers an unforgettable live split-screen demo moment (`SCR-02` ↔ `SCR-04`) in `<250ms` online while queueing 100% of mutations offline.

### Negative Consequences & Mitigations
- Anyone guessing a 6-character `roomCode` could view de-identified room events → Mitigated by `36^6` (`2.17 billion`) keyspace, `firestore.rules` regex + Anonymous Auth validation, and strict `0B PII` enforcement (`E-02`, `E-06`).

## Verification & Compliance Check
Verified by `FirestoreSyncRepository` unit/integration tests and E2E Chrome 139+ ↔ Android sync in `TASK-6`, `TASK-10`, and `TASK-11`.

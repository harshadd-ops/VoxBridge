# Backend & Managed Firebase Control Plane Architecture — VoxBridge
> Project: VoxBridge · Owner: Cloud & Security Architect · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [ARCHITECTURE](./ARCHITECTURE.md) · [DATA_MODEL](./DATA_MODEL.md) · [API_SPEC](./API_SPEC.md) · [ADR-0004](./adr/ADR-0004-appcheck-debug-release-split.md)

---

## 1. Zero-Middleman Serverless Philosophy

As highlighted by Lead Judge **Ankita Saxena** on `firebase.blog` (*Finnish it*, *Jojo Apps*, *Karrot*), **Firebase AI Logic** is specifically designed to eliminate custom intermediate Node.js/Python proxy servers. VoxBridge's backend plane consists entirely of **managed Google Firebase services**:
1. **Firebase AI Logic (`GoogleAIBackend`):** Direct, App-Check-attested client routing to Gemini (`gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-4-hydrogen`, `gemini-3.8-flash-tts`) and **Google Maps Grounding**.
2. **Firebase Server Prompt Templates (`templateGenerativeModel`):** Protects cloud system instructions (`voxbridge-scene-grounding-v1`) on the server for pure-cloud `M-04` (`ONLY_IN_CLOUD`) requests (`F-05`).
3. **Cloud Firestore (`rooms/{roomCode}`):** Real-time document sync and offline mutation queue (`E-01`..`E-06`, `F-07`).
4. **Firebase App Check & Anonymous Authentication:** Hardware/browser attestation + session UID binding (`F-10`).
5. **Firebase Remote Config:** Live cloud model version and FinOps circuit-breaker control plane (`F-10`).

---

## 2. Server Prompt Templates vs. Remote Config Separation (`F-05`, `F-10`)

> [!IMPORTANT]
> **Critical SDK Constraint:** Official Firebase AI Logic docs state that **Server Prompt Templates (`templateGenerativeModel`) are NOT supported on hybrid (`OnDeviceConfig`) models**.
> - **For Hybrid Models (`M-01`, `M-02`, `M-03`):** We govern model names (`active_cloud_model: "gemini-3.8-flash"`), confidence thresholds (`0.78`), and prompt version flags via **Firebase Remote Config**.
> - **For Pure-Cloud Grounded Calls (`M-04 ONLY_IN_CLOUD`):** We invoke `templateGenerativeModel("voxbridge-scene-grounding-v1")` with safe fallback to standard `generativeModel("gemini-3.8-flash")` if the template is not yet provisioned in a local judge project.

---

## 3. Authorization & Firestore Security Rules (`VoxBridge/firestore.rules`)

Authentication uses friction-free **Firebase Anonymous Authentication** (`FirebaseAuth.signInAnonymously()`) paired with a 6-character uppercase alphanumeric `roomCode` (`E-01`) and mandatory **Firebase App Check**:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAuthenticated() {
      return request.auth != null;
    }
    function isValidRoomCode(roomCode) {
      return roomCode.matches('^[A-Z0-9]{6}$');
    }

    match /rooms/{roomCode} {
      allow read, write: if isAuthenticated() && isValidRoomCode(roomCode);

      match /utterances/{utteranceId} {
        allow read: if isAuthenticated() && isValidRoomCode(roomCode);
        allow create, update: if isAuthenticated()
          && isValidRoomCode(roomCode)
          && request.resource.data.piiBytesEgress == 0;
      }

      match /caregiverPrompts/{promptId} {
        allow read, write: if isAuthenticated() && isValidRoomCode(roomCode);
      }

      match /therapyBoards/{boardId} {
        allow read, write: if isAuthenticated() && isValidRoomCode(roomCode);
      }

      match /lexicon/{wordId} {
        allow read, write: if isAuthenticated() && isValidRoomCode(roomCode);
      }

      match /typingTrials/{trialId} {
        allow read, write: if isAuthenticated() && isValidRoomCode(roomCode);
      }

      match /hybridTelemetry/{eventId} {
        allow read: if isAuthenticated() && isValidRoomCode(roomCode);
        allow create: if isAuthenticated()
          && isValidRoomCode(roomCode)
          && request.resource.data.rawPiiEgressBytes == 0;
      }
    }
  }
}
```

---

## 4. Idempotency, Offline Queueing & Rate-Limit Protection

1. **Deterministic Client UUIDs:** Every `UtteranceEvent` (`E-02`), `CaregiverPrompt` (`E-03`), `TherapyBoard` (`E-04`), and `HybridTelemetryEvent` (`E-06`) is assigned a deterministic client-side UUID v4 before `set()` / `setDoc()`, ensuring offline queue retries are 100% idempotent.
2. **Content-Addressed TTS Cache (`SHA-256`):** Cloud TTS requests (`M-04`, `gemini-3.8-flash-tts`) compute `sha256(normalizedText + "|" + language + "|" + tone)`. If the audio file already exists in `context.cacheDir/tts_cache/` or `IndexedDB`, the cloud call is skipped entirely (`0` RPM consumed).
3. **FinOps Circuit Breaker (`force_on_device_only`):** If a project approaches its daily cloud quota, flipping `force_on_device_only = true` in Firebase Remote Config immediately restricts all clients to `M-01` and `M-02` on-device execution plus cached Firestore boards.

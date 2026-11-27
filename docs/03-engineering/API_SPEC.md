# API & Hybrid SDK Contract Specification — VoxBridge
> Project: VoxBridge · Owner: Systems & API Architect · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [ARCHITECTURE](./ARCHITECTURE.md) · [DATA_MODEL](./DATA_MODEL.md) · [OpenAPI 3.1 Spec](../../api/openapi.yaml)

---

## 1. Architectural Conventions

VoxBridge uses a **zero-middleman client-to-edge/cloud architecture** powered by **Firebase AI Logic** (`API-01`..`API-04`) and **Cloud Firestore Offline Persistence** (`API-05`..`API-08`).
- **Authentication & Attestation:** Every cloud call carries a **Firebase Anonymous Auth JWT** (`FirebaseAuth.signInAnonymously()`) and a **Firebase App Check Token** (`X-Firebase-AppCheck` with `useLimitedUseAppCheckTokens: true`, `F-10`).
- **Deterministic Structured Output (`responseSchema` / `responseConstraint`):** Both on-device Gemini Nano 4 (`M-01`, `M-02`) and cloud Gemini (`M-03`, `M-04`: `gemini-3.8-flash` / `gemini-3.5-flash-lite` / `gemini-4-hydrogen`) enforce identical flat JSON schemas (`Schema.object`) so fallback between `ON_DEVICE` and `IN_CLOUD` never alters response structure.
- **Rate Limits & Quotas:** On-device calls (`M-01`, `M-02`) have **unlimited RPM at `$0.00` cost** (governed by a `1,500ms` camera frame debounce to prevent Android AICore `BUSY`). Cloud calls (`M-03`, `M-04`) respect the Gemini Developer API Free Tier (`GoogleAIBackend`, 15 RPM) via local SHA-256 disk/IndexedDB caching.

---

## 2. Firebase AI Logic Hybrid Contracts (`API-01`..`API-04`)

### `API-01`: `sanitizeSceneAndAffect` (`M-01 privacyVaultModel` · `InferenceMode.ONLY_ON_DEVICE`)
- **Purpose:** Scrub raw PII/faces and classify front-camera `smilingProbability` + gaze urgency strictly on-device (`0 bytes` cloud egress, `F-02`).
- **SDK Method:** `privacyVaultModel.generateContent(prompt)` (Android & Web) + `ClinicalContextHelper.resolveFacialTone()` / `detectUrgencyLevel()`.
- **Request Payload (Internal Local Input):**
```json
{
  "smilingProbability": 0.84,
  "draftText": "morning tablet",
  "rawSceneTags": ["pill_strip_telma40", "water_glass", "human_face_detected"]
}
```
- **Response JSON (`responseSchema` — Strictly Local):**
```json
{
  "facialTone": "WARM_HAPPY",
  "urgencyLevel": "LOW",
  "sanitizedObjects": ["medication_blister_pack", "water_glass"],
  "piiScrubbedCount": 1,
  "rawPiiEgressBytes": 0,
  "inferenceSource": "ON_DEVICE"
}
```
- **Error Handling:** If local AICore / Chrome Prompt API is unavailable, `ONLY_ON_DEVICE` throws `FirebaseAIException` (never falls back to cloud) and `ClinicalContextHelper.kt` returns deterministic local enum defaults (`WARM_HAPPY`, `LOW`).

---

### `API-02`: `generateReflexTiles` (`M-02 edgeReflexModel` · `InferenceMode.PREFER_ON_DEVICE`)
- **Purpose:** Generate 4 contextually grounded AAC tiles in `<140ms` from an explicit rear-camera upright `Bitmap`/`JPEG` (`<=1024px`, `F-03`) + `<=150-token` compacted conversation state (`F-04`), or 8 therapy board tiles on Chrome 139+ (`9,216-token` context, `F-08`).
- **SDK Method:** `edgeReflexModel.generateContent(bitmap, compactedStateJson)` (Single-turn; `startChat()` is strictly banned per `ADR-0002`).
- **Request Payload (`<=150` Input Tokens + 1 Image):**
```json
{
  "compactedState": {
    "recentUtterances": ["Good morning Ananya", "I slept well"],
    "facialTone": "WARM_HAPPY",
    "urgencyLevel": "LOW",
    "timeOfDay": "MORNING",
    "coarsePlace": "Home Dining Table"
  },
  "targetTileCount": 4,
  "language": "en"
}
```
- **Response JSON (`responseSchema` / `responseConstraint`, `<=180` Output Tokens):**
```json
{
  "sceneSummary": "Medication blister pack and glass of water on table",
  "confidenceScore": 0.93,
  "tiles": [
    {
      "id": "tile_1",
      "category": "QUESTION",
      "iconTag": "pill",
      "label": "Morning BP Tablet?",
      "spokenPhrase": "Did I already take my morning blood pressure tablet?"
    },
    {
      "id": "tile_2",
      "category": "REQUEST",
      "iconTag": "water",
      "label": "Warm Water",
      "spokenPhrase": "Could I please have a glass of warm water with my medicine?"
    },
    {
      "id": "tile_3",
      "category": "SYMPTOM",
      "iconTag": "stethoscope",
      "label": "Before or After Food",
      "spokenPhrase": "Should I take this tablet before or after breakfast?"
    },
    {
      "id": "tile_4",
      "category": "SOCIAL",
      "iconTag": "heart",
      "label": "Thank You",
      "spokenPhrase": "Thank you for helping me sort my morning medicines."
    }
  ]
}
```
- **Provenance Metadata Read at Runtime:** `result.response.inferenceSource` (`"ON_DEVICE"` or `"IN_CLOUD"`).

---

### `API-03`: `expandMultilingualUtterance` (`M-03 multilingualResilientModel` · `InferenceMode.PREFER_IN_CLOUD`)
- **Purpose:** Expand sanitized English intent into culturally respectful Hindi (`hi`), Marathi (`mr`), or Tamil (`ta`) phrasing via `gemini-3.8-flash` when online, degrading gracefully to local English/cached tiles when offline (`F-06`).
- **Request Payload:**
```json
{
  "englishIntent": "Did I already take my morning blood pressure tablet?",
  "targetLanguage": "mr",
  "facialTone": "WARM_HAPPY",
  "recipientRole": "FAMILY_CAREGIVER"
}
```
- **Response JSON:**
```json
{
  "localizedText": "अगं अनन्या, मी सकाळची रक्तदाबाची गोळी घेतली का?",
  "phoneticHint": "Aga Ananya, mi sakalchi raktadabachi goli ghetli ka?",
  "englishGloss": "Did I already take my morning blood pressure tablet?",
  "language": "mr",
  "inferenceSource": "IN_CLOUD"
}
```

---

### `API-04`: `groundLocationAndSynthesizeSpeech` (`M-04 groundedOracleModel` · `InferenceMode.ONLY_IN_CLOUD`)
- **Purpose:** Execute Server Prompt Template `voxbridge-scene-grounding-v1` (`templateGenerativeModel`) with **Google Maps Grounding** (`F-05`) and synthesize natural expressive audio via **`gemini-3.8-flash-tts`** (`F-06`), caching the audio file to `context.cacheDir/tts_cache/<sha256>.wav`.
- **Request Payload:**
```json
{
  "templateId": "voxbridge-scene-grounding-v1",
  "templateVars": {
    "sanitizedObjects": "medication_blister_pack, pharmacy_counter",
    "coarseLatitude": 18.5074,
    "coarseLongitude": 73.8077,
    "targetLanguage": "mr",
    "facialTone": "NEUTRAL_CALM"
  },
  "synthesizeAudio": true,
  "ttsModel": "gemini-3.8-flash-tts"
}
```
- **Response JSON + Cached Audio Reference:**
```json
{
  "placeContext": "Apollo Pharmacy, Kothrud, Pune",
  "groundedUtterance": "नमस्कार, माझ्या या प्रिस्क्रिप्शनमधील गोळ्या उपलब्ध आहेत का?",
  "englishGloss": "Hello, are the tablets on my prescription available here?",
  "audioCacheKey": "sha256_9f8e7d6c5b4a3210",
  "localAudioFilePath": "/data/user/0/com.vakyam.app/cache/tts_cache/sha256_9f8e7d6c5b4a3210.wav",
  "inferenceSource": "IN_CLOUD"
}
```

---

## 3. Cloud Firestore Real-Time Sync Contracts (`API-05`..`API-08`)

| API ID | Operation Name | Firestore Document Path | Method / SDK Action | Auth & App Check Scope |
|---|---|---|---|---|
| **`API-05`** | `syncRoomSession` | `rooms/{roomCode}` (`E-01`) | `set(..., SetOptions.merge())` + `addSnapshotListener` | Anonymous Auth + App Check (`useLimitedUseAppCheckTokens: true`) |
| **`API-06`** | `publishUtteranceAndTelemetry` | `rooms/{roomCode}/utterances/{utteranceId}` (`E-02`) & `hybridTelemetry/{eventId}` (`E-06`) | `collection.add(payload)` (Offline-queued via `PersistentCacheSettings`) | Anonymous Auth + App Check (`piiBytesEgress == 0` rule enforced) |
| **`API-07`** | `dispatchAndAnswerCaregiverPrompt` | `rooms/{roomCode}/caregiverPrompts/{promptId}` (`E-03`) | Web `addDoc({status: "PENDING"})` → Android `MainActivity.handleRemoteCaregiverPrompt()` → `YesNoController.accept()` → `update({status: "ANSWERED", response: "YES"\|"NO"})` | Anonymous Auth + App Check |
| **`API-08`** | `publishTherapyBoard` | `rooms/{roomCode}/therapyBoards/{boardId}` (`E-04`) | Web `setDoc(board)` → Android `FirestoreSyncRepository` → `QuickChatManager.updateSyncedBoard()` | Anonymous Auth + App Check |

---

## 4. Standard Error Envelope & Fallback Codes

| Error Code | Source | Meaning | Client Recovery Action |
|---|---|---|---|
| `ON_DEVICE_UNAVAILABLE` | `M-01` / `M-02` | Device lacks AICore / Chrome 139 flags or `<22 GB` disk space | `M-01` uses `ClinicalContextHelper` local heuristics; `M-02` (`PREFER_ON_DEVICE`) auto-routes to `gemini-3.8-flash` in cloud. |
| `AICORE_BUSY_OR_QUOTA` | Android AICore | Rapid calls or `PER_APP_BATTERY_USE_QUOTA_EXCEEDED` | Debounce `1,500ms`; fallback to cached `QuickChatManager` tiles or `gemini-3.5-flash-lite`. |
| `APP_CHECK_403` | Firebase Cloud | Missing or invalid App Check attestation token | Verify `AppCheckInstaller` debug token registration in local dev or `ReCaptchaEnterpriseProvider` on Firebase Hosting. |
| `OFFLINE_QUEUED` | Cloud Firestore / `M-03` | Device is in Airplane Mode / dead zone | `M-03` (`PREFER_IN_CLOUD`) falls back to local Gemini Nano 4; Firestore queues writes in local persistent cache. |

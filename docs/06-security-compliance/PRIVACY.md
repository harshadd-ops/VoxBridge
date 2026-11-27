# Data Privacy & DPDP Act 2023 Architecture (`PRIVACY.md`)
> Project: VoxBridge · Owner: Data Protection Officer (DPO) · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [DATA_MODEL](../03-engineering/DATA_MODEL.md) · [SECURITY_ARCHITECTURE](./SECURITY_ARCHITECTURE.md) · [COMPLIANCE](./COMPLIANCE.md)

## 1. Privacy-by-Design Architecture: The `ONLY_ON_DEVICE` Biometric Airlock (`F-02`)

`VoxBridge` processes the most intimate human signals imaginable—a stroke survivor's or autistic child's eye gaze, facial expressions (`smilingProbability`), bedroom/hospital surroundings, and personal communication history. To comply with **India's Digital Personal Data Protection (DPDP) Act, 2023 & Draft Rules 2025**, **US HIPAA Safe Harbor**, **FTC Act Section 5**, and **GDPR Article 25**, `VoxBridge` enforces **structural data minimization at the silicon boundary**:

- **Zero Raw Camera Frame Persistence or Egress:** Neither front-camera gaze/face frames (`LENS_FACING_FRONT`) nor rear-camera `"Scene"` snapshots (`LENS_FACING_BACK`) are ever written to disk or transmitted to any cloud server (`0 bytes` raw media egress).
- **`InferenceMode.ONLY_ON_DEVICE` Enforcement (`M-01`):** Affective tone (`resolveFacialTone`) and scene PII scrubbing run strictly inside `M-01 privacyVaultModel` (`ONLY_ON_DEVICE`) and `ClinicalContextHelper.kt`. Unlike `PREFER_ON_DEVICE`, `ONLY_ON_DEVICE` is prohibited at the SDK level from falling back to the cloud if local hardware is busy.

---

## 2. Personal Data Inventory (Field-Level Classification)

| Entity & Field | Data Category | Purpose | Legal Basis (DPDP Act 2023 §6 / GDPR Art. 6 & 9) | Where Processed / Stored | Retention Period | Who Can Access It |
|---|---|---|---|---|---|---|
| **Front-Camera Video Frames & Eye-Gaze Coordinates (`F-02`)** | Biometric / Assistive Sensor Stream | Real-time cursor control & `smilingProbability` affective tone | Explicit Affirmative Consent (Accessibility Function) | **In-RAM on User's Android/Chrome Device Only** | **0ms (Discarded immediately per frame)** | Nobody (Never leaves RAM) |
| **Rear-Camera `"Scene"` Bitmap (`F-03`)** | Visual Context Snapshot | Generate 4 situational AAC utterance tiles in `<140ms` (`M-02`) | Explicit User Action (`"Scene"` button tap/dwell) | **In-RAM on User's Device Only** (Sanitized object tags only if cloud escalated) | **0ms (Recycled immediately after inference)** | Local `M-02` engine only |
| **`E-01 RoomSession.roomCode`** | Pseudonymous Session Identifier | Pair Android Communicator with Caregiver/SLP Chrome Workbench | Legitimate Assistive Use / Consent | `SharedPreferences` (`voxbridge_prefs`) + Firestore `rooms/{roomCode}` | 30 days or until rotated by user | User + Caregiver/SLP holding `roomCode` |
| **`E-02 UtteranceEvent.spokenText`** | Assistive Communication Data | Sync spoken sentences to Caregiver Workbench & TTS cache (`F-07`) | Explicit Action (`"Send & Sync"` button) | Firestore `rooms/{roomCode}/utterances` | 90 days rolling (1-click user erasure) | User + Paired Caregiver/SLP |
| **`E-03 CaregiverPrompt.question` & `response`** | Binary Caregiver Check-In (`YES`/`NO`) | Remote Caregiver -> `YesNoOverlay` loop (`F-07`) | Explicit Consent | Firestore `rooms/{roomCode}/caregiverPrompts` | 24 hours active; archived/purged at 30 days | User + Paired Caregiver/SLP |
| **`E-04 TherapyBoard.tiles`** | Clinical Vocabulary Configuration | Custom SLP rehabilitation boards (`F-08`) | Explicit Consent | Firestore `rooms/{roomCode}/therapyBoards` + `QuickChatManager` | Until deleted by user/SLP | User + Paired Caregiver/SLP |
| **`E-05 LexiconEntry` / `TypingTrial`** | Personalized Vocabulary & WPM Metrics | Improve local word prediction & track rehab progress (`F-04`) | Explicit Consent | Local `PersonalLexicon.kt` + Firestore `rooms/{roomCode}/lexicon` | Until cleared via `"Clear Vocabulary"` | User + Paired SLP |
| **`E-06 HybridTelemetryEvent`** | De-Identified Operational Telemetry | Display `inferenceSource`, latency (`ms`), and FinOps savings (`F-09`) | Legitimate Interest / Security Audit (CERT-In) | Firestore `rooms/{roomCode}/hybridTelemetry` | 180 days (Zero PII in payload) | User + System SRE Dashboard |
| **Coarse Location (`lat`, `lng` rounded to 3 decimal places `~110m`) (`F-05`)** | Coarse Geospatial Context | Identify venue category (pharmacy, hospital, café) via Google Maps Grounding (`M-04`) | Opt-In Location Permission (`ACCESS_COARSE_LOCATION`) | Sent only on explicit Maps Grounding request | Ephemeral (Only venue category label stored) | Firebase AI Logic Google Maps Grounding |

---

## 3. DPDP Act 2023 Itemized Consent Notice & Multilingual Flow

Available in English, Hindi, Marathi, Tamil, and 22 Eighth Schedule languages:

> **VoxBridge Data Privacy & Sovereignty Notice (DPDP Act 2023 §5 & §6)**
> 1. **Your Camera Stays 100% On Your Device:** Front-camera eye tracking and facial tone detection run strictly on your phone/computer (`ONLY_ON_DEVICE`). Raw photos of your face or room are **never** uploaded or saved to any cloud server.
> 2. **What Syncs to Your Caregiver Room (`roomCode`):** Only the spoken sentences you choose to send (`E-02`), your custom vocabulary (`E-05`), and caregiver Yes/No prompts (`E-03`) sync to your private `roomCode` in Google Cloud Firestore.
> 3. **Optional Cloud Location & Expressive Voice:** When you tap Location Context or Multilingual Voice, only anonymized object labels (e.g., `"water_glass"`) and approximate neighborhood location are sent to Google Firebase AI Logic (`gemini-3.8-flash`).
> 4. **Your Rights:** You can rotate your `roomCode`, export your lexicon, or permanently erase all synced room data in 1 tap from the Settings bar at any time.

---

## 4. Children's Data Protection (DPDP Act 2023 §9 & US COPPA)

Because `VoxBridge` is used by children with non-speaking autism and cerebral palsy:
1. **Verifiable Parental / Guardian Setup:** Room pairing (`E-01`) with a parent or Speech-Language Pathologist requires caregiver confirmation on the Workbench.
2. **Absolute Ban on Behavioral Tracking, Profiling, or Targeted Advertising (DPDP §9(3)):** `VoxBridge` contains **zero ad SDKs**, **zero third-party analytics trackers**, and **zero behavioral profiling**. All vocabulary adaptation (`E-05`) is strictly assistive and confined to the child's own communication board.

---

## 5. Data Principal Rights & Grievance Redressal (DPDP Act 2023 §§11–14)

- **Right to Access & Summary (§11):** The Chrome 139+ Workbench and Android Settings display a complete inventory of all synced `utterances`, `therapyBoards`, and `lexicon` entries for the active `roomCode`, with 1-click JSON export.
- **Right to Correction & Erasure (§12):** Tapping **"Erase Room & Reset Local Lexicon"** executes a batch delete across `rooms/{roomCode}/*` in Firestore, clears `SharedPreferences` (`voxbridge_prefs`), deletes cached TTS audio files in `filesDir/tts_cache/`, and generates a fresh `roomCode` in `<500ms`.
- **Right to Grievance Redressal (§13):** In-app and `SECURITY.md` contact points route privacy requests to the designated Data Protection & Grievance Officer (`privacy@voxbridge.ai`) with a **72-hour acknowledgment SLA** and **7-day resolution SLA**.

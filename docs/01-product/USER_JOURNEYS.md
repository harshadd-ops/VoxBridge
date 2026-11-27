# User Journeys & Experience Flows — VoxBridge
> Project: VoxBridge · Owner: Product & UX Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [PERSONAS](./PERSONAS.md) · [UI_SPEC](../02-design/UI_SPEC.md) · [ARCHITECTURE](../03-engineering/ARCHITECTURE.md)

---

## 1. Current-State vs. Future-State Journey: `P-01` (Ramesh — Aphasic Communicator)

### 1.1 Current State (Legacy Symbol Grid / Cloud-Only AAC)
- **Scenario:** Ramesh (`P-01`) is at a hospital pharmacy counter with spotty 4G and wants to ask if his morning blood-pressure medicine interacts with a painkiller.
- **Flow:** Opens static AAC app → taps `Health` (2s) → `Medicines` (3s) → mis-taps small icon due to tremor → taps `Back` (2s) → `Questions` (3s) → generic phrase `"I need medicine"` spoken after **12.4 seconds** → pharmacist misunderstands and asks a follow-up → cloud wrapper spinners time out in hospital corridor.
- **Emotional Curve:** Hope (`3/5`) → Motor Frustration (`2/5`) → Conversational Abandonment (`1/5`).

### 1.2 Future State with VoxBridge (`F-01`..`F-06`, `F-09`)

```mermaid
flowchart LR
    A["1. Gaze & Affect Vault (F-02)\nFront camera tracks eye gaze + smilingProbability\nM-01 ONLY_ON_DEVICE (0B PII egress)"] --> B["2. Explicit 'Scene' Snap (F-03)\nSwitches to Rear Camera for 1 Bitmap (<=1024px)\nRestores Front Camera immediately"]
    B --> C["3. <140ms Edge Reflex (F-01, F-04)\nM-02 PREFER_ON_DEVICE + 150-tok state\nRenders 4 JSON tiles in 118ms ($0.00)"]
    C --> D["4. Dwell / Tap Selection\nRamesh selects Tile #1:\n'Can I take this painkiller with my BP tablet?'"]
    D --> E["5. Grounded & Multilingual TTS (F-05, F-06)\nOnline: M-04 Maps + gemini-3.8-flash-tts (Marathi)\nCached to AudioManager & synced to Firestore (F-07)"]
```

- **Emotional Curve:** Calm Intent (`4/5`) → Instant `<140ms` Recognition (`5/5`) → Dignified, Natural Marathi Voice & Social Connection (`5/5`).

---

## 2. Cross-Platform Caregiver Yes/No Journey: `P-02` (Ananya) ↔ `P-01` (Ramesh)

### Sequence & Emotional Moments of Truth (`F-07`, `F-08`, `E-03`)

```mermaid
sequenceDiagram
    autonumber
    actor Caregiver as P-02 Ananya (Chrome 139+ Workbench)
    participant Firestore as Cloud Firestore (rooms/{roomCode}/caregiverPrompts)
    participant AndroidRepo as Android FirestoreSyncRepository
    participant MainUI as MainActivity & YesNoOverlay (P-01 Ramesh)

    Caregiver->>Firestore: Submit Yes/No Prompt ("Did you take your morning BP tablet?") [API-07]
    Note over Firestore: Document E-03 created with status="PENDING"
    Firestore-->>AndroidRepo: Real-time Snapshot Listener (<150ms online / queued offline)
    AndroidRepo->>MainUI: MainActivity.handleRemoteCaregiverPrompt(promptId, question) on UI Thread
    Note over MainUI: Works in Gaze, QuickChat, or Text mode (mode-guard fixed!)
    MainUI->>MainUI: Display high-contrast YesNoOverlay + speak question via TTS
    MainUI->>MainUI: Ramesh gazes/nods "YES" -> YesNoController.accept(true)
    MainUI->>AndroidRepo: Invoke onAnswered("YES") callback
    AndroidRepo->>Firestore: Update E-03: status="ANSWERED", response="YES", responseLatencyMs=1420
    Firestore-->>Caregiver: Live green badge on Chrome Workbench: "ANSWERED: YES (1.4s)"
```

- **Moment of Truth:** Even when Ramesh's Android app is sitting in `"Gaze"` or `"QuickChat"` mode (where legacy Vakyam previously ignored incoming caregiver prompts), `MainActivity.handleRemoteCaregiverPrompt()` surfaces the full-screen `YesNoOverlay` immediately on the UI thread, and `YesNoController.accept()` writes the answer back to Firestore in `<200ms`.

---

## 3. Clinician Therapy Board Authoring Journey: `P-03` (Dr. Meera Nair — SLP)

```mermaid
flowchart TD
    S1["1. Open Chrome 139+ Workbench (F-08)\nEnter 6-char roomCode (E-01: VX94KP)"] --> S2["2. User-Gesture AI Activation\nClick 'Activate On-Device AI'\ninitializeDeviceModel() -> 0%..100% ready"]
    S2 --> S3["3. Review Patient Mastery (E-02, E-05)\nInspect Ramesh's recent utterances, WPM & lexicon gaps"]
    S3 --> S4["4. 9,216-Token Local Board Generation (M-02)\nPrompt: 'Cardiology Follow-up & Pharmacy'\nRuns ON_DEVICE in Chrome 139+ ($0.00, 0B egress)"]
    S4 --> S5["5. 1-Click Push to Patient (API-08)\nWrites E-04 TherapyBoard to rooms/VX94KP/therapyBoards\nAuto-populates Android QuickChatManager offline cache"]
```

- **Moment of Truth:** Dr. Meera generates an entire 8-tile custom clinical rehabilitation board in **<1.2 seconds at $0.00 cost** using Chrome 139+'s 9,216-token on-device Gemini Nano 4—even with Chrome DevTools set to **Offline**—and the board appears automatically on Ramesh's Android phone as soon as connectivity is present.

---

## 4. Edge Cases & Recovery Flows

| Edge Case ID | Trigger Scenario | System Recovery Flow in VoxBridge |
|---|---|---|
| **`EC-01`** | **Judge or Caregiver Laptop Lacks Chrome 139 Flags / `<22 GB` Free Disk** | `hybridAiEngine.ts` detects `availability !== "available"`, displays the amber badge `Cloud Fallback Active (gemini-3.8-flash)`, routes `M-02` seamlessly via `PREFER_ON_DEVICE` to the cloud, and enables the **Simulated Offline/Online Replay Bar** (`F-08`). |
| **`EC-02`** | **Android Enters Subway / Hospital Basement Mid-Conversation (Offline)** | `M-01` (`ONLY_ON_DEVICE`) and `M-02` (`PREFER_ON_DEVICE`) continue running 100% locally via Android AICore; `M-03` (`PREFER_IN_CLOUD`) automatically falls back to local Gemini Nano 4; Firestore mutations queue in `PersistentCacheSettings` and sync automatically on reconnect (`F-07`). |
| **`EC-03`** | **Low Ambient Light or Rear Camera Occluded During `"Scene"` Snap** | `LowLightPolicy.kt` evaluates frame luminance; if too dark/blurry, `M-02` falls back to generating 4 context tiles solely from the 150-token rolling state (`F-04`) + coarse place context (`F-05`) without crashing. |
| **`EC-04`** | **Android Device Overheats (`SensorHealthController` -> `DEGRADED` / `SAFE_MODE`)** | `SensorHealthController.kt` notifies `FirebaseHybridAIManager.onPerformanceTierChanged()`, throttling local camera frame resolution and switching tile suggestions to cached `QuickChatManager` boards (`E-04`) + lightweight cloud `gemini-3.5-flash-lite` fallback (`R-06`). |
| **`EC-05`** | **Patient Expresses Acute Medical Distress (`"chest pain"`, `"can't breathe"`, or low `smilingProbability`)** | `ClinicalContextHelper.detectUrgencyLevel()` flags `UrgencyLevel.CRITICAL`, pinning high-priority emergency tiles (`"I need immediate help"`, `"Alert Caregiver"`) to slot #1 and highlighting the utterance in red on the Chrome Workbench (`F-02`, `F-07`). |

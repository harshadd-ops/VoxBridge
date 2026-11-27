# UI Specification & Screen Wireframes — VoxBridge
> Project: VoxBridge · Owner: Product Design & Frontend/Android Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [DESIGN_SYSTEM](./DESIGN_SYSTEM.md) · [USER_JOURNEYS](../01-product/USER_JOURNEYS.md) · [FRONTEND](../03-engineering/FRONTEND.md) · [MOBILE](../03-engineering/MOBILE.md)

---

## 1. Screen Inventory Across Platforms

| Screen ID | Platform | Screen Title | Primary Persona(s) | Core Features Rendered |
|---|---|---|---|---|
| **`SCR-01`** | Android (`com.vakyam.app`) | **Pocket Communicator — Gaze, Scene Reflex & Voice Bar** | `P-01` (Ramesh), `P-04` (Aarav) | `F-01`, `F-02`, `F-03`, `F-04`, `F-05`, `F-06`, `F-09` |
| **`SCR-02`** | Android (`com.vakyam.app`) | **Remote Caregiver `YesNoOverlay` Modal** | `P-01` (Ramesh) | `F-02`, `F-07` (`E-03 CaregiverPrompt`) |
| **`SCR-03`** | Android (`com.vakyam.app`) | **Synced `QuickChatManager` & Therapy Board Grid** | `P-01`, `P-04` | `F-06`, `F-07` (`E-04 TherapyBoard`, `E-05 LexiconEntry`) |
| **`SCR-04`** | Web Chrome 139+ (`VoxBridge/web/`) | **SLP & Caregiver Unified Workbench (Split-Pane)** | `P-02` (Ananya), `P-03` (Dr. Meera), Judges | `F-01`, `F-07`, `F-08`, `F-09`, `F-10` |

---

## 2. `SCR-01`: Android Pocket Communicator — Main Scene & Gaze Surface

### Purpose
Allows a motor- or speech-impaired user (`P-01`, `P-04`) to select spoken utterances via front-camera eye-gaze dwell or touch, trigger an explicit rear-camera `"Scene"` capture for `<140ms` 4-tile generation (`F-03`), escalate to Google Maps Grounding (`F-05`) or Hindi/Marathi Gemini TTS (`F-06`), and sync utterances to Firestore (`F-07`).

### ASCII Wireframe (`SCR-01`)
```text
+-----------------------------------------------------------------------+
| [🟢 ON_DEVICE · Nano 4 · 118ms · $0.00 · 0B PII]  [Room: VX94KP] [🌡️OK]|
+-----------------------------------------------------------------------+
| [👁️ Gaze: ON (Front)] [😊 Tone: WARM_HAPPY (0.84) · ONLY_ON_DEVICE]   |
|-----------------------------------------------------------------------|
| 🗣️ SPEECH BAR: "Did I already take my morning BP tablet?"   [🔊 Speak]|
| [🌐 Lang: EN | हिं | मरा]  [📍 Ground in Location]  [📤 Send & Sync]   |
+-----------------------------------------------------------------------+
|  +---------------------------------+ +------------------------------+ |
|  | [1] 💊 MEDICATION QUESTION      | | [2] 💧 REQUEST WATER         | |
|  | "Did I already take my morning  | | "Could I please have a warm  | |
|  |  blood pressure tablet?"        | |  glass of water with this?"  | |
|  | [🟢 ON_DEVICE · 0.94 conf]      | | [🟢 ON_DEVICE · 0.91 conf]   | |
|  +---------------------------------+ +------------------------------+ |
|  +---------------------------------+ +------------------------------+ |
|  | [3] 🩺 SYMPTOM CHECK            | | [4] 🙏 GRATITUDE / SOCIAL    | |
|  | "Does this tablet need to be    | | "Thank you for helping me    | |
|  |  taken after breakfast?"        | |  organize my medicines."     | |
|  | [🟢 ON_DEVICE · 0.88 conf]      | | [🟢 ON_DEVICE · 0.86 conf]   | |
|  +---------------------------------+ +------------------------------+ |
+-----------------------------------------------------------------------+
| [📷 Scene (<140ms Rear Snap)]  [📋 Therapy Boards]  [⌨️ Gaze Keyboard]|
+-----------------------------------------------------------------------+
```

### UI States (`SCR-01`)
- **Empty / Initial State:** Loads the user's top 4 personalized `QuickChatManager` tiles from Firestore offline cache (`E-04`, `E-05`) while `onDeviceExtension?.warmUp()` completes in the background.
- **Loading (`"Scene"` Rear Capture in Progress):** Shows a non-blocking `120ms` shimmer border around the 4 tiles with pill `"Switching to Rear Lens -> Analyzing Scene On-Device..."`, then immediately restores front-camera gaze tracking.
- **Offline State (Airplane Mode):** Top HUD displays `✈️ OFFLINE · 100% Local AICore + Cached Audio Active`; `M-01` and `M-02` run at full speed; `"Ground in Location"` gracefully reads the last cached venue from Firestore.
- **Error / Thermal Degraded State:** If `SensorHealthController` reports `DEGRADED`/`SAFE_MODE` or AICore returns `BUSY`, displays a subtle amber banner `"Thermal Saver Active — Using Fast Fallback"` and routes seamlessly to cached boards or `gemini-3.5-flash-lite`.
- **Analytics Events Fired:** `scene_capture_reflex`, `hybrid_inference_completed` (`E-06`), `utterance_spoken` (`E-02`).

---

## 3. `SCR-02`: Android Remote Caregiver `YesNoOverlay` Modal

### Purpose
Triggered on the UI thread via `MainActivity.handleRemoteCaregiverPrompt(promptId, question)` whenever a caregiver (`P-02`) or SLP (`P-03`) dispatches a `CaregiverPrompt` (`E-03`) from the Chrome 139+ Workbench—working across `"Text"`, `"Gaze"`, and `"QuickChat"` modes (`ADR-0003`).

### ASCII Wireframe (`SCR-02`)
```text
+-----------------------------------------------------------------------+
| 🔔 LIVE MESSAGE FROM CAREGIVER (Ananya · Room VX94KP)                 |
|-----------------------------------------------------------------------|
|                                                                       |
|          "Are you feeling any dizziness right now?"                   |
|                     [🔊 Auto-Spoken via TTS]                          |
|                                                                       |
|   +-------------------------------+ +-------------------------------+ |
|   |                               | |                               | |
|   |            ✅ YES             | |             ❌ NO             | |
|   |      (Gaze Left / Nod)        | |     (Gaze Right / Shake)      | |
|   |     [Dwell Progress: 75%]     | |                               | |
|   |                               | |                               | |
|   +-------------------------------+ +-------------------------------+ |
+-----------------------------------------------------------------------+
```

### UI States & Analytics (`SCR-02`)
- **Pending State:** Speaks the incoming question aloud and highlights the giant `YES` (`#22C55E`) and `NO` (`#EF4444`) gaze zones.
- **Confirmed State:** When `YesNoController.accept(isYes)` fires, plays an affirmative audio chime, writes `status: "ANSWERED"`, `response: "YES" | "NO"`, and `responseLatencyMs` to `rooms/{roomCode}/caregiverPrompts/{promptId}`, and dismisses the overlay after `600ms`.
- **Analytics Events Fired:** `caregiver_prompt_answered` (`E-03`).

---

## 4. `SCR-04`: Desktop Chrome 139+ SLP & Caregiver Workbench (`VoxBridge/web/`)

### Purpose
Unified multi-column clinical and caregiver control center deployed on **Firebase Hosting**, exploiting Chrome 139+'s **9,216-token on-device Gemini Nano 4** (`F-08`), real-time Firestore Offline Sync (`F-07`), and the **Live Hybrid FinOps & Provenance HUD** (`F-09`).

### ASCII Wireframe (`SCR-04`)
```text
+--------------------------------------------------------------------------------------------------+
| 🌉 VoxBridge Workbench | Room: [VX94KP] [Connected 🟢] | [⚡ Activate On-Device AI (100% Ready)]  |
| HUD: [🟢 ON_DEVICE · Chrome Nano 4 · 112ms · $0.00 · 0B PII] [Offload: 86.4%] [Saved: $17.28/mo] |
+--------------------------------------------------------------------------------------------------+
| 🧪 JUDGE & EVALUATOR BAR: Scenes: [💊 Pharmacy] [🚆 Transit] [🏥 Triage] [🍲 Dinner] | [🔁 Replay]|
+------------------------------------------------+-------------------------------------------------+
| LEFT COL: LIVE PATIENT STREAM & YES/NO LOOP    | RIGHT COL: 9,216-TOKEN ON-DEVICE SLP STUDIO     |
|------------------------------------------------|-------------------------------------------------|
| 💬 Live Caregiver Yes/No Prompt (E-03 / API-07)| 🧠 Generate 8-Tile Therapy Board (M-02 / E-04)  |
| [Input: "Did you take your morning BP pill?" ] | Scenario: [Cardiology & Pharmacy Follow-Up    v]|
| [📨 Send to Patient YesNoOverlay]              | Patient Context: 148 tokens compacted (0B PII)  |
|   └─ Latest: "Are you dizzy?" -> ✅ NO (1.4s)  | [✨ Generate 8-Tile Board On-Device ($0.00)]    |
|                                                | [🌍 Ground with Google Maps + Hindi TTS (Cloud)]|
| 📜 Real-Time Patient Utterances (E-02)         | +---------------------+ +---------------------+ |
| • 10:14 AM [🟢 ON_DEVICE · 118ms · 😊 WARM]    | | 1. Morning BP Dose  | | 2. Drug Interaction | |
|   "Did I already take my morning BP tablet?"   | | "Did I take Telma?" | | "Is this safe with.."| |
|   (Marathi TTS Cached · 0B Raw PII)            | +---------------------+ +---------------------+ |
| • 10:11 AM [🔵 IN_CLOUD · Maps · 410ms]        | | 3. Refill Request   | | 4. Report Dizziness | |
|   "At Apollo Pharmacy Kothrud: prescription?"  | | "Need 30-day pack"  | | "Feeling lightheaded"| |
|                                                | +---------------------+ +---------------------+ |
| 📊 Gaze Typing & Lexicon Mastery (E-05)        | ... (Tiles 5–8) ...                             |
|   Speed: 46 WPM eq (+310% vs folder grid)      | [📲 Push Board to Android QuickChat (API-08)]   |
+------------------------------------------------+-------------------------------------------------+
```

### UI States (`SCR-04`)
- **Uninitialized Local Model State:** Shows prominent `"⚡ Activate On-Device AI Engine"` button (`US-09`); clicking calls `await model.initializeDeviceModel(onProgress)` and animates progress `0% → 100%`.
- **Hardware / Flag Fallback State (`R-03`):** If the browser is not Chrome 139+ or lacks 22 GB free disk space, displays a non-alarming informational pill: `"Chrome Local Prompt API Unavailable — Seamless Cloud Fallback Active (gemini-3.8-flash)"` and highlights the **Simulated Offline/Online Replay Toggle** so evaluators can inspect verified `ON_DEVICE` vs `IN_CLOUD` execution traces in 1 click.
- **Offline DevTools Mode:** When Chrome DevTools Network is set to `Offline`, a badge reads `"✈️ Offline Mode — Chrome Gemini Nano 4 + Firestore IndexedDB Cache Active"`; 8-tile board generation (`M-02`) continues working in `<1.2s` at `$0.00` cost, and queued Firestore writes (`E-03`, `E-04`) sync automatically upon reconnection.
- **Analytics Events Fired:** `hybrid_inference_completed` (`E-06`), `caregiver_prompt_dispatched` (`E-03`), `therapy_board_published` (`E-04`).

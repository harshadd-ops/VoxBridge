# Operational Runbook & Demo-Day Emergency Playbooks (`RUNBOOK.md`)
> Project: VoxBridge · Owner: On-Call SRE & Demo Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [OBSERVABILITY](./OBSERVABILITY.md) · [DEPLOYMENT](./DEPLOYMENT.md) · [SECURITY_ARCHITECTURE](../06-security-compliance/SECURITY_ARCHITECTURE.md)

## 1. Incident Severity Levels & Response SLAs

| Severity | Definition | Examples | Response SLA | Resolution / Mitigation SLA |
|---|---|---|---|---|
| **SEV-1 (Critical)** | Core AAC communication blocked, PII leak risk, or live hackathon judging outage | App Check `403` blocking all cloud calls while local model unavailable; security breach | **< 5 minutes** | **< 15 minutes** (Remote Config hot-swap / Hosting rollback) |
| **SEV-2 (High)** | Degraded hybrid mode or cross-device sync delay | Gemini Developer API Free Tier `429 RESOURCE_EXHAUSTED`; AICore thermal throttling | **< 15 minutes** | **< 30 minutes** (Auto-mitigated in `<100ms` by client fallback) |
| **SEV-3 (Medium)** | Non-critical feature degradation | Google Maps Grounding timeout; non-cached secondary Indic TTS voice delay | **< 2 hours** | **< 8 hours** |
| **SEV-4 (Low)** | Cosmetic UI or telemetry lag | Minor delay in `E-06 HybridTelemetryEvent` chart refresh | **< 24 hours** | Next scheduled release |

---

## 2. Top 10 Failure Playbooks (`RB-01` .. `RB-10`)

### `RB-01` — `403 PERMISSION_DENIED` from Firebase AI Logic (App Check Enforcement)
- **Symptom:** Cloud fallback or `M-04` calls fail with `403 PERMISSION_DENIED: Firebase AI Logic requires App Check`.
- **Root Cause:** Local dev instance lacks a registered App Check debug token, or custom domain is missing from reCAPTCHA Enterprise site key allowlist (`F-10`).
- **Immediate Fix:**
  1. For local Android debug builds (`src/debug/.../AppCheckInstaller.kt`): copy the `D/DebugAppCheckProvider: Enter this debug secret into the allow list` UUID from Logcat (`adb logcat | findstr DebugAppCheckProvider`) and register it in **Firebase Console -> App Check -> Apps -> Manage debug tokens**.
  2. For local Web dev: set `VITE_FIREBASE_APPCHECK_DEBUG_TOKEN` in `web/.env.local` (never commit!) and register the token in Firebase Console.
  3. Meanwhile, `M-01` (`ONLY_ON_DEVICE`), `M-02` (`ON_DEVICE` path), and offline `QuickChatManager` continue working with zero interruption.

### `RB-02` — Judge Laptop Lacks Chrome 139 Flags or 22 GB Free Disk Space
- **Symptom:** `window.LanguageModel` availability returns `"unavailable"` or `"after-download"` on an evaluator's laptop.
- **Automatic Mitigation (`F-08`):**
  1. `M-02` (`InferenceMode.PREFER_ON_DEVICE`) automatically falls back to `gemini-3.8-flash` (`IN_CLOUD`) without throwing an error.
  2. The Chrome Workbench renders the **"Local AI Readiness Wizard & Simulated Offline/Online Replay Bar"**, allowing the judge to inspect verified `ON_DEVICE` vs `IN_CLOUD` execution traces and test all 4 pre-loaded multimodal sample scenes (`Pharmacy Counter`, `Transit Station`, `Hospital Triage`, `Family Dinner`) in 1 click.

### `RB-03` — `initializeDeviceModel()` User-Gesture Rejection on Web
- **Symptom:** Browser console logs `NotAllowedError: Requires transient user activation`.
- **Automatic Mitigation:** `VoxBridge` never calls `initializeDeviceModel()` inside `useEffect` on page load. It is strictly bound to the **"Activate On-Device AI Engine"** (`onClick`) button and the first tile/board generation button click, rendering a live `0% -> 100%` progress indicator.

### `RB-04` — Android AICore `ErrorCode.BUSY` or `PER_APP_BATTERY_USE_QUOTA_EXCEEDED`
- **Symptom:** Rapid camera taps or thermal throttling cause AICore to reject an on-device request.
- **Automatic Mitigation:** `FirebaseHybridAIManager.kt` enforces a `1,500ms` token-bucket debounce on rear-camera `"Scene"` snaps, listens to `SensorHealthController.kt` (`PerformanceTier`), and automatically falls back to `gemini-3.5-flash-lite` / `gemini-3.8-flash` (when online) or deterministic `QuickChatManager` tiles (when offline).

### `RB-05` — Gemini Developer API Free Tier `429 RESOURCE_EXHAUSTED` (15 RPM Limit)
- **Symptom:** Burst cloud calls during simultaneous judging hit the 15 RPM Free Tier ceiling.
- **Automatic Mitigation:**
  1. 86% of calls already run on-device (`M-01`, `M-02`) consuming **0 cloud RPM**.
  2. Repeat TTS audio phrases are served from local file/IndexedDB cache (`0 cloud RPM`).
  3. If `429` occurs on `M-03`/`M-04`, exponential jitter backoff retries once after `2.0s` on `fallback_cloud_model` (`gemini-3.5-flash-lite`), and immediately voices the utterance via native Android `TextToSpeech` / Web `speechSynthesis` so the communicator never waits in silence.

### `RB-06` — Legacy Model Deprecation Cutover (Dec 1, 2026)
- **Symptom:** Any competitor app using legacy 2.5-generation Gemini strings breaks on Dec 1, 2026.
- **Mitigation:** `VoxBridge` has **zero** legacy 2.5-generation strings in its codebase (`F-10`) and resolves all cloud model IDs from **Firebase Remote Config**, allowing instant hot-swapping during the Dec 10–16 judging window without touching GitHub.

### `RB-07` — Rear-Camera `"Scene"` Capture Interrupts Front-Camera Eye Gaze
- **Symptom:** Switching from `LENS_FACING_FRONT` to `LENS_FACING_BACK` fails to restore front-camera eye tracking.
- **Mitigation:** `MainActivity` wraps the `"Scene"` capture in a `try / finally` camera lifecycle block with a `2,500ms` watchdog timer that unconditionally re-binds `LENS_FACING_FRONT` (`JavaCamera2View`) after capturing the single `<= 1024px` `Bitmap`.

### `RB-08` — Caregiver `YesNoOverlay` Blocked by Active Presenter Mode
- **Symptom:** Incoming `E-03 CaregiverPrompt` does not trigger `YesNoOverlay` when user is outside `"Text"` mode.
- **Mitigation:** `MainActivity.handleRemoteCaregiverPrompt(promptId, question)` runs on the main UI thread, bypasses the legacy mode guard in `onSentenceForPatient()`, opens `YesNoController` immediately, and writes the `YES`/`NO` answer back to `rooms/{roomCode}/caregiverPrompts/{promptId}` on `accept()`.

### `RB-09` — Total Wi-Fi / Cellular Blackout During Live Demo
- **Symptom:** Venue Wi-Fi or hotspot drops completely during demo recording or live pitch.
- **Mitigation:** Turn the blackout into the ** centerpiece of the demo**:
  1. Show `🟢 ON_DEVICE · Gemini Nano 4 · 118ms · $0.00 · 0B PII` generating 4 scene tiles in Airplane Mode.
  2. Queue utterances and `YesNoOverlay` responses in **Firestore Offline Persistence**.
  3. Play pre-cached `gemini-3.8-flash-tts` audio files from `AudioManager` local cache.

### `RB-10` — Windows Gradle Build Fails with `Unsupported class file major version 70` (JDK 26)
- **Symptom:** Running `.\gradlew.bat` directly in a fresh PowerShell session fails because system `PATH` points to JDK 26.0.1.
- **Immediate Fix:** Always prefix Gradle commands with:
```powershell
$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"
.\gradlew.bat :app:testDebugUnitTest --no-daemon
```

---

## 3. CERT-In 6-Hour Reporting & DPDP Act 2023 Breach Notification Procedure

1. **Detection & Containment (`T + 0 to T + 30 min`):** Isolate affected Firebase project credentials, rotate API keys, and set Remote Config `force_on_device_only = true` to halt all external cloud traffic.
2. **CERT-In Mandatory Reporting (`Within 6 Hours` per April 28, 2022 Directions):** Submit structured incident report (`incident@cert-in.org.in`) containing timestamps (NTP-synced), attack vector, affected collection paths (`rooms/{roomCode}`), and mitigation steps taken.
3. **Data Protection Board of India & User Notification (DPDP Act 2023 §8(6)):** Notify the Data Protection Board and display an in-app notice to affected session holders detailing the nature of the incident, confirmed absence of raw biometric/photo data in cloud storage (`0B PII egress` architecture), and 1-click session rotation/erasure controls.

---

## 4. Disaster Recovery Objectives (RPO / RTO)

| Component | Recovery Point Objective (RPO) | Recovery Time Objective (RTO) | Mechanism |
|---|---|---|---|
| **On-Device AAC Communication (`M-01`, `M-02`, Gaze, Yes/No)** | **0 seconds** (Local device storage) | **0 seconds** (Zero cloud dependency) | Runs locally on Android AICore + `SharedPreferences` + Firestore SQLite cache |
| **Chrome 139+ Web Workbench (`Firebase Hosting`)** | **0 seconds** (Git + Immutable Hosting history) | **`< 60 seconds`** | `firebase hosting:clone` to previous immutable release |
| **Cloud Firestore Sync State (`rooms/{roomCode}`)** | **`< 1 minute`** (PITR continuous window) | **`< 10 minutes`** | Firestore Point-in-Time Recovery + client offline queue replay |

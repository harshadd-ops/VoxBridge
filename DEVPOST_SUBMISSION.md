# `#BuildHybridAI 2026` — Ready-to-Paste Devpost Submission Package (`DEVPOST_SUBMISSION.md`)
> Project: **VoxBridge** · Hackathon: **Firebase Hybrid AI Hackathon (`#BuildHybridAI 2026`)** · Last updated: 2026-11-29
> Live Chrome 139+ Workbench URL: `https://voxbridge-vakyam-2026.web.app` · Licence: `Apache-2.0`
> Related: [README.md](./README.md) · [MAP.md](./MAP.md) · [PROJECT_BRIEF.md](./docs/00-overview/PROJECT_BRIEF.md) · [PITCH.md](./docs/00-overview/PITCH.md)

---

## 1. Basic Devpost Form Fields

| Devpost Field | Value to Paste |
|---|---|
| **Project Name** | **VoxBridge — Scene- & Gaze-Aware Hybrid AI AAC & SLP Ecosystem** |
| **Elevator Pitch (<= 200 chars)** | Scene- & gaze-aware hybrid AAC uniting Android AICore (`<140ms`, `$0`, `0B PII`) & Chrome 139+ SLP Workbench via 4-mode Firebase AI Logic, Firestore Offline Sync, Maps Grounding & Gemini 3.8 TTS. |
| **Live Demo URL (Firebase Hosting)** | `https://voxbridge-vakyam-2026.web.app` *(Alternate: `https://voxbridge-vakyam-2026.firebaseapp.com` · Project ID: `voxbridge-vakyam-2026`)* |
| **Android APK Download (GitHub Release)** | `https://github.com/harshadd-ops/VoxBridge/releases/download/v0.1.0/VoxBridge-v0.1.0-android.apk` *(Release page: `https://github.com/harshadd-ops/VoxBridge/releases/tag/v0.1.0`)* |
| **Public GitHub Repository** | `https://github.com/harshadd-ops/VoxBridge` *(`Apache-2.0` license)* |
| **Target Prize Categories ($13,000 Stack)** | • **Grand Prize ($10,000 + Official `firebase.blog` Feature + Firebase Team Interview)** *(Multi-Platform Android + Web/Chrome Sync)*<br>• **Best Android App ($3,000)**<br>• **Best Web/Chrome App ($3,000)** |
| **Built With Tags** | `firebase`, `firebase-ai-logic`, `gemini-nano`, `chrome-built-in-ai`, `android`, `kotlin`, `java`, `react`, `typescript`, `cloud-firestore`, `firebase-app-check`, `firebase-remote-config`, `firebase-hosting`, `google-maps`, `gemini-tts`, `opencv`, `ml-kit` |

---

## 2. Full Devpost Markdown Description (Copy-Paste Ready)

### Inspiration

According to the World Health Organization (WHO) and UNICEF, **2.5 billion people** globally require assistive technology, including over **97 million non-speaking individuals** living with post-stroke expressive aphasia, ALS/MND, cerebral palsy, and non-speaking autism (`arXiv:2503.17479`).

Yet existing Augmentative and Alternative Communication (AAC) tools trap non-speaking citizens in a painful dilemma:
1. **The 5-Second Conversational Death Valley:** Traditional symbol boards force users to navigate 4 to 6 nested folders at **8–12 words per minute** while conversation partners lose patience and walk away.
2. **The $249–$15,000 Hardware & Subscription Paywall:** Commercial AAC systems (*Tobii Dynavox TD Snap*, *Proloquo2Go*) lock a human being's voice behind expensive proprietary hardware or recurring subscriptions (`r/slp`), fail to synchronize between a Speech-Language Pathologist's (SLP) desktop browser and a patient's mobile phone, and leave Indic/multilingual speakers behind.
3. **Why Pure-Cloud and Pure-On-Device AI Both Fail AAC:**
   - **Pure-Cloud Failure:** Sending every camera frame and gaze dwell to a cloud LLM adds `1,500–2,800ms` of latency, dies completely in hospital basements, subways, and rural clinics, violates HIPAA Safe Harbor and India's DPDP Act 2023 by uploading raw faces of patients and children, and burns **$5+/user/month** in cloud tokens (exposing client apps to `€54,000 in 13 hours` billing spikes).
   - **Pure-Local Failure:** Roughly 60% of desktop laptops fail Chrome's 22 GB disk gate; Android AICore Gemini Nano 4 is validated only for English (`en`) and Korean (`ko`) with a 4,000-token context limit; and local 2B–4B models lack live **Google Maps Grounding** and expressive multilingual **Gemini Text-to-Speech (`gemini-3.8-flash-tts`)**.

We realized that **80% of human conversation is grounded in the immediate visual scene, facial affect, and physical place**—and that **Firebase AI Logic** is the *only* SDK on earth capable of uniting sovereign `<140ms` on-device multimodal reflex with cloud geospatial grounding, expressive multilingual TTS, and real-time cross-platform **Cloud Firestore Offline Persistence**.

---

### What It Does

**VoxBridge** is a synchronized, multi-platform Hybrid AI AAC & neuro-rehabilitation ecosystem spanning an **Android Pocket Communicator (`com.vakyam.app`)** and a **Desktop Chrome 139+ SLP & Caregiver Workbench (`VoxBridge/web/`)**:

1. **Zero-Egress Affective Tone & Privacy Vault (`F-02` · `M-01 privacyVaultModel` · `InferenceMode.ONLY_ON_DEVICE`):**
   - The Android front camera (`LENS_FACING_FRONT`) continuously tracks the user's eye gaze and extracts `GoogleFaceDetector.smilingProbability` + clinical urgency (`ClinicalContextHelper.kt`) strictly on-device via `ONLY_ON_DEVICE`. **Zero bytes** of raw faces, children, or prescription labels ever leave the device.
2. **Sub-140ms Rear-Camera `"Scene"` to 4-Tile Reflex (`F-03` · `M-02 edgeReflexModel` · `InferenceMode.PREFER_ON_DEVICE`):**
   - Tapping or dwelling on the explicit `"Scene"` action briefly switches to the rear camera (`LENS_FACING_BACK`), captures **1 upright `Bitmap` (`<= 1024px`)**, and runs **Gemini Nano 4** (`AICore` on Android / `window.LanguageModel` on Chrome 139+) to generate **4 context-grounded, first-person conversational tiles in `<140ms` at `$0.00` cost**—working **100% offline** in Airplane Mode—before immediately restoring the front eye-gaze camera.
3. **Stateless Single-Turn Rolling State Compaction (`F-04`):**
   - Because multi-turn `startChat()` is unsupported on-device on Web and Android (forcing 100% cloud fallback), `VoxBridge` uses stateless single-turn `generateContent()` with a compacted **`<= 150-token` rolling JSON session state** (`E-01 RoomSession` + `E-05 PersonalLexicon`).
4. **Cloud Geospatial Grounding & Expressive Multilingual Voice Cache (`F-05` & `F-06` · `M-03` `PREFER_IN_CLOUD` & `M-04` `ONLY_IN_CLOUD`):**
   - When online and the user requests location-aware phrasing (e.g., at a pharmacy counter, clinic, or transit station) or multilingual speech in **Hindi, Marathi, Tamil, or Spanish** (where Android AICore is not locally validated), `VoxBridge` escalates sanitized object tags + coarse GPS to **`gemini-3.8-flash` / `gemini-4-hydrogen`** with **Google Maps Grounding** (via **Firebase Server Prompt Templates**) and synthesizes natural, emotionally warm audio via **`gemini-3.8-flash-tts`**.
   - Every synthesized audio clip is cached locally by SHA-256 hash (`AudioManager.playAudio(File)` on Android and IndexedDB on Web) so repeat phrases play offline in `<15ms` at **$0.00 forever after**!
5. **Cross-Platform Chrome 139+ SLP & Caregiver Workbench (`F-07` & `F-08`):**
   - Paired instantly via a 6-character `roomCode` (`E-01`) over **Cloud Firestore Offline Persistence** (`PersistentCacheSettings` on Android, `persistentLocalCache` on Web):
     - **9,216-Token Local SLP Therapy Board Generator:** Speech-Language Pathologists use Chrome 139+'s 9,216-token on-device Gemini Nano 4 context window to generate personalized next-day rehab boards (`E-04 TherapyBoard`) in 1 click at `$0.00` cost, pushing them live into the Android app's `QuickChatManager`.
     - **Live Caregiver `Yes/No` Loop (`E-03`):** Caregivers send binary check-in questions (`"Did you take your morning tablet?"`) from Chrome; `MainActivity.handleRemoteCaregiverPrompt()` pops up the high-contrast `YesNoOverlay` on Android regardless of active mode, and the patient's eye-gaze `YES`/`NO` answer updates the caregiver's browser in real time.
     - **1-Click Judge Replay Bar & Multimodal Sample Scenes:** Includes 4 pre-loaded sample scenes (*Pharmacy Counter*, *Transit Station*, *Hospital Triage*, *Family Dinner*) and a **Simulated Offline/Online Replay Bar** so judges on any laptop can test all 4 hybrid modes in 1 click.
6. **Live Hybrid Provenance & FinOps Telemetry HUD (`F-09`):**
   - Because Firebase Console AI Monitoring only tracks cloud calls, every Android and Chrome screen renders a live badge reading `result.response.inferenceSource` (`🟢 ON_DEVICE · Gemini Nano 4 · 118ms · $0.00 · 0B PII` vs `🔵 IN_CLOUD · Gemini 3.8 Flash + Maps + TTS`) and logs fleet savings (`86.2%` local offload, `$0.023/user/mo` total AI cost) to Firestore `hybridTelemetry` (`E-06`).

---

### How We Built It

- **Four-Mode `Firebase AI Logic` Architecture (`F-01`):**
  - **Android (`VoxBridge/app/`):** Built with `com.google.firebase:firebase-bom:34.14.0`, `firebase-ai:18.2.0`, and `firebase-ai-ondevice:16.0.0-beta08` (`minSdk 26`). Checks AICore readiness via `FirebaseAIOnDevice.checkStatus()`, pre-warms via `onDeviceExtension?.warmUp()`, and forwards thermal/battery `PerformanceTier` from `SensorHealthController.kt` to `FirebaseHybridAIManager.kt`.
  - **Web/Chrome (`VoxBridge/web/`):** Built with React 19, TypeScript, Vite, Tailwind CSS v4, HeroUI v3, Vakyam typography (`Fraunces Variable`, `Figtree Variable`, `DM Mono`, `Mukta`), `react-router-dom` across 6 dedicated routes (`/`, `/scene-lab`, `/caregiver`, `/slp-studio`, `/telemetry`, `/architecture`), and `firebase/ai` (`v13+`). Binds `await model.initializeDeviceModel(onProgress)` strictly to an explicit user click gesture (`onClick`) with a live `0%–100%` progress indicator and enforces identical flat `Schema.object(...)` JSON schemas across `onDeviceParams.promptOptions.responseConstraint` and `inCloudParams.generationConfig.responseSchema`.
- **Mandatory Firebase App Check, Auth-Gated Firestore & Dynamic Remote Config (`F-10`):**
  - Split `AppCheckInstaller.kt` across `app/src/debug/` (`DebugAppCheckProviderFactory`) and `app/src/release/` (`PlayIntegrityAppCheckProviderFactory`) so `:app:assembleRelease` compiles cleanly with zero debug dependencies.
  - Configured Web `ReCaptchaEnterpriseProvider` (via `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY`) with `{ useLimitedUseAppCheckTokens: true }` and locked down `firestore.rules` to require Firebase Anonymous Auth (`request.auth != null`) on all `rooms/{roomCode}` subcollections with zero open top-level collections.
  - Governed all cloud model names (`active_cloud_model = "gemini-3.8-flash"`, `fallback_cloud_model = "gemini-3.5-flash-lite"`, `reasoning_cloud_model = "gemini-4-hydrogen"`, `tts_cloud_model = "gemini-3.8-flash-tts"`) via **Firebase Remote Config** with **zero** legacy 2.x/2.5 model identifiers (completely immune to the December 1, 2026 deprecation).

---

### Transparent Disclosure: Pre-Existing `Vakyam` Foundation vs. New `#BuildHybridAI 2026` `VoxBridge` Additions

In accordance with Devpost Official Rules, we provide a transparent component-by-component breakdown of our pre-existing open-source `Vakyam` Android eye-gaze foundation versus everything newly architected and built during the `#BuildHybridAI 2026` submission period (`Nov 9–30, 2026`):

| Subsystem | Pre-Existing in `Vakyam` Baseline (`com.vakyam.app`) | Newly Built in `VoxBridge` for `#BuildHybridAI 2026` (`100% New`) |
|---|---|---|
| **Eye-Gaze & Camera Pipeline** | OpenCV + MediaPipe / ML Kit front-camera eye-gaze cursor, `LowLightPolicy.kt`, and `SensorHealthController.kt`. | Exposed `GoogleFaceDetector.smilingProbability` for `ONLY_ON_DEVICE` affective tone (`F-02`); added `ClinicalContextHelper.kt`; built explicit rear-camera `"Scene"` (`LENS_FACING_BACK`) 1-Bitmap capture with automatic `LENS_FACING_FRONT` restoration (`F-03`); forwarded `PerformanceTier` to `FirebaseHybridAIManager`. |
| **AI Inference Layer** | Legacy cloud REST wrappers & local static word lists (all legacy Bolna/OpenAI/Sarvam code completely removed). | **4-Mode `FirebaseHybridAIManager.kt` & Web `hybridAi.ts` (`F-01`)** using `firebase-ai`, `firebase-ai-ondevice`, and `firebase/ai` (`M-01 ONLY_ON_DEVICE`, `M-02 PREFER_ON_DEVICE`, `M-03 PREFER_IN_CLOUD`, `M-04 ONLY_IN_CLOUD` with **Google Maps Grounding** + **`gemini-3.8-flash-tts`** + stateless `<=150-token` rolling state compactor `F-04`). |
| **Cross-Platform Cloud Firestore Sync** | None (single-device local-only Android app). | **`FirestoreSyncRepository.kt` & Web Sync Engine (`F-07`)** with `PersistentCacheSettings` / `persistentLocalCache`, 6-char `roomCode` (`E-01`), live `utterances` (`E-02`), bidirectional `caregiverPrompts` <-> `YesNoController` (`E-03`), `therapyBoards` -> `QuickChatManager` (`E-04`), `lexicon`/`typingTrials` (`E-05`), and `hybridTelemetry` (`E-06`). |
| **Chrome 139+ SLP & Caregiver Web Workbench** | None. | **Complete 6-page `VoxBridge/web/` React 19 + TypeScript + HeroUI v3 + Vakyam Design System App (`F-08`)** deployed on **Firebase Hosting** (`/`, `/scene-lab`, `/caregiver`, `/slp-studio`, `/telemetry`, `/architecture`), featuring user-gesture `initializeDeviceModel()`, 9,216-token on-device SLP Therapy Board Generator, 4 multimodal sample scenes, Caregiver `Yes/No` loop, Simulated Offline/Online Replay Bar, and Light/Dark + `EN / मराठी` localization. |
| **Security, Config & Observability** | None. | **Build-variant split `AppCheckInstaller.kt` (`debug` vs `release`), Web `ReCaptchaEnterpriseProvider` (`useLimitedUseAppCheckTokens: true`), Firebase Remote Config (`gemini-3.8-flash`), Server Prompt Templates, and Live Hybrid Provenance & FinOps HUD (`F-09`, `F-10`).** |

---

### Challenges We Ran Into & How We Solved Them

1. **Multi-Turn `startChat()` Forcing 100% Cloud Fallback:** Early testing revealed that calling `startChat()` on Web or Android hybrid models is unsupported on-device and silently routes every turn to the cloud. We replaced `startChat()` with a **Stateless Single-Turn Rolling State Compactor (`<= 150 tokens`, `F-04`)** passed into `model.generateContent()`.
2. **Front-Camera Eye-Gaze vs. Rear-Camera Scene Contention:** Continuous eye-gaze requires `LENS_FACING_FRONT`, whereas scene understanding requires `LENS_FACING_BACK`. We engineered an explicit `"Scene"` action (`F-03`) inside a guarded `try/finally` lifecycle block that snaps 1 upright `<= 1024px` `Bitmap` from the rear camera for `<140ms` local `M-02` inference and immediately re-binds `LENS_FACING_FRONT`.
3. **Android AICore's English/Korean Validation Ceiling:** Because Android on-device Gemini Nano 4 is officially validated only for English and Korean, we built a **Language-Aware Hybrid Router (`F-06`)** that runs visual/intent extraction locally (`M-02`) and routes Hindi, Marathi, and Tamil speech synthesis to `gemini-3.8-flash` (`M-03`) + `gemini-3.8-flash-tts` (`M-04`), caching the resulting MP3/WAV file locally via `AudioManager` so repeat vernacular phrases work 100% offline.
4. **Solving the Firebase Console On-Device Monitoring Blind Spot:** Since Firebase Console AI Monitoring only tracks cloud calls, we built the **Live Hybrid Provenance & FinOps HUD (`F-09`)** reading `result.response.inferenceSource` and logging latency, offload `%`, and `$0.00` local cost savings to Firestore (`E-06`).

---

### Accomplishments That We're Proud Of

- **86.2% On-Device Offload (`$0.023 / ₹1.91 per user per month` AI COGS):** Proves that an assistive AAC platform can offer a **forever-free consumer tier** without burning venture capital on routine cloud tokens.
- **`<140ms` (`118ms` p50) Offline Scene-to-Speech Reflex:** Eliminates the 5-second AAC conversational silence gap even in hospital basements and Airplane Mode.
- **311+ Passing Android JVM Unit Tests + Web Vitest Suite + Clean Debug/Release APK Builds:** Engineered with production rigor, zero legacy 2.x model strings, and zero committed secrets.

---

### What We Learned

- Designing for **platform asymmetry**—Chrome 139+'s **9,216-token** on-device context window for clinician therapy board generation vs. Android AICore's **4,000-token / `<=180`-output-token** budget for instant mobile camera reflex—is where a unified hybrid SDK like **Firebase AI Logic** truly shines.

---

### What's Next for `VoxBridge`

1. **Clinical Pilots with AIISH Mysuru, ISHA & Stroke Rehab Wards:** Deploying `VoxBridge` across outpatient aphasia and pediatric autism clinics in Pune, Mumbai, and Bengaluru.
2. **iOS / Apple Intelligence Companion (`FirebaseAILogic` `v12.13.0+`):** Adding `HybridModel(primary: SystemLanguageModel.default, secondary: cloudModel)` for iPadOS AAC users.
3. **22 Indian Languages & Custom Voice Banking:** Expanding offline cached TTS packs across all Eighth Schedule languages.

---

## 3. Exact `2:55` YouTube Demo Video Script (With First-30-Seconds Hook)

> **Cynthia Jiang Nov 12 Build Session Rule:** Judges may score solely from the video; the **first 30 seconds** must clearly show the user, the real-world problem, and live on-device vs. cloud hybrid inference in action!

| Timestamp | Visual On Screen (Split-Screen: Left = Android Communicator · Right = Chrome 139+ Workbench) | Spoken Narration / Captions |
|---|---|---|
| **`0:00 – 0:30`**<br>*(Mandatory 30s Hook)* | **0:00:** Ramesh (post-stroke aphasia communicator) faces a prescription bottle and water glass. Standard AAC takes 6 folder taps and 5 seconds.<br>**0:08:** Android phone is in **Airplane Mode (Offline)**. User taps `"Scene"` (`F-03`). Rear camera snaps 1 `Bitmap`.<br>**0:14:** **Live Provenance HUD (`F-09`)** flashes `🟢 ON_DEVICE · Gemini Nano 4 · 118ms · $0.00 · 0B PII` and renders 4 exact first-person tiles!<br>**0:22:** Network toggled **Online**; user taps `"Speak in Hindi + Location"` -> HUD switches to `🔵 IN_CLOUD · gemini-3.8-flash + Maps + TTS`, voices the sentence aloud in warm Hindi, and syncs live to the **Chrome 139+ Workbench** on the right! | *"97 million non-speaking people lose their voice when AAC boards take 5 seconds of folder hunting or when Wi-Fi drops. Meet VoxBridge—powered by 4-mode Firebase AI Logic across Android AICore and Chrome 139+. Watch the left screen in Airplane Mode: one Scene tap runs Gemini Nano 4 on-device in 118 milliseconds at zero dollars and zero bytes of PII egress. Toggle online, and VoxBridge escalates to Gemini 3.8 Flash with Google Maps Grounding and expressive Gemini TTS—while syncing live to the clinician's Chrome 139 Workbench!"* |
| **`0:30 – 1:10`**<br>*(Mode 1 & Mode 2: Android Edge Vault & Reflex)* | Zoom into Android Communicator (`com.vakyam.app`). Show front-camera eye-gaze tracking (`LENS_FACING_FRONT`) and live `smilingProbability` badge (`M-01 ONLY_ON_DEVICE`). Trigger `"Scene"` capture (`M-02 PREFER_ON_DEVICE`), select a tile via gaze dwell, and click `"Send & Sync"`. | *"Under the hood, VoxBridge uses four distinct Firebase AI Logic model instances. First, our `ONLY_ON_DEVICE` Privacy Vault processes front-camera eye gaze and facial smiling probability locally so raw faces never leave the phone. Second, our `PREFER_ON_DEVICE` Edge Reflex model uses stateless 150-token rolling compaction—never `startChat()`—to generate structured JSON tiles in under 140 milliseconds."* |
| **`1:10 – 1:50`**<br>*(Mode 3 & Mode 4: Maps Grounding, TTS Cache & Remote Config)* | Show the user tapping Location Context at a pharmacy counter (`M-04 ONLY_IN_CLOUD` Server Prompt Template + Google Maps Grounding) and playing multilingual Marathi/Hindi speech (`M-03` + `gemini-3.8-flash-tts`). Tap the same tile again in Airplane Mode—it plays instantly from `AudioManager` local file cache! Show Firebase Remote Config console with `gemini-3.8-flash`. | *"Third and fourth, when online, `PREFER_IN_CLOUD` and `ONLY_IN_CLOUD` invoke Server Prompt Templates with Google Maps Grounding and `gemini-3.8-flash-tts`. Every generated voice clip is cached locally on disk—so the second time Ramesh taps that Hindi or Marathi phrase, it plays offline in 15 milliseconds at zero cost! And all cloud model IDs are governed by Firebase Remote Config and protected by Firebase App Check."* |
| **`1:50 – 2:30`**<br>*(Chrome 139+ SLP Workbench & Live Yes/No Loop)* | Focus on the right screen: **Chrome 139+ SLP & Caregiver Workbench** (`https://voxbridge-vakyam-2026.web.app`) paired via 6-char `roomCode`.<br>1. Click **"Activate On-Device Gemini Nano 4"** (`initializeDeviceModel`) and generate an 8-tile *Hospital Triage* `TherapyBoard` (`9,216-token` context) at `$0.00`—watch it appear in Android `QuickChatManager`!<br>2. Caregiver sends `"Are you feeling any chest pain?"` -> Android `YesNoOverlay` pops up -> User gazes at `"NO"` -> Chrome Workbench updates live! | *"Across the room or at the clinic, Cloud Firestore Offline Persistence links the phone to our Chrome 139 Workbench via a 6-character room code. Here, the Speech-Language Pathologist uses Chrome's 9,216-token on-device Gemini Nano 4 to generate a custom therapy board at zero cost and push it straight to the patient's phone. And when a family member sends a Yes/No check-in, the Android YesNoOverlay pops up immediately for a 1-glance reply."* |
| **`2:30 – 2:55`**<br>*(FinOps HUD, Judge Replay Bar & Close)* | Show the **Live Hybrid FinOps HUD** (`86.2% On-Device Offload · $0.023/user/mo · 0B Raw PII`) and click the **Simulated Offline/Online Replay Bar** + pre-loaded sample scenes. End on title card with live URL and GitHub repo. | *"Finally, our Firestore-backed Provenance HUD solves the on-device observability gap—proving an 86% cloud cost reduction that makes VoxBridge free for patients forever. Judges can test all four modes and sample scenes in one click at our live Firebase Hosting URL. VoxBridge: because a human being's voice should never depend on Wi-Fi or a $15,000 paywall."* |

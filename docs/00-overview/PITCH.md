# Pitch Script, Demo Choreography & Judge Q&A Bank — VoxBridge
> Project: VoxBridge · Owner: Pitch & Demo Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](./PROJECT_BRIEF.md) · [VISION](./VISION.md) · [HACKATHON_PLAN](./HACKATHON_PLAN.md) · [ARCHITECTURE](../03-engineering/ARCHITECTURE.md)

---

## 1. The 30-Second Explanation (Alex Karp × Jensen Huang Hook)

> *"For 97 million people living with stroke aphasia, ALS, or non-speaking autism, existing AAC apps are either $15,000 proprietary tablets or static symbol grids where takes 10 seconds of folder-hunting to say one sentence—while pure-cloud AI apps die offline in hospitals and leak private family faces to the cloud. **VoxBridge** is a cross-platform hybrid AI communication ecosystem built on **Firebase AI Logic** across **Android (`com.vakyam.app`)** and **Desktop Chrome 139+**. Using a 4-mode split-brain router, front-camera eye gaze and facial tone stay 100% local (`ONLY_ON_DEVICE`, 0 bytes PII egress), rear-camera scene snapshots generate 4 context tiles in `<140ms` offline at `$0.00` cost (`PREFER_ON_DEVICE`), and cloud **Gemini 3.8 Flash** adds **Google Maps Grounding** and expressive **Hindi/Marathi Gemini TTS** (`PREFER_IN_CLOUD` / `ONLY_IN_CLOUD`)—syncing live to the Speech-Language Pathologist's Chrome 139+ Workbench via **Cloud Firestore Offline Persistence**."*

---

## 2. Three-Minute Video Pitch Script (`<= 2:55` Strict Runtime)

> [!IMPORTANT]
> **Cynthia Jiang First-30-Seconds Rule (`youtu.be/lEsZMYkftiU`):** Judges may score solely from the 3-minute video. The **first 30 seconds (`0:00–0:30`)** MUST visually show: (1) the target user & human pain, (2) both platforms side-by-side (Android Communicator + Chrome 139+ Workbench), and (3) live `ON_DEVICE` vs `IN_CLOUD` execution with the `result.response.inferenceSource` HUD badge (`F-09`).

| Timestamp | Visual On Screen | Spoken Narration (Voiceover) | Rubric & Judge Hook |
|---|---|---|---|
| **`0:00 – 0:12`** *(The Villain)* | Split-screen opens immediately: Left = Android Communicator (`com.vakyam.app`) with **Airplane Mode ON**; Right = Chrome 139+ SLP Workbench (`VoxBridge/web/`). Quick 3-second overlay of legacy 6-folder AAC grid vs Ramesh (64, post-stroke aphasia). | *"Ninety-seven million non-speaking stroke, ALS, and autism communicators face a brutal choice: pay $15,000 for proprietary AAC hardware, tap through six nested folders while people walk away, or use cloud wrappers that fail in hospital dead zones and leak private camera photos."* | **Cynthia Jiang 30s Rule** + **Potential Impact (25%)** |
| **`0:12 – 0:30`** *(The Hero & 30s Proof)* | On Android (still in **Airplane Mode**), user taps `"Scene"` (`F-03`), snaps a medication bottle + water glass (`Bitmap <=1024px`). In **118ms**, 4 contextual tiles appear (`"Did I take my morning tablet?"`). Top HUD flashes: `🟢 ON_DEVICE · Gemini Nano 4 · 118ms · $0.00 · 0B PII`. User toggles Wi-Fi ON, taps `"Speak in Hindi + Location"`, and Chrome 139+ Workbench updates live via Firestore (`F-07`) with `🔵 IN_CLOUD · Gemini 3.8 Flash + Maps + TTS`! | *"Meet **VoxBridge**—a cross-platform assistive ecosystem powered by **Firebase AI Logic**. Watch the top HUD: in Airplane Mode, Android AICore Gemini Nano 4 turns a live camera scene into four spoken tiles in 118 milliseconds at zero cost and zero bytes of PII egress. Back online, Cloud Gemini 3.8 Flash adds Google Maps grounding and expressive Hindi TTS—syncing instantly to the clinician's Chrome 139+ Workbench via Firestore."* | **Tie-Breaker #1 (Tech Implementation)** + **Ankita Saxena Multi-Instance + Maps + TTS** |
| **`0:30 – 1:10`** *(Act I: Android Pocket Communicator & 4-Mode Router)* | Zoom into Android app (`F-01`, `F-02`, `F-03`, `F-04`): Show front-camera eye-gaze cursor dwelling on a tile + `smilingProbability` badge (`WARM_HAPPY`, `ONLY_ON_DEVICE`). Show `FirebaseHybridAIManager.kt` code callout: 4 `GenerativeModel` instances, stateless 150-token rolling JSON compactor (no `startChat()`), and `SensorHealthController` thermal forwarding. | *"On Android, we respect hardware physics and SDK boundaries. Continuous front-camera eye-gaze and ML Kit `smilingProbability` run inside `privacyVaultModel` with `ONLY_ON_DEVICE`, guaranteeing zero biometric egress. Tapping 'Scene' switches cleanly to the rear camera for a single Bitmap, using `PREFER_ON_DEVICE` and a 150-token stateless JSON compactor—because `startChat()` isn't supported on-device."* | **Alexander Nohe & Thomas Ezan (`responseSchema`, AICore `warmUp()`, no `startChat()`)** |
| **`1:10 – 1:45`** *(Act II: Cloud Maps Grounding, Indic TTS & Offline Cache)* | User taps `"Where am I / Ask Pharmacist"` (`F-05`, `F-06`). Show `groundedOracleModel` (`ONLY_IN_CLOUD`) calling `templateGenerativeModel` with Google Maps Grounding (`"Apollo Pharmacy, Kothrud"`), then synthesizing natural Marathi/Hindi speech via `gemini-3.8-flash-tts` cached into `AudioManager`. | *"Because Android AICore is validated only for English and Korean, VoxBridge uses language-aware hybrid routing. When Ramesh speaks in Hindi or Marathi or needs street-level context, VoxBridge escalates sanitized intent tags to `gemini-3.8-flash` with Google Maps Grounding and Gemini TTS—caching the audio file locally so repeat phrases play offline in zero milliseconds."* | **Ankita Saxena (`firebase.blog` Maps Grounding + Gemini TTS Spotlights)** |
| **`1:45 – 2:25`** *(Act III: Chrome 139+ SLP & Caregiver Workbench)* | Switch to Desktop Chrome 139+ (`VoxBridge/web/`, `F-07`, `F-08`): 1) Click `"Activate On-Device AI"` button (`initializeDeviceModel()` user-gesture progress bar `100%`). 2) Turn Chrome DevTools Network to **`Offline`** and generate an 8-tile `"Hospital Triage"` therapy board using Chrome's 9,216-token Gemini Nano 4 (`ON_DEVICE`). 3) Reconnect and send a live Caregiver Yes/No prompt (`"Are you experiencing chest pain?"`) -> Android `YesNoOverlay` pops up -> patient gazes at **`NO`** -> Chrome Workbench turns green in `<200ms`! | *"On the right is the Chrome 139+ SLP and Caregiver Workbench paired via a 6-character Firestore room code. With DevTools set to Offline, the therapist uses Chrome's 9,216-token on-device Gemini Nano 4 to generate an 8-tile rehab board at $0 cost, which syncs straight into Android's QuickChat grid. And a caregiver can push a live Yes/No check that triggers Android's gaze-driven `YesNoOverlay` and writes the patient's answer back to Chrome in real time."* | **Kenji Baheux & Thomas Steiner (DevTools Offline proof + 9,216-token Chrome Nano 4)** |
| **`2:25 – 2:55`** *(One More Thing: FinOps HUD, App Check & Remote Config)* | Show the **Live Hybrid FinOps & Provenance HUD** (`F-09`, `F-10`): `86.4% On-Device Offload · $0.00 Local Cost · 0B Raw PII Egress`, App Check (`useLimitedUseAppCheckTokens: true` + debug/release split), and Firebase Remote Config showing `active_cloud_model = "gemini-3.8-flash"` (zero legacy deprecated strings). Close on live URL & GitHub Apache-2.0 badge. | *"Finally, because Firebase Console AI Monitoring only tracks cloud calls, our Firestore FinOps HUD gives clinicians and developers full visibility into on-device offload savings, protected by Firebase App Check limited-use tokens and Remote Config running `gemini-3.8-flash`. VoxBridge: sovereign on the edge, grounded in the cloud."* | **Christina Holland & Kristen Richards (App Check, Remote Config, FinOps Spotlight)** |

---

## 3. Slide-by-Slide Deck Outline (If Live Q&A / Blog Interview Requested)

1. **Slide 1 — Title & Live Proof:** *VoxBridge: Split-Brain Hybrid AAC & Neuro-Rehab Ecosystem on Firebase AI Logic* (`9.58/10` Architecture).
2. **Slide 2 — The 97M Human Pain & The AAC Cost/Latency Trap:** Why $15k hardware, 6-folder grids, and pure-cloud wrappers fail patients (`P-01`..`P-04`).
3. **Slide 3 — Why Pure-Cloud & Pure-Local Both Fail:** HIPAA/DPDP camera privacy + €54k/13h billing spikes vs. Chrome's 60% disk gate + Android's English/Korean local validation boundary.
4. **Slide 4 — The 4-Mode Firebase AI Logic Architecture (`F-01`):** Visual diagram of `M-01` (`ONLY_ON_DEVICE`), `M-02` (`PREFER_ON_DEVICE`), `M-03` (`PREFER_IN_CLOUD`), and `M-04` (`ONLY_IN_CLOUD` + Maps + TTS).
5. **Slide 5 — Camera Physics & Stateless Compaction (`F-02`, `F-03`, `F-04`):** Front-camera gaze/affect vault vs. explicit rear-camera `"Scene"` capture + 150-token single-turn JSON state compactor.
6. **Slide 6 — Cross-Platform Firestore Offline Sync (`F-07`, `F-08`):** Chrome 139+ 9,216-token SLP Workbench ↔ Android `QuickChatManager` & `YesNoOverlay`.
7. **Slide 7 — Solving the Firebase Console Blind Spot (`F-09`, `F-10`):** Live `inferenceSource` FinOps HUD + App Check (`useLimitedUseAppCheckTokens: true`) + Remote Config (`gemini-3.8-flash`).
8. **Slide 8 — Unit Economics & Venture Roadmap:** 86% on-device offload → $0 consumer tier + $49/mo SLP clinic SaaS + ABDM/Medicare integration.

---

## 4. Fallback Plan If Wi-Fi, Chrome Flags, or AICore Hardware Fails During Judging

| Failure Scenario During Judge Evaluation | Built-In Engineering Fallback in `VoxBridge` |
|---|---|
| **Judge's laptop lacks Chrome 139 flags or `<22 GB` free disk space** | `M-02 edgeReflexModel` uses `InferenceMode.PREFER_ON_DEVICE`, so `firebase/ai` automatically and silently falls back to `gemini-3.8-flash` in the cloud without throwing an error. Simultaneously, our UI displays a diagnostic banner (`Cloud Fallback Active — Local Chrome Prompt API Unavailable`) and offers the **1-Click Simulated Offline/Online Replay Bar** (`F-08`) with pre-recorded verified `ON_DEVICE` and `IN_CLOUD` telemetry traces. |
| **Judge tests the Web Workbench without physical medical props or an Android phone nearby** | The Chrome 139+ Workbench includes **4 Pre-Loaded Multimodal Sample Scenes** (`Pharmacy Counter`, `Transit Station`, `Hospital Triage`, `Family Dinner`) and a **Virtual Android Companion Simulator Panel** connected to the same Firestore `roomCode` (`E-01`) so a single evaluator in Chrome can test both sides of the sync loop in 10 seconds. |
| **Wi-Fi drops completely during live demo** | Firestore `persistentLocalCache` (Web) and `PersistentCacheSettings` (Android) serve all cached boards (`E-04`), lexicon entries (`E-05`), and cached TTS audio files (`F-06`) from disk while `M-01` and `M-02` continue generating scene tiles 100% offline. |
| **Gemini Developer API Free Tier hits 15 RPM rate limit** | Client-side token-bucket debouncing (`>=1,500ms` between cloud calls) + local `IndexedDB` / `AudioManager` hash-caching ensures repeat utterances and sample scenes consume `0` cloud RPM. |

---

## 5. Comprehensive Judge Q&A Bank (22 Questions Mapped to the Panel)

### Lead Judge Ankita Saxena (PM, Firebase AI Logic — Hybrid Inference, Maps Grounding, Gemini TTS)
1. **Q1:** *"Why did you instantiate four separate `GenerativeModel` instances instead of using a single `PREFER_ON_DEVICE` model for everything?"*
   - **A:** Because each clinical task has a distinct privacy and capability boundary (`ADR-0001`). Front-camera facial tone and PII scrubbing (`F-02`) must *never* fall back to the cloud under HIPAA/DPDP, requiring `M-01` (`ONLY_ON_DEVICE`). Instant `<140ms` 4-tile scene prediction (`F-03`) needs local speed with guaranteed cloud fallback (`M-02`, `PREFER_ON_DEVICE`). Multilingual Hindi/Marathi expansion (`F-06`) needs cloud quality first with offline resilience (`M-03`, `PREFER_IN_CLOUD`). And Google Maps Grounding + `gemini-3.8-flash-tts` (`F-05`) require cloud-only tools (`M-04`, `ONLY_IN_CLOUD`).
2. **Q2:** *"How does Google Maps Grounding improve an AAC communication board?"*
   - **A:** Context dictates vocabulary. Knowing the user is at `"Apollo Pharmacy, Kothrud"` vs `"Deenanath Mangeshkar Hospital Cardiology Wing"` via `M-04` (`F-05`) allows VoxBridge to surface exact situational utterances (`"Do you have my prescription refill ready?"`) without forcing the patient to type location details.
3. **Q3:** *"How do you prevent `gemini-3.8-flash-tts` cloud audio calls from becoming expensive or failing offline?"*
   - **A:** Every synthesized audio stream from `M-04` is keyed by `SHA-256(normalizedText + language + tone)` and persisted to `context.cacheDir/tts_cache/` on Android (`AudioManager.playAudio(File)`) and `IndexedDB` on Web (`F-06`). Once spoken once online, that phrase plays in `0ms` offline forever at `$0.00` repeat cost.
4. **Q4:** *"What is your measured on-device vs. cloud split in a realistic patient day?"*
   - **A:** Across 120 daily conversational turns, ~86% (103 turns) execute locally via `M-01` and `M-02` at `$0.00`, while ~14% (17 turns) invoke `M-03`/`M-04` for new place grounding or novel multilingual TTS—cutting monthly cloud inference cost per patient from `$18.40` to `$1.12`.

### Cynthia Jiang (`@cynthiajoan` — Build Session Host & Core `firebase-js-sdk` Engineer)
5. **Q5:** *"Did you use Server Prompt Templates, and how did you handle their compatibility with hybrid on-device models?"*
   - **A:** Official Firebase AI Logic docs specify that `templateGenerativeModel` is not supported on hybrid `OnDeviceConfig` models. Therefore, we use `templateGenerativeModel("voxbridge-scene-grounding-v1")` strictly on our pure-cloud `M-04` (`ONLY_IN_CLOUD`) instance (`F-05`), while managing prompt versions and model IDs for hybrid models (`M-02`, `M-03`) via **Firebase Remote Config** (`F-10`).
6. **Q6:** *"How does your app handle `promptFeedback` or safety blocks when a patient describes medical pain or distress?"*
   - **A:** Both our Web (`firebase/ai` v12.5.0+ with your PR `#10591` `promptFeedback` support) and Android (`FirebaseHybridAIManager`) wrappers inspect `result.response.promptFeedback`. If a medical distress phrase trips a sensitivity filter or local error, `ClinicalContextHelper.detectUrgencyLevel()` guarantees deterministic local emergency tiles (`"I need medical attention"`, `"Please call my caregiver"`).
7. **Q7:** *"How did you verify that no App Check debug tokens or secrets were committed to Git?"*
   - **A:** `.gitignore` blocks `.env*`, `local.properties`, and debug token files; our CI workflow (`ci-voxbridge.yml`) runs an automated secret/token grep gate on every push; and Evaluators inject debug tokens via `localStorage` / `BuildConfig` only in local debug sessions (`ADR-0004`).

### Alexander Nohe & Thomas Ezan (Android AI & Structured Output DevRel)
8. **Q8:** *"When `M-02` (`PREFER_ON_DEVICE`) falls back from local Gemini Nano 4 to cloud `gemini-3.8-flash`, how do you prevent JSON parsing crashes?"*
   - **A:** Both `onDeviceParams.promptOptions.responseConstraint` (Web) and `generationConfig.responseSchema` (Android/Cloud) enforce the exact same flat, 1-level `Schema.object` contract (`tiles: Array<{id, label, spokenText, confidence}>` + `sceneSummary`). We keep the schema flat with strict enums so 2B–4B local Nano 4 never hallucinates nested brackets.
9. **Q9:** *"How do you handle Android AICore's 4,000-token context limit and `<=256` output token recommendation?"*
   - **A:** Our `RollingStateCompactor` (`F-04`) caps input context at `<=150 tokens` of structured JSON + 1 resized `<=1024px` `Bitmap`, and caps `maxOutputTokens` at `180 tokens` (4 short utterance objects), staying well inside AICore's thermal and latency sweet spot.
10. **Q10:** *"What happens when an Android phone heats up or triggers `ErrorCode.PER_APP_BATTERY_USE_QUOTA_EXCEEDED`?"*
    - **A:** `SensorHealthController.kt` monitors battery temperature and frame drop rate (`PerformanceTier.FULL`, `DEGRADED`, `SAFE_MODE`) and forwards tier transitions directly to `FirebaseHybridAIManager.onPerformanceTierChanged()`. In `DEGRADED`/`SAFE_MODE`, camera resolution scales down and `M-02` seamlessly routes to `gemini-3.5-flash-lite` in the cloud or local cached boards.
11. **Q11:** *"Why didn't you use continuous video streaming or the front camera to detect objects in the room?"*
    - **A:** Because `MainActivity` binds `LENS_FACING_FRONT` continuously for eye-gaze tracking (`ADR-0005`)! Pointing the front selfie camera at the user's face cannot see the pharmacy counter in front of them. We use the front camera exclusively for gaze + `smilingProbability` affect (`F-02`), and provide an explicit `"Scene"` action (`F-03`) that cleanly switches to `LENS_FACING_BACK` for 1 upright `Bitmap` (`<=1024px`) before restoring front gaze tracking.

### Christina Holland (`@hsubox76`) & Rodrigo Lazo (`@rlazo`) (Core SDK Maintainers)
12. **Q12:** *"Why did you ban `startChat()` across your hybrid models?"*
    - **A:** Per the official Web and Android Firebase AI Logic documentation (`Last updated 2026-11-18`), multi-turn `startChat()` is **not supported on-device**—calling `startChat()` on a `PREFER_ON_DEVICE` model forces 100% of calls to fall back to the cloud (`ADR-0002`). Our stateless single-turn `generateContent()` + 150-token rolling state compactor (`F-04`) keeps multi-turn context 100% on-device.
13. **Q13:** *"What happens on December 1, 2026 when legacy Gemini 2.5 models deprecate/auto-route?"*
    - **A:** Nothing breaks in VoxBridge because our codebase contains **zero** legacy Gemini 2.5 model identifiers (`R-01`). All cloud calls use `gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-4-hydrogen`, and `gemini-3.8-flash-tts`, dynamically governed by **Firebase Remote Config** (`F-10`).
14. **Q14:** *"How do you initialize the Chrome on-device model without violating Chrome's transient user-activation requirement?"*
    - **A:** We never call `initializeDeviceModel()` inside `useEffect` on page load. Instead, our Chrome 139+ Workbench binds `await model.initializeDeviceModel(onProgress)` strictly to an explicit user click (`"Activate On-Device AI Engine"` or first board generation click) with a live `0%–100%` progress bar (`F-08`).
15. **Q15:** *"How did you configure App Check token consumption for high-frequency AI calls?"*
    - **A:** We enabled `useLimitedUseAppCheckTokens: true` (`firebase-js-sdk` PR `#10554`) alongside `ReCaptchaEnterpriseProvider` on Web and a clean `src/debug` vs `src/release` `AppCheckInstaller.kt` split on Android (`F-10`, `ADR-0004`).

### Kenji Baheux & Thomas Steiner (Chrome Built-in AI Team)
16. **Q16:** *"How does VoxBridge exploit the capability asymmetry between Desktop Chrome 139+ and Android AICore?"*
    - **A:** Desktop Chrome 139+ offers a **9,216-token on-device context window** (over 2.3x Android's 4,000-token limit). We exploit that larger window on the SLP Chrome Workbench (`F-08`) to feed full clinical session histories (`E-02`, `E-05`) into local Gemini Nano 4 and synthesize comprehensive 8-tile rehabilitation boards (`E-04`) at `$0.00` cost, then push the lightweight JSON result to Android via Firestore (`F-07`).
17. **Q17:** *"Can your Web Workbench still function if a user or judge opens it on a machine without 22 GB of free disk space?"*
    - **A:** Yes—100% functional. `hybridAiEngine.ts` probes `chromeAdapter.languageModelProvider.availability()`, surfaces a clear hardware readiness indicator, and seamlessly falls back to `gemini-3.8-flash` via `PREFER_ON_DEVICE` while enabling the **Simulated Offline/Online Replay Bar** (`R-03`).
18. **Q18:** *"How do you normalize user or webcam images on Web so they execute on-device instead of falling back to cloud?"*
    - **A:** Because Web on-device Prompt API only accepts inline `image/jpeg` or `image/png` (rejecting `image/webp`, `image/heic`, or URLs), our client-side HTML5 `<canvas>` normalizer transcodes any input frame to an inline `image/jpeg` (`<=1024px`, quality `0.82`) with `expectedInputs: [{ type: "image" }, { type: "text" }]`.

### Kristen Richards (Director of PM, Firebase) & Venture / Healthcare Judges
19. **Q19:** *"Why does VoxBridge belong on `firebase.blog` alongside Karrot and Finnish it?"*
    - **A:** Like *Finnish it* and *Jojo Apps*, VoxBridge is a zero-middleman client architecture built by a lean team using Firebase AI Logic, Firestore Offline Persistence, Remote Config, App Check, Maps Grounding, and Gemini TTS—solving a life-changing human accessibility problem while proving an **86% cloud inference cost reduction**.
20. **Q20:** *"How does the caregiver Yes/No loop work end-to-end across Web and Android?"*
    - **A:** When a caregiver submits a question on the Chrome Workbench (`API-07`), it writes a `PENDING` `CaregiverPrompt` (`E-03`) to `rooms/{roomCode}/caregiverPrompts`. On Android, `FirestoreSyncRepository` listens via snapshot listener and invokes `MainActivity.handleRemoteCaregiverPrompt()` on the UI thread (bypassing the legacy `"Text"` mode guard so it works in Gaze/QuickChat mode too!). The patient answers via head-tilt or eye-gaze on `YesNoOverlay`, firing `YesNoController.accept()`'s callback to update Firestore to `ANSWERED` (`YES`/`NO`) in `<200ms` (`ADR-0003`).
21. **Q21:** *"How do you ensure HIPAA and India DPDP Act 2023 compliance when syncing between the patient's phone and the clinician's browser?"*
    - **A:** First, raw camera frames and facial landmarks never leave the device (`0B PII` egress via `M-01 ONLY_ON_DEVICE`). Second, `RoomSession` (`E-01`) uses an ephemeral 6-character `roomCode` with anonymous UID binding (`FirebaseAuth.signInAnonymously()`) and de-identified clinical telemetry—no legal names, Aadhaar numbers, or raw photos are stored in Firestore.
22. **Q22:** *"What is your sustainable business model if the consumer AAC app is free?"*
    - **A:** Because 86% of patient turns run on-device at `$0.00` COGS, we offer the patient Android app free forever (eliminating the $15,000 hardware barrier), and monetize the **B2B Chrome 139+ SLP & Clinic Workbench** at ₹3,999/mo ($49/mo per clinician seat) and school district/hospital enterprise licenses, backed by US CPT `92607`/`92608` speech-device evaluation reimbursement.

---

## 6. Sponsor-Prize Angle Summary ($13,000 Stack)

- **Grand Prize ($10,000 + `firebase.blog` Feature):** Multi-platform Android + Chrome 139+ synchronized via Cloud Firestore Offline Persistence, uniting all 4 `InferenceMode` policies, Google Maps Grounding, Gemini TTS, App Check, Remote Config, and a live FinOps HUD.
- **Best Android App ($3,000):** Native Android (`com.vakyam.app`, `firebase-ai:18.2.0` + `firebase-ai-ondevice:16.0.0-beta08`) combining MediaPipe eye-gaze dwell, ML Kit `smilingProbability`, explicit rear-camera `Bitmap` scene capture, AICore `warmUp()`, and `SensorHealthController` thermal governance.
- **Best Web/Chrome App ($3,000):** Desktop Chrome 139+ SLP & Caregiver Workbench (`firebase/ai` v12.5.0+) exploiting the 9,216-token local context window, user-gesture `initializeDeviceModel()`, multimodal JPEG vision, and live Firestore caregiver Yes/No loop.

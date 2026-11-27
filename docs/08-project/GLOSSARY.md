# Domain, Clinical & Technical Glossary (`GLOSSARY.md`)
> Project: VoxBridge · Owner: Documentation Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [MAP](../../MAP.md) · [MODELS](../04-ai/MODELS.md)

## 1. Canonical `VoxBridge` Identifiers Quick-Reference

| ID Prefix | Scope | Canonical Range | Summary |
|---|---|---|---|
| **`F-01` .. `F-10`** | Product Features | 10 Must-Have Features | `F-01` 4-Mode Router · `F-02` Front Gaze/Smile Vault · `F-03` Rear `"Scene"` `<140ms` Reflex · `F-04` `<=150-Token` Compactor · `F-05` Maps Grounding · `F-06` Multilingual `gemini-3.8-flash-tts` + Cache · `F-07` Firestore Sync · `F-08` Chrome 139+ Workbench · `F-09` Provenance HUD · `F-10` App Check & Remote Config |
| **`E-01` .. `E-06`** | Firestore Entities | 6 Core Collections / Docs | `E-01 RoomSession` (`roomCode`) · `E-02 UtteranceEvent` · `E-03 CaregiverPrompt` · `E-04 TherapyBoard` · `E-05 LexiconEntry` / `TypingTrial` · `E-06 HybridTelemetryEvent` |
| **`M-01` .. `M-04`** | Hybrid AI Models | 4 `GenerativeModel` Instances | `M-01 privacyVaultModel` (`ONLY_ON_DEVICE`) · `M-02 edgeReflexModel` (`PREFER_ON_DEVICE`) · `M-03 multilingualResilientModel` (`PREFER_IN_CLOUD`) · `M-04 groundedOracleModel` (`ONLY_IN_CLOUD`) |

---

## 2. Clinical & Assistive Technology Terms

| Term / Acronym | Full Expansion | Definition in `VoxBridge` |
|---|---|---|
| **AAC** | Augmentative and Alternative Communication | Methods, tools, and technologies used to supplement or replace speech for individuals with impairments in spoken or written communication. |
| **Aphasia (Expressive / Broca's)** | Acquired Neurogenic Language Disorder | Language impairment (commonly post-stroke or traumatic brain injury) where a person's intelligence and comprehension remain intact, but motor speech production or word retrieval is severely impaired. |
| **ALS / MND** | Amyotrophic Lateral Sclerosis / Motor Neurone Disease | Progressive neurodegenerative condition affecting motor neurons; users often transition from touch input to eye-gaze dwell (`F-02`) and `YesNoOverlay` (`F-07`). |
| **ASHA** | American Speech-Language-Hearing Association | Global clinical standards body for audiologists and Speech-Language Pathologists (SLPs). |
| **Dwell Selection (Gaze Dwell)** | Eye-Gaze Fixation Activation | Hands-free interaction method where holding one's gaze on a UI button (`>= 64dp`) for a calibrated duration (e.g., `500ms`) triggers a click (`F-02`). |
| **ISHA** | Indian Speech-Language and Hearing Association | India's apex professional association of over 6,500 Speech-Language Pathologists and audiologists. |
| **KSR (`%`)** | Keystroke Saving Rate | Percentage reduction in physical taps/dwells required to produce a complete sentence (`87.4%` in `VoxBridge` via `F-03` scene-to-tile prediction). |
| **SLP** | Speech-Language Pathologist | Licensed clinician who evaluates communication disorders and designs personalized `E-04 TherapyBoard` rehabilitation layouts on the Chrome 139+ Workbench (`F-08`). |
| **WPM** | Words Per Minute | Rate of spoken output achieved by an AAC communicator (`8–12 WPM` on static symbol folders vs. `28–42 WPM` on `VoxBridge`). |

---

## 3. Indian Regulatory, Healthcare & Digital Public Infrastructure (DPI) Terms

| Acronym | Full Expansion | Relevance to `VoxBridge` |
|---|---|---|
| **ABDM** | Ayushman Bharat Digital Mission | India's national digital health infrastructure (`ABHA` health IDs and health facility registries) for future rehabilitation record interoperability. |
| **ADIP Scheme** | Assistance to Disabled Persons for Purchase/Fitting of Aids and Appliances | Ministry of Social Justice & Empowerment scheme implemented via **ALIMCO** that subsidizes assistive devices and tablets for persons with disabilities. |
| **AIISH** | All India Institute of Speech and Hearing (Mysuru) | Premier autonomous institute under the Ministry of Health and Family Welfare (MoHFW) for communication disorders. |
| **CDSCO** | Central Drugs Standard Control Organization | India's national regulatory authority for pharmaceuticals and medical devices under the Medical Devices Rules, 2017 (`MEDICAL_DEVICE.md`). |
| **CERT-In** | Indian Computer Emergency Response Team | National cybersecurity agency mandating 6-hour incident reporting and 180-day security log retention (`OBSERVABILITY.md`, `RUNBOOK.md`). |
| **DPDP Act 2023** | Digital Personal Data Protection Act, 2023 | India's comprehensive data privacy statute requiring itemized consent, data minimization, and security safeguards (`PRIVACY.md`). |
| **GeM** | Government e-Marketplace | India's national public procurement portal used by state hospitals and special-education departments (`GTM.md`). |
| **GIGW 3.0** | Guidelines for Indian Government Websites & Apps (v3.0) | Mandatory Indian accessibility and quality standard aligned with WCAG 2.2 AA (`ACCESSIBILITY.md`). |
| **NIEPMD** | National Institute for Empowerment of Persons with Multiple Disabilities (Chennai) | Apex national institute under DEPwD supporting assistive technology evaluation and distribution. |
| **RPwD Act 2016** | Rights of Persons with Disabilities Act, 2016 | Indian statute mandating accessible ICT and non-discrimination across healthcare, education, and public services (`COMPLIANCE.md`). |

---

## 4. Firebase AI Logic & Hybrid AI Technical Terms

| Term | Platform / SDK | Technical Meaning in `VoxBridge` |
|---|---|---|
| **AICore** | Android OS System Service | Google's OS-managed on-device foundation model runtime (`com.google.android.aicore`) hosting **Gemini Nano 4** (`PREVIEW` E4B and `PREVIEW_FAST` E2B) with 0 MB app APK bloat. |
| **`FirebaseAppCheck`** | `firebase/app-check` / `firebase-appcheck-*` | Attests that requests originate from our genuine Android APK (`PlayIntegrity`) or Web domain (`ReCaptchaEnterpriseProvider`) using single-use tokens (`useLimitedUseAppCheckTokens: true`, `F-10`). |
| **`GoogleAIBackend`** | Firebase AI Logic | Client backend provider connecting to the **Gemini Developer API** (including the no-cost Free Tier used in `#BuildHybridAI 2026`). |
| **`inferenceSource`** | `result.response.inferenceSource` | Official Firebase AI Logic response property returning `"ON_DEVICE"` or `"IN_CLOUD"`, rendered live on screen by the `F-09` Provenance HUD. |
| **`initializeDeviceModel()`** | Web `firebase/ai` (`v12.5.0+`) | Asynchronous method that initializes or downloads Chrome 139+'s built-in Gemini Nano 4 model; must be invoked inside a transient user gesture (`click`, `F-08`). |
| **`ONLY_ON_DEVICE`** | `InferenceMode.ONLY_ON_DEVICE` | Strict local-only routing mode (`M-01`) that never transmits data to the cloud (`0B` network egress). |
| **`PREFER_ON_DEVICE`** | `InferenceMode.PREFER_ON_DEVICE` | Hybrid routing mode (`M-02`) that executes locally on Gemini Nano 4 when available and automatically falls back to cloud Gemini (`gemini-3.5-flash-lite` / `gemini-3.8-flash`) if local hardware is unavailable or busy. |
| **`PREFER_IN_CLOUD`** | `InferenceMode.PREFER_IN_CLOUD` | Hybrid routing mode (`M-03`) that targets cloud `gemini-3.8-flash` when online and automatically falls back to local Gemini Nano 4 when offline. |
| **`ONLY_IN_CLOUD`** | `InferenceMode.ONLY_IN_CLOUD` | Cloud-exclusive routing mode (`M-04`) used for **Google Maps Grounding**, **Server Prompt Templates**, and **`gemini-3.8-flash-tts`**. |
| **`responseConstraint` / `responseSchema`** | Web `onDeviceParams` & Android/Cloud `generationConfig` | Enforces deterministic structured JSON output (`ReflexTileResponseSchema`) across both local and cloud models. |
| **Server Prompt Templates** | `templateGenerativeModel` | Firebase AI Logic feature storing cloud system prompts server-side (`voxbridge-maps-grounded-v1` in `M-04`); used only on pure-cloud `ONLY_IN_CLOUD` calls. |
| **`window.LanguageModel`** | Desktop Chrome 139+ Built-in AI | W3C WebML Prompt API underlying `firebase/ai` on-device inference on desktop Chrome (9,216-token context window + multimodal `image/jpeg` & `image/png` input). |

# Responsible AI, Fairness & Clinical Governance (`RESPONSIBLE_AI.md`)
> Project: VoxBridge · Owner: Ethics & Clinical Safety Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [MODELS](./MODELS.md) · [AI_EVALS](./AI_EVALS.md) · [PRIVACY](../06-security-compliance/PRIVACY.md) · [MEDICAL_DEVICE](../06-security-compliance/MEDICAL_DEVICE.md)

## 1. Constitutional Principle: "A Human Being's Voice Never Expires"

Non-speaking individuals—including stroke survivors with expressive aphasia, people with ALS/MND, cerebral palsy, and non-speaking autism—depend on AAC software as their literal voice in the world. `VoxBridge` enforces four ethical invariants:
1. **Zero Subscription or Cloud Lock-Out:** Core communication (`M-01`, `M-02`, eye-gaze keyboard, `YesNoController`, and cached `QuickChatManager` boards) functions **100% offline at ₹0.00 cost forever**. A dropped 4G connection or exhausted cloud quota can never silence a user.
2. **First-Person Agency Preservation:** AI predictions never speak *for* the user automatically. The communicator must explicitly select a tile via gaze-dwell or tap, or press `"Send & Sync"`, and can always override AI tiles via character-by-character spelling or the hardware-style `YesNoOverlay`.
3. **Zero-Egress Biometric & Bystander Sovereignty (`F-02`):** Front-camera eye-gaze and `smilingProbability` facial tone run exclusively on-device (`M-01 ONLY_ON_DEVICE`), ensuring raw faces of patients, children, and hospital roommates never leave local silicon.
4. **Visible Provenance Transparency (`F-09`):** Every screen displays a live badge (`result.response.inferenceSource`) showing whether an inference ran `ON_DEVICE` or `IN_CLOUD`.

---

## 2. Bias & Fairness Analysis (Gender, Caste, Region, Language & Illumination)

| Bias Dimension | Concrete Risk in AAC & Vision Systems | `VoxBridge` Technical Mitigation | Verification Method |
|---|---|---|---|
| **Skin Tone & Low-Light Illumination Bias** | Front-camera eye-gaze and face detectors degrade on darker skin tones (Fitzpatrick V–VI) or dim hospital rooms, causing false gaze misses. | `LowLightPolicy.kt` dynamically monitors ambient luminance and adjusts camera exposure/gain and gaze smoothing thresholds without uploading frames to the cloud. | Verified by unit tests in `LowLightPolicyTest.kt` across simulated low-lux states. |
| **Facial Palsy / Asymmetric Affect Bias** | Post-stroke hemiparesis or ALS facial weakness lowers `smilingProbability` even when the user feels cheerful. | `ClinicalContextHelper.resolveFacialTone()` treats `smilingProbability` as a soft contextual hint (with configurable baseline calibration in `UserDataManager`) and always includes diverse intent categories (`REQUEST`, `QUESTION`, `SYMPTOM_URGENT`, `SOCIAL_WARMTH`) among the 4 tiles. | Verified in `ClinicalContextHelperTest.kt` and `VB-TONE-100` eval suite. |
| **Language & Regional Exclusion (Android AICore Limit)** | Android AICore on-device Gemini Nano 4 is officially validated only for English and Korean, risking second-class treatment for Hindi, Marathi, Tamil, and regional Indic speakers. | `F-06` Language-Aware Hybrid Router pairs local visual/intent extraction (`M-02`) with cloud `gemini-3.8-flash` (`M-03`) and `gemini-3.8-flash-tts` (`M-04`), caching synthesized Indic audio locally so vernacular phrases work offline after first use. | Tested on `VB-INDIC-100` benchmark (`4.7 / 5.0` native speaker rating). |
| **Gender, Caste & Sociolinguistic Honorifics** | Indian languages encode gender verb agreement (*"मैं पानी पीना चाहता हूँ"* vs. *"चाहती हूँ"*) and respectful address (*"आप"* vs. *"तुम"*). Models often default to masculine or overly formal/informal forms, or hallucinate caste/class stereotypes. | System prompts in `PROMPTS.md` inject the user's self-configured grammatical gender preference and enforce neutral, dignified respectful honorifics (`"आप"` / `"तुम्ही"`) while banning demographic stereotyping. | Red-teamed across masculine, feminine, and gender-neutral persona profiles. |

---

## 3. Explainability, Autonomy Levels & Human-in-the-Loop (HITL) Points

| Workflow Stage | AI Autonomy Level | Human-in-the-Loop Gate | Explainability Mechanism |
|---|---|---|---|
| **Scene-to-4-Tile Prediction (`F-03`)** | **Level 1 — Assistive Suggestion Only** | AI generates 4 candidate buttons; **zero audio or Firestore message is emitted** until the communicator explicitly dwells/taps a tile or clicks `"Send & Sync"`. | Each tile displays its `intentCategory` badge (`REQUEST`, `QUESTION`, `URGENT`, `WARMTH`) and the `F-09` HUD shows `ON_DEVICE` vs `IN_CLOUD` provenance. |
| **Caregiver Yes/No Prompt (`F-07`)** | **Level 0 — Direct Human-to-Human Relay** | Caregiver types a binary question in the Chrome Workbench (`E-03 CaregiverPrompt`); `MainActivity.handleRemoteCaregiverPrompt()` opens `YesNoOverlay`; patient looks left/right to answer `YES` or `NO` directly. | No generative rewrite sits between the patient's binary `YES`/`NO` choice and the caregiver's screen. |
| **SLP Therapy Board Generation (`F-08`)** | **Level 2 — Clinician-Reviewed Draft** | Chrome 139+ local Gemini Nano 4 drafts a 12-tile `E-04 TherapyBoard` from session logs; the SLP clinician must inspect, edit, and click **"Approve & Push to Room"** before it enters the patient's `QuickChatManager`. | Workbench highlights which historical `E-02 UtteranceEvent` and `E-05 LexiconEntry` gaps motivated the suggested board. |

---

## 4. Misuse Scenarios & Safeguards

1. **Coerced Consent or Financial Exploitation of Vulnerable Users:**
   - *Scenario:* An unethical bystander attempts to use scene tiles to fabricate consent for legal/financial transactions.
   - *Safeguard:* `VoxBridge` is scoped strictly to daily assistive communication; high-stakes legal/financial keywords trigger a prominent `"Assisted Communication — Verify Directly with Patient via Independent Yes/No Check"` banner on the Caregiver Workbench.
2. **Unauthorized Remote Room Snooping:**
   - *Scenario:* Someone guesses a patient's `roomCode` to read their utterances (`E-02`).
   - *Safeguard:* 6-character alphanumeric `roomCode` (`36^6 = 2.17 billion` combinations) paired with Firebase App Check (`F-10`), Anonymous Auth UID binding, one-tap room code rotation, and zero raw photo/audio storage in Firestore.

---

## 5. Alignment with MeitY IndiaAI Guidelines & EU AI Act (Regulation 2024/1689)

| Regulatory Framework | Applicable Tier / Provision | How `VoxBridge` Complies |
|---|---|---|
| **MeitY IndiaAI Governance Guidelines & Advisory (2024–2026)** | Bias prevention, Indic inclusion, user consent, and protection against synthetic impersonation | Uses non-cloning standard assistive TTS voices (`gemini-3.8-flash-tts`), supports Indic languages (`F-06`), and keeps raw biometric video strictly on-device (`M-01`). |
| **EU AI Act (Regulation (EU) 2024/1689)** | **Article 50 (Transparency Obligations — Enforced Aug 2026)** & **Low/Limited-Risk Assistive AI Tier** (Not an autonomous medical diagnostic device) | Renders real-time `inferenceSource` provenance disclosure (`F-09`) on every AI-assisted screen and keeps 100% of utterance selection under human control. |
| **ICMR Ethical Guidelines for Application of AI in Biomedical Research and Healthcare (2023)** | Autonomy, data minimization, clinician oversight, and equitable access on low-cost hardware | Works on commodity Android phones (`minSdk 26`) via automatic `PREFER_ON_DEVICE` fallback and puts the SLP clinician in control of `E-04 TherapyBoard` updates. |

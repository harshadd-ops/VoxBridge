# AI Models Specification (`MODELS.md`)
> Project: VoxBridge · Owner: AI Architecture Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [PRD](../01-product/PRD.md) · [ARCHITECTURE](../03-engineering/ARCHITECTURE.md) · [PROMPTS](./PROMPTS.md) · [AI_EVALS](./AI_EVALS.md)

## 1. Executive Summary: Four-Mode Split-Brain Hybrid AI Topology (`F-01`)

`VoxBridge` implements Lead Judge Ankita Saxena's *"Intelligent Distribution of AI"* paradigm via **Firebase AI Logic** (`com.google.firebase:firebase-ai:18.2.0` + `com.google.firebase:firebase-ai-ondevice:16.0.0-beta08` on Android and `firebase/ai` `v12.5.0+` / `v13.0.0+` on Desktop Chrome 139+ Web). Rather than routing every request through a single cloud LLM or a single `PREFER_ON_DEVICE` wrapper, `VoxBridge` instantiates **four role-separated `GenerativeModel` instances (`M-01` through `M-04`)** mapped to the four canonical `InferenceMode` policies.

> [!IMPORTANT]
> **December 1, 2026 Deprecation Safeguard (`F-10`):** Zero legacy 2.5-generation Gemini model identifiers are used anywhere in `VoxBridge`. All cloud model strings (`gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-4-hydrogen`, `gemini-3.8-flash-tts`) are dynamically resolved at runtime via **Firebase Remote Config** with safe compiled defaults.

```mermaid
flowchart TD
    User["AAC Communicator / SLP Clinician"] --> Router["F-01: 4-Mode Firebase AI Logic Hybrid Router"]
    Router -->|ONLY_ON_DEVICE| M01["M-01: privacyVaultModel\n(Gemini Nano 4 · AICore / Chrome 139+\n0B PII Egress · Facial Tone & Scene Scrubbing)"]
    Router -->|PREFER_ON_DEVICE| M02["M-02: edgeReflexModel\n(Gemini Nano 4 -> gemini-3.5-flash-lite / gemini-3.8-flash\n<140ms 4-Tile JSON Reflex)"]
    Router -->|PREFER_IN_CLOUD| M03["M-03: multilingualResilientModel\n(gemini-3.8-flash -> On-Device Fallback\nIndic/Multilingual Expansion & TTS Prep)"]
    Router -->|ONLY_IN_CLOUD| M04["M-04: groundedOracleModel\n(gemini-3.8-flash / gemini-4-hydrogen\nGoogle Maps Grounding + gemini-3.8-flash-tts)"]
    M01 --> HUD["F-09: Live Hybrid Provenance HUD\n(result.response.inferenceSource)"]
    M02 --> HUD
    M03 --> HUD
    M04 --> HUD
```

---

## 2. Model Inventory & Specification Matrix (`M-01` .. `M-04`)

| Model ID | Instance Name | `InferenceMode` Policy | Primary Engine (Local / Cloud) | Fallback Engine | Mapped Features | Context Window | Max Output Budget | Latency Target (p50 / p95) | Cost per 1,000 Calls (`₹` / `$`) |
|---|---|---|---|---|---|---|---|---|---|
| **`M-01`** | `privacyVaultModel` | `ONLY_ON_DEVICE` | **Gemini Nano 4** (Android AICore `PREVIEW` E4B / Chrome 139+ `window.LanguageModel`) + ML Kit Face Detection (`smilingProbability`) | **None** (Throws strict local privacy exception; 0B cloud egress guaranteed) | `F-01`, `F-02`, `F-09` | 4,000 tokens (Android) / 9,216 tokens (Web) | `<= 64` tokens | `45ms / 95ms` | **₹0.00 ($0.00)** |
| **`M-02`** | `edgeReflexModel` | `PREFER_ON_DEVICE` | **Gemini Nano 4** (Android AICore `Bitmap` + Text / Chrome 139+ inline `image/jpeg` + Text) | **`gemini-3.5-flash-lite`** / **`gemini-3.8-flash`** (`GoogleAIBackend`) | `F-01`, `F-03`, `F-04`, `F-08`, `F-09` | 4,000 tokens (Android) / 9,216 tokens (Web) | `<= 180` tokens (Android) / `<= 512` tokens (Web SLP Board) | `118ms / 140ms` (Local)<br>`420ms / 780ms` (Cloud fallback) | **₹0.00 ($0.00)** local;<br>₹1.25 ($0.015) on cloud fallback |
| **`M-03`** | `multilingualResilientModel` | `PREFER_IN_CLOUD` | **`gemini-3.8-flash`** (`GoogleAIBackend` via Firebase AI Logic) | **Gemini Nano 4** (Local English bridge when `navigator.onLine == false`) | `F-01`, `F-04`, `F-06`, `F-07` | 1,000,000 tokens (Cloud) / 4,000 tokens (Local fallback) | `<= 256` tokens | `380ms / 690ms` (Cloud)<br>`135ms / 190ms` (Offline fallback) | ₹3.35 ($0.040) cloud;<br>**₹0.00 ($0.00)** when cached/offline |
| **`M-04`** | `groundedOracleModel` | `ONLY_IN_CLOUD` | **`gemini-3.8-flash`** / **`gemini-4-hydrogen`** + **Google Maps Grounding** + **`gemini-3.8-flash-tts`** | Local `AudioManager` MP3/WAV cache & Android `TextToSpeech` offline fallback | `F-01`, `F-05`, `F-06`, `F-10` | 1,000,000 tokens | `<= 300` tokens + PCM/MP3 audio stream | `520ms / 950ms` | ₹8.40 ($0.100) uncached;<br>**₹0.00 ($0.00)** on cache hit |

---

## 3. Detailed Model Cards & Architectural Rationale

### 3.1 `M-01` — `privacyVaultModel` (`InferenceMode.ONLY_ON_DEVICE`)
- **Task:** Zero-egress facial tone classification (`resolveFacialTone()` from front-camera `GoogleFaceDetector.smilingProbability`), urgency detection (`detectUrgencyLevel()`), and PII/PHI scrubbing of raw camera scenes or caregiver notes before any cloud call is permitted (`F-02`).
- **Provider & Version:** Google Android AICore (`com.google.firebase:firebase-ai-ondevice:16.0.0-beta08`, Gemini Nano 4 `PREVIEW_FAST` E2B / `PREVIEW` E4B) and Desktop Chrome 139+ Built-in Prompt API (`firebase/ai` v12.5.0+).
- **Why Chosen:** Under US HIPAA Safe Harbor, India DPDP Act 2023 (§8 security safeguards), and FTC Act §5 (prohibiting deceptive "local privacy" claims that silently fall back to cloud servers), raw images containing patient faces, bystanders, or prescription labels must never leave the device. `InferenceMode.ONLY_ON_DEVICE` guarantees at the SDK transport layer that **0 bytes** are transmitted over the network.
- **Alternatives Rejected:**
  - *Using `PREFER_ON_DEVICE` for PII scrubbing:* Rejected because if AICore is busy or Chrome lacks 22 GB free disk space, `PREFER_ON_DEVICE` silently uploads raw unredacted data to the cloud.
  - *Bundling custom `.tflite` / `WebLLM` weights:* Rejected because it adds 1.5 GB to APK/PWA download size, whereas AICore and Chrome 139+ share OS-level Gemini Nano 4 weights with 0 MB app bundle overhead.
- **Inputs & Outputs:**
  - *Input:* Front-camera face landmark probabilities (`smilingProbability: Float`, dwell duration `ms`) or raw text/scene metadata (`<= 500 tokens`).
  - *Output:* Strictly typed JSON `{ "facialTone": "WARM_SMILING" | "NEUTRAL_FOCUSED" | "URGENT_DISTRESSED", "urgencyLevel": "ROUTINE" | "ELEVATED" | "CRITICAL", "sanitizedSceneTags": ["medication_bottle", "water_glass"], "piiScrubbed": true }`.
- **Limitations:** Cannot run if local hardware lacks AICore/Chrome Nano; when unavailable, `ClinicalContextHelper.kt` deterministic rules execute locally in `<2ms` so `0B PII egress` is preserved 100% of the time.

### 3.2 `M-02` — `edgeReflexModel` (`InferenceMode.PREFER_ON_DEVICE`)
- **Task:**
  1. **Android Communicator (`F-03`, `F-04`):** Takes a single upright rear-camera `Bitmap` (`<= 1024px`) from the explicit `"Scene"` capture button + `<= 150-token` rolling JSON state + clinical tone (`M-01`) and generates **4 context-grounded AAC utterance tiles** in `<140ms`.
  2. **Chrome 139+ SLP Workbench (`F-08`):** Uses Chrome's **9,216-token on-device context window** to synthesize personalized 12-tile Speech-Language Pathology (`E-04 TherapyBoard`) rehabilitation boards from historical `E-02 UtteranceEvent` and `E-05 LexiconEntry` mastery logs at $0.00 cost.
- **Provider & Version:** Primary: On-device **Gemini Nano 4** (`PREVIEW` E4B multimodal). Cloud Fallback: **`gemini-3.5-flash-lite`** or **`gemini-3.8-flash`** (configured via Firebase Remote Config `active_cloud_model`).
- **Why Chosen:** Delivers `<140ms` conversational turn-taking offline in hospital basements, subways, and rural clinics at ₹0.00 cost while guaranteeing 100% reliability on non-flagship phones or judge laptops without Chrome flags enabled.
- **Indic & Multilingual Performance:** Android AICore on-device Gemini Nano 4 is officially validated **only for English (`en`) and Korean (`ko`)**. Therefore, `M-02` handles English intent expansion and visual-to-English JSON tile extraction locally, and delegates Hindi (`hi`), Marathi (`mr`), Tamil (`ta`), and Telugu (`te`) generation to `M-03`.

### 3.3 `M-03` — `multilingualResilientModel` (`InferenceMode.PREFER_IN_CLOUD`)
- **Task:** Language-aware Indic and multilingual utterance generation (Hindi, Hinglish, Marathi, Spanish, Tamil, Bengali) and polite/empathetic sociolinguistic honorific expansion (`"आप"`, `"कृपया"`, `"काका"`) that gracefully degrades to local English tiles if connectivity drops mid-conversation (`F-06`).
- **Provider & Version:** Primary: **`gemini-3.8-flash`** (`GoogleAIBackend`). Fallback: On-device **Gemini Nano 4** when offline.
- **Why Chosen:** Overcomes Android AICore's English/Korean validation boundary so Indian aphasic patients and bilingual families receive authentic vernacular grammar when online, without losing their voice when 4G drops.

### 3.4 `M-04` — `groundedOracleModel` (`InferenceMode.ONLY_IN_CLOUD`)
- **Task:**
  1. **Cloud Geospatial Enrichment (`F-05`):** Uses **Grounding with Google Maps** (250M+ places) via **Firebase Server Prompt Templates (`templateGenerativeModel`)** to inject real-world venue context (e.g., Apollo Pharmacy counter, Pune Metro station, Ruby Hall Clinic triage desk) into AAC tile predictions using coarse GPS + sanitized scene tags from `M-01`.
  2. **Expressive Multilingual Voice Synthesis (`F-06`):** Invokes **`gemini-3.8-flash-tts`** (and **`gemini-4-hydrogen`** for complex clinical caregiver summaries, without legacy `thinkingBudget` parameters) to synthesize emotionally warm, natural audio streams that are immediately persisted to local storage (`AudioManager.playAudio(File)` on Android and IndexedDB on Web) and indexed in `E-02 UtteranceEvent` (`F-07`).

---

## 4. MVP (Hackathon) vs. v1 (Production) Model Strategy

| Dimension | MVP (`#BuildHybridAI 2026` Submission) | v1 (Production Scale — 100k+ Communicators) |
|---|---|---|
| **Backend Provider** | `GoogleAIBackend` (Gemini Developer API Free Tier, 15 RPM burst-safe via 86% on-device offload) | `VertexAIBackend` (`asia-south1` Mumbai & `us-central1` with HIPAA BAA & Firebase Spend Caps) |
| **Model Selection** | Remote Config defaults (`gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-4-hydrogen`, `gemini-3.8-flash-tts`) | Dynamic A/B routing per locale + personalized LoRA adapter weights on Vertex AI |
| **Audio Caching** | Local Android `filesDir/tts_cache/` + Web IndexedDB + Firestore metadata sync | CDN-backed content-addressable SHA-256 voice bank across all patient devices |

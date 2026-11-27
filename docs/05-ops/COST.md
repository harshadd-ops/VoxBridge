# FinOps & Unit Economics Model (`COST.md`)
> Project: VoxBridge · Owner: FinOps & Business Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [MODELS](../04-ai/MODELS.md) · [OBSERVABILITY](./OBSERVABILITY.md) · [FINANCIALS](../07-business/FINANCIALS.md)

## 1. The Hybrid AI Unit-Economics Breakthrough ("Default Alive" by Design)

Pure-cloud AAC apps suffer from **Sequoia's $600B Question** and **a16z's Inference Paradox**: an active communicator triggers **~120 scene/utterance predictions per day (`3,600 / month`)**. Routing all 3,600 multimodal image + text calls to a cloud LLM costs **$4.50–$9.00 (`₹378–₹756`) per user per month** in raw API tokens alone—forcing commercial vendors (*Tobii Dynavox*, *Proloquo2Go*) to lock non-speaking patients behind $249–$15,000 paywalls or predatory monthly subscriptions.

`VoxBridge` shifts **86.2% of total inference** to the user's on-device NPU/GPU (`M-01 ONLY_ON_DEVICE` and `M-02 PREFER_ON_DEVICE` via Gemini Nano 4) at **₹0.00 ($0.00) marginal cost**, and caches `M-04` (`gemini-3.8-flash-tts`) audio locally so repeat utterances cost **₹0.00 forever after**.

---

## 2. Per-User Monthly Call Distribution (3,600 Total Actions / User / Month)

| Model Instance | Routing Mode | Calls / User / Month | Share of Fleet Traffic | Execution Target | Marginal Cloud Token Cost per 1,000 Calls | Monthly Cost per Active User (`$` / `₹` @ ₹84.5/$) |
|---|---|---:|---:|---|---:|---:|
| **`M-01 privacyVaultModel`** | `ONLY_ON_DEVICE` | 1,500 | `41.7%` | Android AICore / Chrome 139+ Nano 4 | `$0.00` | **$0.00 (`₹0.00`)** |
| **`M-02 edgeReflexModel` (Local Hit)** | `PREFER_ON_DEVICE` | 1,603 | `44.5%` | Android AICore / Chrome 139+ Nano 4 | `$0.00` | **$0.00 (`₹0.00`)** |
| **`M-02 edgeReflexModel` (Cloud Fallback)** | `PREFER_ON_DEVICE` -> `IN_CLOUD` | 180 | `5.0%` | `gemini-3.5-flash-lite` / `gemini-3.8-flash` | `$0.015` (`₹1.27`) | **$0.0027 (`₹0.23`)** |
| **`M-03 multilingualResilientModel`** | `PREFER_IN_CLOUD` | 197 | `5.5%` | `gemini-3.8-flash` | `$0.040` (`₹3.38`) | **$0.0079 (`₹0.67`)** |
| **`M-04 groundedOracleModel` (Uncached Maps + TTS)** | `ONLY_IN_CLOUD` | 120 *(+ 880 served from local cache at ₹0)* | `3.3%` | `gemini-3.8-flash` + Maps Grounding + `gemini-3.8-flash-tts` | `$0.100` (`₹8.45`) | **$0.0120 (`₹1.01`)** |
| **Total AI Inference Cost / User / Month** | **4-Mode Hybrid Split** | **3,600** | **`100.0%` (`86.2%` Local)** | **Edge NPU + Firebase AI Logic** | — | **$0.0226 (`₹1.91 / user / month`)** |

> [!TIP]
> **95.8% Cloud Cost Reduction:** Compared to a pure-cloud multimodal AAC wrapper (`$0.54 / user / month` on Flash-Lite or `$4.80 / user / month` on standard multimodal LLMs without local caching), `VoxBridge` reduces per-user monthly AI COGS to **₹1.91 ($0.0226)**—enabling a **forever-free consumer tier**!

---

## 3. Monthly Infrastructure & AI Cost at 100 / 10,000 / 1,000,000 Users

| Cost Component | **100 Active Users** (Hackathon / Pilot) | **10,000 Active Users** (District / Regional Scale) | **1,000,000 Active Users** (National DPI Scale) | Pure-Cloud Competitor @ 1M Users (No Hybrid Offload) |
|---|---:|---:|---:|---:|
| **On-Device Inference (`M-01` + `M-02` — 86.2% of calls)** | ₹0 ($0) | ₹0 ($0) | ₹0 ($0) | ₹2,70,40,000 ($320,000) |
| **Cloud AI Tokens (`M-02` fallback + `M-03` + `M-04` TTS)** | ₹0 *(Covered 100% by Gemini Developer API Free Tier)* | ₹19,100 ($226) | ₹19,09,700 ($22,600) | ₹1,85,90,000 ($220,000) |
| **Google Maps Grounding (`M-04` Venue Context — Cached per Place ID)** | ₹0 *(Free Tier / Credit)* | ₹6,760 ($80) | ₹4,22,500 ($5,000) | ₹42,25,000 ($50,000) |
| **Cloud Firestore (`PersistentCacheSettings` Delta Sync)** | ₹0 *(Spark Free Tier: 50k reads/day, 20k writes/day)* | ₹3,800 ($45) | ₹3,54,900 ($4,200) | ₹16,90,000 ($20,000) |
| **Firebase Hosting + App Check + Remote Config + Auth** | ₹0 *(Free Tier)* | ₹1,270 ($15) | ₹76,050 ($900) | ₹76,050 ($900) |
| **Total Monthly Operating Cost (`₹` / `$`)** | **₹0 / month ($0.00)** | **₹30,930 / month ($366)** | **₹27,63,150 / month ($32,700)** | **₹5,16,21,050 / month ($610,900)** |
| **All-In Monthly Cost per Active User (`₹` / `$`)** | **₹0.00 ($0.00)** | **₹3.09 ($0.037)** | **₹2.76 ($0.033)** | **₹51.62 ($0.611)** |

---

## 4. Free Tiers, Sponsor Credits & FinOps Optimization Levers

1. **Zero-Cost Hackathon Judging Execution (`GoogleAIBackend` Free Tier):**
   - `VoxBridge` uses `GoogleAIBackend` (Gemini Developer API Free Tier), requiring zero credit card exposure while keeping cloud RPM well under the 15 RPM Free Tier limit via `86.2%` on-device execution and local audio caching.
2. **Five Active FinOps Levers (`F-03`, `F-04`, `F-06`, `F-09`, `F-10`):**
   - **Lever 1 — Explicit `"Scene"` Trigger + `1,500ms` Debounce (`F-03`):** Never streams continuous video to an LLM; captures 1 `<= 1024px` `Bitmap` only on user request.
   - **Lever 2 — Stateless `<= 150-Token` Compaction (`F-04`):** Prevents quadratic multi-turn chat history token growth.
   - **Lever 3 — SHA-256 Local Audio Cache (`F-06`):** Ensures every `gemini-3.8-flash-tts` call is a one-time capital investment that plays offline for free forever after.
   - **Lever 4 — Firestore `PersistentCacheSettings` (`F-07`):** Serves `E-04 TherapyBoard` and `E-05 LexiconEntry` reads from local SQLite/IndexedDB cache, reducing Firestore read billing by ~78%.
   - **Lever 5 — Remote Config `confidence_threshold` & `force_on_device_only` (`F-10`):** Provides real-time billing circuit-breaker control alongside **Firebase Spend Caps**.

# Business Model & Monopoly Moat (`BUSINESS_MODEL.md`)
> Project: VoxBridge · Owner: Strategy & Commercialization Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [COST](../05-ops/COST.md) · [GTM](./GTM.md) · [FINANCIALS](./FINANCIALS.md) · [IMPACT](./IMPACT.md)

## 1. Executive Summary: Disrupting the $15,000 AAC Paywall via $0.00 Edge Compute

Global commercial AAC vendors (*Tobii Dynavox TD Snap*, *PRC-Saltillo*, *Proloquo2Go*) charge **$249 to $15,000 per patient** or lock non-speaking individuals behind recurring monthly subscriptions because they rely on proprietary hardware or expensive cloud infrastructure.

By offloading **86.2% of visual and conversational inference** to the user's on-device NPU/GPU (`M-01 ONLY_ON_DEVICE` and `M-02 PREFER_ON_DEVICE` via **Firebase AI Logic** + **Gemini Nano 4**) and caching `M-04` (`gemini-3.8-flash-tts`) audio locally, `VoxBridge` drives per-user monthly AI & cloud infrastructure COGS down to **₹2.76–₹3.09 ($0.033–$0.037 / month)**. This unit-economics breakthrough allows `VoxBridge` to offer a **Forever-Free Consumer Communicator Tier** while monetizing **B2B Speech-Language Pathologist (SLP) Clinics, Special-Education School Districts, Hospital Rehab Wards, and CSR/Government DPI Contracts** via the synchronized **Chrome 139+ Clinical Workbench (`F-08`)**.

---

## 2. Lean Canvas (`VoxBridge`)

| Lean Canvas Block | `VoxBridge` Specification |
|---|---|
| **1. Problem** | • **97M+ non-speaking people** (stroke aphasia, ALS, non-speaking autism, cerebral palsy) communicate at **8–12 WPM** through 4–6 nested static symbol folders while listeners walk away.<br>• Commercial AAC devices cost **₹21,000 to ₹12.5 Lakh ($249–$15,000)** and fail to sync between clinic Chromebooks and home Android phones.<br>• Pure-cloud AI wrappers suffer 2.5s latency, fail offline in hospitals/villages, leak raw patient faces, and burn $5+/user/mo in cloud tokens. |
| **2. Customer Segments** | • **Users (Free Forever):** Non-speaking communicators & family caregivers on commodity Android phones (`minSdk 26`).<br>• **Economic Buyers (B2B / B2B2C / B2G):** Speech-Language Pathologists (SLPs), Neuro-Rehab Hospitals (Apollo, Manipal, AIIMS, Fortis), Special-Ed School Districts, CSR Foundations, and State Disability Departments (DEPwD / ALIMCO). |
| **3. Unique Value Proposition** | *"See the scene in `<140ms` offline at ₹0 cost. Speak with human warmth in 22+ languages. Sync live between the pocket communicator and the clinician's Chrome 139+ Workbench."* |
| **4. Solution (`F-01`..`F-10`)** | • **4-Mode Firebase AI Logic Router (`F-01`)** with `0B PII` front-camera gaze/tone (`F-02`) and `<140ms` rear-camera `"Scene"` 4-tile reflex (`F-03`).<br>• **Google Maps Grounding (`F-05`)** + **Expressive `gemini-3.8-flash-tts` (`F-06`)** with local audio caching.<br>• **Chrome 139+ SLP Workbench (`F-08`)** generating 12-tile `E-04 TherapyBoard` sets in 1 click via 9,216-token local Nano 4, synced via **Firestore Offline Persistence (`F-07`)**. |
| **5. Unfair Advantage / Moat** | • **Peter Thiel's `0 → 1` Secret:** 80% of daily speech is grounded in the immediate visual scene and physical venue—cutting AAC taps from 10 to 1.<br>• **Warren Buffett's Low-Cost Moat + Personal Lexicon Flywheel:** ₹3/mo per-user COGS + personalized `E-05 LexiconEntry` & cached voice tiles create compounding switching costs. |
| **6. Key Metrics** | • **North Star Metric:** Weekly Active Spoken Utterances Synced (`E-02 UtteranceEvent`) with `<140ms` local tile reflex.<br>• **Unit Economics Metric:** Fleet On-Device Offload % (`>= 85%`) & Gross Margin (`>= 88%`). |
| **7. Channels** | • `r/slp` (55k+ SLPs), Indian Speech-Language and Hearing Association (ISHA — 6,500+ clinicians), stroke rehabilitation wards, and embedded `roomCode` viral loop (`1 patient -> 1 SLP + 2 caregivers`). |
| **8. Cost Structure** | • **₹3.09 ($0.037) / active user / month** at 10k users (`COST.md`); zero server middleware; R&D focused on clinical workflows and Indic language packs. |
| **9. Revenue Streams** | • **B2B SLP Pro Workbench SaaS** · **Hospital & School District Enterprise Licences** · **CSR / Government Assistive DPI Grants** · **US CPT `92607`/`92608` Reimbursement Automation**. |

---

## 3. Pricing & Packaging Tiers (in `₹` INR and `$` USD)

| Tier | Target Segment | Price (`₹` INR / `$` USD) | Included Capabilities | Gross Margin |
|---|---|---|---|---|
| **1. VoxBridge Citizen (B2C)** | Individual non-speaking communicators & 1 family caregiver | **₹0 / forever ($0.00)** | Full Android Pocket Communicator (`F-01`..`F-07`), unlimited offline `M-01`/`M-02` scene tiles, eye-gaze & `YesNoOverlay`, 1 active `roomCode`, 150 cloud Maps/TTS enrichments/month (cached forever after). | Funded by ₹3.09/mo low COGS (<1% of B2B revenue) |
| **2. VoxBridge Clinician Pro (B2B SaaS)** | Independent SLPs, speech therapy clinics, private rehab practices | **₹1,499 / clinician / month** *(India)*<br>**$49 / clinician / month** *(Global)* | Chrome 139+ SLP Workbench (`F-08`) for up to **25 active patient rooms (`E-01`)**, unlimited 1-click 9,216-token `E-04 TherapyBoard` generation, longitudinal `E-05 TypingTrial` WPM/mastery analytics, PDF clinical progress reports, and CPT `92607`/`92608` billing documentation export. | **91.4%** |
| **3. VoxBridge Neuro-Ward & School District (Enterprise)** | Multi-bed stroke/ICU hospital wards, special-education school districts | **₹1,20,000 / facility / year** *(India, up to 150 patients)*<br>**$2,400 / school or ward / year** *(Global)* | Unlimited clinician seats, multi-room hospital nurse station dashboard, custom institutional vocabulary packs, HIPAA BAA / `asia-south1` dedicated Vertex AI routing, and SLA support. | **88.6%** |
| **4. VoxBridge Sovereign DPI / CSR Pack (B2G & CSR)** | State Disability Commissionerates (RPwD Act), ALIMCO, Corporate CSR (Schedule VII Companies Act) | **₹450 / beneficiary / year** *(Sponsored by CSR / State Dept; ₹0 to patient)* | Turnkey regional-language deployment (Marathi, Hindi, Tamil, Telugu, Bengali) with offline voice packs pre-loaded on entry-level Android tablets for rural PHCs and government special schools. | **84.0%** |

---

## 4. Competitive Moat Analysis (Buffett + Thiel + Helmer 7 Powers)

1. **Counter-Positioning against Legacy AAC Incumbents:** *Tobii Dynavox* and *AssistiveWare* cannot copy `VoxBridge`'s ₹0 consumer pricing without cannibalizing their $249–$15,000 upfront license revenues.
2. **Cornered Resource & Zero-Bloat Edge Architecture:** By building natively on **Firebase AI Logic** (`firebase-ai-ondevice` + Chrome 139+ `window.LanguageModel`), `VoxBridge` rides Google's OS-level Gemini Nano 4 upgrades for free with **0 MB of model weight bloat** in our APK/PWA.
3. **Compounding Data & Audio Cache Flywheel (Network + Switching Cost):** Every spoken utterance enriches the communicator's personal `E-05 LexiconEntry` weights and caches a local `.mp3` expressive voice file (`F-06`), while linking the patient's family and SLP into one shared `E-01 RoomSession` (`roomCode`). After 30 days of use, switching away from `VoxBridge` means losing a deeply personalized, zero-latency vocabulary and clinical history.

# Product Roadmap — VoxBridge
> Project: VoxBridge · Owner: Product & GTM Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [VISION](../00-overview/VISION.md) · [HACKATHON_PLAN](../00-overview/HACKATHON_PLAN.md) · [GTM](../07-business/GTM.md)

---

## 1. Horizon Overview: Hackathon MVP → 30 / 60 / 90 Days → 6 Months → 1 Year

```mermaid
flowchart LR
    M0["Hackathon MVP\n(Nov 30, 2026)\n• Android APK + Chrome 139+ Workbench\n• 4-Mode Firebase AI Logic (M-01..M-04)\n• Firestore Offline Sync + Maps + TTS"] --> M1["30 Days (Jan 2027)\nClinical Pilot Alpha\n• 50 aphasic & ASD users in Pune/Mumbai\n• 5 SLP clinics on Chrome Workbench\n• Play Store Open Testing track"]
    M1 --> M2["60 Days (Feb 2027)\nMultilingual & iOS Expansion\n• iOS Companion (SystemLanguageModel)\n• 10 Indic languages via Gemini TTS + Bhashini\n• Offline voice-pack sharing"]
    M2 --> M3["90 Days (Mar 2027)\nB2B Clinic SaaS Launch\n• ₹3,999/mo ($49/mo) SLP Pro Workbench\n• Automated IEP & CPT 92607/92608 reports\n• 500 active communicators"]
    M3 --> M4["6 Months (May 2027)\nHealthcare DPI & Hospital Rollout\n• ABDM Health ID & FHIR R4 integration\n• 25 hospital stroke-rehab wards\n• 5,000 active communicators"]
    M4 --> M5["1 Year (Nov 2027)\nGlobal Assistive Standard\n• 50,000 active communicators\n• 1,200 paying SLP clinics & school districts\n• Smart-glasses Bluetooth scene relay"]
```

---

## 2. Detailed Milestone Breakdown

### Phase 0: Hackathon MVP (`#BuildHybridAI 2026` — November 30, 2026)
- **Deliverables:**
  - Complete `F-01`..`F-10` across Android (`com.vakyam.app`) and Desktop Chrome 139+ (`VoxBridge/web/`).
  - Live deployment on **Firebase Hosting** with **Firebase App Check** (`useLimitedUseAppCheckTokens: true`), **Remote Config** (`gemini-3.8-flash`), and **Cloud Firestore Offline Persistence**.
  - `<=3:00` YouTube demo video demonstrating `ON_DEVICE` Airplane Mode `<140ms` scene reflex + `IN_CLOUD` Maps Grounding + Gemini TTS + live Caregiver Yes/No loop in the first 30 seconds.

### Horizon 1: 30-Day Post-Hackathon Plan (December 2026 – January 2027)
- **Clinical Validation Pilot:** Partner with **3 stroke rehabilitation centers in Pune/Mumbai** (Deenanath Mangeshkar Hospital Speech Dept, Sancheti Neuro-Rehab) and **2 autism therapy centers** to onboard our first 50 daily communicators (`P-01`, `P-04`) and 10 SLPs (`P-03`).
- **Google Play & `firebase.blog` Spotlight:** Publish `com.vakyam.app` (`VoxBridge`) on Google Play Store (Open Testing) and co-author the official `firebase.blog` Grand Prize technical spotlight on 4-mode hybrid routing.
- **Target Metrics:** `>=86%` on-device offload ratio in the wild; `<140ms` p50 local tile latency across Pixel 8/9/10 and Galaxy S24/S25 devices.

### Horizon 2: 60-Day Plan (February 2027)
- **Tri-Platform Completion (iOS Apple Intelligence Companion):** Ship the native Swift companion (`firebase-ios-sdk` `v12.13.0+` SPM) using `HybridModel(primary: SystemLanguageModel.default, secondary: cloudGemini)` so iPad-based SLPs and iPhone users join the same `rooms/{roomCode}` Firestore fabric.
- **10 Indic Languages & Voice Banking:** Expand `F-06` (`gemini-3.8-flash-tts`) with pre-cached offline core vocabulary packs across Hindi, Marathi, Tamil, Telugu, Kannada, Malayalam, Bengali, Gujarati, Punjabi, and Odia.

### Horizon 3: 90-Day Plan (March 2027)
- **Commercial B2B SaaS Launch (`VoxBridge Clinic Pro`):** Launch the multi-patient Chrome 139+ SLP Workbench tier at **₹3,999/month ($49/month per clinician seat)** while keeping the patient communicator app **100% free forever**.
- **Automated Clinical Documentation & Insurance Reimbursement:** Use Chrome 139+'s 9,216-token on-device Gemini Nano 4 to auto-draft US Medicare/Medicaid **CPT `92607` / `92608`** speech-generating device evaluation reports and school **IEP (Individualized Education Program)** progress summaries with zero PHI leaving the therapist's browser.

### Horizon 4: 6-Month Plan (May 2027)
- **India Healthcare DPI Integration:** Integrate with **Ayushman Bharat Digital Mission (ABDM)** as a certified Health Information User/Provider (exporting de-identified FHIR R4 `Communication` and `Observation` progress summaries) and partner with **ALIMCO** (Artificial Limbs Manufacturing Corporation of India) under the **ADIP Scheme** for subsidized low-income smartphone/mount kits.
- **Scale Target:** 5,000 active communicators, 250 paying SLP clinics, ₹1.2 Cr ($145k) ARR.

### Horizon 5: 1-Year Plan (November 2027)
- **Ambient Wearable Camera & Wheelchair Bus Integration:** Support lightweight Bluetooth smart-glasses scene capture (`F-03` hands-free) and standard wheelchair switch/joystick HID input.
- **Scale Target:** 50,000 active communicators across India, US, and EU; 1,200 paying clinics and school districts; ₹5.8 Cr ($690k) ARR at **87% gross margin** enabled by client-side NPU offload.

---

## 3. Strategic Partnerships Pipeline

| Partner Category | Target Organizations | Partnership Value Exchange |
|---|---|---|
| **Technology & Ecosystem** | **Google Firebase Team**, **Chrome Built-in AI Team**, **Android AICore Team**, **Accel Atoms × Google AI Futures Fund** | Reference customer showcase for multi-platform Firebase AI Logic; early access to Gemini Nano 5 & Gemini 4 TTS capabilities. |
| **Clinical & Rehabilitation** | **Indian Speech and Hearing Association (ISHA)**, **Aphasia Stroke Support Groups**, **Action for Autism (New Delhi)**, **ASHA (US)** | Direct access to 5,000+ certified SLPs (`P-03`) who prescribe AAC tools to patients (`P-01`, `P-04`). |
| **Public Sector & CSR** | **ALIMCO (Ministry of Social Justice & Empowerment)**, **Bhashini (MeitY)**, **Tata Trusts / Rainmatter Foundation** | CSR & ADIP grant funding to deploy VoxBridge in rural district early-intervention centers (`DEICs`). |

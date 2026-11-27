# Go-To-Market & Distribution Strategy (`GTM.md`)
> Project: VoxBridge · Owner: Growth & Partnerships Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [PERSONAS](../01-product/PERSONAS.md) · [BUSINESS_MODEL](./BUSINESS_MODEL.md) · [FINANCIALS](./FINANCIALS.md)

## 1. Beachhead Market (Seth Godin's "Smallest Viable Audience")

Rather than launching vaguely to "all 2.5 billion assistive tech users," `VoxBridge` locks onto two high-urgency, high-density beachheads where existing tools fail daily:
1. **Beachhead A (Clinical Rehabilitation — India & Global):** **Outpatient Post-Stroke Aphasia & Neuro-Rehab Clinics + Speech-Language Pathologists (SLPs)** managing patients transitioning from hospital ICU/step-down wards to home care (where families struggle to ask binary questions and patients cannot navigate complex AAC folders).
2. **Beachhead B (Special Education & Pediatric AAC):** **Independent SLPs and Special-Ed Teachers** active on `r/slp` (55,000+ members) and the **Indian Speech-Language and Hearing Association (ISHA — 6,500+ registered audiologists & SLPs)** who are actively searching for a cross-platform Chrome-to-Android alternative after commercial vendors shifted to expensive recurring subscriptions.

---

## 2. Phased User Acquisition Roadmap: First 10 → 100 → 10,000 Users

```mermaid
flowchart LR
    P1["Phase 1: First 10 Users (Weeks 1–3)\n'Do Things That Don't Scale' (Paul Graham)\n- 3 Pune/Mumbai Stroke Rehab Clinics\n- 10 SLP + Patient/Family Triads\n- Live Chrome 139+ Workbench onboarding"] --> P2["Phase 2: First 100 Users (Days 30–60)\nEmbedded roomCode Viral Loop\n- ISHA & r/slp Open Therapy Board Library\n- 25 SLPs x 4 patients each = 100 active rooms\n- Official firebase.blog Spotlight traffic"]
    P2 --> P3["Phase 3: First 10,000 Users (Months 3–12)\nInstitutional & CSR Multiplier\n- 40 Hospital Rehab Wards & 60 Special Schools\n- Schedule VII CSR & ALIMCO/NIEPMD pilots\n- Play Store + Chrome Web Store featured listing"]
```

| Milestone | Target Cohort | Primary Acquisition Motion (Gary Vee + Reid Hoffman) | Target Conversion / Viral Metric |
|---|---|---|---|
| **First 10 Users (Weeks 1–3)** | 10 communicator-caregiver-SLP triads across neuro-rehab clinics in Pune & Mumbai (e.g., Deenanath Mangeshkar / Sancheti / local speech clinics) | Direct founder clinical shadowing; pre-configure 6-character `roomCode` links on clinic Chrome 139+ desktops and patient Android phones. | `100%` weekly retention; `>= 40` synced utterances/patient/week |
| **First 100 Users (Days 30–60)** | 25 Speech-Language Pathologists (`r/slp`, ISHA Maharashtra chapter, ASHA SIG 12) + 100 patients | Publish **50 Free Bilingual `E-04 TherapyBoard` Templates** (Stroke Aphasia, Post-Extubation ICU, Pediatric Autism, Pharmacy/Outing) that open in 1 click inside the Chrome 139+ Workbench + leverage the **`#BuildHybridAI 2026` `firebase.blog` Feature Post**. | Viral factor **`k = 1.85`** (1 SLP invites 4–8 patients; each patient connects 2 family caregivers via `roomCode`) |
| **First 10,000 Users (Months 3–12)** | 250 paying SLP clinics, 40 hospital neuro-rehab departments, 5 NGO/CSR disability networks | B2B2C clinic-led distribution + Corporate CSR sponsorship under Schedule VII (Promoting Healthcare & Disability Inclusion) + State RPwD Act digital accessibility pilots. | Blended CAC **`₹420 ($5.00)`** per active communicator (driven by zero-cost clinic referrals) |

---

## 3. Strategic Partnerships (NGOs, Hospitals, Corporates & Government)

| Partner Category | Target Organizations | Partnership Value Exchange |
|---|---|---|
| **Clinical & Academic Bodies** | **All India Institute of Speech and Hearing (AIISH Mysuru)**, **ISHA**, **NIMHANS Bengaluru** (Neuro-Rehab), **ASHA SIG 12 (AAC)** | Co-validate `VoxBench-AAC-2026` Indic clinical boards (`E-04`) and publish joint peer-reviewed studies on `<140ms` edge-cloud hybrid AAC. |
| **Disability NGOs & Foundations** | **Nayi Disha Resource Centre**, **Action For Autism (New Delhi)**, **Spastics Society of Karnataka (ADAPT)**, **Indian Stroke Association** | Distribute the forever-free `VoxBridge Citizen` Android app to low-income families; train parents on the `YesNoOverlay` caregiver loop (`F-07`). |
| **Corporate CSR & Tech Ecosystem** | **Google AI Futures Fund × Accel Atoms**, **Rainmatter Foundation (Zerodha)**, **Tata Trusts / Infosys Foundation** | Fund ₹450/year CSR packs for rural district disability rehabilitation centres (DDRCs) while showcasing sovereign edge AI on low-cost devices. |

---

## 4. Government Pilot & GeM Procurement Path (India B2G)

1. **Statutory Hook:** Under **Sections 40 & 42 of the Rights of Persons with Disabilities (RPwD) Act, 2016** and the **Supreme Court of India's 2024–2025 Mandatory Accessibility Directives**, state health departments and special schools are legally mandated to provide accessible digital communication tools.
2. **National Institute Validation:** Initiate a 60-day pilot with **NIEPMD (National Institute for Empowerment of Persons with Multiple Disabilities, Chennai)** and **ALIMCO (Artificial Limbs Manufacturing Corporation of India)** under the **ADIP Scheme** (Assistance to Disabled Persons for Purchase/Fitting of Aids and Appliances), which already subsidizes smartphones/tablets for persons with disabilities.
3. **GeM (Government e-Marketplace) Empanelment:** Register `VoxBridge Sovereign DPI Pack` under DPIIT Startup India relaxations (exempt from prior turnover and experience requirements under GFR 2017 Rule 170/173) for direct state district hospital and Sarva Shiksha Abhiyan (Samagra Shiksha) special-education procurement.

---

## 5. Messaging Matrix by Audience

| Audience | Core Hook (1 Sentence) | Proof Point to Highlight |
|---|---|---|
| **#BuildHybridAI 2026 Judges (Ankita Saxena, Cynthia Jiang, Firebase Team)** | *"VoxBridge unites 4-mode Firebase AI Logic hybrid routing, Google Maps Grounding, and `gemini-3.8-flash-tts` across Android AICore and Chrome 139+ via Firestore Offline Persistence—cutting cloud inference costs by 86% while eliminating the 5-second AAC silence gap."* | Live `result.response.inferenceSource` HUD (`118ms · $0.00 · 0B PII` on-device vs cloud Maps + TTS) in the first 30 seconds of the demo video. |
| **Speech-Language Pathologists (SLPs)** | *"Stop spending 45 minutes manually building static grids—generate personalized 12-tile rehab boards in 2 seconds on Chrome 139+ and sync them live to your patient's phone."* | 9,216-token on-device `E-04 TherapyBoard` generator (`F-08`) + real-time `E-05` WPM/mastery tracking. |
| **Patients & Family Caregivers** | *"Point your camera at anything in the room to get 4 natural sentences in `<140ms`—even with zero Wi-Fi—and answer family Yes/No questions with a glance."* | Works 100% offline in Airplane Mode (`F-03`, `F-07`) and speaks in warm Hindi, Marathi, Tamil, or English (`F-06`). |
| **Hospital Directors & CSR Heads** | *"Replace ₹12 Lakh ($15,000) imported AAC hardware with a DPDP-compliant, zero-PII-egress software platform running on ₹8,000 Android tablets."* | `M-01 ONLY_ON_DEVICE` biometric airlock (`F-02`) + ₹3.09/user/month total operating cost (`COST.md`). |

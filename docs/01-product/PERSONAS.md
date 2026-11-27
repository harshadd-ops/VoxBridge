# User Personas — VoxBridge
> Project: VoxBridge · Owner: Product & UX Research · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [PRD](./PRD.md) · [USER_JOURNEYS](./USER_JOURNEYS.md) · [ACCESSIBILITY](../02-design/ACCESSIBILITY.md)

---

## Persona Overview Matrix

| Persona ID | Name & Age | Location & Languages | Clinical / Role Profile | Primary Device & Network | Core Features Used |
|---|---|---|---|---|---|
| **`P-01`** | **Ramesh Kulkarni (64)** | Pune, Maharashtra · Marathi, Hindi, English | Post-stroke expressive (Broca's) aphasia & right-side hemiparesis | Android smartphone (`com.vakyam.app`, Redmi/Pixel mounted on wheelchair), spotty hospital/home 4G | `F-01`, `F-02`, `F-03`, `F-04`, `F-05`, `F-06`, `F-07`, `F-09` |
| **`P-02`** | **Ananya Kulkarni (34)** | Pune, Maharashtra · Marathi, Hindi, English | Working software QA analyst & primary family caregiver for Ramesh | Desktop Chrome 139+ at office & mobile browser at home | `F-07`, `F-08`, `F-09`, `E-03 CaregiverPrompt` |
| **`P-03`** | **Dr. Meera Nair (38)** | Mumbai & Bengaluru · English, Hindi, Marathi, Malayalam | Senior Speech-Language Pathologist (SLP), MASLP, 35 active neuro-rehab patients | Desktop Chrome 139+ on clinic laptop (16 GB RAM, 60 GB free SSD) | `F-01`, `F-07`, `F-08`, `F-09`, `E-04 TherapyBoard`, `E-05` |
| **`P-04`** | **Aarav Sharma (9)** | Gurugram, Delhi NCR · Hindi, Hinglish, English | Child with non-speaking autism (ASD Level 3) & sensory sensitivity | Android tablet (`com.vakyam.app`) in inclusive classroom (frequent Wi-Fi dead zones) | `F-02`, `F-03`, `F-06`, `F-07`, `F-10` |

---

## 1. `P-01`: Ramesh Kulkarni — Post-Stroke Expressive Aphasia Communicator

### Demographics & Clinical Context
- **Age / Occupation:** 64, retired civil engineer in Kothrud, Pune. Suffered a left-hemisphere ischemic stroke 8 months ago resulting in severe expressive aphasia (intact comprehension, unable to vocalize full sentences) and right-arm motor weakness.
- **Device & Connectivity:** Uses a mid-range/flagship Android phone (`minSdk 26+`, AICore-capable) mounted on his wheelchair tray or held in his left hand. Frequently visits hospital basements (radiology/physiotherapy) where cellular 4G/5G drops to zero.
- **Languages:** Understands English, Hindi, and Marathi; prefers speaking to his grandchildren and local chemist in **Marathi or Hindi**, and to his neurologist in **English**.

### Day in the Life & Current Pains
- At 8:00 AM, Ramesh wants to ask Ananya (`P-02`) whether he already took his blood-pressure tablet (`Telma 40`) sitting on the dining table.
- With traditional symbol-grid AAC apps (`cboard`), he must tap `Health` → `Medicines` → `Morning` → `Question`, taking **14 seconds** while his hand tremors cause mis-taps.
- When he tried a cloud-only voice app, it froze for 3 seconds in the hospital corridor and spoke in a robotic English accent that could not pronounce Marathi words.
- **Sourced Research Quote:** *"Conversations move fast; by the time I finish building a sentence in four folders, my family has already changed the subject."* — Aphasia AAC user study, Xu et al. (*Speak Ease*, `arXiv:2503.17479`, 2025).

### Goals with VoxBridge
- Point his rear camera (`"Scene"`, `F-03`) at the pill strip and water glass, tap or gaze-dwell once, and have `M-02` (`PREFER_ON_DEVICE`) generate `"Did I already take my morning blood pressure tablet?"` in **118ms** even in Airplane Mode.
- Use front-camera eye-gaze dwell and natural smiling affect (`F-02`, `M-01 ONLY_ON_DEVICE`) so his warm tone (`WARM_HAPPY`) is preserved without uploading his face to the cloud.
- Tap `"Speak in Marathi"` (`F-06`) so `M-04` (`gemini-3.8-flash-tts`) voices the sentence naturally and caches the audio file locally forever.

### What Would Make Him Stop Using It
- Any delay over 1.5 seconds when selecting basic daily tiles, accidental camera uploads of his home/family to external servers, or the app failing when hospital Wi-Fi drops.

---

## 2. `P-02`: Ananya Kulkarni — Primary Family Caregiver

### Demographics & Context
- **Age / Role:** 34, full-time QA Lead working in Hinjewadi IT Park, Pune while coordinating her father Ramesh's (`P-01`) home nurse and neurology appointments.
- **Device & Connectivity:** Uses **Desktop Chrome 139+** on her work laptop and Chrome on her phone during commutes.

### Day in the Life & Current Pains
- While at work or in the kitchen, Ananya needs quick confirmation from Ramesh (`"Did the physiotherapist arrive?"` or `"Are you having any dizziness right now?"`).
- Ramesh cannot type a WhatsApp reply or speak on a voice call. Standard AAC apps have zero remote caregiver question-and-answer integration.

### Goals with VoxBridge
- Open the **Chrome 139+ Caregiver Workbench** (`F-08`), enter their 6-character `roomCode` (`VX94KP`, `E-01`), and send a live `CaregiverPrompt` (`E-03`, `API-07`).
- Have Ramesh's Android phone immediately pop up the high-contrast `YesNoOverlay` (`F-07`) regardless of which screen mode he is in (`handleRemoteCaregiverPrompt`), so Ramesh can gaze-dwell or head-nod `YES` or `NO` in `<2 seconds` and Ananya sees the green `ANSWERED: NO (1.4s)` badge live on her browser.

### What Would Make Her Stop Using It
- Complicated multi-step account onboarding (solved via 1-click Anonymous Auth + 6-char `roomCode`) or missed prompts when Ramesh's screen is in Gaze or QuickChat mode.

---

## 3. `P-03`: Dr. Meera Nair — Speech-Language Pathologist (SLP)

### Demographics & Clinical Context
- **Age / Role:** 38, Clinical Director at a Neuro-Rehab & Speech Therapy Clinic in Mumbai; member of the Indian Speech and Hearing Association (ISHA). Manages 35 aphasic and pediatric AAC patients.
- **Device & Connectivity:** Uses **Desktop Chrome 139+** on a Windows/macOS clinic workstation.

### Day in the Life & Current Pains
- Spending 45 minutes per patient manually creating custom situational communication boards (e.g., `"Visiting Apollo Pharmacy"`, `"Ordering at Udupi Café"`, `"Cardiology Checkup"`), exporting PDFs, and finding that families never load them onto the patient's phone.
- Frustrated by commercial vendors charging ₹25,000–₹1,20,000 ($300–$1,500) per software license or locking boards behind monthly paywalls.
- **Sourced Practitioner Quote:** *"Vendors are charging subscription fees just to keep a child's vocabulary synced between the therapy iPad and home—and we still spend hours building boards by hand."* — `r/slp` practitioner thread (`reddit.com/r/slp/comments/1d3f8vz`).

### Goals with VoxBridge
- Click `"Activate On-Device AI"` (`initializeDeviceModel()`) on the **Chrome 139+ SLP Workbench** (`F-08`) and use Chrome's **9,216-token local Gemini Nano 4** (`M-02`) to generate a tailored 8-tile `TherapyBoard` (`E-04`) from the patient's recent `UtteranceEvent` (`E-02`) and `LexiconEntry` (`E-05`) mastery logs at **$0.00 inference cost**.
- Click `"Push Board to Patient Device"` (`API-08`) so Firestore Offline Sync (`F-07`) automatically injects the new board into Ramesh's Android `QuickChatManager` in `<250ms`.
- Inspect the **Live Hybrid FinOps & Provenance HUD** (`F-09`) to verify that 0 bytes of patient PHI leaked to the cloud.

### What Would Make Her Stop Using It
- If board generation required paying per-token cloud API bills for every draft, or if pushed boards required the patient to manually import JSON files.

---

## 4. `P-04`: Aarav Sharma — Pediatric Non-Speaking Autism Communicator

### Demographics & Context
- **Age / Context:** 9-year-old student in an inclusive primary school in Gurugram; diagnosed with non-speaking autism (ASD Level 3) and fine-motor dyspraxia.
- **Device & Connectivity:** Uses an Android tablet/phone (`com.vakyam.app`) in classrooms where school Wi-Fi is restricted or offline.

### Day in the Life & Current Pains
- Needs large, predictable, high-contrast (`>=64dp`) visual tiles to express sensory overload (`"Too loud, need quiet corner"`), hunger, or classroom participation (`"I want to show my drawing"`).
- School privacy policies strictly forbid uploading classroom camera photos containing other children's faces to external cloud servers (India DPDP Act 2023 §9 Children's Data protection).

### Goals with VoxBridge
- Point the tablet camera at his art desk or lunchbox (`F-03`) knowing that `M-01 privacyVaultModel` (`ONLY_ON_DEVICE`) guarantees **0 bytes of classmate/child photos ever leave the device** (`F-02`, `F-09`).
- Hear expressive, warm Hindi/English voice output (`F-06`) from locally cached `AudioManager` audio files with zero network lag.

### What Would Make His Parents/School Stop Using It
- Any possibility of raw classroom photos being transmitted to a cloud server, or cluttered, low-contrast UI buttons smaller than `64dp`.

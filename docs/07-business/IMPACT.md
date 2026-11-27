# Social, Clinical & Economic Impact Thesis (`IMPACT.md`)
> Project: VoxBridge · Owner: Impact & Clinical Outcomes Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [VISION](../00-overview/VISION.md) · [PERSONAS](../01-product/PERSONAS.md) · [BUSINESS_MODEL](./BUSINESS_MODEL.md)

## 1. Theory of Change

According to the **World Health Organization (WHO) and UNICEF Global Report on Assistive Technology**, **2.5 billion people** need assistive products globally, yet **fewer than 10% in low- and middle-income countries** have access. For over **97 million non-speaking individuals** (stroke survivors with expressive aphasia, children with non-speaking autism, cerebral palsy, and ALS/MND patients), two barriers silence their daily lives:
1. **The 5-Second Conversational Death Valley:** Navigating 4–6 nested static symbol folders at **8–12 words per minute** (`arXiv:2503.17479`) or waiting 2.5 seconds for a cloud LLM causes conversation partners to interrupt, speak over them, or walk away.
2. **The ₹21,000–₹12.5 Lakh ($249–$15,000) Hardware & Subscription Paywall:** Commercial AAC systems lock out 90%+ of Indian and global South families and fail when 4G drops or when speaking regional Indic languages.

```mermaid
flowchart LR
    Inputs["Technical Inputs (F-01..F-10)\n- On-Device Gemini Nano 4 (<140ms, ₹0)\n- Front-Cam Gaze + Smile (0B PII)\n- Rear-Cam 'Scene' 4-Tile Reflex\n- Cloud Maps + gemini-3.8-flash-tts\n- Chrome 139+ SLP Workbench Sync"] --> Outputs["Immediate Clinical Outputs\n- 1-Tap Scene-Grounded Speech\n- 87.4% Keystroke Saving Rate\n- 2s SLP Therapy Board Creation\n- Instant Caregiver Yes/No Loop"]
    Outputs --> Outcomes["Medium-Term Human Outcomes\n- 3.4x Faster Conversational Turn-Taking\n- 98% Hardware Cost Reduction (BYOD)\n- Bilingual Indic & English Inclusion\n- Reduced Caregiver Burnout"]
    Outcomes --> Impact["Systemic Societal Impact\n- Restored Human Agency & Dignity\n- Independent Community Participation\n- Sovereign Zero-Cost Assistive DPI"]
```

---

## 2. Quantified Impact Metrics & Measurement Framework

| Impact Dimension | Metric Definition | Baseline (Status Quo Static / Hardware AAC) | `VoxBridge` Target | How Measured in Product (`E-02`..`E-06`) |
|---|---|---|---|---|
| **Conversational Latency (Turn-Taking Window)** | Time from scene capture / intent selection to 4 actionable first-person sentence tiles (`F-03`) | `4,500ms – 12,000ms` (4–6 folder taps) or `2,200ms` (cloud-only LLM) | **`< 140ms` (`118ms` p50 on-device)** | Logged automatically in `E-06 HybridTelemetryEvent.latencyMs` |
| **Effective Communication Rate (WPM & KSR)** | Words per minute & Keystroke Saving Rate (`KSR %`) during real conversation | `8–12 WPM` (`38%` KSR) | **`28–42 WPM` (`87.4%` KSR)** | Logged in `E-05 TypingTrial` and `E-02 UtteranceEvent` |
| **Affordability & Financial Inclusion** | Upfront device/software cost + monthly recurring fee to patient family | `$249 – $15,000` (`₹21,000 – ₹12.5L`) + `$9.99/mo` | **₹0 ($0.00) on existing Android phone** | Tracked via active `Citizen Tier` rooms (`E-01`) |
| **Clinician Productivity Multiplier** | Time required for an SLP to design and deploy a personalized 12-tile scenario board (`F-08`) | `35 – 45 minutes` per patient board | **`< 30 seconds`** (2s local Nano 4 generation + clinician review) | Timestamp delta on `E-04 TherapyBoard` creation -> approval |
| **Offline & Vernacular Continuity** | `%` of core AAC actions succeeding with zero internet connectivity | `0%` for cloud-only AI apps (`Gaze-Link`) | **`100%` core reflex (`M-01`, `M-02`, cached TTS)** | Verified by `inferenceSource == "ON_DEVICE"` & offline cache hits |

---

## 3. United Nations Sustainable Development Goals (SDG) Mapping

| UN SDG | Specific Target | `VoxBridge` Contribution |
|---|---|---|
| **SDG 3: Good Health and Well-Being** | **Target 3.4 & 3.8** (Universal health coverage, neuro-rehabilitation, and mental health support) | Accelerates post-stroke aphasia speech rehabilitation and eliminates patient isolation and depression caused by sudden loss of speech. |
| **SDG 4: Quality Education** | **Target 4.5 & 4.a** (Equal access to all levels of education for persons with disabilities) | Equips children with non-speaking autism and cerebral palsy with a free, bilingual classroom communicator synced to their special-ed teacher's Chrome 139+ Workbench. |
| **SDG 10: Reduced Inequalities** | **Target 10.2** (Empower and promote the social, economic, and political inclusion of all, irrespective of disability or language) | Bridges the English-only edge AI gap via language-aware hybrid routing (`F-06`) and Google Maps Grounding (`F-05`) so non-speaking citizens can navigate pharmacies, transit stations, and public offices independently. |

---

## 4. Human Impact Stories (The Mike Ross Lens)

1. **Ramesh Kulkarni (64, Retired Civil Engineer in Pune — Post-Stroke Expressive Aphasia):**
   - *Before `VoxBridge`:* Six weeks after a left-hemisphere ischemic stroke, Ramesh understood everything around him but could only utter single syllables. In the hospital basement ward with patchy cellular reception, cloud apps spun endlessly, and tapping through tiny English symbol grids frustrated him to tears when he simply wanted to ask his daughter in Marathi whether he had taken his morning blood pressure tablet.
   - *With `VoxBridge`:* Ramesh points his phone's rear `"Scene"` camera at his bedside pill organizer. In **118ms with zero internet**, on-device Gemini Nano 4 (`M-02`) presents 4 large high-contrast tiles. When his daughter steps into the kitchen, she sends a quick check-in from her laptop (`"Do you want warm dal-rice for lunch?"`); `YesNoOverlay` pops up on Ramesh's screen (`F-07`), and with one left eye-gaze dwell, his `"YES"` lights up her Workbench.
2. **Aarav (9, Student with Non-Speaking Autism in Bengaluru) & Priya (Speech-Language Pathologist):**
   - *Before `VoxBridge`:* Priya spent every Sunday evening manually building static PECS symbol boards that Aarav's parents couldn't sync onto their Android phone at home.
   - *With `VoxBridge`:* On her clinic desktop running **Chrome 139+**, Priya clicks **"Generate Next-Day Therapy Board"** (`F-08`). Local Gemini Nano 4 (`9,216-token` context) analyzes Aarav's mastered `E-05 LexiconEntry` words and generates a custom 12-tile *School Canteen & Playground* board at **$0.00 cost**, syncing instantly via **Cloud Firestore** into Aarav's `QuickChatManager`.

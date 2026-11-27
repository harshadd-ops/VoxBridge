# Financial Projections, Unit Economics & Funding Strategy (`FINANCIALS.md`)
> Project: VoxBridge · Owner: CFO & Ventures Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [COST](../05-ops/COST.md) · [BUSINESS_MODEL](./BUSINESS_MODEL.md) · [GTM](./GTM.md)

## 1. Unit Economics per Customer Segment (`Default Alive` Economics)

Because **86.2% of inference runs on the user's local NPU/GPU at ₹0.00 cost** (`M-01 ONLY_ON_DEVICE` and `M-02 PREFER_ON_DEVICE`), `VoxBridge` achieves software-grade **88%–91% gross margins** even while supporting a **10:1 ratio of free B2C communicators to paid B2B clinician/institutional seats**:

| Metric | **B2B Clinician Pro** (India: ₹1,499/mo · Global Blended: ₹2,400/mo [$28.40]) | **Hospital / School Enterprise** (₹1,20,000/yr [₹10,000/mo]) | **CSR / State DPI Sponsored Pack** (₹450/beneficiary/yr [₹37.50/mo]) |
|---|---:|---:|---:|
| **Monthly Recurring Revenue (MRR) per Unit** | **₹2,400 ($28.40)** | **₹10,000 ($118.34)** | **₹37.50 ($0.44)** |
| **Supported Communicators per Unit** | Up to 25 patients *(avg 12 active + 10 free community users subsidized)* | Up to 150 patients *(avg 85 active)* | 1 sponsored beneficiary |
| **All-In Monthly Cloud + AI COGS (`₹3.09 / user / mo` from `COST.md`)** | ₹68 ($0.80) | ₹263 ($3.11) | ₹3.09 ($0.037) |
| **Payment Gateway & Support Overhead (`5%`)** | ₹120 ($1.42) | ₹500 ($5.92) | ₹1.88 ($0.022) |
| **Monthly Gross Profit per Unit** | **₹2,212 ($26.18)** | **₹9,237 ($109.31)** | **₹32.53 ($0.385)** |
| **Gross Margin (`%`)** | **`92.2%`** | **`92.4%`** | **`86.7%`** |
| **Customer Acquisition Cost (CAC)** | ₹4,800 ($57) *(organic `r/slp`, ISHA, `roomCode` loop)* | ₹35,000 ($414) *(direct clinic/school sales)* | ₹45 ($0.53) *(bulk NGO/CSR onboarding)* |
| **CAC Payback Period** | **2.2 Months** | **3.8 Months** | **1.4 Months** *(Upfront annual grant)* |
| **36-Month Net Lifetime Value (LTV @ 2.5% monthly churn)** | **₹61,400 ($726)** | **₹2,88,000 ($3,408)** | **₹1,050 ($12.42)** |
| **LTV : CAC Ratio** | **`12.8x`** | **`8.2x`** | **`23.3x`** |

---

## 2. Three-Year Financial Projections (FY 2027 – FY 2029)

### Key Operating Assumptions
- **Exchange Rate:** `1 USD = ₹84.50 INR`.
- **On-Device Offload Ratio:** `86.2%` in Year 1 rising to `91.0%` by Year 3 as Android AICore and Chrome 139+ desktop penetration expand and local `AudioManager` TTS caches mature.
- **Free-to-Paid Ratio:** Every paying SLP clinician or hospital ward supports 12–85 patients while our low ₹3.09/user/mo COGS effortlessly carries 100% free independent B2C users.

| Financial Line Item | **Year 1 (2027)** *(Post-Hackathon Seed & Clinical Rollout)* | **Year 2 (2028)** *(India + US SLP & Hospital Expansion)* | **Year 3 (2029)** *(National DPI + Global Scale)* |
|---|---:|---:|---:|
| **Total Active Communicators (Free + Sponsored + Clinic)** | **12,000** | **85,000** | **420,000** |
| **Paying B2B SLP Clinician Seats (`₹2,400/mo` blended)** | 320 seats | 2,100 seats | 8,500 seats |
| **Paying Hospital Wards & School Districts (`₹1.2L/yr` blended)** | 35 facilities | 220 facilities | 900 facilities |
| **CSR & Government ADIP/DPI Beneficiaries (`₹450/yr`)** | 4,000 beneficiaries | 35,000 beneficiaries | 180,000 beneficiaries |
| **Annual Recurring Revenue (ARR — `₹ Crore` / `$ USD`)** | **₹1.52 Cr ($180K)** | **₹10.27 Cr ($1.22M)** | **₹43.38 Cr ($5.13M)** |
| **Total Cloud + AI + Firestore COGS (`COST.md` rates)** | ₹0.045 Cr ($5.3K) | ₹0.29 Cr ($34.3K) | ₹1.28 Cr ($151K) |
| **Gross Profit (`₹ Crore` / `$ USD`)** | **₹1.475 Cr ($174.7K)** | **₹9.98 Cr ($1.18M)** | **₹42.10 Cr ($4.98M)** |
| **Gross Margin (`%`)** | **`97.0%`** *(Blended w/ annual B2G)* | **`97.2%`** | **`97.0%`** |
| **Engineering, Clinical Validation & GTM OpEx** | ₹1.15 Cr ($136K) | ₹5.40 Cr ($639K) | ₹18.50 Cr ($2.19M) |
| **EBITDA / Net Operating Cash Flow** | **+₹0.325 Cr (+$38.5K)** *(Default Alive!)* | **+₹4.58 Cr (+$542K)** | **+₹23.60 Cr (+$2.79M)** |

---

## 3. Non-Dilutive Grants, Hackathon Capital & Venture Funding Roadmap

| Capital Source | Target Amount (`₹` / `$`) | Strategic Fit & Eligibility | Target Timeline |
|---|---|---|---|
| **1. `#BuildHybridAI 2026` Grand Prize + Platform Prize Stack** | **$13,000 USD (`~₹11.0 Lakh`)** *(Non-dilutive cash)* | $10,000 Grand Prize + $3,000 Best Web/Chrome or Best Android + Official `firebase.blog` Feature Post & Firebase Team Interview. Covers **30+ months of 10,000-user cloud infrastructure (`₹30,930/mo`)** out of pocket! | **Dec 21, 2026** |
| **2. Startup India Seed Fund Scheme (SISFS) & MeitY Startup Hub (TIDE 2.0 / GENESIS)** | **₹20 Lakh Grant + ₹50 Lakh Convertible Debenture (`~₹70 Lakh / $83K`)** | Healthcare & Assistive ICT priority sector under MeitY TIDE 2.0 at incubators like SINE IIT Bombay / C-CAMP Bengaluru. | **Q1 2027** |
| **3. BIRAC BIG (Biotechnology Ignition Grant) — Assistive & Rehab MedTech** | **₹50 Lakh (`~$59K` Non-dilutive Grant)** | Supports clinical validation of post-stroke aphasia and neuro-rehabilitation assistive technologies in partnership with AIISH/NIMHANS. | **Q2 2027** |
| **4. Accel Atoms × Google AI Futures Fund & Rainmatter Health (Seed Round)** | **$1.5M – $2.0M USD (`~₹12.5 – ₹17 Crore`)** | Accel Atoms + Google AI Futures Fund specifically co-invests up to $2M in Indian founders building category-defining applications on Google's Gemini Nano + Cloud Gemini stack; Rainmatter backs long-term Indian health inclusion. | **Q3 2027** |

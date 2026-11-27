# Assistive Technology & CDSCO / FDA SaMD Classification (`MEDICAL_DEVICE.md`)
> Project: VoxBridge · Owner: Clinical & Regulatory Affairs Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [RESPONSIBLE_AI](../04-ai/RESPONSIBLE_AI.md) · [COMPLIANCE](./COMPLIANCE.md) · [PRIVACY](./PRIVACY.md)

## 1. Regulatory Boundary: Assistive Communication Tool vs. Diagnostic Medical Device

A critical regulatory distinction across **India's Central Drugs Standard Control Organization (CDSCO — Medical Devices Rules, 2017)**, the **US Food and Drug Administration (FDA — 21st Century Cures Act §3060 / Speech-Generating Devices 21 CFR §890.3710)**, and the **EU Medical Device Regulation (MDR 2017/745)** separates **autonomous diagnostic/therapeutic Software as a Medical Device (SaMD)** from **Augmentative and Alternative Communication (AAC) & Speech Rehabilitation Support Software**.

> [!IMPORTANT]
> **`VoxBridge` Intended Use Statement:**
> `VoxBridge` is an **Augmentative and Alternative Communication (AAC) and Speech-Language Pathology (SLP) workflow support platform** intended to help individuals with speech or motor impairments express their own thoughts and communicate with caregivers and clinicians. **`VoxBridge` does NOT diagnose, cure, mitigate, treat, or prevent disease, nor does it autonomously interpret clinical physiological data to make medical decisions.**

---

## 2. Jurisdiction-by-Jurisdiction Classification Analysis

| Regulatory Authority | Applicable Legal Provision | Classification of `VoxBridge` | Licensing / Exemption Status |
|---|---|---|---|
| **India — CDSCO (Medical Devices Rules, 2017 & 2020 SaMD Notification)** | Rule 4 & First Schedule (Software intended for diagnosis/monitoring/treatment vs. general assistive communication aids) | **Non-Diagnostic Assistive Communication Software** (or **Class A — Low Risk** if bundled with dedicated hospital bedside hardware) | **Exempt from Class B/C/D clinical investigation.** Software-only BYOD deployment on consumer Android/Chrome devices requires zero pre-market CDSCO manufacturing licence; optional Class A online self-registration (`cdscomdonline.gov.in`) for institutional hospital tenders. |
| **India — ICMR Ethical Guidelines for AI in Biomedical Research & Healthcare (2023)** | Section 4 (Autonomy, Clinician-in-the-Loop, Data Privacy & Local Validation) | **Assistive & Rehabilitation AI Support System** | Complies via 100% human utterance selection, SLP approval of `E-04 TherapyBoard`, and `0B` raw biometric egress (`M-01 ONLY_ON_DEVICE`). |
| **United States — FDA (21 CFR §890.3710 & 21st Century Cures Act §3060(a))** | **21 CFR §890.3710 (*Powered Communication System*)** & Non-Device Clinical Decision/Communication Support | **Class I — 510(k) Exempt** (Product Code `ILQ` — Powered Communication System) | **Exempt from FDA 510(k) premarket notification** under 21 CFR §890.3710(b), subject only to general controls when marketed as a dedicated speech-generating system. |
| **United States — CMS / Medicare & Medicaid Reimbursement** | **HCPCS Code `E2510` / `E2511`** (Speech Generating Device / Software) & **CPT Codes `92607` / `92608`** (SLP Evaluation for AAC Prescription) | **Reimbursable AAC Software & SLP Evaluation Workbench** | Enables SLP clinics using the Chrome 139+ Workbench (`F-08`) to bill existing CPT `92607` ($135–$185) and `92608` evaluation codes using `E-05 TypingTrial` and `E-02 UtteranceEvent` mastery reports. |
| **European Union — EU MDR (2017/745) & EU AI Act (2024/1689)** | MDR Annex VIII Rule 11 & EN 301 549 Assistive ICT | **General Assistive ICT / Class I Self-Declared** (when marketed for post-stroke rehab clinics) | Does not fall under High-Risk Annex III diagnostic AI under the EU AI Act; complies with Article 50 transparency via the `F-09` Provenance HUD. |

---

## 3. Clinical Safety Guardrails in Software Design (`IEC 62304` & `ISO 14971` Alignment)

Even as a Class I / 510(k)-exempt assistive communication platform, `VoxBridge` engineers four clinical safety controls inspired by **IEC 62304 (Medical Device Software Lifecycle)** and **ISO 14971 (Risk Management)**:

1. **Deterministic Emergency Communication Path (`Hazard Control HC-01`):**
   - If both cloud connectivity and local AICore Gemini Nano 4 fail simultaneously, `VoxBridge` never locks the screen: the communicator retains instant (`<10ms`) access to the deterministic `QuickChatManager` emergency phrases (`"I am in pain"`, `"I cannot breathe"`, `"Call my caregiver"`, `"Yes"`, `"No"`) and the `YesNoController` eye-gaze overlay.
2. **Non-Diagnostic Affective Framing (`Hazard Control HC-02`):**
   - Front-camera `smilingProbability` and `ClinicalContextHelper.kt` (`resolveFacialTone()`, `detectUrgencyLevel()`) are used solely to rank conversational tone options (`WARM_SMILING`, `NEUTRAL_FOCUSED`, `URGENT_DISTRESSED`) for the speaker's convenience—never labeled or presented to caregivers as a psychiatric or neurological diagnosis.
3. **Clinician Approval Gate on Therapy Boards (`Hazard Control HC-03`):**
   - When the Chrome 139+ SLP Workbench (`F-08`) generates a 12-tile `E-04 TherapyBoard` using on-device Gemini Nano 4, the board remains in `DRAFT` state until the human Speech-Language Pathologist or caregiver explicitly clicks **"Approve & Sync to Patient Device"**.
4. **Zero Medication Dosing Advice (`Hazard Control HC-04`):**
   - System prompts in `PROMPTS.md` (`M-02`, `M-03`, `M-04`) strictly prohibit generating medical dosage instructions or clinical diagnoses when a pill bottle is visible in a rear-camera `"Scene"` capture; tiles are restricted to first-person questions directed at the human caregiver or pharmacist (e.g., *"Did I already take my morning tablet?"*).

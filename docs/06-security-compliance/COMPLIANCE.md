# Regulatory & Statutory Compliance Matrix (`COMPLIANCE.md`)
> Project: VoxBridge · Owner: Legal & Regulatory Affairs Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [PRIVACY](./PRIVACY.md) · [MEDICAL_DEVICE](./MEDICAL_DEVICE.md) · [ACCESSIBILITY](../02-design/ACCESSIBILITY.md)

## 1. Comprehensive Statutory & Regulatory Compliance Table (India + Global)

Per `<skills_root>/war-room-council/references/law-checklist.md`, every applicable Indian and international regulation has been audited against `VoxBridge`'s architecture:

| Regulation / Standard | Jurisdiction | Applicability & Core Requirement | How `VoxBridge` Complies in MVP (`#BuildHybridAI 2026`) | Production v1 Readiness Requirement | Owner |
|---|---|---|---|---|---|
| **#BuildHybridAI 2026 Official Rules (§6 & §8)** | Global (Devpost / Google LLC) | Must call **Firebase AI Logic** (`firebase/ai`, `firebase-ai-ondevice`) at runtime for both on-device and cloud inference; enforce **Firebase App Check**; include **Apache-2.0 `LICENSE`**; submit `<= 3:00` video. | 100% compliant: 4-mode `FirebaseHybridAIManager` (`F-01`), `AppCheckInstaller` split (`F-10`), root `Apache-2.0` `LICENSE`, live Hosting URL. | Maintain post-hackathon open-source reference repo for `firebase.blog` feature. | Engineering Lead |
| **Digital Personal Data Protection (DPDP) Act, 2023 & Draft Rules, 2025** | India (MeitY) | Itemized consent (§6), reasonable security safeguards (§8, up to ₹250 Cr penalty), children's data rules (§9), erasure rights (§12), breach notification (§8(6)). | `M-01 ONLY_ON_DEVICE` guarantees 0-byte raw face/photo egress (`F-02`); pseudonymous `roomCode` (`E-01`); zero ad/tracking SDKs; 1-tap room erasure. | Deploy Firestore in `asia-south1` (Mumbai) + integrate Consent Manager artefact aligned with DPDP Rules 2025. | DPO / Legal Lead |
| **Rights of Persons with Disabilities (RPwD) Act, 2016 (§40 & §42) & GIGW 3.0** | India (DEPwD / Supreme Court Directives 2024–2025) | Mandates accessible ICT, assistive communication tools, and WCAG 2.2 AA compliance across public and healthcare digital infrastructure. | High-contrast tactile UI (`>= 7:1` AAA contrast), `64dp` gaze/touch targets, full offline eye-gaze & `YesNoOverlay` support, Indic TTS (`F-06`). | Certify against BIS IS 17802 (Accessibility for ICT Products and Services) & empanel for state hospital/school procurement. | Design & Accessibility Lead |
| **CERT-In Directions (April 28, 2022)** | India (MeitY / CERT-In) | 6-hour cyber incident reporting, 180-day security log retention in India, NTP clock synchronization. | Structured PII-redacted `E-06 HybridTelemetryEvent` logs with NTP server timestamps and documented 6-hour incident playbook in `RUNBOOK.md`. | Automated log sink from Firestore (`asia-south1`) to immutable BigQuery 180-day audit dataset. | SRE Lead |
| **CDSCO Medical Devices Rules, 2017 & ICMR AI Guidelines (2023)** | India (MoHFW / CDSCO) | Distinguishes clinical diagnostic/therapeutic Software as a Medical Device (SaMD) from non-diagnostic assistive communication tools. | Scoped strictly as an **Assistive Communication & Speech Rehab Support Tool (Non-Diagnostic AAC)**; clinician approves all `E-04` boards (`MEDICAL_DEVICE.md`). | File voluntary Class A (Low Risk) assistive software notification if bundled with dedicated hospital hardware. | Clinical & Regulatory Lead |
| **US HIPAA Privacy & Security Rules (45 CFR Part 160 & 164)** | United States (HHS OCR) | Safe Harbor de-identification (18 identifiers) and Business Associate Agreement (BAA) before transmitting Protected Health Information (PHI) to cloud vendors. | `M-01 ONLY_ON_DEVICE` strips names, faces, and Rx identifiers locally so cloud calls (`M-03`, `M-04`) carry only de-identified object tags and phrases. | Switch cloud backend from `GoogleAIBackend` to `VertexAIBackend` under a signed Google Cloud HIPAA BAA for US clinic customers. | Security & Compliance Lead |
| **US FTC Act Section 5 (Deceptive AI & Privacy Claims)** | United States (FTC) | Prohibits claiming "100% private on-device AI" if the SDK silently falls back to the cloud with sensitive user data. | Sensitive face/tone inspection uses **`InferenceMode.ONLY_ON_DEVICE` (`M-01`)** (which never falls back to cloud), and the `F-09` HUD discloses `ON_DEVICE` vs `IN_CLOUD` on every turn. | Maintain automated CI tests verifying `M-01` never switches to `PREFER_ON_DEVICE`. | AI Lead |
| **EU AI Act (Regulation (EU) 2024/1689) & European Accessibility Act (EAA 2025)** | European Union | Article 50 AI provenance disclosure (enforced Aug 2026); EAA accessibility standards for communication software (enforced June 2025). | Live `result.response.inferenceSource` HUD (`F-09`) satisfies Art. 50 transparency; multimodal gaze/touch/voice meets EAA EN 301 549. | Publish formal EU Declaration of Conformity (EN 301 549). | Compliance Lead |
| **US DOJ ADA Title II Web & Mobile Accessibility Rule (April 2026 Enforcement)** | United States (DOJ) | Mandates WCAG 2.1/2.2 AA compliance for all public school district and state/local healthcare web & mobile apps by April 2026. | Built to WCAG 2.2 AA/AAA specifications with keyboard, switch, touch, and eye-gaze navigation (`ACCESSIBILITY.md`). | Provide VPAT 2.5 (Voluntary Product Accessibility Template) for US public school district SLP buyers. | Design Lead |

---

## 2. Licences, Open-Source Governance & Third-Party Dependencies

- **Repository Licence:** **Apache License 2.0 (`Apache-2.0`)** at `VoxBridge/LICENSE` (visible in GitHub's "About" widget per `#BuildHybridAI 2026` Stage 1 Gate).
- **Third-Party Dependency Audit:**
  - `com.google.firebase:*` (`firebase-ai`, `firebase-ai-ondevice`, `firebase-firestore`, `firebase-auth`, `firebase-config`, `firebase-appcheck-*`): **Apache-2.0** (Google LLC).
  - `firebase` Web SDK (`v12.5.0+` / `v13.0.0+`), `react` (`v19`), `vite`, `tailwindcss`: **Apache-2.0 / MIT**.
  - OpenCV / ML Kit Face Detection (`com.google.mlkit:face-detection`): **Apache-2.0 / Google ML Kit Terms**.
  - Zero GPL/AGPL copyleft dependencies.

---

## 3. Enterprise & Healthcare Certifications Roadmap

```mermaid
flowchart LR
    M0["Hackathon MVP (Nov 2026)\n- Apache-2.0 Open Source\n- WCAG 2.2 AA/AAA Design\n- DPDP & HIPAA Safe Harbor Split-Brain\n- Mandatory App Check (F-10)"] --> M1["Q1 2027 (Pilot Clinics & Schools)\n- VPAT 2.5 / EN 301 549 Attestation\n- Google Cloud HIPAA BAA (VertexAIBackend)\n- CERT-In Empanelled Security Audit"]
    M1 --> M2["Q3 2027 (District & Hospital Scale)\n- SOC 2 Type II & ISO/IEC 27001:2022\n- ISO/IEC 42001:2023 (AI Management System)\n- ABDM Health Facility / Sandbox Integration"]
```

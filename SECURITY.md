# Security Policy (`SECURITY.md`)
> Project: VoxBridge · Owner: Security & Privacy Team · Last updated: 2026-11-27
> Related: [SECURITY_ARCHITECTURE.md](./docs/06-security-compliance/SECURITY_ARCHITECTURE.md) · [THREAT_MODEL.md](./docs/06-security-compliance/THREAT_MODEL.md) · [PRIVACY.md](./docs/06-security-compliance/PRIVACY.md)

## 1. Supported Versions

| Version | Branch / Tag | Supported Status | Security Updates |
|---|---|---|---|
| **`v0.1.x` (`#BuildHybridAI 2026` Release)** | `main` | **Active / Supported** | Immediate patches + Remote Config hot-swaps |
| Pre-`v0.1.0` legacy prototypes | Archived | Unsupported | Upgrade to `v0.1.0+` |

---

## 2. Core Security & Privacy Guarantees (`F-02`, `F-10`)

1. **Zero Raw Biometric or Camera Media Egress (`F-02`):** Front-camera eye-gaze tracking (`JavaCamera2View`) and `GoogleFaceDetector.smilingProbability` facial tone classification execute strictly on-device via `M-01 privacyVaultModel` (`InferenceMode.ONLY_ON_DEVICE`) and `ClinicalContextHelper.kt`. Rear-camera `"Scene"` snapshots (`F-03`) are processed in-RAM as a single `<= 1024px` `Bitmap` and immediately recycled.
2. **Mandatory Firebase App Check Attestation (`F-10`):**
   - **Android Release Builds:** Attested via `PlayIntegrityAppCheckProviderFactory` (`app/src/release/.../AppCheckInstaller.kt`).
   - **Android Debug Builds:** Isolated to `app/src/debug/.../AppCheckInstaller.kt` (`DebugAppCheckProviderFactory`).
   - **Web Chrome 139+ Workbench:** Attested via `ReCaptchaEnterpriseProvider` with single-use replay protection (`useLimitedUseAppCheckTokens: true`).
3. **Zero Committed Secrets or Debug Tokens:** `.env*`, `local.properties`, and App Check debug tokens are strictly gitignored and enforced by automated CI checks in [`.github/workflows/ci-voxbridge.yml`](./.github/workflows/ci-voxbridge.yml).
4. **Server-Side Prompt Protection (`F-05`):** Cloud geospatial grounding prompts execute via **Firebase Server Prompt Templates (`templateGenerativeModel`)** and cannot be extracted or modified from client bundles.

---

## 3. Reporting a Vulnerability

We take the security and privacy of non-speaking communicators, patients, caregivers, and clinicians seriously.

- **Please DO NOT open a public GitHub issue for security vulnerabilities.**
- **Primary Reporting Channel:** Use GitHub's **Private Vulnerability Reporting** tab on this repository (`Security -> Report a vulnerability`) or email **`security@voxbridge.ai`** / **`privacy@voxbridge.ai`**.
- **What to Include:**
  1. Affected component (`Android app/`, `Chrome 139+ web/`, `firestore.rules`, or `Firebase AI Logic` configuration).
  2. Step-by-step reproduction instructions or proof-of-concept script.
  3. Potential impact on user privacy, AAC availability, or cloud billing quota.

---

## 4. Vulnerability Response & Disclosure SLAs

| Severity Tier | Acknowledgment SLA | Containment / Mitigation SLA | Patch Release & Disclosure |
|---|---|---|---|
| **Critical (PII Leak / App Check Bypass / Wallet Drain)** | **< 4 hours** | **< 6 hours** *(via Firebase Remote Config `force_on_device_only = true` or `firestore.rules` deploy; aligned with CERT-In 6-hour mandate)* | **< 24 hours** |
| **High (Auth / Cross-Room Firestore Access / Prompt Injection)** | **< 12 hours** | **< 24 hours** | **< 72 hours** |
| **Medium / Low (UI Spoofing / Non-Exploitable Dependency Warning)** | **< 48 hours** | **< 7 days** | Next scheduled release |

---

## 5. Full Security & Compliance Documentation Index

- **Security Architecture & OWASP LLM Top 10 Mitigations:** [`docs/06-security-compliance/SECURITY_ARCHITECTURE.md`](./docs/06-security-compliance/SECURITY_ARCHITECTURE.md)
- **STRIDE Threat Model & Abuse Cases:** [`docs/06-security-compliance/THREAT_MODEL.md`](./docs/06-security-compliance/THREAT_MODEL.md)
- **DPDP Act 2023 & HIPAA Safe Harbor Privacy Inventory:** [`docs/06-security-compliance/PRIVACY.md`](./docs/06-security-compliance/PRIVACY.md)
- **Regulatory & Statutory Compliance Matrix:** [`docs/06-security-compliance/COMPLIANCE.md`](./docs/06-security-compliance/COMPLIANCE.md)
- **CDSCO / FDA Class I Assistive Device Boundaries:** [`docs/06-security-compliance/MEDICAL_DEVICE.md`](./docs/06-security-compliance/MEDICAL_DEVICE.md)
- **Incident Playbooks & CERT-In Reporting Procedure:** [`docs/05-ops/RUNBOOK.md`](./docs/05-ops/RUNBOOK.md)

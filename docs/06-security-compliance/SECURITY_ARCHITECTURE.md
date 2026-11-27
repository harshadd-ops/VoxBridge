# Security Architecture (`SECURITY_ARCHITECTURE.md`)
> Project: VoxBridge · Owner: Chief Information Security Officer (CISO) · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [THREAT_MODEL](./THREAT_MODEL.md) · [PRIVACY](./PRIVACY.md) · [ADR-0004](../03-engineering/adr/ADR-0004-appcheck-debug-release-split.md)

## 1. Zero-Trust Client-to-Cloud Security Posture (`F-01`, `F-02`, `F-10`)

`VoxBridge` eliminates traditional server-middleware attack surfaces while solving the two biggest security vulnerabilities in client-side AI applications:
1. **Unrestricted Client Key / Denial-of-Wallet Abuse (`HN #47792521` €54k/13h Spike):** Mitigated via mandatory **Firebase App Check (`F-10`)** (`PlayIntegrityAppCheckProviderFactory` on Android release builds, `ReCaptchaEnterpriseProvider` with `useLimitedUseAppCheckTokens: true` on Web), **Firebase Spend Caps**, and **Remote Config circuit breakers**.
2. **Raw Biometric & Bystander Media Egress (`arXiv:2610.32079`):** Mitigated via **`M-01 privacyVaultModel` (`InferenceMode.ONLY_ON_DEVICE`, `F-02`)**, which guarantees that front-camera eye-gaze streams, `smilingProbability` facial tone vectors, and unredacted prescription/bystander photos never leave local device RAM.

```mermaid
flowchart LR
    subgraph DeviceTrust["1. Hardware & Origin Attestation (F-10)"]
        AndroidRel["Android Release APK\nPlayIntegrityAppCheckProviderFactory"]
        AndroidDbg["Android Debug APK (src/debug only)\nDebugAppCheckProviderFactory"]
        WebApp["Chrome 139+ Web Workbench\nReCaptchaEnterpriseProvider +\nuseLimitedUseAppCheckTokens: true"]
    end

    subgraph PrivacyGate["2. Local Privacy Airlock (F-02 / M-01)"]
        Vault["M-01: privacyVaultModel\n(ONLY_ON_DEVICE · 0B Raw Egress)\nFace/PII Scrubbing"]
    end

    subgraph CloudPlane["3. Attested Cloud Services"]
        Auth["Firebase Anonymous Auth\n(UID Session Binding)"]
        FS["Cloud Firestore\n(firestore.rules Room Scoping)"]
        AILogic["Firebase AI Logic Proxy\n(Server Prompt Templates)"]
    end

    AndroidRel --> Auth
    AndroidDbg --> Auth
    WebApp --> Auth
    Vault --> AILogic
    Auth --> FS
    Auth --> AILogic
```

---

## 2. Authentication, Attestation & Authorization Model

| Security Control | Implementation in `VoxBridge` | Verification / Enforcement Point |
|---|---|---|
| **Session Authentication** | **Firebase Anonymous Authentication** (`FirebaseAuth.getInstance().signInAnonymously()` inside `UserDataManager.onCreate()` on Android; `signInAnonymously(auth)` on Web). Zero password friction for motor-impaired AAC users while binding every Firestore write to a cryptographic `request.auth.uid`. | `firestore.rules` (`request.auth != null`) |
| **Android Build-Variant App Check Split (`F-10`, `ADR-0004`)** | Split across `app/src/debug/java/com/demo/opencv/firebase/AppCheckInstaller.kt` (`DebugAppCheckProviderFactory`) and `app/src/release/java/com/demo/opencv/firebase/AppCheckInstaller.kt` (`PlayIntegrityAppCheckProviderFactory`). Release builds contain **zero bytecode references** to debug providers. | Verified by `./gradlew :app:assembleRelease` in CI |
| **Web Replay-Protected App Check (`F-10`)** | Uses `initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(SITE_KEY), isTokenAutoRefreshEnabled: true })` and `{ useLimitedUseAppCheckTokens: true }` on `getAI()` (`firebase-js-sdk` PR `#10554`). | Enforced by Firebase AI Logic backend since Nov 2, 2026 |
| **Room-Scoped Authorization (`E-01`)** | 6-character uppercase alphanumeric `roomCode` (`^[A-Z0-9]{6}$`, 2.17B entropy space) generated in `UserDataManager` (`voxbridge_prefs`) and rotated in 1 tap. | Enforced by `firestore.rules` match `/rooms/{roomCode}` |

---

## 3. Encryption at Rest, In Transit & Key Management

- **In Transit:** 100% TLS 1.3 (`HTTPS` / `WSS`) with HSTS and strict security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Permissions-Policy`) configured in `firebase.json`.
- **At Rest (Cloud):** AES-256 server-side encryption managed by Google Cloud Key Management Service (KMS) across Cloud Firestore (`E-01`..`E-06`).
- **At Rest (Edge Device):** Android `SharedPreferences` (`voxbridge_prefs`) and `context.filesDir/tts_cache/` reside inside the OS-sandboxed `/data/data/com.vakyam.app/` directory protected by Android File-Based Encryption (FBE).
- **Zero-Secret Client Bundle Policy:**
  - `VoxBridge` stores **zero private LLM API keys** in Android or Web source code (`GoogleAIBackend` authenticates via Firebase Project ID + App Check token).
  - Proprietary cloud grounding prompts (`M-04`) live server-side in **Firebase Server Prompt Templates (`voxbridge-maps-grounded-v1`)**.
  - `.gitignore` explicitly blocks `.env*`, `local.properties`, and debug tokens.

---

## 4. OWASP Web Top 10 (2021/2025) & OWASP LLM Top 10 (2025) Mitigations

| OWASP ID | Vulnerability Category | `VoxBridge` Mitigation |
|---|---|---|
| **A01 / LLM06** | Broken Access Control / Excessive Agency | AI models (`M-01`..`M-04`) have zero write permissions or autonomous tool execution; utterances are only spoken or synced when the human user selects a tile or clicks `"Send & Sync"`. |
| **A03 / LLM01** | Injection / Prompt Injection (Direct & Indirect) | Untrusted scene keywords and caregiver inputs are isolated in `<untrusted_scene_context>` delimiters, regex-scrubbed, and constrained by flat `responseSchema` / `responseConstraint` JSON ASTs (`PROMPTS.md`). |
| **A05 / A07** | Security Misconfiguration / Identification & Auth Failures | Build-variant split `AppCheckInstaller.kt` guarantees debug App Check cannot ship in release APKs; Anonymous Auth + App Check required for every request. |
| **LLM02 / LLM07** | Sensitive Information Disclosure / System Prompt Leakage | `M-01` (`ONLY_ON_DEVICE`) strips PII locally before any cloud call; `M-04` system instructions reside in **Server Prompt Templates** (`templateGenerativeModel`) invisible to browser DevTools. |
| **LLM04 / LLM10** | Model Denial of Service / Unbounded Consumption | `1,500ms` camera debounce, `<= 180` output token cap on Android, `<= 150` token rolling state compactor (`F-04`), single-use App Check tokens (`F-10`), and Remote Config `force_on_device_only` kill-switch. |
| **LLM05** | Improper Output Handling | All model responses are parsed strictly as typed JSON (`ReflexTileResponseSchema`) and rendered as escaped text nodes in React 19 and Android `TextView` (`zero dangerouslySetInnerHTML` or `WebView.evaluateJavascript`). |

---

## 5. Secure SDLC, Dependency Scanning & Penetration Testing Plan

1. **Automated Pre-Merge Guardrails:** GitHub Actions (`.github/workflows/ci-voxbridge.yml`) scans every commit for leaked secrets, prohibited `startChat(` calls, and deprecated 2.5-generation Gemini model strings.
2. **Dependency Auditing:** `npm audit --audit-level=high` and Gradle dependency verification run in CI.
3. **Pre-Submission Penetration Test Checklist:**
   - Attempt unattested `curl` call to Firebase AI Logic endpoint without App Check token -> Verify `403 PERMISSION_DENIED`.
   - Attempt visual prompt injection via printed adversarial text in rear-camera `"Scene"` capture -> Verify `ReflexTileResponseSchema` confinement.
   - Inspect Chrome DevTools Network tab during `M-01` (`ONLY_ON_DEVICE`) and `M-02` (`ON_DEVICE`) execution -> Verify **0 bytes** outbound traffic.

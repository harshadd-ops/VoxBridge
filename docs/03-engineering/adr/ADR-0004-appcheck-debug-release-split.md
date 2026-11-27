# ADR-0004: Firebase App Check Debug/Release Source-Set Split & Limited-Use Token Protection
> Project: VoxBridge · Owner: Security Architect · Status: Accepted · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../../00-overview/PROJECT_BRIEF.md) · [MOBILE](../MOBILE.md) · [SECURITY_ARCHITECTURE](../../06-security-compliance/SECURITY_ARCHITECTURE.md)

---

## Status
**Accepted** — `2026-11-27` (Implements `F-10`, Mitigates `R-04`)

## Context & Problem Statement
1. **Mandatory App Check Enforcement (Nov 2, 2026):** Firebase enforces App Check across all Firebase AI Logic projects. Unattested client calls fail with `403 PERMISSION_DENIED`.
2. **The Android Release Build Trap:** In Android Gradle projects, `com.google.firebase:firebase-appcheck-debug` is added via `debugImplementation` so debug providers never ship in production APKs. If a developer imports `DebugAppCheckProviderFactory` directly inside `src/main/java/com/demo/opencv/UserDataManager.java` (even behind `if (BuildConfig.DEBUG)`), **`:app:assembleRelease` fails compilation with `Unresolved reference: DebugAppCheckProviderFactory`**!
3. **Client-Key Billing Protection (`HN #47792521`):** Viral incidents where unprotected browser keys incurred €54,000 in 13 hours require single-use replay protection (`useLimitedUseAppCheckTokens: true`, `firebase-js-sdk` PR `#10554` / `firebase-bom:34.14.0+`).
4. **No Leaked Debug Tokens (`Official Rules §8`):** Evaluators need a zero-friction way to test locally with debug tokens, while the repository must contain **zero** committed debug token secrets.

## Decision Drivers
- **Clean Release & Debug Compilation:** Both `:app:assembleDebug` and `:app:assembleRelease` must compile with 0 errors.
- **Pure-JVM Unit Test Safety:** `UserDataManagerTest.kt` must pass on the JVM without Robolectric.
- **Replay & Denial-of-Wallet Protection:** Enforce `useLimitedUseAppCheckTokens: true` across Web and Android.

## Considered Options
1. **Option A:** Put `DebugAppCheckProviderFactory` in `src/main` using `implementation` instead of `debugImplementation`. *(Rejected: Ships insecure debug provider into production release APKs.)*
2. **Option B:** Use Java reflection inside `UserDataManager.java`. *(Rejected: Fragile under R8/ProGuard obfuscation.)*
3. **Option C (Chosen):** Source-set split `AppCheckInstaller.kt` across `src/debug/` and `src/release/` + `useLimitedUseAppCheckTokens: true` + environment-injected Web debug token support.

## Decision Outcome
Chosen option: **Option C — Build-Variant Source-Set Split (`AppCheckInstaller.kt`)**:
1. **`VoxBridge/app/src/debug/java/com/demo/opencv/firebase/AppCheckInstaller.kt`:**
   - Calls `FirebaseAppCheck.getInstance().installAppCheckProviderFactory(DebugAppCheckProviderFactory.getInstance())`.
2. **`VoxBridge/app/src/release/java/com/demo/opencv/firebase/AppCheckInstaller.kt`:**
   - Calls `FirebaseAppCheck.getInstance().installAppCheckProviderFactory(PlayIntegrityAppCheckProviderFactory.getInstance())`.
3. **`UserDataManager.onCreate()`:**
   - Calls `AppCheckInstaller.install(this)` strictly inside `onCreate()` (never in field initializers).
4. **Web (`VoxBridge/web/src/config/firebaseWebConfig.ts`):**
   - Initializes `initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(SITE_KEY), isTokenAutoRefreshEnabled: true })` and sets `useLimitedUseAppCheckTokens: true` on `getAI()`. Supports `VITE_APPCHECK_DEBUG_TOKEN` from git-ignored `.env.local` for localhost testing.

### Positive Consequences
- `:app:assembleDebug`, `:app:assembleRelease`, and `:app:testDebugUnitTest` all pass cleanly.
- Zero debug tokens or `.env` files ever enter Git history.

### Negative Consequences & Mitigations
- Local Android debug builds require copying the Logcat debug secret into Firebase Console once per device → Documented step-by-step in `ENVIRONMENT_SETUP.md` and `README.md`, while the live Firebase Hosting URL works out-of-the-box for judges via `ReCaptchaEnterpriseProvider`.

## Verification & Compliance Check
Verified by running `.\gradlew.bat :app:testDebugUnitTest :app:assembleDebug :app:assembleRelease --no-daemon`.

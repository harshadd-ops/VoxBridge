# Coding Standards & Engineering Guardrails — VoxBridge
> Project: VoxBridge · Owner: Tech Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [MOBILE](./MOBILE.md) · [FRONTEND](./FRONTEND.md) · [TESTING](./TESTING.md)

---

## 1. Language & Toolchain Standards

| Platform | Language & Compiler | Style & Lint Standard |
|---|---|---|
| **Android (`VoxBridge/app/`)** | **Kotlin `2.1.0`** + **Java 11** (`compileOptions` / `kotlinOptions.jvmTarget = "11"`) | Official Kotlin Coding Conventions + Android AOSP Java Style; `@JvmStatic` and `@JvmOverloads` required on all Kotlin helpers called from Java (`MainActivity.java`, `UserDataManager.java`, `GeminiManager.java`). |
| **Web (`VoxBridge/web/`)** | **TypeScript `5.7+`** (`strict: true`, `noImplicitAny: true`) + **React 19** | ESLint 9 flat config + Prettier (`2 spaces`, single quotes for imports, trailing commas); functional components with typed hooks. |

---

## 2. Six Non-Negotiable `#BuildHybridAI 2026` Code Guardrails

1. **Zero Untouched Reference Mutations:** Never read-write or touch `D:\Vakyam`. All engineering occurs strictly inside `d:\Hackathons\firebasehybridaihackathon_devpost\VoxBridge\`.
2. **Zero Legacy 2.5 Model Strings (`R-01`):** Because legacy Gemini 2.5 series models deprecate/auto-route on **December 1, 2026**, the repository must contain **zero** occurrences of `gemini-2.[5]` in `app/src/` or `web/src/`. Use `gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-4-hydrogen` (without legacy `thinkingBudget`), and `gemini-3.8-flash-tts` loaded via **Firebase Remote Config** (`F-10`).
3. **Zero `startChat()` on Hybrid Models (`R-02`, `ADR-0002`):** Never invoke `startChat()` on any hybrid model (`M-01`, `M-02`, `M-03`). Always use stateless single-turn `generateContent()` paired with `RollingStateCompactor` (`<=150 tokens`).
4. **Zero `templateGenerativeModel` on Hybrid Models (`F-05`):** Only call `templateGenerativeModel` on the pure-cloud `M-04` (`ONLY_IN_CLOUD`) instance.
5. **Zero Field-Initializer Firebase Calls in `UserDataManager.java`:** Keep all `FirebaseApp`, `FirebaseFirestore`, `FirebaseRemoteConfig`, `FirebaseAuth`, and `AppCheckInstaller` calls strictly inside `UserDataManager.onCreate()` so pure-JVM unit tests (`UserDataManagerTest.kt`) pass without Robolectric.
6. **Zero Hardcoded Secrets or Debug Tokens (`R-04`):** Never commit `.env`, `local.properties`, or App Check debug token strings to Git.

---

## 3. Naming Conventions & Structured Output Parity

- **Canonical IDs in Code Comments:** Prefix KDoc/TSDoc comments with the canonical feature/entity/model ID (e.g., `/** [F-01][M-02] Edge reflex 4-tile generator (PREFER_ON_DEVICE). */`).
- **Schema Parity (`responseSchema` / `responseConstraint`):** Keep JSON schemas flat (1–2 levels max) with identical property names (`sceneSummary`, `confidenceScore`, `tiles`, `id`, `category`, `iconTag`, `label`, `spokenPhrase`) across Kotlin (`com.google.firebase.ai.type.Schema`) and TypeScript (`firebase/ai` `Schema`).

---

## 4. Logging & Error Handling Rules

- **PII-Redacted Structured Logging:** Use tag `"VoxBridgeHybrid"` on Android (`Log.i("VoxBridgeHybrid", ...)`) and `[VoxBridge]` prefix on Web. **Never** log raw base64 camera frames, GPS home street addresses, or App Check debug tokens in release builds.
- **Graceful Degradation:** Every `suspend` or `async` AI call must catch `Exception` / `FirebaseAIException`, log the `fallbackReason` to `HybridTelemetryEvent` (`E-06`), and return a valid fallback tile list so a non-speaking patient is never left with an empty or crashed screen.

---

## 5. Code Review Checklist (Pre-Commit Gate)

- [ ] Does `git status --short` in `D:\Vakyam` return empty?
- [ ] Does `grep -rn "gemini-2\.[5]\|startChat" VoxBridge/app/src/ VoxBridge/web/src/` return 0 matches?
- [ ] Do `:app:testDebugUnitTest`, `:app:assembleDebug`, and `:app:assembleRelease` pass under JBR 21?
- [ ] Do `npm run test` and `npm run build` in `VoxBridge/web/` pass with 0 TypeScript errors?
- [ ] Does every AI output surface update `result.response.inferenceSource` in the Provenance HUD (`F-09`)?

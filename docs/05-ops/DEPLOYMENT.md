# Deployment & Release Guide (`DEPLOYMENT.md`)
> Project: VoxBridge · Owner: Release Engineering Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [ENVIRONMENT_SETUP](../03-engineering/ENVIRONMENT_SETUP.md) · [CICD](./CICD.md) · [RUNBOOK](./RUNBOOK.md)

## 1. Prerequisites & Tooling Versions

| Tool | Required Version | Verification Command | Critical Note |
|---|---|---|---|
| **Java / JDK (Android Gradle)** | **JDK 17 or 21** (Android Studio JBR) | `& "C:\Program Files\Android\Android Studio\jbr\bin\java.exe" -version` | System PATH has JDK 26.0.1 which breaks Gradle 8.13; **always** set `$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"` before running `./gradlew.bat`. |
| **Node.js & npm (Web Workbench)** | Node.js `v20.x` or `v22.x` LTS | `node -v && npm -v` | Used for `VoxBridge/web/` Vite + React 19 + TypeScript build. |
| **Firebase CLI (`firebase-tools`)** | `v15.37.0+` | `firebase --version` | Already authenticated globally (`firebase login`). |
| **Desktop Chrome (For Local Web Nano 4)** | **Chrome Desktop `v139+`** | `chrome://version` | Enable `#optimization-guide-on-device-model` (`BypassPerfRequirement`), `#prompt-api-for-gemini-nano`, and `#prompt-api-for-gemini-nano-multimodal-input`. |

---

## 2. Step-by-Step Deployment for MVP (`#BuildHybridAI 2026`)

### Step 1 — Verify Firebase Project & Configuration Files
1. Confirm `VoxBridge/app/google-services.json` is in place for package `com.vakyam.app`.
2. Confirm `VoxBridge/firebase-web-config.json` (extracted via `firebase apps:sdkconfig WEB`) is wired into `VoxBridge/web/src/config/firebase.ts`.
3. Verify Remote Config defaults in Firebase Console (and `UserDataManager.java` / `web`):
   - `active_cloud_model`: `"gemini-3.8-flash"`
   - `fallback_cloud_model`: `"gemini-3.5-flash-lite"`
   - `reasoning_cloud_model`: `"gemini-4-hydrogen"`
   - `tts_cloud_model`: `"gemini-3.8-flash-tts"`
   - `confidence_threshold`: `0.78`
   - `force_on_device_only`: `false`

### Step 2 — Build & Verify the Android Pocket Communicator (`VoxBridge/app/`)
Run in PowerShell from `d:\Hackathons\firebasehybridaihackathon_devpost\VoxBridge`:
```powershell
$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"
.\gradlew.bat :app:testDebugUnitTest :app:assembleDebug :app:assembleRelease --no-daemon
```
- **Debug APK Output:** `app/build/outputs/apk/debug/app-debug.apk` (uses `src/debug/.../AppCheckInstaller.kt` with `DebugAppCheckProviderFactory` for local/emulator testing).
- **Release APK Output:** `app/build/outputs/apk/release/app-release-unsigned.apk` (uses `src/release/.../AppCheckInstaller.kt` with `PlayIntegrityAppCheckProviderFactory` and zero debug references).
- Install onto connected Android device (`minSdk 26`, Pixel/Galaxy with AICore for local Gemini Nano 4):
```powershell
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

### Step 3 — Build & Deploy the Chrome 139+ SLP & Caregiver Workbench (`VoxBridge/web/`)
```powershell
cd d:\Hackathons\firebasehybridaihackathon_devpost\VoxBridge\web
npm install
npm run test -- --run
npm run build
cd ..
firebase deploy --only hosting,firestore:rules
```
- Upon completion, `firebase deploy` prints the live HTTPS Hosting URL (e.g., `https://<project-id>.web.app`).
- Verify that the live Hosting domain is added to **Firebase Authentication -> Settings -> Authorized Domains** and **Firebase App Check -> reCAPTCHA Enterprise**.

---

## 3. Feature Flags & Remote Config Hot-Swap Procedure

During the **December 10–16, 2026 Judging Window**, code in the GitHub repository remains frozen after the November 30 deadline, while runtime behaviour can be safely tuned via **Firebase Remote Config** without redeploying code:

| Remote Config Key | Default Value | Purpose | Emergency Override Action |
|---|---|---|---|
| `active_cloud_model` | `"gemini-3.8-flash"` | Primary cloud model for `M-02` fallback, `M-03`, and `M-04` | Switch to `"gemini-3.5-flash-lite"` if Free Tier RPM pressure rises during heavy simultaneous judging. |
| `fallback_cloud_model` | `"gemini-3.5-flash-lite"` | Secondary high-throughput cloud fallback model | Keep on `"gemini-3.5-flash-lite"` for `<350ms` cloud latency. |
| `reasoning_cloud_model` | `"gemini-4-hydrogen"` | Deep SLP clinical summary model (`M-04`) | Can be pointed to `"gemini-3.8-flash"` to conserve quota. |
| `tts_cloud_model` | `"gemini-3.8-flash-tts"` | Expressive voice synthesis model (`F-06`) | Falls back to cached MP3s + Android/Web native speech synthesis if disabled. |
| `confidence_threshold` | `0.78` | Threshold below which `M-02` escalates to cloud | Lower to `0.60` to keep 95%+ of calls strictly local. |
| `force_on_device_only` | `false` | FinOps / Offline circuit breaker | Set to `true` to force 100% zero-cost local execution across all clients. |

---

## 4. Zero-Downtime Rollback & Schema Evolution Strategy

1. **Immutable Firebase Hosting Rollback (`< 60 seconds`):**
   - Every `firebase deploy --only hosting` creates an immutable version snapshot.
   - To roll back immediately via CLI: `firebase hosting:clone <project-id>:<previous-version-id> <project-id>:live`.
2. **Additive-Only Firestore Document Evolution:**
   - All 6 Firestore collections (`E-01` through `E-06`) follow strict **additive-only forward/backward compatibility**: new fields always define safe client-side defaults in `FirestoreSyncRepository.kt` and `web/src/services/firestoreSync.ts` so older Android APKs and newer Web Workbench builds coexist with zero deserialization crashes.

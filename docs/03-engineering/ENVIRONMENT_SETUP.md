# Local Environment Setup & Judge Onboarding Guide — VoxBridge
> Project: VoxBridge · Owner: Developer Experience Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [TECH_STACK](./TECH_STACK.md) · [TESTING](./TESTING.md) · [DEPLOYMENT](../05-ops/DEPLOYMENT.md)

---

## 1. Prerequisites Matrix

| Requirement | Version / Specification | Verification Command / Notes |
|---|---|---|
| **Java / JDK (for Android Gradle 8.13)** | **JDK 21 / Android Studio JBR** (`C:\Program Files\Android\Android Studio\jbr` on Windows) | **CRITICAL:** System JDK 26 fails Gradle 8.13. Always set `$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"` before running `.\gradlew.bat`. |
| **Android SDK & Device** | `compileSdk 35`, `minSdk 26` (Android 8.0+); AICore-enabled phone (Pixel 8/9/10, Galaxy S24/S25) for local Nano 4, or any Android phone/emulator (falls back to cloud `gemini-3.8-flash`). | Verify via `adb devices`. |
| **Node.js & npm (for `VoxBridge/web/`)** | **Node.js `v20.x` or `v22.x` LTS** + `npm v10+` | `node -v && npm -v` |
| **Firebase CLI** | `firebase-tools v15.37.0+` | `firebase --version` |
| **Desktop Chrome (for Web On-Device AI)** | **Chrome Desktop `v139+`** (Windows/macOS/Linux/ChromeOS) with `>= 22 GB` free disk space | Works on *any* modern browser via automatic `PREFER_ON_DEVICE` cloud fallback + our built-in **Simulated Offline/Online Replay Bar**! |

---

## 2. Enabling Chrome 139+ Built-in AI Flags (Optional for Local Web NPU Execution)

To run `M-01` and `M-02` locally on Desktop Chrome 139+ via Gemini Nano 4 (instead of automatic cloud fallback):
1. Open `chrome://flags/#optimization-guide-on-device-model` → Set to **`Enabled BypassPerfRequirement`**.
2. Open `chrome://flags/#prompt-api-for-gemini-nano` → Set to **`Enabled`**.
3. Open `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input` → Set to **`Enabled`** (enables on-device `image/jpeg` vision).
4. Click **Relaunch Chrome**, open the VoxBridge Workbench, and click **`"⚡ Activate On-Device AI Engine"`** (`initializeDeviceModel()`). You can inspect model status anytime at `chrome://on-device-internals`.

---

## 3. Step-by-Step Setup: Android Pocket Communicator (`VoxBridge/app/`)

```powershell
# 1. Navigate to the active VoxBridge workspace (NEVER modify D:\Vakyam)
cd d:\Hackathons\firebasehybridaihackathon_devpost\VoxBridge

# 2. Point JAVA_HOME to Android Studio's JBR 21
$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"

# 3. Verify google-services.json is present at VoxBridge/app/google-services.json
Test-Path .\app\google-services.json

# 4. Run the full JUnit test suite (311+ baseline + new VoxBridge tests) and assemble Debug & Release APKs
.\gradlew.bat :app:testDebugUnitTest :app:assembleDebug :app:assembleRelease --no-daemon

# 5. Install Debug APK onto connected Android device
.\gradlew.bat :app:installDebug --no-daemon
```

---

## 4. Step-by-Step Setup: Chrome 139+ SLP & Caregiver Workbench (`VoxBridge/web/`)

```powershell
# 1. Navigate to the Web Workbench directory
cd d:\Hackathons\firebasehybridaihackathon_devpost\VoxBridge\web

# 2. Copy .env.example to .env.local (optional for local App Check debug token)
Copy-Item ..\.env.example .env.local -ErrorAction SilentlyContinue

# 3. Install dependencies, run Vitest unit tests, and start local Vite server
npm install
npm run test -- --run
npm run dev
```
Open `http://localhost:5173` in Chrome 139+ and enter the 6-character `roomCode` displayed in the top bar of your Android app (or use default demo room **`VX94KP`**).

---

## 5. Firebase App Check Debug Token Registration (For Local Evaluators)

Because **Firebase App Check** enforcement is active (Nov 2, 2026 rule) and raw debug tokens must **never** be committed to Git (`Official Rules §8` / FAQ):
1. **Live Firebase Hosting URL (`https://<project-id>.web.app`):** Uses production `ReCaptchaEnterpriseProvider` automatically—**no debug token setup required for judges testing the live URL!**
2. **Localhost Web Development (`http://localhost:5173`):** Set `VITE_APPCHECK_DEBUG_TOKEN=true` in `.env.local` (git-ignored), copy the generated UUID printed in the Chrome DevTools console (`Firebase App Check debug token: <uuid>`), and register it under **Firebase Console → App Check → Apps → Manage debug tokens**.
3. **Android Debug Builds (`src/debug/.../AppCheckInstaller.kt`):** Installs `DebugAppCheckProviderFactory.getInstance()`. On first launch, copy the debug secret logged in Logcat (`D DebugAppCheckProvider: Enter this debug secret into the allow list...`) into the Firebase Console App Check allowlist.

---

## 6. Troubleshooting Common Setup Issues

| Symptom | Cause | Fix |
|---|---|---|
| `Unsupported class file major version 70` during Gradle build | System `PATH` is using JDK 26 (`26.0.1`), which is incompatible with Gradle 8.13. | Run `$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"` in PowerShell before `.\gradlew.bat`. |
| `403 PERMISSION_DENIED` on Firebase AI Logic cloud call | Local debug build or localhost session has an unregistered App Check debug token. | Test on the live Firebase Hosting URL (where reCAPTCHA Enterprise is pre-configured) or register the console-logged debug UUID in Firebase Console → App Check. |
| Chrome Workbench says `Cloud Fallback Active (gemini-3.8-flash)` | Chrome flags `#prompt-api-for-gemini-nano-multimodal-input` are disabled or disk has `<22 GB` free space. | Enable the 3 flags in Section 2, OR toggle the **Simulated Offline/Online Replay Bar** in the top toolbar to inspect verified `ON_DEVICE` traces immediately. |

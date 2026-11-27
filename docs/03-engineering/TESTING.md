# Testing Strategy, Verification Gates & Demo Script — VoxBridge
> Project: VoxBridge · Owner: QA & Verification Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [CODING_STANDARDS](./CODING_STANDARDS.md) · [CICD](../05-ops/CICD.md) · [AI_EVALS](../04-ai/AI_EVALS.md)

---

## 1. Test Pyramid & Coverage Targets

```mermaid
flowchart TB
    E2E["Layer 3: Cross-Platform E2E & Offline Sync Verification\n• Android APK <-> Chrome 139+ Workbench over Firestore roomCode (E-01..E-06)\n• Chrome DevTools Offline + Android Airplane Mode verification"]
    INT["Layer 2: Integration & Contract Tests\n• Release vs Debug AppCheckInstaller compilation (:app:assembleDebug & :app:assembleRelease)\n• Unified responseSchema JSON contract validation across M-01..M-04"]
    UNIT["Layer 1: Fast Deterministic Unit Tests (325+ Tests Passing in <25s)\n• Android JUnit 4 Suite (39+ suites, 311+ baseline tests + ClinicalContextHelperTest + FirebaseHybridAIManagerTest)\n• Web Vitest Suite (hybridAiEngine, rollingStateCompactor, FinOps HUD calculations)"]

    UNIT --> INT --> E2E
```

| Test Layer | Framework & Runner | Current / Target Count | Target Coverage | Execution Time |
|---|---|---|---|---|
| **Android JVM Unit Tests (`VoxBridge/app/src/test/`)** | JUnit `4.13.2` + Kotlin Test (Pure JVM, zero Robolectric overhead) | **41+ test suites / 325+ tests** (311 baseline + new hybrid/clinical tests) | `>= 85%` on core AI, state compaction, sensor health & clinical helpers | `< 18 seconds` |
| **Android Build Variant Verification** | Gradle `8.13` (`:app:assembleDebug` + `:app:assembleRelease`) | Both variants compiled cleanly | `100%` compile & lint gate (`AppCheckInstaller` debug/release split) | `< 45 seconds` |
| **Web Unit & Component Tests (`VoxBridge/web/src/__tests__/`)** | Vitest `3.x` + React Testing Library | **15+ tests** covering 4-mode routing, `RollingStateCompactor`, and UI states | `>= 80%` on `services/` and `components/` | `< 5 seconds` |
| **Static Security & Deprecation Audit** | PowerShell / Bash grep gate in CI (`ci-voxbridge.yml`) | 4 automated rules | **0 occurrences** of `startChat`, legacy 2.5 model strings, or leaked debug tokens | `< 2 seconds` |

---

## 2. Exact CLI Verification Commands

### 2.1 Android Verification (Windows PowerShell with Android Studio JBR 21)
```powershell
$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"
cd d:\Hackathons\firebasehybridaihackathon_devpost\VoxBridge
.\gradlew.bat :app:testDebugUnitTest :app:assembleDebug :app:assembleRelease --no-daemon
```

### 2.2 Web Workbench Verification (`VoxBridge/web/`)
```powershell
cd d:\Hackathons\firebasehybridaihackathon_devpost\VoxBridge\web
npm run test -- --run
npm run build
```

### 2.3 Untouched `D:\Vakyam` & Zero-Landmine Static Check
```powershell
git -C D:\Vakyam status --short
Select-String -Path "d:\Hackathons\firebasehybridaihackathon_devpost\VoxBridge\app\src\**\*.kt","d:\Hackathons\firebasehybridaihackathon_devpost\VoxBridge\app\src\**\*.java","d:\Hackathons\firebasehybridaihackathon_devpost\VoxBridge\web\src\**\*.ts*" -Pattern "startChat"
```

---

## 3. Synthetic Test Data Policy (Zero Real Patient PII/PHI)

All unit tests, integration fixtures, and the 4 pre-loaded sample scenes (`Pharmacy Counter`, `Transit Station`, `Hospital Triage`, `Family Dinner`) use **100% synthetic data**:
- Synthetic room code: `VX94KP`
- Synthetic persona alias: `Ramesh-Demo` (`P-01`)
- Synthetic medication prop: Generic `Telma-40 Sample Blister` + water glass illustration (`0 bytes` of real human faces or real clinical records).

---

## 4. Manual 90-Second Judge & Demo Verification Script

1. **Step 1 — Open Chrome 139+ Workbench (`0:00–0:20`):**
   - Navigate to the live Firebase Hosting URL (`https://<project-id>.web.app`).
   - Confirm the top **Hybrid Provenance HUD** (`F-09`) is visible immediately and paired to Room `VX94KP` (`E-01`).
   - Click `"⚡ Activate On-Device AI Engine"` (`US-09`) and verify the progress bar reaches `100%` (or displays `"Cloud Fallback Active"` on non-flag browsers).
2. **Step 2 — Verify `<140ms` Offline Scene Reflex (`0:20–0:45`):**
   - On Android (`com.vakyam.app`), enable **Airplane Mode** and tap `"📷 Scene"` (`F-03`), OR on the Web Workbench toggle **Chrome DevTools Network → Offline** and click Sample Scene `"💊 Pharmacy Counter"`.
   - Confirm 4 structured JSON tiles appear in `<140ms` with badge `🟢 ON_DEVICE · $0.00 · 0B PII`.
3. **Step 3 — Verify Cloud Maps Grounding & Cached Hindi/Marathi TTS (`0:45–1:10`):**
   - Re-enable network, switch language to **Marathi (`मरा`)** or **Hindi (`हिं`)**, and tap `"📍 Ground in Location & Speak"` (`F-05`, `F-06`).
   - Confirm the HUD shows `🔵 IN_CLOUD · Gemini 3.8 Flash + Maps + TTS`, speaks the phrase aloud, and logs `E-02` + `E-06` to Firestore. Re-tap the same tile in Airplane Mode to verify instant `<15ms` playback from `AudioManager` disk cache.
4. **Step 4 — Verify Bidirectional Caregiver Yes/No Loop & 9,216-Token Board Sync (`1:10–1:30`):**
   - In the Chrome Workbench **Caregiver Console** (`F-08`), type `"Did you take your morning BP pill?"` and click **Send** (`API-07`).
   - Verify Android immediately displays `YesNoOverlay` (`SCR-02`) on the UI thread (`handleRemoteCaregiverPrompt`). Select **`YES`** on Android and verify the Chrome Workbench badge turns green (`✅ ANSWERED: YES`) in `<200ms`.
   - Click `"✨ Generate 8-Tile Rehab Board"` on Chrome (`M-02`) and click `"📲 Push to Android QuickChat"` (`API-08`) to verify instant board arrival on the phone.

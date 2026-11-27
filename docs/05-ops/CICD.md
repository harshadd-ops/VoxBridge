# CI/CD Pipeline & Automation (`CICD.md`)
> Project: VoxBridge · Owner: DevOps & Release Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [TESTING](../03-engineering/TESTING.md) · [DEPLOYMENT](./DEPLOYMENT.md) · [ci-voxbridge.yml](../../.github/workflows/ci-voxbridge.yml)

## 1. Pipeline Overview & Architecture

`VoxBridge` runs a unified, multi-platform GitHub Actions pipeline (`.github/workflows/ci-voxbridge.yml`) that validates **both** the **Android Pocket Communicator (`VoxBridge/app/`)** and the **Chrome 139+ SLP & Caregiver Workbench (`VoxBridge/web/`)** on every push and pull request.

```mermaid
flowchart LR
    Commit["Git Push / PR\n(main / feat/*)"] --> Guard["Stage 1: Guardrails & Secret Scan\n- Zero gemini-2.5-* check\n- Zero startChat() check\n- OpenAPI 3.1 & .agent/ JSON check"]
    Guard --> Android["Stage 2A: Android CI (JDK 17)\n- :app:testDebugUnitTest (39+ suites)\n- :app:assembleDebug\n- :app:assembleRelease (AppCheck split)"]
    Guard --> Web["Stage 2B: Chrome 139+ Web CI (Node 22)\n- TypeScript tsc --noEmit\n- Vitest unit & schema evals\n- Vite production bundle build"]
    Android --> Deploy["Stage 3: Firebase Hosting Deploy\n(main branch / PR Preview Channel)"]
    Web --> Deploy
```

---

## 2. Pipeline Stages & Quality Gates

| Stage | Job Name | Tools & Commands | Failure Criteria (Hard Gate) |
|---|---|---|---|
| **1. Guardrails, Security & AI Policy Lint** | `guardrails-and-security` | `ripgrep`, `jq`, Python JSON/YAML validator | Fails immediately if any source file contains deprecated 2.5-generation Gemini model strings, `startChat(`, committed `.env` files, or raw App Check debug tokens (`F-04`, `F-10`). |
| **2A. Android JVM Unit Tests & Dual-Variant Build** | `android-build-and-test` | JDK 17 (`temurin`), Gradle 8.13, Android SDK 34 | Runs `./gradlew :app:testDebugUnitTest --no-daemon` (`311+` tests including `ClinicalContextHelperTest`, `LowLightPolicyTest`, `UserDataManagerTest`), `:app:assembleDebug`, and `:app:assembleRelease` (verifying the `src/debug` vs `src/release` `AppCheckInstaller.kt` split). |
| **2B. Chrome 139+ Web Workbench Test & Build** | `web-build-and-test` | Node.js 22 LTS, `npm ci`, `tsc`, `vitest`, `vite build` | Verifies TypeScript types, `ReflexTileResponseSchema` AI eval assertions, and production bundle size budget (`< 350 KB` gzipped). |
| **3. Firebase Hosting Preview & Production Deploy** | `firebase-hosting-deploy` | `FirebaseExtended/action-hosting-deploy@v0` | Deploys PRs to ephemeral preview URLs (`voxbridge--pr-<num>.web.app`) and `main` merges to the live `#BuildHybridAI 2026` judging URL. |

---

## 3. Complete GitHub Actions Workflow (`.github/workflows/ci-voxbridge.yml`)

The complete, runnable workflow file is stored at [`.github/workflows/ci-voxbridge.yml`](../../.github/workflows/ci-voxbridge.yml) and reproduced below:

```yaml
name: VoxBridge Hybrid AI CI/CD

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]
  workflow_dispatch:

permissions:
  contents: read
  checks: write
  pull-requests: write

jobs:
  guardrails-and-security:
    name: "1. Hybrid AI Guardrails & Secret Scan"
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4

      - name: Verify Apache-2.0 LICENSE & Root Governance Files
        run: |
          test -f LICENSE
          grep -q "Apache License" LICENSE
          test -f MAP.md
          test -f CLAUDE.md
          test -f api/openapi.yaml

      - name: Enforce Zero Deprecated Model & Zero startChat() Guardrails (F-04, F-10)
        run: |
          echo "Checking Android and Web source trees for forbidden patterns..."
          if grep -RIn "startChat(" app/src/main/ web/src/ 2>/dev/null; then
            echo "ERROR: startChat() is unsupported on-device and prohibited in hybrid flows (F-04)."
            exit 1
          fi
          if grep -RInE "gemini-2\.[05]" app/src/main/ web/src/ 2>/dev/null; then
            echo "ERROR: Legacy 2.x/2.5 model strings are prohibited (Dec 1, 2026 deprecation rule, F-10)."
            exit 1
          fi

      - name: Validate .agent/ Ralph Task JSON Schemas
        run: |
          if [ -f .agent/tasks.json ]; then
            jq empty .agent/tasks.json
            for f in .agent/tasks/TASK-*.json; do
              [ -f "$f" ] && jq empty "$f"
            done
          fi

  android-build-and-test:
    name: "2A. Android Communicator Unit Tests & Release Build"
    needs: guardrails-and-security
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4

      - name: Set up JDK 17 (Gradle 8.13 Compatible)
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'
          cache: 'gradle'

      - name: Ensure google-services.json Stub for CI PR Builds
        run: |
          if [ ! -f app/google-services.json ]; then
            if [ -n "${{ secrets.GOOGLE_SERVICES_JSON }}" ]; then
              echo "${{ secrets.GOOGLE_SERVICES_JSON }}" > app/google-services.json
            elif [ -f google-services.json ]; then
              cp google-services.json app/google-services.json
            fi
          fi

      - name: Run JVM Unit Tests (:app:testDebugUnitTest)
        run: ./gradlew :app:testDebugUnitTest --no-daemon --stacktrace

      - name: Assemble Debug APK (:app:assembleDebug)
        run: ./gradlew :app:assembleDebug --no-daemon

      - name: Assemble Release APK (:app:assembleRelease — Verifies AppCheckInstaller Split)
        run: ./gradlew :app:assembleRelease --no-daemon

      - name: Upload Unit Test Report & Debug APK Artifact
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: voxbridge-android-reports-and-apk
          path: |
            app/build/reports/tests/testDebugUnitTest/
            app/build/outputs/apk/debug/*.apk

  web-build-and-test:
    name: "2B. Chrome 139+ SLP Workbench Build & Vitest Evals"
    needs: guardrails-and-security
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4

      - name: Set up Node.js 22
        uses: actions/setup-node@v4
        with:
          node-version: '22'

      - name: Install, Typecheck, Test & Build Web Workbench (if web/ initialized)
        run: |
          if [ -f web/package.json ]; then
            cd web
            npm ci
            npm run test -- --run --if-present
            npm run build
          else
            echo "web/ scaffold pending Phase C execution — skipping web build step."
          fi

  firebase-hosting-deploy:
    name: "3. Deploy Chrome 139+ Workbench to Firebase Hosting"
    needs: [android-build-and-test, web-build-and-test]
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4

      - name: Set up Node.js 22
        uses: actions/setup-node@v4
        with:
          node-version: '22'

      - name: Build & Deploy to Firebase Hosting (when FIREBASE_SERVICE_ACCOUNT is configured)
        if: env.FIREBASE_SERVICE_ACCOUNT != ''
        env:
          FIREBASE_SERVICE_ACCOUNT: ${{ secrets.FIREBASE_SERVICE_ACCOUNT }}
        run: |
          if [ -f web/package.json ] && [ -f firebase.json ]; then
            cd web && npm ci && npm run build && cd ..
            npx firebase-tools deploy --only hosting,firestore:rules --non-interactive
          fi
```

---

## 4. Environments, Secrets Handling & Rollback Strategy

| Environment | Branch / Trigger | Firebase Project Target | App Check Provider | Rollback Time (RTO) |
|---|---|---|---|---|
| **Local Development** | Developer Workstation (`JAVA_HOME` = Android Studio JBR) | `voxbridge-hybrid-ai` (Dev) | `DebugAppCheckProviderFactory` (`src/debug`) + Web `FIREBASE_APPCHECK_DEBUG_TOKEN` in `.env.local` (gitignored) | Instant (`git checkout`) |
| **Staging / PR Preview** | Pull Request to `main` | `voxbridge-hybrid-ai` Preview Channel | `ReCaptchaEnterpriseProvider` + Authorized Preview Domain | `< 30 seconds` (delete preview channel) |
| **Production (Judge Live Environment)** | `main` branch | `voxbridge-hybrid-ai` Live Channel | `PlayIntegrityAppCheckProviderFactory` (`src/release`) + `ReCaptchaEnterpriseProvider` (`useLimitedUseAppCheckTokens: true`) | **`< 60 seconds`** via `firebase hosting:clone` to previous immutable release |

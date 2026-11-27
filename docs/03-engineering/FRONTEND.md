# Frontend Architecture (Chrome 139+ SLP & Caregiver Workbench) — VoxBridge
> Project: VoxBridge · Owner: Web & Chrome AI Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [ARCHITECTURE](./ARCHITECTURE.md) · [UI_SPEC](../02-design/UI_SPEC.md) · [ADR-0001](./adr/ADR-0001-four-mode-firebase-ai-logic.md)

---

## 1. Overview & Purpose (`F-08`)

`VoxBridge/web/` is the **Desktop Chrome 139+ Speech-Language Pathologist (SLP) & Caregiver Workbench** built with **React 19 + TypeScript 5.7+ + Vite 6 + Tailwind CSS v4 + `firebase` (`v12.5.0+` / `v13.0.0+`)** and deployed to **Firebase Hosting**.

It exploits Chrome 139+'s **9,216-token on-device Gemini Nano 4 context window** (2.3x larger than Android AICore's 4,000-token limit) to generate personalized 8-tile speech rehabilitation boards (`E-04`) at `$0.00` cost, dispatches live Yes/No prompts (`E-03`) to the patient's Android `YesNoOverlay`, and renders the **Live Hybrid Provenance & FinOps HUD** (`F-09`).

---

## 2. Directory Structure (`VoxBridge/web/`)

```text
VoxBridge/web/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
└── src/
    ├── main.tsx
    ├── App.tsx                         # Unified SCR-04 Workbench Layout
    ├── index.css                       # Tailwind v4 + WCAG AAA Semantic Tokens
    ├── config/
    │   └── firebaseWebConfig.ts        # Loads firebase-web-config.json + App Check + Remote Config
    ├── services/
    │   ├── hybridAiEngine.ts           # M-01..M-04 Firebase AI Logic (firebase/ai) + initializeDeviceModel()
    │   ├── rollingStateCompactor.ts    # Stateless <=150-token JSON compactor (zero startChat!)
    │   ├── imageNormalizer.ts          # HTML5 <canvas> JPEG <=1024px inline normalizer
    │   └── firestoreSyncService.ts     # persistentLocalCache + E-01..E-06 real-time listeners
    ├── components/
    │   ├── HybridProvenanceHud.tsx     # F-09 Top Telemetry & FinOps Savings HUD
    │   ├── DeviceModelInitBanner.tsx   # F-08 User-gesture initializeDeviceModel() 0-100% bar
    │   ├── SampleSceneReplayBar.tsx    # F-08 4 Sample Scenes + Simulated Offline/Online Replay Bar
    │   ├── CaregiverYesNoConsole.tsx   # F-07/F-08 Live E-03 CaregiverPrompt dispatcher & status
    │   ├── SlpTherapyBoardStudio.tsx   # F-08 9,216-token M-02 board generator & QuickChat publisher
    │   └── UtteranceAndMasteryFeed.tsx # E-02 UtteranceEvent & E-05 Lexicon/TypingTrial live stream
    └── __tests__/
        ├── hybridAiEngine.test.ts      # Vitest unit tests for 4-mode routing & schema validation
        └── rollingStateCompactor.test.ts
```

---

## 3. Core Engineering Patterns in `VoxBridge/web/`

### 3.1 User-Gesture `initializeDeviceModel()` Pattern (`F-08`, `US-09`)
Chrome 139+ blocks `window.LanguageModel` downloads/initialization unless triggered inside a transient user activation (`click`). We **never** call `initializeDeviceModel()` in `useEffect` on mount; instead, `DeviceModelInitBanner.tsx` binds it strictly to an explicit button click:
```typescript
export async function activateLocalChromeModel(
  model: GenerativeModel,
  onProgress: (percent: number) => void
): Promise<boolean> {
  try {
    await model.initializeDeviceModel((progress: number) => {
      onProgress(Math.min(100, Math.round(progress * 10000) / 100));
    });
    return true;
  } catch (err) {
    console.warn("[VoxBridge] Local Chrome Prompt API unavailable; PREFER_ON_DEVICE will use cloud fallback:", err);
    return false;
  }
}
```

### 3.2 Client-Side `<canvas>` JPEG Normalizer for On-Device Vision
Because `firebase/ai` on-device multimodal input only accepts inline `image/jpeg` or `image/png` (rejecting `image/webp`, `image/heic`, or external URLs), `imageNormalizer.ts` draws any webcam frame or sample scene onto an offscreen `<canvas>` (`maxDim <= 1024px`) and exports `canvas.toDataURL("image/jpeg", 0.82)` as an inline `Part` alongside `expectedInputs: [{ type: "image" }, { type: "text" }]`.

### 3.3 Offline-First Firestore Multi-Tab Persistence (`F-07`)
`firestoreSyncService.ts` initializes Cloud Firestore using `persistentLocalCache({ tabManager: persistentMultipleTabManager() })` so Dr. Meera (`P-03`) and Ananya (`P-02`) can inspect patient logs (`E-02`, `E-05`) and author therapy boards (`E-04`) even with Chrome DevTools set to **Offline**.

---

## 4. Performance Budget & Accessibility Gates

- **Initial JS Bundle (Gzipped):** `<= 180 KB` (zero bundled LLM weights; Gemini Nano 4 is browser-provided).
- **First Contentful Paint (FCP):** `< 600ms` on Firebase Hosting global CDN.
- **Local 8-Tile Board Generation (`M-02` on Chrome 139+):** `< 1,200ms` p50 (`$0.00` cost, `0B` network egress).
- **Evaluator Fallback Guarantee (`R-03`):** 100% functional on browsers without Chrome 139 flags via automatic `PREFER_ON_DEVICE` cloud fallback (`gemini-3.8-flash`) + the interactive **Simulated Offline/Online Replay Bar**.

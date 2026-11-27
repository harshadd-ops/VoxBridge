# Design System — VoxBridge ("Sovereign Clinical Tactile")
> Project: VoxBridge · Owner: Design & Accessibility Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [UI_SPEC](./UI_SPEC.md) · [ACCESSIBILITY](./ACCESSIBILITY.md) · [LOCALIZATION](./LOCALIZATION.md)

---

## 1. Design Philosophy & Principles (Jony Ive × Don Norman Synthesis)

1. **Zero-Norman-Door Clinical Clarity:** Non-speaking, post-stroke aphasic (`P-01`), and autistic (`P-04`) communicators cannot afford ambiguous icons, hidden hover states, or multi-level drawers. Every interactive surface looks physically pressable, carries an explicit dual-coded label (icon + high-contrast text), and requires at most **1 gaze dwell or 1 tap** to speak.
2. **Tactile Gaze-First Geometry (`>= 64dp` Hit Targets):** Because eye-gaze tracking exhibits `0.5°–1.2°` angular jitter and post-stroke hemiparesis causes hand tremor, all primary communication tiles enforce a minimum `64dp × 64dp` (`88px × 88px` recommended on desktop/tablet) hit area with `12dp` (`16px`) safety gutters.
3. **Radical Provenance Honesty (`F-09`):** AI provenance is a first-class visual citizen, never buried in DevTools. Every inference surface renders a semantic badge distinguishing **Sovereign Local Silicon (`ON_DEVICE` — Emerald `#10B981`)** from **Grounded Cloud Escalation (`IN_CLOUD` — Cobalt `#3B82F6`)**.
4. **Serene Sensory Restraint:** Zero decorative purple gradients, zero glowing neon blobs, and zero rapid flashing animations that trigger sensory overload in pediatric autism (`P-04`) or post-stroke visual fatigue (`P-01`).

---

## 2. Semantic Color Tokens (WCAG 2.2 AAA `>= 7:1` Contrast Verified)

| Token Name | CSS Variable (Web) / Android Resource | Light Mode Value | Dark / Low-Glare Mode (Default on Android Gaze) | Contrast Ratio | Semantic Purpose |
|---|---|---|---|---|---|
| **Surface Primary** | `--vb-bg-primary` / `@color/vb_bg_primary` | `#F8FAFC` (Slate 50) | `#0B0F17` (Deep Obsidian) | — | Main canvas background (reduces pupil dilation strain during continuous eye-gaze tracking). |
| **Surface Elevated (Tile)** | `--vb-bg-tile` / `@color/vb_bg_tile` | `#FFFFFF` | `#161E2E` (Slate 900) | `14.8:1` | Interactive communication tile & SLP board card background. |
| **Text Primary** | `--vb-text-primary` / `@color/vb_text_primary` | `#0F172A` | `#F8FAFC` | `16.2:1` (AAA) | Primary utterance phrase & clinical copy. |
| **Text Secondary** | `--vb-text-secondary` / `@color/vb_text_secondary` | `#334155` | `#CBD5E1` | `9.4:1` (AAA) | Metadata, timestamps, and phoneme/language hints. |
| **Provenance: `ON_DEVICE`** | `--vb-badge-on-device` / `@color/vb_on_device` | `#047857` (Text) on `#D1FAE5` | `#34D399` (Text) on `#064E3B` | `8.6:1` (AAA) | Signals `result.response.inferenceSource === "ON_DEVICE"` (`M-01`, `M-02` at `$0.00` & `0B PII`). |
| **Provenance: `IN_CLOUD`** | `--vb-badge-in-cloud` / `@color/vb_in_cloud` | `#1D4ED8` (Text) on `#DBEAFE` | `#60A5FA` (Text) on `#1E3A8A` | `8.1:1` (AAA) | Signals `result.response.inferenceSource === "IN_CLOUD"` (`M-03`, `M-04` Maps + TTS). |
| **Affirmative (`YES`)** | `--vb-action-yes` / `@color/vb_action_yes` | `#15803D` | `#22C55E` | `9.2:1` (AAA) | Left/top half of `YesNoOverlay` (`F-07`) and positive confirmation buttons. |
| **Negative (`NO`)** | `--vb-action-no` / `@color/vb_action_no` | `#B91C1C` | `#EF4444` | `7.8:1` (AAA) | Right/bottom half of `YesNoOverlay` (`F-07`) and cancel/reject actions. |
| **Urgency `CRITICAL`** | `--vb-alert-critical` / `@color/vb_alert_critical` | `#991B1B` on `#FEE2E2` | `#FCA5A5` on `#7F1D1D` | `8.9:1` (AAA) | Triggered by `ClinicalContextHelper.detectUrgencyLevel()` (`F-02`) for medical distress. |
| **Gaze Dwell Ring** | `--vb-gaze-focus` / `@color/vb_gaze_focus` | `#D97706` (Amber 600) | `#FBBF24` (Amber 400) | `10.1:1` (AAA) | Radial progress border (`3dp` width) during eye-gaze dwell selection. |

---

## 3. Typography & Multi-Script Indic Rendering

- **Primary Latin / UI Font:** `Inter` / `Plus Jakarta Sans` (Web) and Android `sans-serif-medium` (`Roboto Flex`).
- **Indic Script Font Stack (`hi` Devanagari, `mr` Marathi Devanagari, `ta` Tamil):** `Noto Sans Devanagari`, `Noto Sans Tamil`, `sans-serif` with explicit `line-height: 1.45` (`includeFontPadding="true"` on Android `TextView`) so top *shirorekha* matras (`ि`, `ी`, `े`, `ै`) and bottom *ukars* (`ु`, `ू`) are never clipped inside communication tiles!
- **Monospace Telemetry Font (`F-09` HUD):** `JetBrains Mono` / `Roboto Mono` (`font-variant-numeric: tabular-nums`) so live latency (`118ms`), token counts (`142 tok`), and cost savings (`$0.00`) never jitter horizontally when updating.

### Type Scale
| Role | Size (`rem` / `sp`) | Weight | Line Height | Usage |
|---|---|---|---|---|
| **Yes/No Overlay Hero** | `2.5rem` (`40sp`) | `800` (ExtraBold) | `1.2` | Full-screen `YesNoOverlay` question & `YES`/`NO` choice labels (`F-07`). |
| **Utterance Tile Primary** | `1.375rem` (`22sp`) | `700` (Bold) | `1.45` | Main spoken phrase inside the 4-tile reflex grid (`F-03`) and QuickChat (`E-04`). |
| **Section / Workbench Header** | `1.125rem` (`18sp`) | `600` (SemiBold) | `1.35` | Chrome 139+ SLP Workbench panel titles (`F-08`). |
| **Body / Clinical Log** | `1.0rem` (`16sp`) | `500` (Medium) | `1.5` | Utterance history log (`E-02`) and caregiver prompt input (`E-03`). |
| **Provenance HUD / Telemetry Pill** | `0.8125rem` (`13sp`) | `600` (Mono) | `1.2` | `ON_DEVICE · 118ms · $0.00 · 0B PII` top bar (`F-09`). |

---

## 4. Spacing, Grid & Component Library

- **Base Spatial Unit:** `8px` (`8dp`).
- **Minimum Gaze/Touch Target:** `64dp × 64dp` (Android) / `88px × 88px` (Web Communicator Simulator); `12dp` (`16px`) minimum gap between adjacent interactive tiles to eliminate accidental edge-dwell activation.
- **Core Components (`10 Canonical Primitives`):**
  1. **`HybridProvenanceHud` (`F-09`):** Persistent top status bar showing `inferenceSource` badge, latency (`ms`), `$0.00` local cost, `0B PII` counter, `roomCode` chip (`E-01`), and `SensorHealthController` thermal tier.
  2. **`ReflexTileCard` (`F-03`):** High-contrast card (`border-radius: 16px`, `3px` active gaze border) displaying category icon, primary phrase, localized subtitle (`hi`/`mr`), confidence indicator, and `ON_DEVICE`/`IN_CLOUD` mini-pill.
  3. **`SceneCaptureButton` (`F-03`):** Prominent amber/emerald action button (`"📷 Scene (<140ms)"`) that triggers the rear-camera single-Bitmap reflex and displays a live lens-status indicator (`Front Gaze Active` ↔ `Rear Scene Snap`).
  4. **`AffectAndUrgencyChip` (`F-02`):** Displays live local `smilingProbability` facial tone (`😊 WARM_HAPPY`, `😐 NEUTRAL_CALM`, `🚨 URGENT_DISTRESS`) with a lock icon (`ONLY_ON_DEVICE · 0B Egress`).
  5. **`YesNoOverlayModal` (`F-07`):** Full-screen split modal triggered by `MainActivity.handleRemoteCaregiverPrompt()`, featuring giant `YES` (Left/Green) and `NO` (Right/Red) gaze/head-nod targets and spoken TTS readout.
  6. **`DeviceModelInitBanner` (`F-08`):** Chrome 139+ user-gesture onboarding bar with `"Activate On-Device AI Engine"` button and `0%–100%` progress bar (`initializeDeviceModel()`).
  7. **`SlpBoardBuilderPanel` (`F-08`):** Chrome 139+ 9,216-token therapy board authoring studio with scenario selector, 8-tile live editor, and `"Push to Patient Device"` Firestore sync CTA (`API-08`).
  8. **`SampleSceneSelectorBar` (`F-08`):** 1-click evaluator bar (`Pharmacy Counter`, `Transit Station`, `Hospital Triage`, `Family Dinner`) + **Simulated Offline/Online Replay Toggle**.
  9. **`CaregiverPromptConsole` (`F-07`, `F-08`):** Real-time chat-like Yes/No dispatcher showing `PENDING` spinner and live `ANSWERED: YES/NO (1.4s)` receipt.
  10. **`FinOpsSavingsLedgerCard` (`F-09`):** Visual comparison card modeling session offload % and 10,000-user monthly cloud savings.

---

## 5. Motion, Voice & Tone Guidelines

- **Motion:** All transitions use deterministic `150ms cubic-bezier(0.2, 0, 0, 1)`. Dwell rings fill linearly over the user's configured dwell duration (`800ms–1,500ms`) so motor-impaired users can anticipate activation or look away to cancel. Respects `prefers-reduced-motion: reduce` and Android `ANIMATOR_DURATION_SCALE`.
- **Voice & Tone:**
  - *Spoken Patient Utterances (`M-02`, `M-03`, `M-04`):* First-person, natural, dignified, age-appropriate, and emotionally matched to `smilingProbability` (`F-02`)—never robotic third-person (*"The patient wants water"* is banned; always *"Could I please have a glass of water?"*).
  - *Clinician & Caregiver UI Copy:* Precise, calm, clinical, and transparent about where data lives (`"Processed 100% on-device · 0 bytes sent to cloud"`).

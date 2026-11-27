# Accessibility & Inclusive Design Compliance — VoxBridge
> Project: VoxBridge · Owner: Accessibility & Clinical UX Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [DESIGN_SYSTEM](./DESIGN_SYSTEM.md) · [UI_SPEC](./UI_SPEC.md) · [COMPLIANCE](../06-security-compliance/COMPLIANCE.md)

---

## 1. Accessibility Mandate & Statutory Alignment

Because **VoxBridge** is an assistive communication and neuro-rehabilitation system for individuals with expressive aphasia (`P-01`), ALS, cerebral palsy, and non-speaking autism (`P-04`), accessibility is not an add-on—it is our core functional architecture. VoxBridge complies with:
1. **W3C WCAG 2.2 Level AA & Level AAA** (Target Size, Contrast Enhanced, Focus Appearance, Accessible Authentication).
2. **India Rights of Persons with Disabilities (RPwD) Act, 2016 (Sections 40 & 42)** & **Guidelines for Indian Government Websites and Apps (GIGW 3.0 / IS 17802:2021–2022)**.
3. **US DOJ ADA Title II Web & Mobile App Accessibility Rule** (April 2026 enforcement standard).
4. **European Accessibility Act (EAA — Directive (EU) 2019/882)** (Enforced June 28, 2025).

---

## 2. WCAG 2.2 AA / AAA Verification Checklist

| WCAG 2.2 Criterion | Level | Requirement | How VoxBridge Implements & Verifies It |
|---|---|---|---|
| **1.1.1 Non-text Content** | A | All icons, camera previews, and provenance badges have text alternatives. | Every Android `ImageButton`/`View` sets `android:contentDescription`; every Web icon includes `aria-label` or visible companion text. |
| **1.4.3 / 1.4.6 Contrast (Minimum & Enhanced)** | AA / AAA | `>= 4.5:1` (AA) and `>= 7.0:1` (AAA) for normal text. | All tile text (`#F8FAFC` on `#161E2E` = `14.8:1`) and `ON_DEVICE`/`IN_CLOUD` badges (`>= 8.1:1`) exceed **WCAG 2.2 AAA** (`DESIGN_SYSTEM.md`). |
| **1.4.4 Resize Text & 1.4.10 Reflow** | AA | Text scales up to `200%` (`sp` units on Android, `rem` on Web) without clipping or horizontal scroll. | Android layouts use `sp` typography and flexible `ConstraintLayout`/`GridLayout` weights; Web uses responsive CSS Grid with `minmax()`. |
| **2.1.1 Keyboard & Switch Access** | A | 100% operable via keyboard (`Tab`/`Enter`/`Space`), Bluetooth switch, or eye-gaze dwell without requiring pinch/drag gestures. | Zero multi-finger or drag gestures; all actions support single-tap, eye-gaze dwell (`F-02`), and keyboard/switch traversal. |
| **2.2.1 Timing Adjustable** | A | Users can adjust or cancel gaze dwell timers before activation. | Eye-gaze dwell duration is configurable (`800ms–2,000ms`), renders a clear radial progress ring, and cancels immediately if gaze shifts away. |
| **2.3.1 Three Flashes or Below Threshold** | A / AAA | No content flashes more than 3 times per second. | Strictly enforced for post-stroke seizure safety (`P-01`) and autism sensory safety (`P-04`). |
| **2.4.7 / 2.4.11 Focus Visible & Appearance** | AA | Focus indicator is at least `2px` thick with `>= 3:1` contrast against adjacent colors. | Active gaze/keyboard focus renders a `3dp` (`3px`) Amber `#FBBF24` border (`10.1:1` contrast). |
| **2.5.5 / 2.5.8 Target Size (Enhanced)** | AA / AAA | Minimum `24×24px` (AA) / `44×44px` (AAA). | VoxBridge enforces **`>= 64dp × 64dp` (`88px × 88px` on Web)** on all communication tiles and `>= 160dp` on `YesNoOverlay` (`SCR-02`). |
| **3.3.8 Accessible Authentication (Minimum)** | AA / AAA | No cognitive function test (puzzle/CAPTCHA/memorized password) required for login. | Patient and caregiver pairing uses automatic `FirebaseAuth.signInAnonymously()` + a simple 6-character `roomCode` (`E-01`) with 1-click QR/link sharing (`F-07`). |
| **4.1.3 Status Messages** | AA | Dynamic AI tile generation and caregiver prompts announce via `aria-live` / Android Accessibility Events without stealing focus. | Web uses `aria-live="polite"` for tile generation and `aria-live="assertive"` for incoming `CaregiverPrompt` (`E-03`) alerts. |

---

## 3. Motor-Impaired, Aphasic & Low-Literacy Interaction Patterns

1. **Multi-Modal Input Redundancy (Gaze + Head Nod + Single Tap + Switch):**
   - On Android (`com.vakyam.app`), every communication tile and the `YesNoOverlay` (`SCR-02`) can be activated via:
     - **Front-Camera Eye-Gaze Dwell** (`MediaPipe Face Landmarker`, `F-02`)
     - **Head Tilt / Facial Gesture** (`YesNoController`)
     - **Single Finger Tap** (with `12dp` tremor-guard gutters)
     - **Android Switch Access / TalkBack**
2. **Cognitive Load Minimization (`4-Tile Rule`):**
   - Clinical aphasia research (`arXiv:2503.17479`) shows that presenting 20+ dense symbols overwhelms working memory after a left-hemisphere stroke. Our rear-camera `"Scene"` reflex (`F-03`, `M-02`) intentionally constrains output to **4 distinct, high-probability sentences** (`Ask Question`, `Request/Need`, `Symptom/State`, `Social/Gratitude`) so `P-01` can scan all choices in `<800ms`.
3. **Dual-Coded Icon + First-Person Voice-First Preview:**
   - For pediatric users (`P-04`) or low-literacy communicators, every tile pairs a high-contrast semantic icon (`💊`, `💧`, `🩺`, `🙏`) with a single-tap audio preview (`F-06`, cached in `AudioManager`) so the user can hear or speak the phrase in their native tongue (`hi`, `mr`, `en`).
4. **Mode-Independent Caregiver Safety Interrupt (`ADR-0003`):**
   - Legacy `MainActivity.onSentenceForPatient()` ignored caregiver prompts unless the user was inside `"Text"` mode. VoxBridge's `MainActivity.handleRemoteCaregiverPrompt()` ensures that an urgent caregiver check (`"Are you in pain?"`) surfaces the high-contrast `YesNoOverlay` (`SCR-02`) and reads the question aloud via TTS regardless of the active screen mode.

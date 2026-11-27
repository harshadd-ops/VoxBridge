# ADR-0005: Front-Camera Eye-Gaze / Affect Vault vs. Explicit Rear-Camera Single-Bitmap Scene Capture
> Project: VoxBridge · Owner: Mobile & Computer Vision Lead · Status: Accepted · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../../00-overview/PROJECT_BRIEF.md) · [MOBILE](../MOBILE.md) · [ADR-0001](./ADR-0001-four-mode-firebase-ai-logic.md)

---

## Status
**Accepted** — `2026-11-27` (Implements `F-02`, `F-03`, Mitigates `R-05`, `R-06`)

## Context & Problem Statement
1. **Camera Lens Physics:** In `VoxBridge/app/src/main/java/com/demo/opencv/MainActivity.java`, CameraX binds `CameraSelector.LENS_FACING_FRONT` continuously at 30 FPS to track the user's iris/eye-gaze (`MediaPipe Face Landmarker`) and facial affect (`GoogleFaceDetector`). However, the front selfie camera points at the **user's face**—it cannot see the pharmacy counter, medication bottle, or dinner table in front of the user!
2. **Android AICore Single-Bitmap & Quota Constraint:** Android on-device Gemini Nano 4 (`firebase-ai-ondevice:16.0.0-beta08`) accepts **Text + a single `Bitmap` image** per `generateContent()` call. Streaming continuous 30 FPS camera frames into AICore immediately triggers `ErrorCode.BUSY` and `ErrorCode.PER_APP_BATTERY_USE_QUOTA_EXCEEDED`.
3. **Biometric Privacy (`0B PII` Egress):** Front-camera frames contain the user's face and must never be transmitted to the cloud (`R-05`).

## Decision Drivers
- **Preserve Continuous Eye-Gaze Usability:** Front-camera gaze tracking must remain responsive (`>=30 FPS`) except during the brief `<200ms` moment of a rear-camera scene snap.
- **Respect AICore Single-Bitmap Physics:** Pass exactly 1 upright, downscaled `Bitmap` (`<=1024px`) per explicit user request.
- **Enforce Strict Lens-to-Model Privacy Separation:** Front lens data never leaves the device (`M-01 ONLY_ON_DEVICE`); rear lens captures only objects in front of the user on explicit tap/dwell (`M-02 PREFER_ON_DEVICE`).

## Considered Options
1. **Option A:** Feed front-camera frames into `M-02` for scene understanding. *(Rejected: Front camera sees the user's face, not the scene in front of them, and risks leaking facial PII on fallback.)*
2. **Option B:** Open both front and rear cameras simultaneously via `ConcurrentCamera`. *(Rejected: Supported on `<25%` of Android devices and doubles thermal/battery drain.)*
3. **Option C (Chosen):** **Deterministic Dual-Lens State Machine**—continuous `LENS_FACING_FRONT` for eye-gaze + `smilingProbability` (`F-02`, `M-01 ONLY_ON_DEVICE`), paired with an explicit `"Scene"` action (`F-03`) that briefly switches to `LENS_FACING_BACK` for **1 upright `Bitmap` (`<=1024px`)** → invokes `M-02` (`PREFER_ON_DEVICE`) → immediately restores `LENS_FACING_FRONT`.

## Decision Outcome
Chosen option: **Option C — Deterministic Dual-Lens State Machine (`F-02` + `F-03`)**:
1. **Front Camera Continuous Loop (`LENS_FACING_FRONT`):**
   - Drives MediaPipe eye-gaze cursor and extracts `GoogleFaceDetector.getSmilingProbability()`.
   - Passed to `ClinicalContextHelper.resolveFacialTone()` and `M-01 privacyVaultModel` (`ONLY_ON_DEVICE`, `0B` egress).
2. **Explicit `"Scene"` Action (`LENS_FACING_BACK`):**
   - When the user taps or gaze-dwells on `"📷 Scene"`, `MainActivity` cleanly unbinds the front analyzer, binds `LENS_FACING_BACK` `ImageCapture`, captures 1 frame, applies EXIF rotation and downscaling (`maxDim <= 1024px`), and immediately re-binds `LENS_FACING_FRONT` (`<150ms` lens transition).
   - The single upright `Bitmap` + `<=150-token` rolling state is passed to `M-02 edgeReflexModel` (`PREFER_ON_DEVICE`) to return 4 context tiles in `<140ms`.

### Positive Consequences
- Works on 100% of Android `minSdk 26+` devices without requiring hardware `ConcurrentCamera` support.
- Eliminates AICore `BUSY` / battery quota errors and guarantees front-camera facial imagery never enters a cloud fallback path.

### Negative Consequences & Mitigations
- Brief `~120ms` pause in front-camera gaze cursor during the rear-camera snap → Mitigated by displaying a clear `"Analyzing Scene..."` progress shimmer and freezing the cursor position until the front camera re-binds.

## Verification & Compliance Check
Verified by `ClinicalContextHelperTest.kt`, `LowLightPolicyTest.kt`, and manual/instrumentation verification of the `"Scene"` capture state machine in `MainActivity.java`.

# Performance Engineering, SLOs & FinOps Optimization — VoxBridge
> Project: VoxBridge · Owner: Performance & SRE Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [ARCHITECTURE](./ARCHITECTURE.md) · [METRICS](../01-product/METRICS.md) · [COST](../05-ops/COST.md)

---

## 1. Service Level Objectives (SLOs) & Service Level Indicators (SLIs)

| Subsystem / Flow | SLI Metric | MVP Target (p50) | MVP Target (p95) | Hard Ceiling / Budget |
|---|---|---|---|---|
| **Front-Camera Eye-Gaze & `smilingProbability` (`F-02`, `M-01`)** | Frame processing time (`ONLY_ON_DEVICE`) | **`14ms` (~60 FPS)** | **`28ms` (>30 FPS)** | `33ms` (Zero frame drops during dwell) |
| **Rear-Camera `"Scene"` Switch + `Bitmap` Normalizer (`F-03`)** | Lens switch + resize (`<=1024px`) | **`65ms`** | **`110ms`** | `150ms` |
| **On-Device 4-Tile Scene Reflex (`M-02 PREFER_ON_DEVICE`)** | `generateContent()` latency (warm AICore / Chrome Nano 4) | **`118ms`** | **`220ms`** | `< 250ms` (`<=180` output tokens) |
| **Cached Local TTS Playback (`F-06`, `AudioManager`)** | Disk `.wav` lookup + audio start | **`9ms`** | **`18ms`** | `< 30ms` (`0` network bytes) |
| **Cloud Multilingual / Maps Escalation (`M-03`, `M-04`)** | `gemini-3.8-flash` + Maps + `gemini-3.8-flash-tts` | **`420ms`** | **`890ms`** | `< 1,500ms` |
| **Cross-Platform Firestore Sync (`F-07`, `E-01`..`E-06`)** | Chrome ↔ Android snapshot propagation (online) | **`135ms`** | **`240ms`** | `< 400ms` (`100%` queued offline) |

---

## 2. Five Hardware & SDK Performance Optimizations

### 2.1 Proactive AICore & Chrome Model Pre-Warming (Eliminating the 5s Cold Start)
- Loading Gemini Nano 4 weights from flash storage into NPU/VRAM on the first prompt takes 3–8 seconds if un-warmed.
- **Android:** `FirebaseHybridAIManager` invokes `hybridModel.onDeviceExtension?.warmUp()` asynchronously as soon as the communicator screen mounts.
- **Web Chrome 139+:** `DeviceModelInitBanner` calls `await model.initializeDeviceModel(onProgress)` on the clinician's initial activation click (`US-09`), keeping the session hot in memory.

### 2.2 Output Token Budgeting (`<= 180 Tokens` on Android AICore)
- Official Android Firebase AI Logic docs warn that outputs exceeding `256 tokens` degrade quality and risk tripping `ErrorCode.PER_APP_BATTERY_USE_QUOTA_EXCEEDED`.
- VoxBridge caps `M-02` (`edgeReflexModel`) on Android to **4 compact tile objects (`<= 180 output tokens`)** and compacts conversational input to **`<= 150 input tokens`** via `RollingStateCompactor` (`F-04`).
- Conversely, on Desktop Chrome 139+ (`VoxBridge/web/`), we exploit the **9,216-token on-device context window** to generate full **8-tile SLP rehabilitation boards (`E-04`)** locally on the desktop GPU.

### 2.3 Single-Bitmap Downscaling & JPEG Transcoding (`<= 1024px`)
- Feeding raw 12 MP (`4000×3000`) camera images into local vision encoders wastes memory bandwidth and adds 400ms+ preprocessing delay.
- Both Android (`MainActivity` rear `"Scene"` capture) and Web (`imageNormalizer.ts`) downsample images so `max(width, height) <= 1024px` at `82%` JPEG quality (`~95 KB`), cutting vision encoding latency by **68%**.

### 2.4 Thermal & Battery Governance via `SensorHealthController.kt`
- Continuous front-camera eye-gaze tracking + NPU inference can heat mobile devices in warm Indian climates (35°C+ ambient in Pune/Mumbai).
- `SensorHealthController.kt` (`L256`) monitors frame timing and battery health across three tiers (`PerformanceTier.FULL`, `DEGRADED`, `SAFE_MODE`) and forwards tier changes to `FirebaseHybridAIManager.onPerformanceTierChanged()`:
  - **`FULL`:** Full resolution gaze + on-device `M-02` scene reflex.
  - **`DEGRADED`:** Scales camera preview down, increases frame debounce from `1,500ms` to `3,000ms`, and prefers cached `QuickChatManager` tiles or `gemini-3.5-flash-lite`.
  - **`SAFE_MODE`:** Pauses background AI speculation and serves deterministic offline boards (`E-04`) until thermal headroom recovers.

### 2.5 Protecting the 15 RPM Free Tier Quota During December Judging
- Because the `#BuildHybridAI 2026` judging panel evaluates apps on the **Gemini Developer API Free Tier (`GoogleAIBackend`, 15 RPM)**, VoxBridge protects cloud quota via three layers:
  1. **86% On-Device Offload:** `M-01` and `M-02` consume `0` cloud RPM.
  2. **Content-Addressed Audio & Tile Cache:** Every cloud `M-03`/`M-04` response and `.wav` TTS file is cached in `context.cacheDir/tts_cache/`, `IndexedDB`, and Firestore (`E-02`, `E-04`), so repeat clicks on sample scenes or common phrases consume `0` cloud RPM.
  3. **Client Token-Bucket Debouncer:** Enforces a minimum `1,500ms` interval between consecutive cloud escalations.

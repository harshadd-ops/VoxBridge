# Localization, Multilingual Routing & Indic Script Specification — VoxBridge
> Project: VoxBridge · Owner: Localization & AI Routing Lead · Status: Draft v0.1 · Last updated: 2026-11-27
> Related: [PROJECT_BRIEF](../00-overview/PROJECT_BRIEF.md) · [DESIGN_SYSTEM](./DESIGN_SYSTEM.md) · [MODELS](../04-ai/MODELS.md) · [INTEGRATIONS](../03-engineering/INTEGRATIONS.md)

---

## 1. The Android AICore Language Boundary & Our Architectural Solution (`F-06`)

> [!IMPORTANT]
> **Official Firebase AI Logic Constraint (`Last updated 2026-11-18`):** On Android, on-device Gemini Nano inference via AICore (`firebase-ai-ondevice:16.0.0-beta08`) is **officially validated ONLY for English (`en`) and Korean (`ko`)**. Attempting to generate Hindi (`hi`) or Marathi (`mr`) directly on-device on Android risks unvalidated token output or AICore rejection (`R-06`).

### How VoxBridge Solves This (`Language-Aware Split-Brain Routing`)
```mermaid
flowchart LR
    Snap["1. Rear Camera Scene Bitmap\n+ 150-Token Rolling State"] --> M02["2. M-02 edgeReflexModel (PREFER_ON_DEVICE)\nExtracts 4 English Intent Tiles in <140ms\n(100% validated on Android AICore & Chrome)"]
    M02 --> Check{"User Active Language\n(E-01 RoomSession)?"}
    Check -- "English (en)" --> SpeakEn["Play Local TTS / Cached Gemini TTS\n(0ms network)"]
    Check -- "Hindi (hi) / Marathi (mr) / Indic" --> CacheCheck{"SHA-256 Phrase + Lang\nin Local Audio/Tile Cache?"}
    CacheCheck -- "Cache HIT (Offline/Online)" --> PlayCache["Instant Local Playback (<15ms)\nvia AudioManager.playAudio(File)"]
    CacheCheck -- "Cache MISS (Online)" --> M03M04["3. Escalate to M-03 (PREFER_IN_CLOUD)\n& M-04 (gemini-3.8-flash-tts)\nGenerate Natural Indic Phrase + Audio"]
    M03M04 --> SaveCache["4. Persist to context.cacheDir/tts_cache/\n& Firestore Offline Cache for Forever-Offline Reuse"]
```

---

## 2. Language Priority Matrix

| Tier | Languages & ISO Codes | Script | Target Personas & Regions | Routing & Voice Engine in VoxBridge |
|---|---|---|---|---|
| **Tier 1 (MVP Active & Verified)** | **English (`en-IN`, `en-US`)**, **Hindi (`hi-IN`)**, **Marathi (`mr-IN`)** | Latin, Devanagari (`देवनागरी`) | `P-01` (Ramesh, Pune), `P-02` (Ananya), `P-03` (Dr. Meera, Mumbai), `P-04` (Aarav, Delhi NCR) | `M-02` (`PREFER_ON_DEVICE` English intent) + `M-03` (`PREFER_IN_CLOUD` `gemini-3.8-flash` culturally respectful Hindi/Marathi phrasing) + `M-04` (`gemini-3.8-flash-tts` cached locally). |
| **Tier 2 (MVP Web Workbench + Fast-Follow Mobile)** | **Tamil (`ta-IN`)**, **Telugu (`te-IN`)**, **Bengali (`bn-IN`)**, **Kannada (`kn-IN`)**, **Malayalam (`ml-IN`)**, **Gujarati (`gu-IN`)** | Tamil, Telugu, Bengali, Kannada, Malayalam, Gujarati | Multi-state Indian hospital & stroke rehabilitation centers | `M-03` (`gemini-3.8-flash`) + `M-04` (`gemini-3.8-flash-tts`) + Firestore `TherapyBoard` (`E-04`) offline sync. |
| **Tier 3 (Global & Full 22 Eighth Schedule Roadmap)** | **Spanish (`es`)**, **Korean (`ko` — native AICore validated)**, **Finnish (`fi`)**, plus remaining Eighth Schedule languages via **Digital India Bhashini** | Hangul, Latin, Odia, Gurmukhi, Assamese, Urdu | Global `#BuildHybridAI 2026` evaluators & national ABDM/ALIMCO rollout | Korean runs natively on Android AICore (`M-02`); global & remaining Indic languages run via `M-03`/`M-04` + Bhashini ULCA pipeline (`v1`). |

---

## 3. Cultural & Clinical Pragmatics in Indic AAC (`Respectful Honorifics`)

In Indian family and clinical settings, literal word-for-word machine translation destroys social dignity:
- When Ramesh (`P-01`, 64) speaks to his younger daughter Ananya (`P-02`), natural Marathi/Hindi uses warm familial phrasing (*"अगं अनन्या, मी सकाळची गोळी घेतली का?"* / *"बेटा, क्या मैंने सुबह की दवाई ले ली?"*).
- When Ramesh speaks to his neurologist or pharmacist, `M-03` (`gemini-3.8-flash`) automatically uses respectful plural honorifics (*"डॉक्टर साहेब..."* / *"कृपया बताइए..."*) conditioned on the `smilingProbability` facial tone (`F-02`) and venue category (`F-05` Google Maps Grounding).

---

## 4. Typography, Script Rendering & Locale Formatting Rules

1. **Zero-Clipped Devanagari & Indic Matras:**
   - Android XML layouts (`text_mode_fragment2.xml`, `dev_mode_fragment.xml`, tile cards) enforce `android:includeFontPadding="true"` and `android:lineSpacingMultiplier="1.25"`.
   - Web CSS (`VoxBridge/web/src/index.css`) enforces `font-family: 'Plus Jakarta Sans', 'Noto Sans Devanagari', 'Noto Sans Tamil', sans-serif; line-height: 1.45;` so Devanagari superscripts and subscripts render crisply at `22sp`–`40sp`.
2. **Bilingual Tile Display (Primary + Phonetic/English Sub-Label):**
   - When `activeLanguage` is set to `"hi"` or `"mr"`, each `ReflexTileCard` (`SCR-01`) displays the **Devanagari script** in `22sp Bold` on line 1 (for the patient and local family) and the **English translation** in `14sp Medium` on line 2 (so an English-speaking clinician or Devpost judge immediately understands every tile on screen!).
3. **Number, Currency & Time Formatting:**
   - Financial and unit-economics metrics in the FinOps HUD (`F-09`) and business docs support dual formatting: **USD (`$0.00`, `$13,000`)** for `#BuildHybridAI 2026` global judges and **Indian Numbering System (`₹0`, `₹3,999/mo`, `₹1.20 Lakh`, `₹250 Crore`)** via `Intl.NumberFormat('en-IN')`.
   - Timestamps render in the user's local timezone with explicit millisecond precision (`118ms`) in the telemetry HUD.

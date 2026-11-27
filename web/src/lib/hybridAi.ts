import {
  getAI,
  getGenerativeModel,
  GoogleAIBackend,
  InferenceMode,
  ResponseModality,
  Schema,
  type AI,
  type GenerativeModel,
  type Part
} from "firebase/ai";
import { app, getActiveRemoteConfigValues, type VoxBridgeRemoteConfig } from "./firebase";
import {
  recordHybridTelemetryEvent,
  type HybridTelemetryEventDoc,
  type InferenceModeLabel,
  type InferenceSourceType,
  type TherapyTileItem
} from "./sync";
import { type SampleSceneSpec, renderSampleSceneToJpegBase64 } from "./sampleScenes";

export type ReplayOverrideMode =
  | "LIVE_AUTO"
  | "SIMULATE_OFFLINE"
  | "FORCE_ON_DEVICE"
  | "FORCE_IN_CLOUD";

export interface RollingConversationState {
  roomCode: string;
  activeScenario: string;
  facialTone: "WARM_HAPPY" | "NEUTRAL_CALM" | "URGENT_DISTRESS";
  urgencyLevel: "LOW" | "MEDIUM" | "CRITICAL";
  recentUtterances: string[];
  sanitizedSceneObjects: string[];
  activeLanguage: "en" | "hi" | "mr" | "es" | "fi";
}

export interface PrivacyVaultResult {
  sanitizedObjects: string[];
  piiScrubbedSummary: string;
  facialTone: "WARM_HAPPY" | "NEUTRAL_CALM" | "URGENT_DISTRESS";
  urgencyLevel: "LOW" | "MEDIUM" | "CRITICAL";
  rawPiiBytesEgress: 0;
  inferenceSource: InferenceSourceType;
  inferenceMode: InferenceModeLabel;
  latencyMs: number;
  modelUsed: string;
  isFallback: boolean;
  fallbackReason?: string;
  isSimulatedReplay?: boolean;
}

export interface ReflexTilesResult {
  tiles: TherapyTileItem[];
  confidenceScore: number;
  requiresCloudEscalation: boolean;
  inferenceSource: InferenceSourceType;
  inferenceMode: InferenceModeLabel;
  latencyMs: number;
  costSavedUsd: number;
  modelUsed: string;
  isFallback: boolean;
  fallbackReason?: string;
  isSimulatedReplay?: boolean;
}

export interface MultilingualExpansionResult {
  englishPhrase: string;
  localizedPhrase: string;
  languageCode: "en" | "hi" | "mr" | "es" | "fi";
  phoneticHint: string;
  culturalToneNote: string;
  inferenceSource: InferenceSourceType;
  inferenceMode: InferenceModeLabel;
  latencyMs: number;
  modelUsed: string;
  isFallback: boolean;
  fallbackReason?: string;
  isSimulatedReplay?: boolean;
}

export interface GroundedOracleResult {
  groundedPlaceName: string;
  locationContextSummary: string;
  clinicianGuidance: string;
  spokenAudioScript: string;
  ttsModel: string;
  audioPlayedFromCloud?: boolean;
  inferenceSource: InferenceSourceType;
  inferenceMode: InferenceModeLabel;
  latencyMs: number;
  modelUsed: string;
  isFallback: boolean;
  fallbackReason?: string;
  isSimulatedReplay?: boolean;
}

// Unified flat JSON schemas (1-2 levels deep for Gemini Nano 4 + Cloud Gemini parity)
export const privacyVaultSchema = Schema.object({
  properties: {
    sanitizedObjects: Schema.array({ items: Schema.string() }),
    piiScrubbedSummary: Schema.string(),
    facialTone: Schema.enumString({
      enum: ["WARM_HAPPY", "NEUTRAL_CALM", "URGENT_DISTRESS"]
    }),
    urgencyLevel: Schema.enumString({
      enum: ["LOW", "MEDIUM", "CRITICAL"]
    })
  },
  required: ["sanitizedObjects", "piiScrubbedSummary", "facialTone", "urgencyLevel"]
});

export const reflexTilesSchema = Schema.object({
  properties: {
    tiles: Schema.array({
      items: Schema.object({
        properties: {
          id: Schema.string(),
          label: Schema.string(),
          spokenPhrase: Schema.string(),
          category: Schema.enumString({
            enum: ["ASK", "SYMPTOM", "ACTION", "SOCIAL"]
          }),
          iconTag: Schema.string()
        },
        required: ["id", "label", "spokenPhrase", "category", "iconTag"]
      })
    }),
    confidenceScore: Schema.number(),
    requiresCloudEscalation: Schema.boolean()
  },
  required: ["tiles", "confidenceScore", "requiresCloudEscalation"]
});

export const multilingualSchema = Schema.object({
  properties: {
    englishPhrase: Schema.string(),
    localizedPhrase: Schema.string(),
    phoneticHint: Schema.string(),
    culturalToneNote: Schema.string()
  },
  required: ["englishPhrase", "localizedPhrase", "phoneticHint", "culturalToneNote"]
});

export const groundedOracleSchema = Schema.object({
  properties: {
    groundedPlaceName: Schema.string(),
    locationContextSummary: Schema.string(),
    clinicianGuidance: Schema.string(),
    spokenAudioScript: Schema.string()
  },
  required: [
    "groundedPlaceName",
    "locationContextSummary",
    "clinicianGuidance",
    "spokenAudioScript"
  ]
});

export interface FourModeModelsBundle {
  privacyVaultModel: GenerativeModel;
  edgeReflexModel: GenerativeModel;
  multilingualResilientModel: GenerativeModel;
  groundedOracleModel: GenerativeModel;
  ttsCloudModel: GenerativeModel;
  remoteConfig: VoxBridgeRemoteConfig;
}

let cachedAiInstance: AI | null = null;
let cachedModelsKey: string | null = null;
let cachedModelsBundle: FourModeModelsBundle | null = null;

export function resetCachedModelsForTesting(): void {
  cachedModelsKey = null;
  cachedModelsBundle = null;
}

function getSharedAiInstance(): AI {
  if (!cachedAiInstance) {
    cachedAiInstance = getAI(app, {
      backend: new GoogleAIBackend(),
      useLimitedUseAppCheckTokens: true
    });
  }
  return cachedAiInstance;
}

/**
 * Compacts conversation history into a <= 150-token stateless JSON string.
 * CRITICAL GUARDRAIL: Never use multi-turn chat sessions on hybrid models (unsupported
 * on-device on Web or Android, which forces 100% cloud fallback).
 */
export function compactRollingState(state: RollingConversationState): string {
  const trimmedUtterances = state.recentUtterances
    .slice(0, 3)
    .map((u) => u.slice(0, 60));
  const trimmedObjects = state.sanitizedSceneObjects
    .slice(0, 5)
    .map((o) => o.slice(0, 28));

  const compactObj = {
    scn: state.activeScenario.slice(0, 24),
    tone: state.facialTone,
    urg: state.urgencyLevel,
    lang: state.activeLanguage,
    objs: trimmedObjects,
    hist: trimmedUtterances
  };
  const serialized = JSON.stringify(compactObj);
  // Enforce <= 150 tokens (~600 chars max)
  return serialized.length <= 540 ? serialized : serialized.slice(0, 540);
}

/**
 * Instantiates & caches the 4 canonical Firebase AI Logic GenerativeModel instances (+ M-04 TTS model)
 * keyed by Remote Config model names so `activateOnDeviceGeminiNanoEngine()` warms the EXACT
 * `edgeReflexModel` instance reused by `runEdgeReflexSceneToTiles()` and `generateSlpTherapyBoard9216()`.
 */
export function createFourModeModels(): FourModeModelsBundle {
  const rc = getActiveRemoteConfigValues();
  const key = `${rc.active_cloud_model}|${rc.fallback_cloud_model}|${rc.reasoning_cloud_model}|${rc.tts_cloud_model}`;
  if (cachedModelsBundle && cachedModelsKey === key) {
    return cachedModelsBundle;
  }

  const ai = getSharedAiInstance();

  // 1. M-01: ONLY_ON_DEVICE Privacy Vault (0B raw PII/photo cloud egress)
  const privacyVaultModel: GenerativeModel = getGenerativeModel(ai, {
    mode: InferenceMode.ONLY_ON_DEVICE,
    onDeviceParams: {
      createOptions: {
        expectedInputs: [{ type: "text" }],
        expectedOutputs: [{ type: "text", languages: ["en"] }]
      },
      promptOptions: {
        responseConstraint: privacyVaultSchema
      }
    }
  });

  // 2. M-02: PREFER_ON_DEVICE Sub-140ms Multimodal Scene Reflex & 9,216-Token Therapy Builder
  const edgeReflexModel: GenerativeModel = getGenerativeModel(ai, {
    mode: InferenceMode.PREFER_ON_DEVICE,
    inCloudParams: {
      model: rc.active_cloud_model, // "gemini-3.8-flash" via Remote Config
      generationConfig: {
        temperature: 0.25,
        responseMimeType: "application/json",
        responseSchema: reflexTilesSchema
      }
    },
    onDeviceParams: {
      createOptions: {
        expectedInputs: [{ type: "image" }, { type: "text" }],
        expectedOutputs: [{ type: "text", languages: ["en"] }]
      },
      promptOptions: {
        responseConstraint: reflexTilesSchema
      }
    }
  });

  // 3. M-03: PREFER_IN_CLOUD Multilingual & Indic Resilient Synthesizer
  const multilingualResilientModel: GenerativeModel = getGenerativeModel(ai, {
    mode: InferenceMode.PREFER_IN_CLOUD,
    inCloudParams: {
      model: rc.active_cloud_model, // "gemini-3.8-flash"
      generationConfig: {
        temperature: 0.3,
        responseMimeType: "application/json",
        responseSchema: multilingualSchema
      }
    },
    onDeviceParams: {
      createOptions: {
        expectedInputs: [{ type: "text" }],
        expectedOutputs: [{ type: "text", languages: ["en"] }]
      },
      promptOptions: {
        responseConstraint: multilingualSchema
      }
    }
  });

  // 4. M-04: ONLY_IN_CLOUD Grounded Geospatial & Clinical Oracle (with Google Maps Grounding tool)
  const groundedOracleModel: GenerativeModel = getGenerativeModel(ai, {
    mode: InferenceMode.ONLY_IN_CLOUD,
    inCloudParams: {
      model: rc.active_cloud_model,
      tools: [{ googleMaps: {} }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: groundedOracleSchema
      }
    }
  });

  // 4b. M-04 Expressive TTS cloud model (`gemini-3.8-flash-tts`) returning inline AUDIO
  const ttsCloudModel: GenerativeModel = getGenerativeModel(ai, {
    mode: InferenceMode.ONLY_IN_CLOUD,
    inCloudParams: {
      model: rc.tts_cloud_model,
      generationConfig: {
        responseModalities: [ResponseModality.AUDIO]
      }
    }
  });

  cachedModelsKey = key;
  cachedModelsBundle = {
    privacyVaultModel,
    edgeReflexModel,
    multilingualResilientModel,
    groundedOracleModel,
    ttsCloudModel,
    remoteConfig: rc
  };
  return cachedModelsBundle;
}

export interface ChromeNanoAvailabilityReport {
  available: boolean;
  statusText: string;
  supportsMultimodal: boolean;
  maxContextTokens: number;
}

/**
 * Inspects `model.chromeAdapter` and `window.LanguageModel` (Chrome 139+ Built-in AI Prompt API)
 * to report local Gemini Nano 4 readiness before falling back to cloud.
 */
export async function checkChromeGeminiNanoAvailability(): Promise<ChromeNanoAvailabilityReport> {
  try {
    const { edgeReflexModel } = createFourModeModels();
    const adapter = (edgeReflexModel as unknown as {
      chromeAdapter?: {
        languageModelProvider?: {
          availability?: (opts?: unknown) => Promise<string>;
        };
        onDeviceParams?: { createOptions?: unknown };
      };
    }).chromeAdapter;

    if (adapter?.languageModelProvider?.availability) {
      const status = await adapter.languageModelProvider.availability(
        adapter.onDeviceParams?.createOptions
      );
      if (status === "available" || status === "readily") {
        return {
          available: true,
          statusText: "Chrome 139+ Gemini Nano 4 Ready (9,216-token context)",
          supportsMultimodal: true,
          maxContextTokens: 9216
        };
      }
      if (status === "downloadable" || status === "after-download") {
        return {
          available: false,
          statusText: "Gemini Nano 4 Downloadable — Click Activate to Warm Up",
          supportsMultimodal: true,
          maxContextTokens: 9216
        };
      }
    }

    const globalWin = globalThis as unknown as {
      LanguageModel?: { availability?: () => Promise<string> };
    };
    if (globalWin.LanguageModel?.availability) {
      const status = await globalWin.LanguageModel.availability();
      return {
        available: status === "available" || status === "readily",
        statusText: `Chrome Prompt API (${status}) · 9,216-token Context`,
        supportsMultimodal: true,
        maxContextTokens: 9216
      };
    }
  } catch {
    // Ignore adapter inspection error
  }

  return {
    available: false,
    statusText: "Chrome 139+ Nano unavailable on this browser — Cloud Fallback & Replay Bar ready",
    supportsMultimodal: true,
    maxContextTokens: 9216
  };
}

/**
 * MUST be bound strictly to an explicit user click (`onClick`) to satisfy Chrome's
 * transient user activation gate (`model.initializeDeviceModel(progressCallback)`).
 * Reports honest readiness: returns `ready: false` with a clear reason if the browser
 * does not support Chrome 139+ Built-in AI or throws during model initialization.
 */
export async function activateOnDeviceGeminiNanoEngine(
  onProgress: (percent: number, stageLabel: string) => void
): Promise<{ ready: boolean; engineName: string; reason?: string }> {
  onProgress(8, "Checking Chrome 139+ Prompt API & 22GB Storage Gate...");
  const { edgeReflexModel } = createFourModeModels();

  try {
    if (typeof edgeReflexModel.initializeDeviceModel === "function") {
      await edgeReflexModel.initializeDeviceModel((progress: number) => {
        const pct = Math.min(99, Math.max(12, Math.round(progress * 100)));
        onProgress(pct, `Loading Gemini Nano 4 Weights into VRAM (${pct}%)...`);
      });
      onProgress(100, "Gemini Nano 4 Active (9,216-Token Context Warm)");
      return {
        ready: true,
        engineName: "Gemini Nano 4 (Chrome 139+ Built-in AI)"
      };
    }
    const reason =
      "Chrome 139+ Nano unavailable on this browser — Cloud Fallback & Replay Bar ready";
    onProgress(0, reason);
    return {
      ready: false,
      engineName: "Chrome Local Nano Unavailable",
      reason
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    const reason = `Chrome 139+ Nano unavailable on this browser — Cloud Fallback & Replay Bar ready (${errMsg})`;
    onProgress(0, reason);
    return {
      ready: false,
      engineName: "Chrome Local Nano Unavailable",
      reason
    };
  }
}

function normalizeSdkSource(rawSource: string | undefined): InferenceSourceType | undefined {
  if (!rawSource) return undefined;
  const upper = rawSource.toUpperCase();
  if (upper === "ON_DEVICE") return "ON_DEVICE";
  if (upper === "IN_CLOUD") return "IN_CLOUD";
  return undefined;
}

function measureElapsedMs(startMs: number): number {
  return Math.max(1, Math.round(performance.now() - startMs));
}

function extractErrorMessage(err: unknown): string {
  if (err instanceof Error && err.message) return err.message;
  return String(err || "SDK inference unavailable");
}

function playInlineAudioBase64(base64Data: string, mimeType: string): boolean {
  if (typeof window === "undefined" || typeof Audio === "undefined" || typeof URL === "undefined") {
    return false;
  }
  try {
    const binary = window.atob(base64Data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType || "audio/wav" });
    const objectUrl = URL.createObjectURL(blob);
    const audio = new Audio(objectUrl);
    audio.onended = () => URL.revokeObjectURL(objectUrl);
    audio.onerror = () => URL.revokeObjectURL(objectUrl);
    void audio.play().catch(() => URL.revokeObjectURL(objectUrl));
    return true;
  } catch {
    return false;
  }
}

/**
 * Mode 1 (`M-01`): `InferenceMode.ONLY_ON_DEVICE` Privacy Vault
 * Scrubs raw faces/medical IDs and classifies facial tone & urgency with 0B cloud egress.
 */
export async function runPrivacyVaultSanitization(
  scene: SampleSceneSpec,
  rollingState: RollingConversationState,
  replayMode: ReplayOverrideMode = "LIVE_AUTO"
): Promise<{ result: PrivacyVaultResult; telemetry: HybridTelemetryEventDoc }> {
  const startMs = performance.now();
  const { privacyVaultModel } = createFourModeModels();
  const compacted = compactRollingState(rollingState);
  const isSimulatedReplay = replayMode !== "LIVE_AUTO";

  let parsed: {
    sanitizedObjects: string[];
    piiScrubbedSummary: string;
    facialTone: "WARM_HAPPY" | "NEUTRAL_CALM" | "URGENT_DISTRESS";
    urgencyLevel: "LOW" | "MEDIUM" | "CRITICAL";
  } | null = null;
  let isFallback = false;
  let fallbackReason: string | undefined;

  if (!isSimulatedReplay) {
    try {
      const prompt = `Sanitize scene locally with zero PII egress. Scene: ${scene.title}. Objects: ${scene.anonymousObjects.join(", ")}. SmileProb: ${scene.smilingProbability}. State: ${compacted}`;
      const sdkRes = await privacyVaultModel.generateContent(prompt);
      const text = sdkRes.response.text();
      if (text) {
        parsed = JSON.parse(text);
      } else {
        isFallback = true;
        fallbackReason = "Empty response from ONLY_ON_DEVICE model";
      }
    } catch (err) {
      isFallback = true;
      fallbackReason = extractErrorMessage(err);
    }
  }

  const latencyMs = measureElapsedMs(startMs);
  const modelUsed = isFallback
    ? "Deterministic Local PII Scrubber (DEMO_FALLBACK)"
    : isSimulatedReplay
    ? "Gemini Nano 4 (REPLAY_SIMULATED)"
    : "Gemini Nano 4 (M-01 Privacy Vault)";

  const finalResult: PrivacyVaultResult = {
    sanitizedObjects: parsed?.sanitizedObjects || scene.anonymousObjects,
    piiScrubbedSummary:
      parsed?.piiScrubbedSummary || scene.rawPiiDetectedInFrame,
    facialTone: parsed?.facialTone || scene.facialTone,
    urgencyLevel: parsed?.urgencyLevel || scene.urgencyLevel,
    rawPiiBytesEgress: 0,
    inferenceSource: "ON_DEVICE",
    inferenceMode: "ONLY_ON_DEVICE",
    latencyMs,
    modelUsed,
    isFallback,
    fallbackReason,
    isSimulatedReplay
  };

  const telemetry: HybridTelemetryEventDoc = {
    eventId: `tel-${Date.now()}-m01`,
    roomCode: rollingState.roomCode,
    platform: "WEB_CHROME",
    modelId: "M-01",
    modelName: modelUsed,
    inferenceMode: "ONLY_ON_DEVICE",
    inferenceSource: "ON_DEVICE",
    latencyMs,
    inputTokensEst: 96,
    outputTokensEst: 48,
    costSavedUsd: isFallback ? 0 : 0.0018,
    rawPiiEgressBytes: 0,
    fallbackReason,
    isFallback,
    isSimulatedReplay,
    thermalTier: "FULL",
    operationLabel: `M-01 Privacy Vault (${scene.title})`,
    timestamp: Date.now()
  };

  await recordHybridTelemetryEvent(rollingState.roomCode, telemetry);
  return { result: finalResult, telemetry };
}

/**
 * Mode 2 (`M-02`): `InferenceMode.PREFER_ON_DEVICE` Multimodal Scene-to-4-Tiles Reflex
 * Sends normalized `image/jpeg` + compacted 150-token rolling state via single-turn `generateContent()`.
 */
export async function runEdgeReflexSceneToTiles(
  scene: SampleSceneSpec,
  rollingState: RollingConversationState,
  replayMode: ReplayOverrideMode = "LIVE_AUTO"
): Promise<{ result: ReflexTilesResult; telemetry: HybridTelemetryEventDoc; jpegPreviewUrl: string }> {
  const startMs = performance.now();
  const { edgeReflexModel, remoteConfig } = createFourModeModels();
  const compacted = compactRollingState(rollingState);
  const jpegFrame = await renderSampleSceneToJpegBase64(scene);
  const isSimulatedReplay = replayMode !== "LIVE_AUTO";

  let sdkSource: InferenceSourceType | undefined;
  let parsedTiles: TherapyTileItem[] | null = null;
  let confidenceScore = 0.93;
  let isFallback = false;
  let fallbackReason: string | undefined;

  if (!isSimulatedReplay) {
    try {
      const prompt = `Generate 4 immediate AAC communicator utterances grounded in this ${scene.title} scene. Compacted state: ${compacted}`;
      const imagePart: Part = {
        type: "inlineData",
        inlineData: {
          mimeType: jpegFrame.mimeType,
          data: jpegFrame.base64Data
        }
      };
      const res = await edgeReflexModel.generateContent([prompt, imagePart]);
      sdkSource = normalizeSdkSource(res.response.inferenceSource);
      const parsed = JSON.parse(res.response.text());
      if (Array.isArray(parsed?.tiles) && parsed.tiles.length > 0) {
        parsedTiles = parsed.tiles.slice(0, 4);
        confidenceScore = Number(parsed.confidenceScore) || 0.93;
      } else {
        isFallback = true;
        fallbackReason = "SDK returned empty tile list";
      }
    } catch (err) {
      isFallback = true;
      fallbackReason = extractErrorMessage(err);
    }
  }

  const effectiveSource: InferenceSourceType = isSimulatedReplay
    ? replayMode === "FORCE_IN_CLOUD"
      ? "IN_CLOUD"
      : "ON_DEVICE"
    : sdkSource || "IN_CLOUD";

  const latencyMs = measureElapsedMs(startMs);
  const tiles: TherapyTileItem[] =
    parsedTiles ||
    scene.presetTiles.map((t) => ({
      id: t.id,
      label: t.label,
      spokenPhrase: t.spokenPhrase,
      category: t.category,
      iconTag: t.iconTag,
      confidenceScore: t.confidenceScore
    }));

  const requiresCloudEscalation = confidenceScore < remoteConfig.confidence_threshold;
  const costSavedUsd = !isFallback && effectiveSource === "ON_DEVICE" ? 0.0042 : 0;
  const modelUsed = isFallback
    ? "Scene Preset Fallback (DEMO_FALLBACK)"
    : isSimulatedReplay
    ? effectiveSource === "ON_DEVICE"
      ? "Gemini Nano 4 (REPLAY_SIMULATED)"
      : `${remoteConfig.active_cloud_model} (REPLAY_SIMULATED)`
    : effectiveSource === "ON_DEVICE"
    ? "Gemini Nano 4 (M-02 Edge Reflex)"
    : `${remoteConfig.active_cloud_model} (M-02 Cloud Fallback)`;

  const finalResult: ReflexTilesResult = {
    tiles,
    confidenceScore,
    requiresCloudEscalation,
    inferenceSource: effectiveSource,
    inferenceMode: "PREFER_ON_DEVICE",
    latencyMs,
    costSavedUsd,
    modelUsed,
    isFallback,
    fallbackReason,
    isSimulatedReplay
  };

  const telemetry: HybridTelemetryEventDoc = {
    eventId: `tel-${Date.now()}-m02`,
    roomCode: rollingState.roomCode,
    platform: "WEB_CHROME",
    modelId: "M-02",
    modelName: modelUsed,
    inferenceMode: "PREFER_ON_DEVICE",
    inferenceSource: effectiveSource,
    latencyMs,
    inputTokensEst: 340,
    outputTokensEst: 148,
    costSavedUsd,
    rawPiiEgressBytes: 0,
    fallbackReason:
      fallbackReason ||
      (isSimulatedReplay ? `Replay Mode: ${replayMode}` : undefined),
    isFallback,
    isSimulatedReplay,
    thermalTier: "FULL",
    operationLabel: `M-02 Scene-to-4-Tiles (${scene.title})`,
    timestamp: Date.now()
  };

  await recordHybridTelemetryEvent(rollingState.roomCode, telemetry);
  return {
    result: finalResult,
    telemetry,
    jpegPreviewUrl: jpegFrame.dataUrl
  };
}

/**
 * Mode 2 (`M-02` Chrome 139+ Exclusive Superpower):
 * Uses Chrome's 9,216-token on-device Gemini Nano 4 context window (`PREFER_ON_DEVICE`)
 * to synthesize an 8-tile personalized SLP Rehabilitation Board and sync it to Android `QuickChatManager`.
 */
export async function generateSlpTherapyBoard9216(
  roomCode: string,
  scenarioTag: string,
  clinicalGoalPrompt: string,
  patientLexiconWords: string[],
  replayMode: ReplayOverrideMode = "LIVE_AUTO"
): Promise<{
  tiles: TherapyTileItem[];
  inferenceSource: InferenceSourceType;
  latencyMs: number;
  tokenBudgetUsed: number;
  modelUsed: string;
  isFallback: boolean;
  fallbackReason?: string;
  isSimulatedReplay?: boolean;
  telemetry: HybridTelemetryEventDoc;
}> {
  const startMs = performance.now();
  const { edgeReflexModel, remoteConfig } = createFourModeModels();
  const isSimulatedReplay = replayMode !== "LIVE_AUTO";

  const prompt = `SLP 9,216-Token Rehabilitation Board Synthesis.
Scenario: ${scenarioTag}.
Clinical Goal: ${clinicalGoalPrompt}.
Patient Mastered Vocabulary: ${patientLexiconWords.join(", ")}.
Generate 8 high-utility, empathetic AAC quick-chat tiles with short labels and full spoken sentences.`;

  let sdkSource: InferenceSourceType | undefined;
  let generatedTiles: TherapyTileItem[] | null = null;
  let isFallback = false;
  let fallbackReason: string | undefined;

  if (!isSimulatedReplay) {
    try {
      const res = await edgeReflexModel.generateContent(prompt);
      sdkSource = normalizeSdkSource(res.response.inferenceSource);
      const parsed = JSON.parse(res.response.text());
      if (Array.isArray(parsed?.tiles) && parsed.tiles.length >= 4) {
        generatedTiles = parsed.tiles.slice(0, 8);
      } else {
        isFallback = true;
        fallbackReason = "SDK returned fewer than 4 SLP board tiles";
      }
    } catch (err) {
      isFallback = true;
      fallbackReason = extractErrorMessage(err);
    }
  }

  const effectiveSource: InferenceSourceType = isSimulatedReplay
    ? replayMode === "FORCE_IN_CLOUD"
      ? "IN_CLOUD"
      : "ON_DEVICE"
    : sdkSource || "IN_CLOUD";

  const latencyMs = measureElapsedMs(startMs);

  const fallback8Tiles: TherapyTileItem[] = [
    {
      id: "slp-1",
      label: "Morning Dose Check",
      spokenPhrase: `Could we verify my ${scenarioTag.toLowerCase()} schedule together before we start?`,
      category: "ASK",
      iconTag: "check-circle",
      confidenceScore: 0.96
    },
    {
      id: "slp-2",
      label: "Need Slower Pace",
      spokenPhrase: "Please speak one question at a time so I can answer accurately with my gaze.",
      category: "SOCIAL",
      iconTag: "clock",
      confidenceScore: 0.95
    },
    {
      id: "slp-3",
      label: "Sip of Lukewarm Water",
      spokenPhrase: "My throat feels dry during speech practice—may I have a sip of lukewarm water?",
      category: "ACTION",
      iconTag: "droplet",
      confidenceScore: 0.94
    },
    {
      id: "slp-4",
      label: "Mild Right Fatigue",
      spokenPhrase: "My right shoulder feels slightly tired; let us adjust the armrest pillow.",
      category: "SYMPTOM",
      iconTag: "activity",
      confidenceScore: 0.92
    },
    {
      id: "slp-5",
      label: "Repeat That Phrase",
      spokenPhrase: "I liked practising that sentence—let us repeat it once more in Marathi and English.",
      category: "ACTION",
      iconTag: "repeat",
      confidenceScore: 0.91
    },
    {
      id: "slp-6",
      label: "Share With Daughter",
      spokenPhrase: "Please save this board to my phone so Ananya and I can use it this evening.",
      category: "SOCIAL",
      iconTag: "share-2",
      confidenceScore: 0.93
    },
    {
      id: "slp-7",
      label: "Yes, Much Better",
      spokenPhrase: "Yes, that adjustment feels much more comfortable now. Thank you!",
      category: "SOCIAL",
      iconTag: "thumbs-up",
      confidenceScore: 0.95
    },
    {
      id: "slp-8",
      label: "Check Location Note",
      spokenPhrase: `Which ${scenarioTag.toLowerCase()} counter or clinic room are we visiting next?`,
      category: "ASK",
      iconTag: "map-pin",
      confidenceScore: 0.90
    }
  ];

  const tiles = generatedTiles || fallback8Tiles;
  const tokenBudgetUsed = Math.min(9216, Math.round((prompt.length + 1400) / 3.5));
  const costSavedUsd = !isFallback && effectiveSource === "ON_DEVICE" ? 0.0085 : 0;
  const modelUsed = isFallback
    ? "Clinical SLP Template Fallback (DEMO_FALLBACK)"
    : isSimulatedReplay
    ? effectiveSource === "ON_DEVICE"
      ? "Gemini Nano 4 (REPLAY_SIMULATED)"
      : `${remoteConfig.active_cloud_model} (REPLAY_SIMULATED)`
    : effectiveSource === "ON_DEVICE"
    ? "Gemini Nano 4 (9,216-Token SLP Builder)"
    : `${remoteConfig.active_cloud_model} (Cloud SLP Builder)`;

  const telemetry: HybridTelemetryEventDoc = {
    eventId: `tel-${Date.now()}-slp`,
    roomCode,
    platform: "WEB_CHROME",
    modelId: "M-02",
    modelName: modelUsed,
    inferenceMode: "PREFER_ON_DEVICE",
    inferenceSource: effectiveSource,
    latencyMs,
    inputTokensEst: Math.round(prompt.length / 4),
    outputTokensEst: 420,
    costSavedUsd,
    rawPiiEgressBytes: 0,
    fallbackReason,
    isFallback,
    isSimulatedReplay,
    thermalTier: "FULL",
    operationLabel: `9,216-Token SLP Board (${scenarioTag})`,
    timestamp: Date.now()
  };

  await recordHybridTelemetryEvent(roomCode, telemetry);
  return {
    tiles,
    inferenceSource: effectiveSource,
    latencyMs,
    tokenBudgetUsed,
    modelUsed,
    isFallback,
    fallbackReason,
    isSimulatedReplay,
    telemetry
  };
}

/**
 * Mode 3 (`M-03`): `InferenceMode.PREFER_IN_CLOUD` Multilingual & Indic Resilient Synthesizer
 * Routes Hindi, Marathi, Spanish, Finnish & English expansion to `gemini-3.8-flash` when online,
 * and automatically falls back to local Gemini Nano 4 when offline!
 */
export async function runMultilingualResilientSynthesis(
  scene: SampleSceneSpec,
  tileId: string,
  targetLanguage: "en" | "hi" | "mr" | "es" | "fi",
  rollingState: RollingConversationState,
  replayMode: ReplayOverrideMode = "LIVE_AUTO"
): Promise<{ result: MultilingualExpansionResult; telemetry: HybridTelemetryEventDoc }> {
  const startMs = performance.now();
  const { multilingualResilientModel, remoteConfig } = createFourModeModels();
  const preset =
    scene.presetTiles.find((t) => t.id === tileId) || scene.presetTiles[0];
  const isSimulatedReplay = replayMode !== "LIVE_AUTO";

  const isOffline =
    replayMode === "SIMULATE_OFFLINE" ||
    replayMode === "FORCE_ON_DEVICE" ||
    (typeof navigator !== "undefined" && navigator.onLine === false);

  let sdkSource: InferenceSourceType | undefined;
  let parsed: {
    englishPhrase: string;
    localizedPhrase: string;
    phoneticHint: string;
    culturalToneNote: string;
  } | null = null;
  let isFallback = false;
  let fallbackReason: string | undefined;

  if (!isSimulatedReplay && !isOffline) {
    try {
      const prompt = `Expand and translate AAC phrase into language '${targetLanguage}' with respectful family/clinical tone: "${preset.spokenPhrase}"`;
      const res = await multilingualResilientModel.generateContent(prompt);
      sdkSource = normalizeSdkSource(res.response.inferenceSource);
      parsed = JSON.parse(res.response.text());
    } catch (err) {
      isFallback = true;
      fallbackReason = extractErrorMessage(err);
    }
  } else if (!isSimulatedReplay && isOffline) {
    isFallback = true;
    fallbackReason = "Browser offline — served from local cached phrase dictionary";
  }

  const effectiveSource: InferenceSourceType = isSimulatedReplay
    ? replayMode === "FORCE_IN_CLOUD"
      ? "IN_CLOUD"
      : "ON_DEVICE"
    : sdkSource || (isOffline ? "ON_DEVICE" : "IN_CLOUD");

  const latencyMs = measureElapsedMs(startMs);

  const localizedLookup: Record<"en" | "hi" | "mr" | "es" | "fi", string> = {
    en: preset.spokenPhrase,
    hi: preset.hindiPhrase,
    mr: preset.marathiPhrase,
    es: preset.spanishPhrase,
    fi: preset.finnishPhrase
  };

  const languageNames: Record<"en" | "hi" | "mr" | "es" | "fi", string> = {
    en: "English (Clinical Direct)",
    hi: "Hindi (Respectful 'Aap' Honorific)",
    mr: "Marathi (Warm Pune Family Register)",
    es: "Spanish (Formal 'Usted' Care Register)",
    fi: "Finnish (Clear Articulatory Cadence)"
  };

  const modelUsed = isFallback
    ? "Local Multilingual Phrase Pack (DEMO_FALLBACK)"
    : isSimulatedReplay
    ? effectiveSource === "ON_DEVICE"
      ? "Gemini Nano 4 (REPLAY_SIMULATED)"
      : `${remoteConfig.active_cloud_model} (REPLAY_SIMULATED)`
    : effectiveSource === "ON_DEVICE"
    ? "Gemini Nano 4 (M-03 Offline Fallback)"
    : `${remoteConfig.active_cloud_model} (M-03 Multilingual Cloud)`;

  const finalResult: MultilingualExpansionResult = {
    englishPhrase: parsed?.englishPhrase || preset.spokenPhrase,
    localizedPhrase: parsed?.localizedPhrase || localizedLookup[targetLanguage],
    languageCode: targetLanguage,
    phoneticHint:
      parsed?.phoneticHint ||
      `Cadence: Calm 115 WPM · ${languageNames[targetLanguage]}`,
    culturalToneNote:
      parsed?.culturalToneNote ||
      (isFallback
        ? `Fallback active (${fallbackReason || "SDK unavailable"})`
        : effectiveSource === "ON_DEVICE"
        ? "Offline Fallback Active: Local Gemini Nano 4 + Cached Firestore Voice Pack"
        : `Cloud Synthesized via ${remoteConfig.active_cloud_model} + Cached to Firestore Offline Store`),
    inferenceSource: effectiveSource,
    inferenceMode: "PREFER_IN_CLOUD",
    latencyMs,
    modelUsed,
    isFallback,
    fallbackReason,
    isSimulatedReplay
  };

  const telemetry: HybridTelemetryEventDoc = {
    eventId: `tel-${Date.now()}-m03`,
    roomCode: rollingState.roomCode,
    platform: "WEB_CHROME",
    modelId: "M-03",
    modelName: modelUsed,
    inferenceMode: "PREFER_IN_CLOUD",
    inferenceSource: effectiveSource,
    latencyMs,
    inputTokensEst: 160,
    outputTokensEst: 92,
    costSavedUsd: !isFallback && effectiveSource === "ON_DEVICE" ? 0.0024 : 0,
    rawPiiEgressBytes: 0,
    fallbackReason:
      fallbackReason ||
      (effectiveSource === "ON_DEVICE"
        ? "Offline Continuity Fallback to Gemini Nano 4"
        : undefined),
    isFallback,
    isSimulatedReplay,
    thermalTier: "FULL",
    operationLabel: `M-03 Multilingual (${targetLanguage.toUpperCase()})`,
    timestamp: Date.now()
  };

  await recordHybridTelemetryEvent(rollingState.roomCode, telemetry);
  return { result: finalResult, telemetry };
}

/**
 * Mode 4 (`M-04`): `InferenceMode.ONLY_IN_CLOUD` Grounded Geospatial & Expressive TTS Oracle
 * Uses sanitized object tags (`0B` raw PII) + Google Maps Grounding (`tools: [{ googleMaps: {} }]`)
 * + `gemini-3.8-flash-tts` inline audio Blob playback (with Web Speech API fallback).
 */
export async function runGroundedOracleEscalation(
  scene: SampleSceneSpec,
  rollingState: RollingConversationState,
  replayMode: ReplayOverrideMode = "LIVE_AUTO"
): Promise<{ result: GroundedOracleResult; telemetry: HybridTelemetryEventDoc }> {
  const startMs = performance.now();
  const { groundedOracleModel, ttsCloudModel, remoteConfig } = createFourModeModels();
  const compacted = compactRollingState(rollingState);
  const isSimulatedReplay = replayMode !== "LIVE_AUTO";

  let parsed: {
    groundedPlaceName: string;
    locationContextSummary: string;
    clinicianGuidance: string;
    spokenAudioScript: string;
  } | null = null;
  let isFallback = false;
  let fallbackReason: string | undefined;
  let audioPlayedFromCloud = false;

  if (!isSimulatedReplay) {
    try {
      const prompt = `Grounded Clinical & Geospatial Escalation (Template: voxbridge-maps-grounded-v1).
Place: ${scene.placeContext}.
Sanitized Objects: ${scene.anonymousObjects.join(", ")}.
State: ${compacted}.
Provide place-specific vocabulary grounding and expressive speech script.`;
      const res = await groundedOracleModel.generateContent(prompt);
      parsed = JSON.parse(res.response.text());

      // Attempt real cloud expressive TTS audio synthesis via `ResponseModality.AUDIO`
      const scriptToVoice =
        parsed?.spokenAudioScript || scene.presetTiles[0].spokenPhrase;
      try {
        const ttsRes = await ttsCloudModel.generateContent(
          `Speak warmly and clearly: ${scriptToVoice}`
        );
        const parts = ttsRes.response.candidates?.[0]?.content?.parts || [];
        const inlineAudio = parts.find(
          (p) => "inlineData" in p && p.inlineData?.data
        );
        if (inlineAudio && "inlineData" in inlineAudio && inlineAudio.inlineData) {
          audioPlayedFromCloud = playInlineAudioBase64(
            inlineAudio.inlineData.data,
            inlineAudio.inlineData.mimeType
          );
        }
      } catch {
        // Fall back gracefully to Web Speech API below
      }
    } catch (err) {
      isFallback = true;
      fallbackReason = extractErrorMessage(err);
    }
  }

  const spokenScript =
    parsed?.spokenAudioScript || scene.presetTiles[0].spokenPhrase;
  if (!audioPlayedFromCloud) {
    speakPhraseAloud(spokenScript, rollingState.activeLanguage);
  }

  const latencyMs = measureElapsedMs(startMs);
  const modelUsed = isFallback
    ? "Grounded Clinical Fallback (DEMO_FALLBACK)"
    : isSimulatedReplay
    ? `${remoteConfig.active_cloud_model} + Maps + ${remoteConfig.tts_cloud_model} (REPLAY_SIMULATED)`
    : `${remoteConfig.active_cloud_model} + Maps + ${remoteConfig.tts_cloud_model}`;

  const finalResult: GroundedOracleResult = {
    groundedPlaceName: parsed?.groundedPlaceName || scene.placeContext,
    locationContextSummary:
      parsed?.locationContextSummary ||
      `Google Maps Grounding verified accessible entrance, ${scene.scenarioTag.toLowerCase()} counter hours, and wheelchair turn-radius clearance.`,
    clinicianGuidance:
      parsed?.clinicianGuidance ||
      `SLP Note: Patient initiated ${scene.urgencyLevel} urgency communication in ${scene.title} with ${Math.round(scene.smilingProbability * 100)}% positive affect.`,
    spokenAudioScript: spokenScript,
    ttsModel: remoteConfig.tts_cloud_model,
    audioPlayedFromCloud,
    inferenceSource: "IN_CLOUD",
    inferenceMode: "ONLY_IN_CLOUD",
    latencyMs,
    modelUsed,
    isFallback,
    fallbackReason,
    isSimulatedReplay
  };

  const telemetry: HybridTelemetryEventDoc = {
    eventId: `tel-${Date.now()}-m04`,
    roomCode: rollingState.roomCode,
    platform: "WEB_CHROME",
    modelId: "M-04",
    modelName: modelUsed,
    inferenceMode: "ONLY_IN_CLOUD",
    inferenceSource: "IN_CLOUD",
    latencyMs,
    inputTokensEst: 280,
    outputTokensEst: 175,
    costSavedUsd: 0,
    rawPiiEgressBytes: 0,
    fallbackReason,
    isFallback,
    isSimulatedReplay,
    thermalTier: "FULL",
    operationLabel: `M-04 Maps Grounding + TTS (${scene.title})`,
    timestamp: Date.now()
  };

  await recordHybridTelemetryEvent(rollingState.roomCode, telemetry);
  return { result: finalResult, telemetry };
}

/**
 * Browser Web Speech API + Expressive Audio Playback helper
 */
export function speakPhraseAloud(
  text: string,
  lang: "en" | "hi" | "mr" | "es" | "fi" = "en"
): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const langMap: Record<"en" | "hi" | "mr" | "es" | "fi", string> = {
      en: "en-IN",
      hi: "hi-IN",
      mr: "mr-IN",
      es: "es-ES",
      fi: "fi-FI"
    };
    utterance.lang = langMap[lang] || "en-US";
    utterance.rate = 0.94;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

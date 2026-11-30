import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  DEFAULT_REMOTE_CONFIG,
  firebaseConfig,
  getActiveRemoteConfigValues,
  resolveConfidenceThresholdFromRemoteConfig
} from "../lib/firebase";
import {
  activateOnDeviceGeminiNanoEngine,
  compactRollingState,
  createFourModeModels,
  resetCachedModelsForTesting,
  runPrivacyVaultSanitization,
  runEdgeReflexSceneToTiles,
  runMultilingualResilientSynthesis,
  runGroundedOracleEscalation,
  generateSlpTherapyBoard9216,
  type RollingConversationState
} from "../lib/hybridAi";
import { SAMPLE_SCENES, renderSampleSceneToJpegBase64 } from "../lib/sampleScenes";
import { DEFAULT_ROOM_CODE, normalizeRoomCode } from "../lib/sync";

describe("VoxBridge Firebase Core & 4-Mode Hybrid AI Router", () => {
  beforeEach(() => {
    resetCachedModelsForTesting();
  });

  it("uses real voxbridge-vakyam-2026 Firebase Web configuration and modern Gemini 3.8/4 models", () => {
    expect(firebaseConfig.projectId).toBe("voxbridge-vakyam-2026");
    expect(firebaseConfig.appId).toContain("1:295289268217:web:");

    const rc = getActiveRemoteConfigValues();
    expect(rc.active_cloud_model).toBe("gemini-3.8-flash");
    expect(rc.fallback_cloud_model).toBe("gemini-3.5-flash-lite");
    expect(rc.reasoning_cloud_model).toBe("gemini-4-hydrogen");
    expect(rc.tts_cloud_model).toBe("gemini-3.8-flash-tts");
    expect(rc.confidence_threshold).toBe(0.78);
    expect(rc.confidence_escalation_tau).toBe(0.78);
    const legacyPrefix = ["gemini", "2.5"].join("-");
    expect(JSON.stringify(DEFAULT_REMOTE_CONFIG)).not.toContain(legacyPrefix);
  });

  it("resolves confidence_escalation_tau first and falls back to confidence_threshold and 0.78", () => {
    expect(resolveConfidenceThresholdFromRemoteConfig(0.84, 0.72)).toBe(0.84);
    expect(resolveConfidenceThresholdFromRemoteConfig(0, 0.81)).toBe(0.81);
    expect(resolveConfidenceThresholdFromRemoteConfig(1.2, 0.65)).toBe(0.65);
    expect(resolveConfidenceThresholdFromRemoteConfig(Number.NaN, 0)).toBe(0.78);
    expect(resolveConfidenceThresholdFromRemoteConfig(-0.1, 1.5, 0.78)).toBe(0.78);
  });

  it("instantiates and caches all 4 canonical Firebase AI Logic GenerativeModel instances across calls", () => {
    const first = createFourModeModels();
    const second = createFourModeModels();
    expect(first.privacyVaultModel).toBeDefined();
    expect(first.edgeReflexModel).toBeDefined();
    expect(first.multilingualResilientModel).toBeDefined();
    expect(first.groundedOracleModel).toBeDefined();
    // Exact instance reuse ensures warmed on-device models are never discarded
    expect(first.edgeReflexModel).toBe(second.edgeReflexModel);
    expect(first.privacyVaultModel).toBe(second.privacyVaultModel);
  });

  it("reuses the cached edgeReflexModel instance during activateOnDeviceGeminiNanoEngine and reports honest readiness", async () => {
    const models = createFourModeModels();
    const initSpy = vi
      .spyOn(models.edgeReflexModel, "initializeDeviceModel")
      .mockRejectedValueOnce(new Error("Chrome 139+ Prompt API unavailable"));

    const progressUpdates: Array<[number, string]> = [];
    const res = await activateOnDeviceGeminiNanoEngine((pct, label) => {
      progressUpdates.push([pct, label]);
    });

    expect(initSpy).toHaveBeenCalledTimes(1);
    expect(res.ready).toBe(false);
    expect(res.reason).toContain("Chrome 139+ Nano unavailable");
    expect(createFourModeModels().edgeReflexModel).toBe(models.edgeReflexModel);

    // When initialization succeeds, returns ready: true
    initSpy.mockResolvedValueOnce(undefined);
    const ok = await activateOnDeviceGeminiNanoEngine(() => {});
    expect(ok.ready).toBe(true);
    initSpy.mockRestore();
  });

  it("reports isFallback: true honestly in LIVE_AUTO mode when the Firebase AI SDK throws", async () => {
    const models = createFourModeModels();
    const genSpy = vi
      .spyOn(models.edgeReflexModel, "generateContent")
      .mockRejectedValueOnce(new Error("App Check token rejected"));

    const scene = SAMPLE_SCENES[0];
    const state: RollingConversationState = {
      roomCode: DEFAULT_ROOM_CODE,
      activeScenario: scene.title,
      facialTone: scene.facialTone,
      urgencyLevel: scene.urgencyLevel,
      recentUtterances: [],
      sanitizedSceneObjects: scene.anonymousObjects,
      activeLanguage: "en"
    };

    const { result, telemetry } = await runEdgeReflexSceneToTiles(
      scene,
      state,
      "LIVE_AUTO"
    );

    expect(genSpy).toHaveBeenCalledTimes(1);
    expect(result.isFallback).toBe(true);
    expect(result.fallbackReason).toContain("App Check token rejected");
    expect(result.costSavedUsd).toBe(0);
    expect(result.modelUsed).toContain("DEMO_FALLBACK");
    expect(telemetry.isFallback).toBe(true);
    // Real measured latency (not artificially clamped to 84-136ms)
    expect(result.latencyMs).toBeGreaterThanOrEqual(1);
    genSpy.mockRestore();
  });

  it("compacts rolling conversation state to <= 150 tokens for stateless single-turn inference", () => {
    const state: RollingConversationState = {
      roomCode: DEFAULT_ROOM_CODE,
      activeScenario: "Pharmacy Counter",
      facialTone: "NEUTRAL_CALM",
      urgencyLevel: "MEDIUM",
      recentUtterances: [
        "Did I already take my morning 5mg blood pressure tablet today?",
        "I need a refill for this blue rescue inhaler.",
        "Should I take this tablet before breakfast or after eating?"
      ],
      sanitizedSceneObjects: [
        "inhaler_blue_salbutamol",
        "tablet_strip_amlodipine_5mg",
        "water_glass"
      ],
      activeLanguage: "en"
    };

    const compacted = compactRollingState(state);
    expect(compacted.length).toBeLessThanOrEqual(540);
    const parsed = JSON.parse(compacted);
    expect(parsed.tone).toBe("NEUTRAL_CALM");
    expect(parsed.urg).toBe("MEDIUM");
  });

  it("renders sample scenes into valid image/jpeg base64 payloads", async () => {
    const jpeg = await renderSampleSceneToJpegBase64(SAMPLE_SCENES[0]);
    expect(jpeg.mimeType).toBe("image/jpeg");
    expect(jpeg.base64Data.length).toBeGreaterThan(20);
    expect(jpeg.dataUrl.startsWith("data:image/jpeg;base64,")).toBe(true);
  });

  it("executes all 4 hybrid inference modes in replay simulation and tags provenance accurately", async () => {
    const scene = SAMPLE_SCENES[0];
    const state: RollingConversationState = {
      roomCode: normalizeRoomCode("vox26a"),
      activeScenario: scene.title,
      facialTone: scene.facialTone,
      urgencyLevel: scene.urgencyLevel,
      recentUtterances: [],
      sanitizedSceneObjects: scene.anonymousObjects,
      activeLanguage: "mr"
    };

    const m01 = await runPrivacyVaultSanitization(scene, state, "SIMULATE_OFFLINE");
    expect(m01.result.inferenceSource).toBe("ON_DEVICE");
    expect(m01.result.rawPiiBytesEgress).toBe(0);
    expect(m01.result.isSimulatedReplay).toBe(true);

    const m02 = await runEdgeReflexSceneToTiles(scene, state, "SIMULATE_OFFLINE");
    expect(m02.result.inferenceSource).toBe("ON_DEVICE");
    expect(m02.result.tiles).toHaveLength(4);
    expect(m02.result.isSimulatedReplay).toBe(true);

    const m03 = await runMultilingualResilientSynthesis(
      scene,
      scene.presetTiles[0].id,
      "mr",
      state,
      "SIMULATE_OFFLINE"
    );
    expect(m03.result.inferenceSource).toBe("ON_DEVICE");
    expect(m03.result.localizedPhrase.length).toBeGreaterThan(5);

    const m04 = await runGroundedOracleEscalation(scene, state, "FORCE_IN_CLOUD");
    expect(m04.result.inferenceSource).toBe("IN_CLOUD");
    expect(m04.result.ttsModel).toBe("gemini-3.8-flash-tts");

    const slp = await generateSlpTherapyBoard9216(
      DEFAULT_ROOM_CODE,
      "Pharmacy",
      "Practice morning dose verification",
      ["Water", "Tablet"],
      "FORCE_ON_DEVICE"
    );
    expect(slp.inferenceSource).toBe("ON_DEVICE");
    expect(slp.tiles).toHaveLength(8);
  });
});

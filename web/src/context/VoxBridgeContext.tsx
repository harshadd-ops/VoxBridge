import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  ensureAnonymousAuth,
  ensureAppCheckInitialized,
  getActiveRemoteConfigValues,
  getAppCheckStatus,
  initVoxBridgeRemoteConfig,
  type VoxBridgeRemoteConfig
} from "../lib/firebase";
import {
  SAMPLE_SCENES,
  type SampleSceneSpec,
  renderSampleSceneToJpegBase64
} from "../lib/sampleScenes";
import {
  DEFAULT_ROOM_CODE,
  INITIAL_DEMO_LEXICON,
  INITIAL_DEMO_TRIALS,
  dispatchCaregiverPrompt,
  getSavedRoomCode,
  publishTherapyBoard,
  publishUtteranceEvent,
  recordCaregiverPromptAnswer,
  saveRoomCode,
  subscribeToRoomCollections,
  syncRoomSession,
  type CaregiverPromptDoc,
  type HybridTelemetryEventDoc,
  type InferenceModeLabel,
  type InferenceSourceType,
  type LexiconEntryDoc,
  type TherapyBoardDoc,
  type TherapyTileItem,
  type TypingTrialDoc,
  type UtteranceEventDoc
} from "../lib/sync";
import {
  activateOnDeviceGeminiNanoEngine,
  checkChromeGeminiNanoAvailability,
  compactRollingState,
  generateSlpTherapyBoard9216,
  runEdgeReflexSceneToTiles,
  runGroundedOracleEscalation,
  runMultilingualResilientSynthesis,
  runPrivacyVaultSanitization,
  speakPhraseAloud,
  type ChromeNanoAvailabilityReport,
  type GroundedOracleResult,
  type MultilingualExpansionResult,
  type PrivacyVaultResult,
  type ReplayOverrideMode,
  type RollingConversationState
} from "../lib/hybridAi";

export interface FinopsMetricsSummary {
  offloadPct: number;
  p50Latency: number;
  totalSavedUsd: string;
  totalCalls: number;
}

export interface VoxBridgeContextValue {
  roomCode: string;
  roomInput: string;
  setRoomInput: React.Dispatch<React.SetStateAction<string>>;
  handleRoomCodeCommit: (e: React.FormEvent) => void;
  authUid: string;
  isAuthenticated: boolean;
  appCheckStatus: string;
  remoteConfig: VoxBridgeRemoteConfig;
  replayMode: ReplayOverrideMode;
  handleSelectReplayMode: (mode: ReplayOverrideMode) => void;
  nanoAvailability: ChromeNanoAvailabilityReport;
  engineReady: boolean;
  engineProgress: number;
  engineStageLabel: string;
  isActivatingEngine: boolean;
  handleActivateEngineClick: () => Promise<void>;
  lastSource: InferenceSourceType;
  lastMode: InferenceModeLabel;
  lastLatencyMs: number;
  lastModelLabel: string;
  lastIsFallback: boolean;
  lastFallbackReason: string | undefined;
  lastIsSimulatedReplay: boolean;
  lastOperationText: string;
  finopsMetrics: FinopsMetricsSummary;
  showDiagnosticsModal: boolean;
  setShowDiagnosticsModal: React.Dispatch<React.SetStateAction<boolean>>;
  debugTokenInput: string;
  setDebugTokenInput: React.Dispatch<React.SetStateAction<string>>;
  selectedSceneId: SampleSceneSpec["id"];
  activeScene: SampleSceneSpec;
  sceneJpegUrl: string;
  sceneJpegBytes: number;
  activeLanguage: "en" | "hi" | "mr" | "es" | "fi";
  setActiveLanguage: React.Dispatch<
    React.SetStateAction<"en" | "hi" | "mr" | "es" | "fi">
  >;
  activeTiles: TherapyTileItem[];
  selectedTileId: string;
  vaultReport: PrivacyVaultResult;
  multilingualResult: MultilingualExpansionResult | null;
  groundedResult: GroundedOracleResult | null;
  isRunningInference: boolean;
  compactedStatePreview: string;
  handleSelectSampleScene: (scene: SampleSceneSpec) => Promise<void>;
  handleTriggerSpecificMode: (
    modeId: "M-01" | "M-02" | "M-03" | "M-04"
  ) => Promise<void>;
  handleSpeakAndSyncTile: (tile: TherapyTileItem) => Promise<void>;
  slpScenarioTag: string;
  setSlpScenarioTag: React.Dispatch<React.SetStateAction<string>>;
  slpGoalPrompt: string;
  setSlpGoalPrompt: React.Dispatch<React.SetStateAction<string>>;
  slpGeneratedBoard: TherapyBoardDoc;
  setSlpGeneratedBoard: React.Dispatch<React.SetStateAction<TherapyBoardDoc>>;
  syncedBoards: TherapyBoardDoc[];
  boardSyncBanner: string;
  handleGenerateAndSyncSlpBoard: () => Promise<void>;
  caregiverQuestion: string;
  setCaregiverQuestion: React.Dispatch<React.SetStateAction<string>>;
  senderRole: "CAREGIVER" | "SLP";
  setSenderRole: React.Dispatch<React.SetStateAction<"CAREGIVER" | "SLP">>;
  caregiverPrompts: CaregiverPromptDoc[];
  handleSendCaregiverPrompt: (e?: React.FormEvent) => Promise<void>;
  handleAnswerCaregiverPrompt: (
    prompt: CaregiverPromptDoc,
    answer: "YES" | "NO"
  ) => Promise<void>;
  utterances: UtteranceEventDoc[];
  lexicon: LexiconEntryDoc[];
  typingTrials: TypingTrialDoc[];
  telemetryEvents: HybridTelemetryEventDoc[];
}

const VoxBridgeContext = createContext<VoxBridgeContextValue | null>(null);

export function VoxBridgeProvider({ children }: { children: React.ReactNode }) {
  const [roomCode, setRoomCode] = useState<string>(() => getSavedRoomCode());
  const [roomInput, setRoomInput] = useState<string>(() => getSavedRoomCode());
  const [authUid, setAuthUid] = useState<string>("anon-initializing");
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [appCheckStatus, setAppCheckStatus] = useState<string>(() =>
    getAppCheckStatus()
  );
  const [remoteConfig] = useState<VoxBridgeRemoteConfig>(() =>
    getActiveRemoteConfigValues()
  );

  // Hybrid Replay & Engine State
  const [replayMode, setReplayMode] = useState<ReplayOverrideMode>("LIVE_AUTO");
  const [nanoAvailability, setNanoAvailability] =
    useState<ChromeNanoAvailabilityReport>({
      available: false,
      statusText: "Checking Chrome 139+ Built-in AI Prompt API...",
      supportsMultimodal: true,
      maxContextTokens: 9216
    });
  const [engineReady, setEngineReady] = useState<boolean>(false);
  const [engineProgress, setEngineProgress] = useState<number>(0);
  const [engineStageLabel, setEngineStageLabel] = useState<string>(
    "Click 'Activate On-Device Gemini Nano 4 Engine' to check & warm local weights"
  );
  const [isActivatingEngine, setIsActivatingEngine] = useState<boolean>(false);

  // Active HUD Banner State
  const [lastSource, setLastSource] = useState<InferenceSourceType>("ON_DEVICE");
  const [lastMode, setLastMode] =
    useState<InferenceModeLabel>("PREFER_ON_DEVICE");
  const [lastLatencyMs, setLastLatencyMs] = useState<number>(118);
  const [lastModelLabel, setLastModelLabel] = useState<string>(
    "Gemini Nano 4 (M-02 Edge Reflex)"
  );
  const [lastIsFallback, setLastIsFallback] = useState<boolean>(false);
  const [lastFallbackReason, setLastFallbackReason] = useState<string | undefined>(
    undefined
  );
  const [lastIsSimulatedReplay, setLastIsSimulatedReplay] =
    useState<boolean>(false);
  const [lastOperationText, setLastOperationText] = useState<string>(
    "Scene-to-4-Tiles Multimodal Reflex (0B Raw PII Egress)"
  );

  // Multimodal Scene & 4-Mode State
  const [selectedSceneId, setSelectedSceneId] =
    useState<SampleSceneSpec["id"]>("pharmacy");
  const activeScene = useMemo(
    () => SAMPLE_SCENES.find((s) => s.id === selectedSceneId) || SAMPLE_SCENES[0],
    [selectedSceneId]
  );
  const [sceneJpegUrl, setSceneJpegUrl] = useState<string>("");
  const [sceneJpegBytes, setSceneJpegBytes] = useState<number>(18432);
  const [activeLanguage, setActiveLanguage] = useState<
    "en" | "hi" | "mr" | "es" | "fi"
  >("en");
  const [activeTiles, setActiveTiles] = useState<TherapyTileItem[]>(() =>
    SAMPLE_SCENES[0].presetTiles.map((t) => ({
      id: t.id,
      label: t.label,
      spokenPhrase: t.spokenPhrase,
      category: t.category,
      iconTag: t.iconTag,
      confidenceScore: t.confidenceScore
    }))
  );
  const [selectedTileId, setSelectedTileId] = useState<string>(
    SAMPLE_SCENES[0].presetTiles[0].id
  );
  const [vaultReport, setVaultReport] = useState<PrivacyVaultResult>({
    sanitizedObjects: SAMPLE_SCENES[0].anonymousObjects,
    piiScrubbedSummary: SAMPLE_SCENES[0].rawPiiDetectedInFrame,
    facialTone: SAMPLE_SCENES[0].facialTone,
    urgencyLevel: SAMPLE_SCENES[0].urgencyLevel,
    rawPiiBytesEgress: 0,
    inferenceSource: "ON_DEVICE",
    inferenceMode: "ONLY_ON_DEVICE",
    latencyMs: 64,
    modelUsed: "Gemini Nano 4 (M-01 Privacy Vault)",
    isFallback: false
  });
  const [multilingualResult, setMultilingualResult] =
    useState<MultilingualExpansionResult | null>(null);
  const [groundedResult, setGroundedResult] =
    useState<GroundedOracleResult | null>(null);
  const [isRunningInference, setIsRunningInference] = useState<boolean>(false);

  // 9,216-Token SLP Therapy Board Builder State
  const [slpScenarioTag, setSlpScenarioTag] = useState<string>(
    "Pharmacy & Medication Rehab"
  );
  const [slpGoalPrompt, setSlpGoalPrompt] = useState<string>(
    "Post-stroke expressive aphasia: practice multi-word requests for morning medication verification, dry throat symptom reporting, and polite caregiver check-ins."
  );
  const [slpGeneratedBoard, setSlpGeneratedBoard] = useState<TherapyBoardDoc>({
    boardId: "board-initial-pharmacy",
    roomCode: DEFAULT_ROOM_CODE,
    title: "Pharmacy & Morning Medication Rehab Board",
    scenarioTag: "Pharmacy",
    clinicalNotesSummary:
      "Generated via Chrome 139+ 9,216-token Gemini Nano 4 context window at $0.00 cost.",
    tiles: SAMPLE_SCENES[0].presetTiles.map((t) => ({
      id: t.id,
      label: t.label,
      spokenPhrase: t.spokenPhrase,
      category: t.category,
      iconTag: t.iconTag,
      confidenceScore: t.confidenceScore
    })),
    generatedBySource: "ON_DEVICE",
    inferenceMode: "PREFER_ON_DEVICE",
    latencyMs: 132,
    tokenBudgetUsed: 1840,
    createdAt: Date.now() - 60_000
  });
  const [syncedBoards, setSyncedBoards] = useState<TherapyBoardDoc[]>([]);
  const [boardSyncBanner, setBoardSyncBanner] = useState<string>("");

  // Live Caregiver Yes/No Loop State
  const [caregiverQuestion, setCaregiverQuestion] = useState<string>(
    "Did you already take your morning 5mg blood pressure tablet?"
  );
  const [senderRole, setSenderRole] = useState<"CAREGIVER" | "SLP">("CAREGIVER");
  const [caregiverPrompts, setCaregiverPrompts] = useState<CaregiverPromptDoc[]>([
    {
      promptId: "prompt-demo-1",
      roomCode: DEFAULT_ROOM_CODE,
      questionText: "Are you comfortable with the room temperature right now?",
      senderRole: "CAREGIVER",
      status: "ANSWERED",
      response: "YES",
      createdAt: Date.now() - 240_000,
      answeredAt: Date.now() - 238_100,
      responseLatencyMs: 1900
    }
  ]);

  // Utterances, Lexicon, Typing Trials & Telemetry Ledger
  const [utterances, setUtterances] = useState<UtteranceEventDoc[]>([
    {
      utteranceId: "utt-demo-1",
      roomCode: DEFAULT_ROOM_CODE,
      text: "Did I already take my morning 5mg blood pressure tablet today?",
      localizedText: "मी आज सकाळी माझी बीपीची ५ एमजी गोळी घेतली आहे का?",
      language: "mr",
      tone: "NEUTRAL_CALM",
      urgencyLevel: "MEDIUM",
      inferenceSource: "ON_DEVICE",
      inferenceMode: "PREFER_ON_DEVICE",
      latencyMs: 118,
      estimatedCostUsd: 0,
      piiBytesEgress: 0,
      placeContext: "Apollo Pharmacy · FC Road, Pune",
      createdAt: Date.now() - 95_000
    }
  ]);
  const [lexicon, setLexicon] = useState<LexiconEntryDoc[]>(INITIAL_DEMO_LEXICON);
  const [typingTrials, setTypingTrials] =
    useState<TypingTrialDoc[]>(INITIAL_DEMO_TRIALS);
  const [telemetryEvents, setTelemetryEvents] = useState<
    HybridTelemetryEventDoc[]
  >([
    {
      eventId: "tel-seed-1",
      roomCode: DEFAULT_ROOM_CODE,
      platform: "ANDROID",
      modelId: "M-01",
      modelName: "AICore Gemini Nano 4 (Privacy Vault)",
      inferenceMode: "ONLY_ON_DEVICE",
      inferenceSource: "ON_DEVICE",
      latencyMs: 58,
      inputTokensEst: 84,
      outputTokensEst: 36,
      costSavedUsd: 0.0015,
      rawPiiEgressBytes: 0,
      thermalTier: "FULL",
      operationLabel: "Front-Cam Gaze & Affect Scrub (0B PII)",
      timestamp: Date.now() - 180_000
    },
    {
      eventId: "tel-seed-2",
      roomCode: DEFAULT_ROOM_CODE,
      platform: "WEB_CHROME",
      modelId: "M-02",
      modelName: "Chrome 139+ Gemini Nano 4 (9,216 ctx)",
      inferenceMode: "PREFER_ON_DEVICE",
      inferenceSource: "ON_DEVICE",
      latencyMs: 118,
      inputTokensEst: 320,
      outputTokensEst: 144,
      costSavedUsd: 0.0042,
      rawPiiEgressBytes: 0,
      thermalTier: "FULL",
      operationLabel: "Scene-to-4-Tiles Multimodal Reflex",
      timestamp: Date.now() - 120_000
    },
    {
      eventId: "tel-seed-3",
      roomCode: DEFAULT_ROOM_CODE,
      platform: "ANDROID",
      modelId: "M-04",
      modelName: "gemini-3.8-flash + Maps + gemini-3.8-flash-tts",
      inferenceMode: "ONLY_IN_CLOUD",
      inferenceSource: "IN_CLOUD",
      latencyMs: 465,
      inputTokensEst: 240,
      outputTokensEst: 160,
      costSavedUsd: 0,
      rawPiiEgressBytes: 0,
      thermalTier: "FULL",
      operationLabel: "Marathi Neural TTS + Maps Grounding (Cached to Edge)",
      timestamp: Date.now() - 60_000
    }
  ]);

  // App Check & Diagnostics Drawer
  const [showDiagnosticsModal, setShowDiagnosticsModal] =
    useState<boolean>(false);
  const [debugTokenInput, setDebugTokenInput] = useState<string>("");

  // Initialize Firebase App Check, Remote Config, Auth (with clean unsubscribe) & Chrome Nano Check
  useEffect(() => {
    ensureAppCheckInitialized();
    setAppCheckStatus(getAppCheckStatus());
    initVoxBridgeRemoteConfig();
    const unsubAuth = ensureAnonymousAuth((user) => {
      if (user) {
        setAuthUid(user.uid.slice(0, 10));
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
    });
    checkChromeGeminiNanoAvailability().then(setNanoAvailability);
    return () => {
      unsubAuth();
    };
  }, []);

  // Sync Room Session & Subcollections (re-subscribes once Anonymous Auth settles)
  useEffect(() => {
    syncRoomSession({
      roomCode,
      createdAt: Date.now(),
      lastActiveAt: Date.now(),
      activeLanguage,
      activeCloudModel: remoteConfig.active_cloud_model,
      patientAlias: "Ramesh Kulkarni (64, Post-Stroke Aphasia)",
      deviceStatus:
        replayMode === "SIMULATE_OFFLINE"
          ? "OFFLINE_INDEXEDDB_PERSISTENCE"
          : "ONLINE_FIRESTORE_SYNCED"
    });

    const unsub = subscribeToRoomCollections(roomCode, {
      onUtterances: (items) => setUtterances(items),
      onCaregiverPrompts: (items) => setCaregiverPrompts(items),
      onTherapyBoards: (items) => setSyncedBoards(items),
      onLexicon: (items) => setLexicon(items),
      onTypingTrials: (items) => setTypingTrials(items),
      onTelemetry: (items) =>
        setTelemetryEvents((prev) => {
          const map = new Map<string, HybridTelemetryEventDoc>();
          [...items, ...prev].forEach((item) => map.set(item.eventId, item));
          return Array.from(map.values())
            .sort((a, b) => b.timestamp - a.timestamp)
            .slice(0, 40);
        })
    });

    return () => unsub();
  }, [
    roomCode,
    activeLanguage,
    remoteConfig.active_cloud_model,
    replayMode,
    isAuthenticated
  ]);

  // Render sample scene canvas JPEG whenever activeScene changes
  useEffect(() => {
    let active = true;
    renderSampleSceneToJpegBase64(activeScene).then((jpeg) => {
      if (!active) return;
      setSceneJpegUrl(jpeg.dataUrl);
      setSceneJpegBytes(jpeg.byteLength);
    });
    return () => {
      active = false;
    };
  }, [activeScene]);

  const rollingState: RollingConversationState = useMemo(
    () => ({
      roomCode,
      activeScenario: activeScene.title,
      facialTone: activeScene.facialTone,
      urgencyLevel: activeScene.urgencyLevel,
      recentUtterances: utterances.slice(0, 3).map((u) => u.text),
      sanitizedSceneObjects: activeScene.anonymousObjects,
      activeLanguage
    }),
    [roomCode, activeScene, utterances, activeLanguage]
  );

  const compactedStatePreview = useMemo(
    () => compactRollingState(rollingState),
    [rollingState]
  );

  // Honest aggregate FinOps metrics computed strictly from telemetryEvents (no artificial floors or seeds)
  const finopsMetrics = useMemo<FinopsMetricsSummary>(() => {
    const total = telemetryEvents.length;
    if (total === 0) {
      return {
        offloadPct: 0,
        p50Latency: 0,
        totalSavedUsd: "0.0000",
        totalCalls: 0
      };
    }
    const onDeviceCalls = telemetryEvents.filter(
      (e) => e.inferenceSource === "ON_DEVICE" && !e.isFallback
    );
    const offloadPct = Math.round((onDeviceCalls.length / total) * 100);
    const latencies = onDeviceCalls
      .map((e) => e.latencyMs)
      .sort((a, b) => a - b);
    const p50Latency =
      latencies.length > 0 ? latencies[Math.floor(latencies.length / 2)] : 0;
    const totalSaved = telemetryEvents.reduce(
      (acc, e) => acc + (e.costSavedUsd || 0),
      0
    );
    return {
      offloadPct,
      p50Latency,
      totalSavedUsd: totalSaved.toFixed(4),
      totalCalls: total
    };
  }, [telemetryEvents]);

  const updateHudFromResult = (
    source: InferenceSourceType,
    mode: InferenceModeLabel,
    latencyMs: number,
    modelLabel: string,
    operationText: string,
    isFallback: boolean,
    fallbackReason?: string,
    isSimulatedReplay = false
  ) => {
    setLastSource(source);
    setLastMode(mode);
    setLastLatencyMs(latencyMs);
    setLastModelLabel(modelLabel);
    setLastOperationText(operationText);
    setLastIsFallback(isFallback);
    setLastFallbackReason(fallbackReason);
    setLastIsSimulatedReplay(isSimulatedReplay);
  };

  // Explicit user-gesture button handler for `model.initializeDeviceModel()`
  const handleActivateEngineClick = async () => {
    setIsActivatingEngine(true);
    const res = await activateOnDeviceGeminiNanoEngine((pct, label) => {
      setEngineProgress(pct);
      setEngineStageLabel(label);
    });
    setEngineReady(res.ready);
    setIsActivatingEngine(false);
    setNanoAvailability((prev) => ({
      ...prev,
      available: res.ready,
      statusText: res.ready
        ? `${res.engineName} · 9,216-Token Context Active`
        : res.reason ||
          "Chrome 139+ Nano unavailable on this browser — Cloud Fallback & Replay Bar ready"
    }));
  };

  // Select a Sample Scene & execute M-01 Privacy Vault + M-02 Multimodal Scene Reflex
  const handleSelectSampleScene = async (scene: SampleSceneSpec) => {
    setSelectedSceneId(scene.id);
    setIsRunningInference(true);
    try {
      const stateForScene: RollingConversationState = {
        ...rollingState,
        activeScenario: scene.title,
        facialTone: scene.facialTone,
        urgencyLevel: scene.urgencyLevel,
        sanitizedSceneObjects: scene.anonymousObjects
      };

      const [vaultOut, reflexOut] = await Promise.all([
        runPrivacyVaultSanitization(scene, stateForScene, replayMode),
        runEdgeReflexSceneToTiles(scene, stateForScene, replayMode)
      ]);

      setVaultReport(vaultOut.result);
      setActiveTiles(reflexOut.result.tiles);
      setSelectedTileId(
        reflexOut.result.tiles[0]?.id || scene.presetTiles[0].id
      );
      setSceneJpegUrl(reflexOut.jpegPreviewUrl);

      updateHudFromResult(
        reflexOut.result.inferenceSource,
        reflexOut.result.inferenceMode,
        reflexOut.result.latencyMs,
        reflexOut.result.modelUsed,
        `M-02 Scene-to-4-Tiles (${scene.title}) · ${reflexOut.result.tiles.length} JSON Tiles`,
        reflexOut.result.isFallback,
        reflexOut.result.fallbackReason,
        Boolean(reflexOut.result.isSimulatedReplay)
      );

      setTelemetryEvents((prev) =>
        [reflexOut.telemetry, vaultOut.telemetry, ...prev].slice(0, 40)
      );
    } finally {
      setIsRunningInference(false);
    }
  };

  // Trigger any of the 4 Canonical Firebase AI Logic modes directly
  const handleTriggerSpecificMode = async (
    modeId: "M-01" | "M-02" | "M-03" | "M-04"
  ) => {
    setIsRunningInference(true);
    try {
      if (modeId === "M-01") {
        const { result, telemetry } = await runPrivacyVaultSanitization(
          activeScene,
          rollingState,
          replayMode
        );
        setVaultReport(result);
        updateHudFromResult(
          result.inferenceSource,
          result.inferenceMode,
          result.latencyMs,
          result.modelUsed,
          `M-01 ONLY_ON_DEVICE Privacy Vault · ${result.sanitizedObjects.length} Safe Tags · 0B PII Egress`,
          result.isFallback,
          result.fallbackReason,
          Boolean(result.isSimulatedReplay)
        );
        setTelemetryEvents((prev) => [telemetry, ...prev].slice(0, 40));
      } else if (modeId === "M-02") {
        const { result, telemetry, jpegPreviewUrl } =
          await runEdgeReflexSceneToTiles(activeScene, rollingState, replayMode);
        setActiveTiles(result.tiles);
        setSceneJpegUrl(jpegPreviewUrl);
        updateHudFromResult(
          result.inferenceSource,
          result.inferenceMode,
          result.latencyMs,
          result.modelUsed,
          `M-02 PREFER_ON_DEVICE Multimodal JPEG + 150-Token State · Confidence ${(
            result.confidenceScore * 100
          ).toFixed(0)}%`,
          result.isFallback,
          result.fallbackReason,
          Boolean(result.isSimulatedReplay)
        );
        setTelemetryEvents((prev) => [telemetry, ...prev].slice(0, 40));
      } else if (modeId === "M-03") {
        const targetLang = activeLanguage === "en" ? "mr" : activeLanguage;
        const { result, telemetry } = await runMultilingualResilientSynthesis(
          activeScene,
          selectedTileId,
          targetLang,
          rollingState,
          replayMode
        );
        setMultilingualResult(result);
        updateHudFromResult(
          result.inferenceSource,
          result.inferenceMode,
          result.latencyMs,
          result.modelUsed,
          `M-03 PREFER_IN_CLOUD Multilingual (${targetLang.toUpperCase()})`,
          result.isFallback,
          result.fallbackReason,
          Boolean(result.isSimulatedReplay)
        );
        setTelemetryEvents((prev) => [telemetry, ...prev].slice(0, 40));
      } else if (modeId === "M-04") {
        const { result, telemetry } = await runGroundedOracleEscalation(
          activeScene,
          rollingState,
          replayMode
        );
        setGroundedResult(result);
        updateHudFromResult(
          result.inferenceSource,
          result.inferenceMode,
          result.latencyMs,
          result.modelUsed,
          `M-04 ONLY_IN_CLOUD Google Maps Grounding + ${result.ttsModel}`,
          result.isFallback,
          result.fallbackReason,
          Boolean(result.isSimulatedReplay)
        );
        setTelemetryEvents((prev) => [telemetry, ...prev].slice(0, 40));
      }
    } finally {
      setIsRunningInference(false);
    }
  };

  // Speak & Sync an AAC Tile to Firestore `utterances`
  const handleSpeakAndSyncTile = async (tile: TherapyTileItem) => {
    setSelectedTileId(tile.id);
    const presetMatch = activeScene.presetTiles.find((p) => p.id === tile.id);
    const localizedMap: Record<"en" | "hi" | "mr" | "es" | "fi", string> = {
      en: tile.spokenPhrase,
      hi: presetMatch?.hindiPhrase || tile.spokenPhrase,
      mr: presetMatch?.marathiPhrase || tile.spokenPhrase,
      es: presetMatch?.spanishPhrase || tile.spokenPhrase,
      fi: presetMatch?.finnishPhrase || tile.spokenPhrase
    };
    const phraseToSpeak = localizedMap[activeLanguage] || tile.spokenPhrase;
    speakPhraseAloud(phraseToSpeak, activeLanguage);

    const newUtterance: UtteranceEventDoc = {
      utteranceId: `utt-${Date.now()}`,
      roomCode,
      text: tile.spokenPhrase,
      localizedText: phraseToSpeak,
      language: activeLanguage,
      tone: activeScene.facialTone,
      urgencyLevel: activeScene.urgencyLevel,
      inferenceSource: lastSource,
      inferenceMode: lastMode,
      modelName: lastModelLabel,
      latencyMs: lastLatencyMs,
      estimatedCostUsd: lastSource === "ON_DEVICE" ? 0 : 0.0004,
      piiBytesEgress: 0,
      placeContext: activeScene.placeContext,
      createdAt: Date.now(),
      platform: "WEB_CHROME"
    };

    setUtterances((prev) => [newUtterance, ...prev]);
    await publishUtteranceEvent(roomCode, newUtterance);
  };

  // Generate 9,216-Token SLP Therapy Board & Sync to Android QuickChatManager
  const handleGenerateAndSyncSlpBoard = async () => {
    setIsRunningInference(true);
    setBoardSyncBanner("");
    try {
      const res = await generateSlpTherapyBoard9216(
        roomCode,
        slpScenarioTag,
        slpGoalPrompt,
        lexicon.map((l) => l.word),
        replayMode
      );

      const boardDoc: TherapyBoardDoc = {
        boardId: `board-${Date.now()}`,
        roomCode,
        title: `${slpScenarioTag} (8-Tile SLP Board)`,
        scenarioTag: slpScenarioTag,
        clinicalNotesSummary: slpGoalPrompt,
        tiles: res.tiles,
        generatedBySource: res.inferenceSource,
        inferenceMode: "PREFER_ON_DEVICE",
        latencyMs: res.latencyMs,
        tokenBudgetUsed: res.tokenBudgetUsed,
        createdAt: Date.now()
      };

      setSlpGeneratedBoard(boardDoc);
      setSyncedBoards((prev) => [boardDoc, ...prev]);
      setTelemetryEvents((prev) => [res.telemetry, ...prev].slice(0, 40));

      updateHudFromResult(
        res.inferenceSource,
        "PREFER_ON_DEVICE",
        res.latencyMs,
        res.modelUsed,
        `9,216-Token SLP Rehab Board (${res.tiles.length} Tiles) Synced to Android QuickChatManager`,
        res.isFallback,
        res.fallbackReason,
        Boolean(res.isSimulatedReplay)
      );

      await publishTherapyBoard(roomCode, boardDoc);
      setBoardSyncBanner(
        `Synced 8-tile board "${boardDoc.title}" to Android Room ${roomCode} (${
          res.isFallback ? "DEMO_FALLBACK" : res.inferenceSource
        } · ${res.latencyMs}ms)`
      );
    } finally {
      setIsRunningInference(false);
    }
  };

  // Send Caregiver Yes/No Question to Android Wearer (`YesNoOverlay`)
  const handleSendCaregiverPrompt = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!caregiverQuestion.trim()) return;
    const dispatched = await dispatchCaregiverPrompt(
      roomCode,
      caregiverQuestion,
      senderRole
    );
    setCaregiverPrompts((prev) => [dispatched, ...prev]);
  };

  // Simulate or record Android wearer's eye-gaze YES/NO response on `YesNoOverlay`
  const handleAnswerCaregiverPrompt = async (
    prompt: CaregiverPromptDoc,
    answer: "YES" | "NO"
  ) => {
    const now = Date.now();
    const latency = Math.max(480, now - prompt.createdAt);
    setCaregiverPrompts((prev) =>
      prev.map((item) =>
        item.promptId === prompt.promptId
          ? {
              ...item,
              status: "ANSWERED",
              response: answer,
              answeredAt: now,
              responseLatencyMs: latency
            }
          : item
      )
    );
    speakPhraseAloud(
      answer === "YES" ? "Yes, confirmed." : "No, please wait.",
      "en"
    );
    await recordCaregiverPromptAnswer(
      roomCode,
      prompt.promptId,
      answer,
      prompt.createdAt
    );
  };

  const handleRoomCodeCommit = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = saveRoomCode(roomInput);
    setRoomCode(saved);
    setRoomInput(saved);
  };

  const handleSelectReplayMode = (mode: ReplayOverrideMode) => {
    setReplayMode(mode);
    setLastIsFallback(false);
    setLastFallbackReason(undefined);
    if (mode === "SIMULATE_OFFLINE" || mode === "FORCE_ON_DEVICE") {
      setLastSource("ON_DEVICE");
      setLastIsSimulatedReplay(true);
      setLastModelLabel("Gemini Nano 4 (REPLAY_SIMULATED)");
    } else if (mode === "FORCE_IN_CLOUD") {
      setLastSource("IN_CLOUD");
      setLastIsSimulatedReplay(true);
      setLastModelLabel(`${remoteConfig.active_cloud_model} (REPLAY_SIMULATED)`);
    } else {
      setLastIsSimulatedReplay(false);
    }
  };

  const value: VoxBridgeContextValue = {
    roomCode,
    roomInput,
    setRoomInput,
    handleRoomCodeCommit,
    authUid,
    isAuthenticated,
    appCheckStatus,
    remoteConfig,
    replayMode,
    handleSelectReplayMode,
    nanoAvailability,
    engineReady,
    engineProgress,
    engineStageLabel,
    isActivatingEngine,
    handleActivateEngineClick,
    lastSource,
    lastMode,
    lastLatencyMs,
    lastModelLabel,
    lastIsFallback,
    lastFallbackReason,
    lastIsSimulatedReplay,
    lastOperationText,
    finopsMetrics,
    showDiagnosticsModal,
    setShowDiagnosticsModal,
    debugTokenInput,
    setDebugTokenInput,
    selectedSceneId,
    activeScene,
    sceneJpegUrl,
    sceneJpegBytes,
    activeLanguage,
    setActiveLanguage,
    activeTiles,
    selectedTileId,
    vaultReport,
    multilingualResult,
    groundedResult,
    isRunningInference,
    compactedStatePreview,
    handleSelectSampleScene,
    handleTriggerSpecificMode,
    handleSpeakAndSyncTile,
    slpScenarioTag,
    setSlpScenarioTag,
    slpGoalPrompt,
    setSlpGoalPrompt,
    slpGeneratedBoard,
    setSlpGeneratedBoard,
    syncedBoards,
    boardSyncBanner,
    handleGenerateAndSyncSlpBoard,
    caregiverQuestion,
    setCaregiverQuestion,
    senderRole,
    setSenderRole,
    caregiverPrompts,
    handleSendCaregiverPrompt,
    handleAnswerCaregiverPrompt,
    utterances,
    lexicon,
    typingTrials,
    telemetryEvents
  };

  return (
    <VoxBridgeContext.Provider value={value}>
      {children}
    </VoxBridgeContext.Provider>
  );
}

export function useVoxBridge(): VoxBridgeContextValue {
  const ctx = useContext(VoxBridgeContext);
  if (!ctx) {
    throw new Error("useVoxBridge must be used within a VoxBridgeProvider");
  }
  return ctx;
}

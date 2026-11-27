import {
  collection,
  doc,
  setDoc,
  updateDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  type Unsubscribe
} from "firebase/firestore";
import { db } from "./firebase";

export type InferenceSourceType = "ON_DEVICE" | "IN_CLOUD";
export type InferenceModeLabel =
  | "ONLY_ON_DEVICE"
  | "PREFER_ON_DEVICE"
  | "PREFER_IN_CLOUD"
  | "ONLY_IN_CLOUD";

export const DEFAULT_ROOM_CODE = "VOX26A";

export interface RoomSessionDoc {
  roomCode: string;
  createdAt: number;
  lastActiveAt: number;
  activeLanguage: "en" | "hi" | "mr" | "es" | "fi";
  activeCloudModel: string;
  patientAlias: string;
  deviceStatus: string;
}

export interface UtteranceEventDoc {
  utteranceId: string;
  roomCode: string;
  text: string;
  localizedText?: string;
  language: string;
  tone: "WARM_HAPPY" | "NEUTRAL_CALM" | "URGENT_DISTRESS";
  urgencyLevel: "LOW" | "MEDIUM" | "CRITICAL";
  inferenceSource: InferenceSourceType;
  inferenceMode: InferenceModeLabel;
  modelName?: string;
  latencyMs: number;
  estimatedCostUsd: number;
  piiBytesEgress: number;
  placeContext?: string;
  createdAt: number;
  platform?: "WEB_CHROME" | "ANDROID";
}

export interface CaregiverPromptDoc {
  promptId: string;
  roomCode: string;
  questionText: string;
  question?: string;
  senderRole: "CAREGIVER" | "SLP";
  status: "PENDING" | "ANSWERED";
  response: "YES" | "NO" | null;
  answer?: "YES" | "NO" | null;
  createdAt: number;
  answeredAt: number | null;
  responseLatencyMs: number | null;
}

export interface TherapyTileItem {
  id: string;
  label: string;
  spokenPhrase: string;
  category: "ASK" | "SYMPTOM" | "ACTION" | "SOCIAL";
  iconTag: string;
  confidenceScore?: number;
}

export interface TherapyBoardDoc {
  boardId: string;
  roomCode: string;
  title: string;
  scenarioTag: string;
  clinicalNotesSummary?: string;
  tiles: TherapyTileItem[];
  generatedBySource: InferenceSourceType;
  inferenceMode: InferenceModeLabel;
  latencyMs: number;
  tokenBudgetUsed: number;
  createdAt: number;
}

export interface LexiconEntryDoc {
  wordId: string;
  word: string;
  frequency: number;
  lastUsedAt: number;
  language: string;
  category?: string;
}

export interface TypingTrialDoc {
  trialId: string;
  targetPhrase: string;
  wpm: number;
  dwellMs: number;
  errorCount: number;
  completedAt: number;
}

export interface HybridTelemetryEventDoc {
  eventId: string;
  roomCode: string;
  platform: "WEB_CHROME" | "ANDROID";
  modelId: "M-01" | "M-02" | "M-03" | "M-04";
  modelName: string;
  inferenceMode: InferenceModeLabel;
  inferenceSource: InferenceSourceType;
  latencyMs: number;
  inputTokensEst: number;
  outputTokensEst: number;
  costSavedUsd: number;
  rawPiiEgressBytes: number;
  fallbackReason?: string;
  isFallback?: boolean;
  isSimulatedReplay?: boolean;
  thermalTier: "FULL" | "DEGRADED" | "SAFE_MODE";
  operationLabel: string;
  timestamp: number;
}

const ROOM_STORAGE_KEY = "voxbridge_room_code";

function isUnitTestEnv(): boolean {
  return Boolean(
    typeof process !== "undefined" &&
      (process.env?.VITEST || process.env?.NODE_ENV === "test")
  );
}

export function normalizeRoomCode(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  return cleaned.length >= 4 ? cleaned : DEFAULT_ROOM_CODE;
}

export function getSavedRoomCode(): string {
  const envDefault =
    typeof import.meta !== "undefined" &&
    import.meta.env?.VITE_DEFAULT_DEMO_ROOM_CODE
      ? normalizeRoomCode(String(import.meta.env.VITE_DEFAULT_DEMO_ROOM_CODE))
      : DEFAULT_ROOM_CODE;

  if (typeof window === "undefined") return envDefault;
  const params = new URLSearchParams(window.location.search);
  const urlRoom = params.get("room");
  if (urlRoom) {
    const code = normalizeRoomCode(urlRoom);
    window.localStorage?.setItem(ROOM_STORAGE_KEY, code);
    return code;
  }
  const stored = window.localStorage?.getItem(ROOM_STORAGE_KEY);
  if (stored && stored.trim().length >= 4) {
    return normalizeRoomCode(stored);
  }
  window.localStorage?.setItem(ROOM_STORAGE_KEY, envDefault);
  return envDefault;
}

export function saveRoomCode(roomCode: string): string {
  const normalized = normalizeRoomCode(roomCode);
  if (typeof window !== "undefined") {
    window.localStorage?.setItem(ROOM_STORAGE_KEY, normalized);
  }
  return normalized;
}

function normalizeTone(
  tone: unknown,
  facialTone: unknown
): "WARM_HAPPY" | "NEUTRAL_CALM" | "URGENT_DISTRESS" {
  const raw = String(tone ?? facialTone ?? "NEUTRAL_CALM").toUpperCase();
  if (raw === "URGENT_DISTRESS" || raw === "URGENT") return "URGENT_DISTRESS";
  if (raw === "WARM_HAPPY" || raw === "WARM") return "WARM_HAPPY";
  return "NEUTRAL_CALM";
}

function normalizeUrgency(raw: unknown): "LOW" | "MEDIUM" | "CRITICAL" {
  const upper = String(raw ?? "LOW").toUpperCase();
  if (upper === "CRITICAL") return "CRITICAL";
  if (upper === "MEDIUM" || upper === "ELEVATED") return "MEDIUM";
  return "LOW";
}

function normalizeInferenceSource(raw: unknown): InferenceSourceType {
  return String(raw ?? "ON_DEVICE").toUpperCase() === "IN_CLOUD"
    ? "IN_CLOUD"
    : "ON_DEVICE";
}

function normalizeInferenceMode(raw: unknown): InferenceModeLabel {
  const upper = String(raw ?? "PREFER_ON_DEVICE").toUpperCase();
  if (
    upper === "ONLY_ON_DEVICE" ||
    upper === "PREFER_ON_DEVICE" ||
    upper === "PREFER_IN_CLOUD" ||
    upper === "ONLY_IN_CLOUD"
  ) {
    return upper;
  }
  return "PREFER_ON_DEVICE";
}

function inferModelIdFromMode(
  modelId: unknown,
  inferenceMode: InferenceModeLabel
): "M-01" | "M-02" | "M-03" | "M-04" {
  const raw = String(modelId ?? "").toUpperCase();
  if (raw === "M-01" || raw === "M-02" || raw === "M-03" || raw === "M-04") {
    return raw;
  }
  switch (inferenceMode) {
    case "ONLY_ON_DEVICE":
      return "M-01";
    case "PREFER_IN_CLOUD":
      return "M-03";
    case "ONLY_IN_CLOUD":
      return "M-04";
    default:
      return "M-02";
  }
}

export function normalizeUtteranceDoc(
  docId: string,
  raw: Record<string, unknown>,
  fallbackRoomCode: string
): UtteranceEventDoc {
  return {
    utteranceId: String(raw.utteranceId ?? docId),
    roomCode: String(raw.roomCode ?? fallbackRoomCode),
    text: String(raw.text ?? ""),
    localizedText:
      typeof raw.localizedText === "string" ? raw.localizedText : undefined,
    language: String(raw.language ?? "en"),
    tone: normalizeTone(raw.tone, raw.facialTone),
    urgencyLevel: normalizeUrgency(raw.urgencyLevel),
    inferenceSource: normalizeInferenceSource(raw.inferenceSource),
    inferenceMode: normalizeInferenceMode(raw.inferenceMode),
    modelName: typeof raw.modelName === "string" ? raw.modelName : undefined,
    latencyMs: Number(raw.latencyMs ?? 0) || 0,
    estimatedCostUsd: Number(raw.estimatedCostUsd ?? 0) || 0,
    piiBytesEgress: Number(raw.piiBytesEgress ?? 0) || 0,
    placeContext:
      typeof raw.placeContext === "string" ? raw.placeContext : undefined,
    createdAt: Number(raw.createdAt ?? raw.timestamp ?? Date.now()) || Date.now(),
    platform: raw.platform === "ANDROID" ? "ANDROID" : "WEB_CHROME"
  };
}

export function normalizeCaregiverPromptDoc(
  docId: string,
  raw: Record<string, unknown>,
  fallbackRoomCode: string
): CaregiverPromptDoc {
  const answer = (raw.response ?? raw.answer ?? null) as "YES" | "NO" | null;
  const status =
    raw.status === "ANSWERED" || answer !== null ? "ANSWERED" : "PENDING";
  return {
    promptId: String(raw.promptId ?? docId),
    roomCode: String(raw.roomCode ?? fallbackRoomCode),
    questionText: String(raw.questionText ?? raw.question ?? ""),
    senderRole: raw.senderRole === "SLP" ? "SLP" : "CAREGIVER",
    status,
    response: answer,
    createdAt: Number(raw.createdAt ?? Date.now()) || Date.now(),
    answeredAt:
      raw.answeredAt !== undefined && raw.answeredAt !== null
        ? Number(raw.answeredAt)
        : null,
    responseLatencyMs:
      raw.responseLatencyMs !== undefined && raw.responseLatencyMs !== null
        ? Number(raw.responseLatencyMs)
        : null
  };
}

export function normalizeLexiconDoc(
  docId: string,
  raw: Record<string, unknown>
): LexiconEntryDoc {
  return {
    wordId: String(raw.wordId ?? docId),
    word: String(raw.word ?? raw.text ?? ""),
    frequency: Number(raw.frequency ?? raw.count ?? 1) || 1,
    lastUsedAt:
      Number(raw.lastUsedAt ?? raw.lastUsed ?? raw.updatedAt ?? Date.now()) ||
      Date.now(),
    language: String(raw.language ?? "en"),
    category: typeof raw.category === "string" ? raw.category : undefined
  };
}

export function normalizeTypingTrialDoc(
  docId: string,
  raw: Record<string, unknown>
): TypingTrialDoc {
  return {
    trialId: String(raw.trialId ?? docId),
    targetPhrase: String(raw.targetPhrase ?? raw.target ?? ""),
    wpm: Number(raw.wpm ?? 0) || 0,
    dwellMs: Number(raw.dwellMs ?? 0) || 0,
    errorCount: Number(raw.errorCount ?? raw.corrections ?? 0) || 0,
    completedAt:
      Number(raw.completedAt ?? raw.timestamp ?? Date.now()) || Date.now()
  };
}

export function normalizeTelemetryDoc(
  docId: string,
  raw: Record<string, unknown>,
  fallbackRoomCode: string
): HybridTelemetryEventDoc {
  const inferenceMode = normalizeInferenceMode(raw.inferenceMode);
  const modelId = inferModelIdFromMode(raw.modelId, inferenceMode);
  const thermalRaw = String(raw.thermalTier ?? "FULL").toUpperCase();
  const thermalTier =
    thermalRaw === "DEGRADED" || thermalRaw === "SAFE_MODE"
      ? thermalRaw
      : "FULL";

  return {
    eventId: String(raw.eventId ?? docId),
    roomCode: String(raw.roomCode ?? fallbackRoomCode),
    platform: raw.platform === "ANDROID" ? "ANDROID" : "WEB_CHROME",
    modelId,
    modelName: String(raw.modelName ?? "gemini-nano-4"),
    inferenceMode,
    inferenceSource: normalizeInferenceSource(raw.inferenceSource),
    latencyMs: Number(raw.latencyMs ?? 0) || 0,
    inputTokensEst: Number(raw.inputTokensEst ?? 0) || 0,
    outputTokensEst: Number(raw.outputTokensEst ?? 0) || 0,
    costSavedUsd:
      Number(raw.costSavedUsd ?? raw.estimatedCostSavedUsd ?? 0) || 0,
    rawPiiEgressBytes:
      Number(raw.rawPiiEgressBytes ?? raw.piiBytesEgress ?? 0) || 0,
    fallbackReason:
      typeof raw.fallbackReason === "string" ? raw.fallbackReason : undefined,
    isFallback: Boolean(raw.isFallback),
    isSimulatedReplay: Boolean(raw.isSimulatedReplay),
    thermalTier,
    operationLabel: String(
      raw.operationLabel ?? `${modelId} ${inferenceMode}`
    ),
    timestamp: Number(raw.timestamp ?? Date.now()) || Date.now()
  };
}

export async function syncRoomSession(session: RoomSessionDoc): Promise<void> {
  if (isUnitTestEnv()) return;
  try {
    const ref = doc(db, "rooms", session.roomCode);
    await setDoc(ref, session, { merge: true });
  } catch {
    // Offline persistence queues writes automatically
  }
}

export async function publishUtteranceEvent(
  roomCode: string,
  event: UtteranceEventDoc
): Promise<void> {
  if (isUnitTestEnv()) return;
  try {
    const roomRef = doc(db, "rooms", roomCode, "utterances", event.utteranceId);
    await setDoc(roomRef, event, { merge: true });
  } catch {
    // Queued in local IndexedDB cache when offline
  }
}

export async function dispatchCaregiverPrompt(
  roomCode: string,
  questionText: string,
  senderRole: "CAREGIVER" | "SLP" = "CAREGIVER"
): Promise<CaregiverPromptDoc> {
  const promptId = `prompt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const payload: CaregiverPromptDoc = {
    promptId,
    roomCode,
    questionText: questionText.trim(),
    question: questionText.trim(),
    senderRole,
    status: "PENDING",
    response: null,
    answer: null,
    createdAt: Date.now(),
    answeredAt: null,
    responseLatencyMs: null
  };
  if (isUnitTestEnv()) return payload;
  try {
    const roomRef = doc(db, "rooms", roomCode, "caregiverPrompts", promptId);
    await setDoc(roomRef, payload, { merge: true });
  } catch {
    // Queued offline
  }
  return payload;
}

export async function recordCaregiverPromptAnswer(
  roomCode: string,
  promptId: string,
  answer: "YES" | "NO",
  createdAt: number
): Promise<void> {
  if (isUnitTestEnv()) return;
  const answeredAt = Date.now();
  const responseLatencyMs = Math.max(250, answeredAt - createdAt);
  try {
    const roomRef = doc(db, "rooms", roomCode, "caregiverPrompts", promptId);
    await updateDoc(roomRef, {
      status: "ANSWERED",
      response: answer,
      answer,
      answeredAt,
      responseLatencyMs
    });
  } catch {
    // Ignore if offline or mock
  }
}

export async function publishTherapyBoard(
  roomCode: string,
  board: TherapyBoardDoc
): Promise<void> {
  if (isUnitTestEnv()) return;
  try {
    const roomRef = doc(db, "rooms", roomCode, "therapyBoards", board.boardId);
    await setDoc(roomRef, board, { merge: true });
  } catch {
    // Queued offline
  }
}

export async function recordHybridTelemetryEvent(
  roomCode: string,
  telemetry: HybridTelemetryEventDoc
): Promise<void> {
  if (isUnitTestEnv()) return;
  try {
    const roomRef = doc(db, "rooms", roomCode, "hybridTelemetry", telemetry.eventId);
    await setDoc(roomRef, telemetry, { merge: true });
  } catch {
    // Queued offline
  }
}

export interface RoomSyncCallbacks {
  onUtterances: (items: UtteranceEventDoc[]) => void;
  onCaregiverPrompts: (items: CaregiverPromptDoc[]) => void;
  onTherapyBoards: (items: TherapyBoardDoc[]) => void;
  onLexicon: (items: LexiconEntryDoc[]) => void;
  onTypingTrials: (items: TypingTrialDoc[]) => void;
  onTelemetry: (items: HybridTelemetryEventDoc[]) => void;
}

export function subscribeToRoomCollections(
  roomCode: string,
  callbacks: RoomSyncCallbacks
): () => void {
  const unsubs: Unsubscribe[] = [];

  try {
    const utterancesQ = query(
      collection(db, "rooms", roomCode, "utterances"),
      orderBy("createdAt", "desc"),
      limit(25)
    );
    unsubs.push(
      onSnapshot(
        utterancesQ,
        (snap) => {
          const rows = snap.docs.map((d) =>
            normalizeUtteranceDoc(d.id, d.data() as Record<string, unknown>, roomCode)
          );
          if (rows.length > 0) callbacks.onUtterances(rows);
        },
        () => {}
      )
    );

    const promptsQ = query(
      collection(db, "rooms", roomCode, "caregiverPrompts"),
      orderBy("createdAt", "desc"),
      limit(20)
    );
    unsubs.push(
      onSnapshot(
        promptsQ,
        (snap) => {
          const rows = snap.docs.map((d) =>
            normalizeCaregiverPromptDoc(d.id, d.data() as Record<string, unknown>, roomCode)
          );
          if (rows.length > 0) callbacks.onCaregiverPrompts(rows);
        },
        () => {}
      )
    );

    const boardsQ = query(
      collection(db, "rooms", roomCode, "therapyBoards"),
      orderBy("createdAt", "desc"),
      limit(15)
    );
    unsubs.push(
      onSnapshot(
        boardsQ,
        (snap) => {
          const rows = snap.docs.map((d) => d.data() as TherapyBoardDoc);
          if (rows.length > 0) callbacks.onTherapyBoards(rows);
        },
        () => {}
      )
    );

    const lexiconQ = query(
      collection(db, "rooms", roomCode, "lexicon"),
      orderBy("frequency", "desc"),
      limit(30)
    );
    unsubs.push(
      onSnapshot(
        lexiconQ,
        (snap) => {
          const rows = snap.docs.map((d) =>
            normalizeLexiconDoc(d.id, d.data() as Record<string, unknown>)
          );
          if (rows.length > 0) callbacks.onLexicon(rows);
        },
        () => {}
      )
    );

    const trialsQ = query(
      collection(db, "rooms", roomCode, "typingTrials"),
      orderBy("completedAt", "desc"),
      limit(15)
    );
    unsubs.push(
      onSnapshot(
        trialsQ,
        (snap) => {
          const rows = snap.docs.map((d) =>
            normalizeTypingTrialDoc(d.id, d.data() as Record<string, unknown>)
          );
          if (rows.length > 0) callbacks.onTypingTrials(rows);
        },
        () => {}
      )
    );

    const telemetryQ = query(
      collection(db, "rooms", roomCode, "hybridTelemetry"),
      orderBy("timestamp", "desc"),
      limit(40)
    );
    unsubs.push(
      onSnapshot(
        telemetryQ,
        (snap) => {
          const rows = snap.docs.map((d) =>
            normalizeTelemetryDoc(d.id, d.data() as Record<string, unknown>, roomCode)
          );
          if (rows.length > 0) callbacks.onTelemetry(rows);
        },
        () => {}
      )
    );
  } catch {
    // Safe fallback if Firestore offline/mocked
  }

  return () => {
    unsubs.forEach((u) => {
      try {
        u();
      } catch {
        // ignore
      }
    });
  };
}

export const INITIAL_DEMO_LEXICON: LexiconEntryDoc[] = [
  { wordId: "w-1", word: "Water / पाणी", frequency: 48, lastUsedAt: Date.now() - 120_000, language: "en/mr", category: "Daily Need" },
  { wordId: "w-2", word: "Morning Tablet", frequency: 39, lastUsedAt: Date.now() - 340_000, language: "en", category: "Medication" },
  { wordId: "w-3", word: "Inhaler", frequency: 31, lastUsedAt: Date.now() - 900_000, language: "en", category: "Medical" },
  { wordId: "w-4", word: "Ananya (Daughter)", frequency: 29, lastUsedAt: Date.now() - 1_500_000, language: "hi/mr", category: "Family" },
  { wordId: "w-5", word: "Glasses / चश्मा", frequency: 24, lastUsedAt: Date.now() - 2_100_000, language: "en/hi", category: "Assistive" },
  { wordId: "w-6", word: "Thank You / धन्यवाद", frequency: 22, lastUsedAt: Date.now() - 3_200_000, language: "en/mr", category: "Social" }
];

export const INITIAL_DEMO_TRIALS: TypingTrialDoc[] = [
  { trialId: "t-1", targetPhrase: "Did I take my morning tablet?", wpm: 24.8, dwellMs: 420, errorCount: 0, completedAt: Date.now() - 180_000 },
  { trialId: "t-2", targetPhrase: "Please pass lukewarm water", wpm: 22.1, dwellMs: 460, errorCount: 1, completedAt: Date.now() - 840_000 },
  { trialId: "t-3", targetPhrase: "I need my blue inhaler", wpm: 26.4, dwellMs: 390, errorCount: 0, completedAt: Date.now() - 1_900_000 }
];

import { describe, it, expect } from "vitest";
import {
  DEFAULT_ROOM_CODE,
  normalizeCaregiverPromptDoc,
  normalizeLexiconDoc,
  normalizeRoomCode,
  normalizeTelemetryDoc,
  normalizeTypingTrialDoc,
  normalizeUtteranceDoc
} from "../lib/sync";

describe("Cross-Platform Android -> Web Firestore Payload Normalization", () => {
  it("unifies the default fallback room code to VOX26A", () => {
    expect(DEFAULT_ROOM_CODE).toBe("VOX26A");
    expect(normalizeRoomCode("")).toBe("VOX26A");
    expect(normalizeRoomCode("ab")).toBe("VOX26A");
    expect(normalizeRoomCode("rm99xy")).toBe("RM99XY");
  });

  it("normalizes Android utterance payloads (legacy timestamp/facialTone & canonical createdAt/tone)", () => {
    const legacyAndroidDoc = {
      roomCode: "VOX26A",
      text: "I have chest pain, please help.",
      language: "English",
      facialTone: "URGENT",
      urgencyLevel: "CRITICAL",
      inferenceSource: "ON_DEVICE",
      inferenceMode: "PREFER_ON_DEVICE",
      latencyMs: 92,
      estimatedCostUsd: 0,
      piiBytesEgress: 0,
      timestamp: 1700000111000,
      platform: "ANDROID"
    };

    const normalized = normalizeUtteranceDoc("doc-utt-1", legacyAndroidDoc, "VOX26A");
    expect(normalized.utteranceId).toBe("doc-utt-1");
    expect(normalized.tone).toBe("URGENT_DISTRESS");
    expect(normalized.urgencyLevel).toBe("CRITICAL");
    expect(normalized.createdAt).toBe(1700000111000);
    expect(normalized.platform).toBe("ANDROID");
  });

  it("normalizes Android lexicon payloads including non-ASCII Marathi/Hindi entries", () => {
    const legacyAndroidLex = {
      text: "पाणी",
      count: 14,
      lastUsed: 1700000222000
    };

    const normalized = normalizeLexiconDoc("lex_a1b2c3d4", legacyAndroidLex);
    expect(normalized.wordId).toBe("lex_a1b2c3d4");
    expect(normalized.word).toBe("पाणी");
    expect(normalized.frequency).toBe(14);
    expect(normalized.lastUsedAt).toBe(1700000222000);
  });

  it("normalizes Android typingTrials payloads (target/corrections/timestamp -> canonical Web fields)", () => {
    const legacyTrial = {
      target: "i need water",
      wpm: 23.5,
      corrections: 2,
      timestamp: 1700000333000
    };

    const normalized = normalizeTypingTrialDoc("trial-99", legacyTrial);
    expect(normalized.trialId).toBe("trial-99");
    expect(normalized.targetPhrase).toBe("i need water");
    expect(normalized.errorCount).toBe(2);
    expect(normalized.completedAt).toBe(1700000333000);
  });

  it("normalizes Android hybridTelemetry payloads without collapsing missing eventId", () => {
    const legacyTelemetry = {
      roomCode: "VOX26A",
      platform: "ANDROID",
      inferenceMode: "PREFER_ON_DEVICE",
      inferenceSource: "ON_DEVICE",
      modelName: "gemini-nano-4",
      latencyMs: 108,
      estimatedCostSavedUsd: 0.00045,
      piiBytesEgress: 0,
      timestamp: 1700000444000
    };

    const normalized = normalizeTelemetryDoc("doc-tel-77", legacyTelemetry, "VOX26A");
    expect(normalized.eventId).toBe("doc-tel-77");
    expect(normalized.modelId).toBe("M-02");
    expect(normalized.costSavedUsd).toBe(0.00045);
    expect(normalized.rawPiiEgressBytes).toBe(0);
    expect(normalized.platform).toBe("ANDROID");
  });

  it("normalizes caregiver prompts answered from Android YesNoOverlay", () => {
    const answered = normalizeCaregiverPromptDoc(
      "prompt-5",
      {
        question: "Do you need water?",
        status: "ANSWERED",
        answer: "YES",
        createdAt: 1700000555000,
        answeredAt: 1700000557000
      },
      "VOX26A"
    );
    expect(answered.promptId).toBe("prompt-5");
    expect(answered.questionText).toBe("Do you need water?");
    expect(answered.response).toBe("YES");
    expect(answered.status).toBe("ANSWERED");
  });
});

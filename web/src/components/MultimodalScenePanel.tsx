import React from "react";
import { AudioLines, Eye, Lock, Play, Volume2 } from "lucide-react";
import { SAMPLE_SCENES, type SampleSceneSpec } from "../lib/sampleScenes";
import {
  speakPhraseAloud,
  type GroundedOracleResult,
  type MultilingualExpansionResult,
  type PrivacyVaultResult
} from "../lib/hybridAi";
import type {
  InferenceSourceType,
  LexiconEntryDoc,
  TherapyTileItem,
  TypingTrialDoc,
  UtteranceEventDoc
} from "../lib/sync";

export interface MultimodalScenePanelProps {
  roomCode: string;
  activeScene: SampleSceneSpec;
  sceneJpegUrl: string;
  sceneJpegBytes: number;
  activeLanguage: "en" | "hi" | "mr" | "es" | "fi";
  onChangeLanguage: (lang: "en" | "hi" | "mr" | "es" | "fi") => void;
  onSelectSampleScene: (scene: SampleSceneSpec) => void;
  vaultReport: PrivacyVaultResult;
  activeTiles: TherapyTileItem[];
  selectedTileId: string;
  onSpeakAndSyncTile: (tile: TherapyTileItem) => void;
  isRunningInference: boolean;
  lastSource: InferenceSourceType;
  lastIsFallback: boolean;
  multilingualResult: MultilingualExpansionResult | null;
  groundedResult: GroundedOracleResult | null;
  utterances: UtteranceEventDoc[];
  lexicon: LexiconEntryDoc[];
  typingTrials: TypingTrialDoc[];
}

export function MultimodalScenePanel({
  roomCode,
  activeScene,
  sceneJpegUrl,
  sceneJpegBytes,
  activeLanguage,
  onChangeLanguage,
  onSelectSampleScene,
  vaultReport,
  activeTiles,
  selectedTileId,
  onSpeakAndSyncTile,
  isRunningInference,
  lastSource,
  lastIsFallback,
  multilingualResult,
  groundedResult,
  utterances,
  lexicon,
  typingTrials
}: MultimodalScenePanelProps) {
  return (
    <div className="flex flex-col gap-6">
      <section
        aria-label="1-Click Multimodal Sample Scenes"
        className="card-s surface-lg flex flex-col gap-5 p-5 md:p-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-2xl">
            <h2 className="t-title flex items-center gap-2 text-ink">
              <Eye className="h-4 w-4 shrink-0 text-[var(--indigo-600)]" />
              <span>
                1-Click Multimodal Sample Scenes (Canvas{" "}
                <code className="t-mono rounded bg-[var(--bg-2)] px-1.5 py-0.5 text-[var(--indigo-800)]">
                  image/jpeg
                </code>{" "}
                → On-Device Vision)
              </span>
            </h2>
            <p className="t-caption mt-1.5">
              Test multimodal on-device vision immediately without physical props. Generates a normalized
              JPEG blob, scrubs PII via <code className="t-mono">M-01 ONLY_ON_DEVICE</code>, and predicts
              4 AAC tiles via <code className="t-mono">M-02 PREFER_ON_DEVICE</code>.
            </p>
          </div>

          {/* 5-Language Switcher */}
          <div
            role="group"
            aria-label="Scene output language"
            className="flex flex-wrap items-center gap-1 rounded-2xl border border-[var(--hairline-strong)] bg-[var(--bg-2)] p-1"
          >
            {(
              [
                { code: "en", label: "EN" },
                { code: "hi", label: "हिंदी (HI)" },
                { code: "mr", label: "मराठी (MR)" },
                { code: "es", label: "ES" },
                { code: "fi", label: "FI" }
              ] as const
            ).map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChangeLanguage(lang.code)}
                className={`cursor-pointer rounded-xl px-2.5 py-1.5 font-mono text-xs transition ${
                  activeLanguage === lang.code
                    ? "bg-[var(--orange)] font-bold text-[#1D1D1F] shadow-xs"
                    : "text-[var(--ink-2)] hover:bg-[var(--card)] hover:text-ink"
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Sample Scene Selector Buttons */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SAMPLE_SCENES.map((scene) => {
            const selected = scene.id === activeScene.id;
            const urgencyClass =
              scene.urgencyLevel === "CRITICAL"
                ? "bg-[var(--pink-50)] border-[var(--pink-200)] text-[var(--pink-600)]"
                : scene.urgencyLevel === "MEDIUM"
                  ? "bg-[var(--yellow-50)] border-[var(--yellow-200)] text-[var(--yellow-700)]"
                  : "bg-[var(--green-50)] border-[var(--green-200)] text-[var(--green-600)]";
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => onSelectSampleScene(scene)}
                className={`cursor-pointer rounded-[var(--r-md)] border p-3.5 text-left transition ${
                  selected
                    ? "card-featured border-[var(--indigo-400)] ring-2 ring-[var(--indigo-300)]/50 text-ink"
                    : "card-s is-interactive bg-[var(--bg-2)] text-ink hover:bg-[var(--card)]"
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="font-semibold text-[var(--indigo-800)]">{scene.scenarioTag}</span>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${urgencyClass}`}>
                    {scene.urgencyLevel}
                  </span>
                </div>
                <div className="text-sm font-semibold text-ink">{scene.title}</div>
                <div className="mt-0.5 line-clamp-1 text-xs text-[var(--ink-3)]">{scene.subtitle}</div>
              </button>
            );
          })}
        </div>

        {/* Live Canvas JPEG Frame Preview + M-01 Privacy Vault Output */}
        <div className="grid grid-cols-1 items-stretch gap-4 rounded-[var(--r-md)] border border-[var(--hairline-strong)] bg-[var(--bg-2)] p-4 md:grid-cols-12">
          <div className="flex flex-col justify-between md:col-span-5">
            {sceneJpegUrl ? (
              <img
                src={sceneJpegUrl}
                alt={`${activeScene.title} normalized JPEG canvas frame`}
                className="h-40 w-full rounded-[var(--r-sm)] border border-[var(--hairline-strong)] object-cover"
              />
            ) : (
              <div className="flex h-40 w-full items-center justify-center rounded-[var(--r-sm)] border border-[var(--hairline-strong)] bg-[var(--card)] text-xs text-[var(--ink-3)]">
                Rendering Canvas JPEG...
              </div>
            )}
            <div className="mt-2.5 flex items-center justify-between font-mono text-[11px] text-[var(--ink-3)]">
              <span>MIME: image/jpeg</span>
              <span>Size: {(sceneJpegBytes / 1024).toFixed(1)} KB</span>
              <span className="font-semibold text-[var(--green-600)]">Inline Base64 Ready</span>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 text-xs md:col-span-7">
            <div className="rounded-[var(--r-sm)] border border-[var(--green-200)] bg-[var(--green-50)] p-3.5">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--green-600)]">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Lock className="h-3.5 w-3.5" /> M-01 Privacy Vault (ONLY_ON_DEVICE)
                </span>
                <span>
                  {vaultReport.isFallback ? "DEMO_FALLBACK · " : ""}
                  {vaultReport.latencyMs}ms · 0B Egress
                </span>
              </div>
              <p className="font-medium text-ink">{vaultReport.piiScrubbedSummary}</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {vaultReport.sanitizedObjects.map((obj) => (
                  <span
                    key={obj}
                    className="rounded-full border border-[var(--green-200)] bg-[var(--card)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--green-600)]"
                  >
                    #{obj}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 font-mono text-[11px] sm:grid-cols-2">
              <div className="rounded-[var(--r-sm)] border border-[var(--hairline-strong)] bg-[var(--card)] p-3">
                <span className="block text-[var(--ink-3)]">Facial Affect Tone:</span>
                <span className="mt-0.5 block font-semibold text-ink">
                  {vaultReport.facialTone} (smile={(activeScene.smilingProbability * 100).toFixed(0)}%)
                </span>
              </div>
              <div className="rounded-[var(--r-sm)] border border-[var(--hairline-strong)] bg-[var(--card)] p-3">
                <span className="block text-[var(--ink-3)]">Google Maps Place:</span>
                <span className="mt-0.5 block truncate font-semibold text-[var(--indigo-800)]">
                  {activeScene.placeContext}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Context-Grounded AAC Utterance Tiles */}
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="t-mono text-[var(--ink-2)]">
              Speculative AAC Utterance Tiles (Click Tile to Voice &amp; Sync to Android)
            </h3>
            <span className="rounded-full border border-[var(--green-200)] bg-[var(--green-50)] px-3 py-1 font-mono text-xs font-medium text-[var(--green-600)]">
              {isRunningInference
                ? "Running Hybrid Inference..."
                : `4 Tiles Ready (${lastIsFallback ? "DEMO_FALLBACK" : lastSource})`}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {activeTiles.map((tile) => {
              const preset = activeScene.presetTiles.find((p) => p.id === tile.id);
              const localizedText =
                activeLanguage === "hi"
                  ? preset?.hindiPhrase
                  : activeLanguage === "mr"
                    ? preset?.marathiPhrase
                    : activeLanguage === "es"
                      ? preset?.spanishPhrase
                      : activeLanguage === "fi"
                        ? preset?.finnishPhrase
                        : tile.spokenPhrase;

              const isSelected = selectedTileId === tile.id;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => onSpeakAndSyncTile(tile)}
                  className={`group flex min-h-[96px] cursor-pointer flex-col justify-between rounded-[var(--r-md)] border p-4 text-left transition ${
                    isSelected
                      ? "border-[var(--orange)] bg-[var(--orange)] text-[#1D1D1F] shadow-[0_12px_28px_-10px_rgba(249,115,12,0.55)]"
                      : "card-s is-interactive text-ink hover:border-[var(--indigo-300)]"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={`flex items-center gap-1.5 text-sm font-semibold ${
                        isSelected ? "text-[#1D1D1F]" : "text-ink group-hover:text-[var(--indigo-800)]"
                      }`}
                    >
                      <Volume2
                        className={`h-4 w-4 shrink-0 ${
                          isSelected ? "text-[#1D1D1F]" : "text-[var(--indigo-600)]"
                        }`}
                      />
                      {tile.label}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                        isSelected
                          ? "bg-[#1D1D1F]/12 text-[#1D1D1F]"
                          : "border border-[var(--indigo-200)] bg-[var(--indigo-50)] text-[var(--indigo-800)]"
                      }`}
                    >
                      {tile.category} · {Math.round((tile.confidenceScore || 0.92) * 100)}%
                    </span>
                  </div>
                  <p
                    className={`mt-2 text-xs leading-relaxed ${
                      isSelected ? "font-medium text-[#1D1D1F]/90" : "text-[var(--ink-2)]"
                    }`}
                  >
                    “{localizedText || tile.spokenPhrase}”
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional M-03 Multilingual & M-04 Maps Grounding Output Cards */}
        {(multilingualResult || groundedResult) && (
          <div className="hairline-t grid grid-cols-1 gap-3 pt-4 md:grid-cols-2">
            {multilingualResult && (
              <div className="rounded-[var(--r-sm)] border border-[var(--indigo-200)] bg-[var(--indigo-50)] p-3.5 text-xs">
                <div className="mb-1 flex items-center justify-between font-mono text-[11px] text-[var(--indigo-800)]">
                  <span className="font-semibold">
                    M-03 Multilingual ({multilingualResult.languageCode.toUpperCase()})
                  </span>
                  <span>
                    {multilingualResult.isFallback
                      ? "DEMO_FALLBACK"
                      : multilingualResult.inferenceSource}{" "}
                    · {multilingualResult.latencyMs}ms
                  </span>
                </div>
                <p className="font-semibold text-ink">“{multilingualResult.localizedPhrase}”</p>
                <p className="mt-1 text-[11px] text-[var(--ink-2)]">
                  {multilingualResult.culturalToneNote}
                </p>
              </div>
            )}
            {groundedResult && (
              <div className="rounded-[var(--r-sm)] border border-[var(--yellow-200)] bg-[var(--yellow-50)] p-3.5 text-xs">
                <div className="mb-1 flex items-center justify-between font-mono text-[11px] text-[var(--yellow-700)]">
                  <span className="font-semibold">M-04 Maps Grounding + TTS</span>
                  <span>
                    {groundedResult.isFallback
                      ? "DEMO_FALLBACK"
                      : groundedResult.inferenceSource}{" "}
                    · {groundedResult.latencyMs}ms
                  </span>
                </div>
                <p className="font-semibold text-ink">{groundedResult.groundedPlaceName}</p>
                <p className="mt-1 text-[11px] text-[var(--ink-2)]">
                  {groundedResult.locationContextSummary}
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* LIVE PATIENT UTTERANCE FEED & VOCABULARY MASTERY LEDGER */}
      <section
        aria-label="Live Patient Utterance Feed and Vocabulary Mastery Ledger"
        className="card-s surface-lg flex flex-col gap-5 p-5 md:p-7"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="t-title flex items-center gap-2 text-ink">
              <AudioLines className="h-4 w-4 shrink-0 text-[var(--indigo-600)]" />
              Live Patient Utterance Feed &amp; Vocabulary Mastery Ledger
            </h2>
            <p className="t-caption mt-1">
              Real-time stream from <code className="t-mono">rooms/{roomCode}/utterances</code>,{" "}
              <code className="t-mono">lexicon</code>, and <code className="t-mono">typingTrials</code>.
              Click any utterance to play aloud via Web Speech / cached TTS.
            </p>
          </div>
          <span className="chip-s chip-neutral t-mono text-[var(--indigo-800)]">
            {utterances.length} Synced Utterances
          </span>
        </div>

        <div className="max-h-60 space-y-2.5 overflow-y-auto pr-1">
          {utterances.slice(0, 8).map((utt) => (
            <div
              key={utt.utteranceId}
              className="flex items-center justify-between gap-3 rounded-[var(--r-sm)] border border-[var(--hairline-strong)] bg-[var(--bg-2)] p-3.5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--ink-3)]">
                  <span
                    className={
                      utt.inferenceSource === "ON_DEVICE"
                        ? "font-semibold text-[var(--green-600)]"
                        : "font-semibold text-[var(--indigo-800)]"
                    }
                  >
                    {utt.inferenceSource}
                  </span>
                  <span>·</span>
                  <span>{utt.latencyMs}ms</span>
                  <span>·</span>
                  <span>{utt.tone}</span>
                  <span>·</span>
                  <span className="font-semibold text-[var(--green-600)]">0B PII</span>
                </div>
                <p className="mt-1 truncate text-sm font-medium text-ink">
                  {utt.localizedText || utt.text}
                </p>
                {utt.localizedText && utt.localizedText !== utt.text && (
                  <p className="truncate text-xs text-[var(--ink-3)]">EN: {utt.text}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  speakPhraseAloud(
                    utt.localizedText || utt.text,
                    (utt.language as "en" | "hi" | "mr" | "es" | "fi") || "en"
                  )
                }
                className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--hairline-strong)] bg-[var(--card)] px-3.5 py-2 font-mono text-xs font-medium text-[var(--indigo-800)] transition-colors hover:border-[var(--indigo-400)]"
              >
                <Play className="h-3.5 w-3.5" /> Speak
              </button>
            </div>
          ))}
        </div>

        <div className="hairline-t grid grid-cols-1 gap-4 pt-4 md:grid-cols-2">
          <div>
            <h3 className="t-mono mb-2.5 text-[var(--ink-3)]">
              Synced Patient Lexicon (<code>rooms/{roomCode}/lexicon</code>)
            </h3>
            <div className="flex flex-wrap gap-2">
              {lexicon.map((entry) => (
                <span
                  key={entry.wordId}
                  className="chip-s chip-neutral !rounded-full !px-3 !py-1 text-xs"
                >
                  <span>{entry.word}</span>
                  <span className="font-mono text-[11px] font-semibold text-[var(--green-600)]">
                    ×{entry.frequency}
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="t-mono mb-2.5 text-[var(--ink-3)]">
              Eye-Gaze Dwell Trials (<code>typingTrials</code>)
            </h3>
            <div className="space-y-2">
              {typingTrials.slice(0, 3).map((trial) => (
                <div
                  key={trial.trialId}
                  className="flex items-center justify-between rounded-[var(--r-sm)] border border-[var(--hairline-strong)] bg-[var(--bg-2)] px-3 py-2 font-mono text-xs"
                >
                  <span className="max-w-[180px] truncate text-[var(--ink-2)]">
                    {trial.targetPhrase}
                  </span>
                  <span className="font-semibold text-[var(--indigo-800)]">
                    {trial.wpm} WPM · {trial.dwellMs}ms dwell
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

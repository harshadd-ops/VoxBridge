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
    <div className="lg:col-span-7 flex flex-col gap-6">
      <section
        aria-label="1-Click Multimodal Sample Scenes"
        className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Eye className="w-4 h-4 text-emerald-400" />
              1-Click Multimodal Sample Scenes (Canvas <code>image/jpeg</code> → On-Device Vision)
            </h2>
            <p className="text-xs text-slate-400">
              Test multimodal on-device vision immediately without physical props. Generates a normalized JPEG blob, scrubs PII via{" "}
              <code>M-01 ONLY_ON_DEVICE</code>, and predicts 4 AAC tiles via{" "}
              <code>M-02 PREFER_ON_DEVICE</code>.
            </p>
          </div>

          {/* Language Switcher */}
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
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
                className={`px-2 py-1 rounded text-xs font-mono cursor-pointer transition ${
                  activeLanguage === lang.code
                    ? "bg-emerald-500 text-slate-950 font-bold"
                    : "text-slate-300 hover:bg-slate-800"
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Sample Scene Selector Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {SAMPLE_SCENES.map((scene) => {
            const selected = scene.id === activeScene.id;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => onSelectSampleScene(scene)}
                className={`p-3 rounded-lg border text-left transition cursor-pointer ${
                  selected
                    ? "bg-emerald-950/40 border-emerald-400 text-slate-100"
                    : "bg-slate-900/80 hover:bg-slate-900 border-slate-800 text-slate-300"
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-emerald-400 mb-1">
                  <span>{scene.scenarioTag}</span>
                  <span>{scene.urgencyLevel}</span>
                </div>
                <div className="font-semibold text-sm">{scene.title}</div>
                <div className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                  {scene.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* Live Canvas JPEG Frame Preview + M-01 Privacy Vault Output */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
          <div className="md:col-span-5 flex flex-col justify-between">
            {sceneJpegUrl ? (
              <img
                src={sceneJpegUrl}
                alt={`${activeScene.title} normalized JPEG canvas frame`}
                className="w-full h-36 object-cover rounded-lg border border-slate-700"
              />
            ) : (
              <div className="w-full h-36 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-xs text-slate-400">
                Rendering Canvas JPEG...
              </div>
            )}
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mt-2">
              <span>MIME: image/jpeg</span>
              <span>Size: {(sceneJpegBytes / 1024).toFixed(1)} KB</span>
              <span className="text-emerald-400">Inline Base64 Ready</span>
            </div>
          </div>

          <div className="md:col-span-7 flex flex-col justify-between gap-2 text-xs">
            <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/30">
              <div className="flex items-center justify-between font-mono text-[11px] text-emerald-300 mb-1">
                <span className="font-semibold flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" /> M-01 Privacy Vault (ONLY_ON_DEVICE)
                </span>
                <span>
                  {vaultReport.isFallback ? "DEMO_FALLBACK · " : ""}
                  {vaultReport.latencyMs}ms · 0B Egress
                </span>
              </div>
              <p className="text-slate-200 font-medium">
                {vaultReport.piiScrubbedSummary}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {vaultReport.sanitizedObjects.map((obj) => (
                  <span
                    key={obj}
                    className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 font-mono text-[11px] text-emerald-300"
                  >
                    #{obj}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
              <div className="p-2 rounded bg-slate-900 border border-slate-800">
                <span className="text-slate-400 block">Facial Affect Tone:</span>
                <span className="text-slate-100 font-semibold">
                  {vaultReport.facialTone} (smile={(activeScene.smilingProbability * 100).toFixed(0)}%)
                </span>
              </div>
              <div className="p-2 rounded bg-slate-900 border border-slate-800">
                <span className="text-slate-400 block">Google Maps Place:</span>
                <span className="text-sky-300 font-semibold truncate block">
                  {activeScene.placeContext}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Context-Grounded AAC Utterance Tiles */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-300">
              Speculative AAC Utterance Tiles (Click Tile to Voice &amp; Sync to Android)
            </h3>
            <span className="text-xs font-mono text-emerald-400">
              {isRunningInference
                ? "Running Hybrid Inference..."
                : `4 Tiles Ready (${lastIsFallback ? "DEMO_FALLBACK" : lastSource})`}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => onSpeakAndSyncTile(tile)}
                  className={`min-h-[88px] p-3.5 rounded-xl border text-left transition flex flex-col justify-between cursor-pointer group ${
                    selectedTileId === tile.id
                      ? "bg-emerald-950/50 border-emerald-400"
                      : "bg-slate-900 hover:bg-slate-800/90 border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span className="font-bold text-sm text-slate-100 group-hover:text-emerald-300 flex items-center gap-1.5">
                      <Volume2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      {tile.label}
                    </span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {tile.category} · {Math.round((tile.confidenceScore || 0.92) * 100)}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-200 mt-1.5 leading-relaxed">
                    “{localizedText || tile.spokenPhrase}”
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional M-03 Multilingual & M-04 Maps Grounding Output Cards */}
        {(multilingualResult || groundedResult) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
            {multilingualResult && (
              <div className="p-3 rounded-lg bg-sky-950/30 border border-sky-500/40 text-xs">
                <div className="flex items-center justify-between font-mono text-[11px] text-sky-300 mb-1">
                  <span>M-03 Multilingual ({multilingualResult.languageCode.toUpperCase()})</span>
                  <span>
                    {multilingualResult.isFallback
                      ? "DEMO_FALLBACK"
                      : multilingualResult.inferenceSource}{" "}
                    · {multilingualResult.latencyMs}ms
                  </span>
                </div>
                <p className="text-slate-100 font-semibold">
                  “{multilingualResult.localizedPhrase}”
                </p>
                <p className="text-slate-400 text-[11px] mt-1">
                  {multilingualResult.culturalToneNote}
                </p>
              </div>
            )}
            {groundedResult && (
              <div className="p-3 rounded-lg bg-amber-950/30 border border-amber-500/40 text-xs">
                <div className="flex items-center justify-between font-mono text-[11px] text-amber-300 mb-1">
                  <span>M-04 Maps Grounding + TTS</span>
                  <span>
                    {groundedResult.isFallback
                      ? "DEMO_FALLBACK"
                      : groundedResult.inferenceSource}{" "}
                    · {groundedResult.latencyMs}ms
                  </span>
                </div>
                <p className="text-slate-100 font-semibold">
                  {groundedResult.groundedPlaceName}
                </p>
                <p className="text-slate-300 text-[11px] mt-1">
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
        className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <AudioLines className="w-4 h-4 text-emerald-400" />
              Live Patient Utterance Feed &amp; Vocabulary Mastery Ledger
            </h2>
            <p className="text-xs text-slate-400">
              Real-time stream from <code>rooms/{roomCode}/utterances</code>,{" "}
              <code>lexicon</code>, and <code>typingTrials</code>. Click any utterance to play aloud via Web Speech / cached TTS.
            </p>
          </div>
          <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-emerald-300">
            {utterances.length} Synced Utterances
          </span>
        </div>

        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {utterances.slice(0, 8).map((utt) => (
            <div
              key={utt.utteranceId}
              className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-slate-400">
                  <span
                    className={
                      utt.inferenceSource === "ON_DEVICE"
                        ? "text-emerald-400 font-semibold"
                        : "text-sky-400 font-semibold"
                    }
                  >
                    {utt.inferenceSource}
                  </span>
                  <span>·</span>
                  <span>{utt.latencyMs}ms</span>
                  <span>·</span>
                  <span>{utt.tone}</span>
                  <span>·</span>
                  <span className="text-emerald-300">0B PII</span>
                </div>
                <p className="text-sm text-slate-100 font-medium truncate mt-0.5">
                  {utt.localizedText || utt.text}
                </p>
                {utt.localizedText && utt.localizedText !== utt.text && (
                  <p className="text-xs text-slate-400 truncate">
                    EN: {utt.text}
                  </p>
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
                className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-mono text-emerald-300 flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" /> Speak
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
          <div>
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
              Synced Patient Lexicon (<code>rooms/{roomCode}/lexicon</code>)
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {lexicon.map((entry) => (
                <span
                  key={entry.wordId}
                  className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-xs text-slate-200 flex items-center gap-1.5"
                >
                  <span>{entry.word}</span>
                  <span className="font-mono text-[11px] text-emerald-400">
                    ×{entry.frequency}
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
              Eye-Gaze Dwell Trials (<code>typingTrials</code>)
            </h3>
            <div className="space-y-1.5">
              {typingTrials.slice(0, 3).map((trial) => (
                <div
                  key={trial.trialId}
                  className="px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between text-xs font-mono"
                >
                  <span className="text-slate-300 truncate max-w-[180px]">
                    {trial.targetPhrase}
                  </span>
                  <span className="text-emerald-300">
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

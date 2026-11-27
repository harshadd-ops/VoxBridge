import React from "react";
import { CheckCircle2, RefreshCw, Sparkles } from "lucide-react";
import { speakPhraseAloud } from "../lib/hybridAi";
import type { TherapyBoardDoc } from "../lib/sync";

export interface SlpBoardBuilderPanelProps {
  slpScenarioTag: string;
  onScenarioTagChange: (val: string) => void;
  slpGoalPrompt: string;
  onGoalPromptChange: (val: string) => void;
  slpGeneratedBoard: TherapyBoardDoc;
  syncedBoards: TherapyBoardDoc[];
  onSelectSyncedBoard: (board: TherapyBoardDoc) => void;
  boardSyncBanner: string;
  isRunningInference: boolean;
  onGenerateAndSync: () => void;
}

export function SlpBoardBuilderPanel({
  slpScenarioTag,
  onScenarioTagChange,
  slpGoalPrompt,
  onGoalPromptChange,
  slpGeneratedBoard,
  syncedBoards,
  onSelectSyncedBoard,
  boardSyncBanner,
  isRunningInference,
  onGenerateAndSync
}: SlpBoardBuilderPanelProps) {
  const tokenPct = Math.min(
    100,
    Math.round((slpGeneratedBoard.tokenBudgetUsed / 9216) * 100)
  );

  return (
    <section
      aria-label="9,216-Token SLP Therapy Board Generator"
      className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-col gap-4"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            9,216-Token SLP Therapy Board Generator (<code>PREFER_ON_DEVICE</code>)
          </h2>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            Chrome 139+ Exclusive
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          Exploits Desktop Chrome&apos;s <strong>9,216-token Gemini Nano 4 context window</strong> (2.3× Android&apos;s 4,000-token cap) to build personalized 8-tile rehab boards at $0.00 and sync them live to Android&apos;s{" "}
          <code>QuickChatManager</code> (all 8 tiles accessible via gaze paging).
        </p>
      </div>

      {/* Token Context Budget Bar */}
      <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono">
        <div className="flex items-center justify-between mb-1">
          <span className="text-slate-300">Chrome On-Device Context Budget:</span>
          <span className="text-emerald-300 font-semibold">
            {slpGeneratedBoard.tokenBudgetUsed} / 9,216 tokens ({tokenPct}%)
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
          <div className="h-full bg-emerald-400" style={{ width: `${tokenPct}%` }} />
        </div>
      </div>

      <div className="space-y-2.5">
        <div>
          <label
            htmlFor="slp-scenario-input"
            className="text-xs text-slate-300 block mb-1"
          >
            Rehabilitation Scenario Title:
          </label>
          <input
            id="slp-scenario-input"
            value={slpScenarioTag}
            onChange={(e) => onScenarioTagChange(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-100"
          />
        </div>
        <div>
          <label
            htmlFor="slp-goal-input"
            className="text-xs text-slate-300 block mb-1"
          >
            SLP Clinical Goal &amp; Patient Context Prompt:
          </label>
          <textarea
            id="slp-goal-input"
            rows={2}
            value={slpGoalPrompt}
            onChange={(e) => onGoalPromptChange(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-slate-100"
          />
        </div>
        <button
          type="button"
          onClick={onGenerateAndSync}
          disabled={isRunningInference}
          className="w-full py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isRunningInference ? "animate-spin" : ""}`}
          />
          Generate 8-Tile Rehab Board &amp; Sync to Android QuickChatManager
        </button>
      </div>

      {boardSyncBanner && (
        <div
          role="status"
          className="p-2.5 rounded-lg bg-emerald-950/60 border border-emerald-500/50 text-xs text-emerald-200 font-mono flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{boardSyncBanner}</span>
        </div>
      )}

      {/* Preview of Generated SLP Board Tiles */}
      <div>
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2">
          <span>Active Board: {slpGeneratedBoard.title}</span>
          <span className="text-emerald-300">
            {slpGeneratedBoard.generatedBySource} · {slpGeneratedBoard.latencyMs}ms
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
          {slpGeneratedBoard.tiles.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => speakPhraseAloud(t.spokenPhrase, "en")}
              className="p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left cursor-pointer"
            >
              <div className="text-xs font-semibold text-emerald-300 truncate">
                {t.label}
              </div>
              <div className="text-[11px] text-slate-300 line-clamp-2 mt-0.5">
                {t.spokenPhrase}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Synced Firestore Therapy Board History */}
      {syncedBoards.length > 0 && (
        <div className="pt-2 border-t border-slate-800">
          <div className="text-xs font-mono text-slate-400 mb-1.5">
            Synced Room Therapy Boards ({syncedBoards.length}):
          </div>
          <div className="flex flex-wrap gap-1.5">
            {syncedBoards.slice(0, 5).map((board) => (
              <button
                key={board.boardId}
                type="button"
                onClick={() => onSelectSyncedBoard(board)}
                className={`px-2.5 py-1 rounded text-[11px] font-mono border cursor-pointer ${
                  board.boardId === slpGeneratedBoard.boardId
                    ? "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                    : "bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300"
                }`}
              >
                {board.title} ({board.tiles?.length || 0} tiles)
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

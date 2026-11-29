import React from "react";
import { ProgressBar } from "@heroui/react";
import { CheckCircle2, RefreshCw, Sparkles } from "lucide-react";
import { trackSpotlight } from "@/lib/spotlight";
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
  const tokenPct = Math.min(100, Math.round((slpGeneratedBoard.tokenBudgetUsed / 9216) * 100));

  return (
    <section
      aria-label="9,216-Token SLP Therapy Board Generator"
      className="card-s surface-lg flex flex-col gap-5 p-5 md:p-7"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="t-title flex items-center gap-2 text-ink">
            <Sparkles className="h-4 w-4 shrink-0 text-[var(--indigo-600)]" />
            <span>
              9,216-Token SLP Therapy Board Generator (
              <code className="t-mono rounded bg-[var(--bg-2)] px-1.5 py-0.5 text-[var(--indigo-800)]">
                PREFER_ON_DEVICE
              </code>
              )
            </span>
          </h2>
          <span className="chip-s border-[var(--indigo-200)] bg-[var(--indigo-50)] !px-3 !py-1 font-mono text-[11px] text-[var(--indigo-800)]">
            Chrome 139+ Exclusive
          </span>
        </div>
        <p className="t-caption mt-1.5">
          Exploits Desktop Chrome&apos;s{" "}
          <strong className="text-ink">9,216-token Gemini Nano 4 context window</strong> (2.3×
          Android&apos;s 4,000-token cap) to build personalized 8-tile rehab boards at $0.00 and sync
          them live to Android&apos;s <code className="t-mono">QuickChatManager</code> (all 8 tiles
          accessible via gaze paging).
        </p>
      </div>

      {/* Token Context Budget Bar */}
      <div className="rounded-[var(--r-sm)] border border-[var(--hairline-strong)] bg-[var(--bg-2)] p-3.5 font-mono text-xs">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[var(--ink-2)]">Chrome On-Device Context Budget:</span>
          <span className="font-semibold text-[var(--indigo-800)]">
            {slpGeneratedBoard.tokenBudgetUsed} / 9,216 tokens ({tokenPct}%)
          </span>
        </div>
        <ProgressBar
          aria-label="Chrome On-Device Context Budget"
          value={tokenPct}
          className="w-full"
        >
          <ProgressBar.Track className="h-2.5 rounded-full bg-[var(--bg-3)]">
            <ProgressBar.Fill className="rounded-full bg-gradient-to-r from-[var(--orange)] via-[var(--amber)] to-[var(--indigo-600)]" />
          </ProgressBar.Track>
        </ProgressBar>
      </div>

      <div className="space-y-3">
        <div>
          <label
            htmlFor="slp-scenario-input"
            className="mb-1.5 block text-xs font-medium text-[var(--ink-2)]"
          >
            Rehabilitation Scenario Title:
          </label>
          <input
            id="slp-scenario-input"
            value={slpScenarioTag}
            onChange={(e) => onScenarioTagChange(e.target.value)}
            className="w-full rounded-xl border border-[var(--hairline-strong)] bg-[var(--bg-2)] px-3.5 py-2.5 text-sm text-ink focus:border-[var(--indigo-500)] focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="slp-goal-input"
            className="mb-1.5 block text-xs font-medium text-[var(--ink-2)]"
          >
            SLP Clinical Goal &amp; Patient Context Prompt:
          </label>
          <textarea
            id="slp-goal-input"
            rows={2}
            value={slpGoalPrompt}
            onChange={(e) => onGoalPromptChange(e.target.value)}
            className="w-full rounded-xl border border-[var(--hairline-strong)] bg-[var(--bg-2)] p-3 text-sm text-ink focus:border-[var(--indigo-500)] focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={onGenerateAndSync}
          disabled={isRunningInference}
          onPointerMove={trackSpotlight}
          className="btn-hero btn-hero-filled spotlight flex w-full cursor-pointer items-center justify-center gap-2 text-sm disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${isRunningInference ? "animate-spin" : ""}`} />
          <span>Generate 8-Tile Rehab Board &amp; Sync to Android QuickChatManager</span>
        </button>
      </div>

      {boardSyncBanner && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[var(--r-sm)] border border-[var(--green-200)] bg-[var(--green-50)] p-3 font-mono text-xs text-[var(--green-600)]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{boardSyncBanner}</span>
        </div>
      )}

      {/* Preview of Generated SLP Board Tiles */}
      <div>
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[var(--ink-3)]">
          <span>Active Board: {slpGeneratedBoard.title}</span>
          <span className="font-semibold text-[var(--green-600)]">
            {slpGeneratedBoard.generatedBySource} · {slpGeneratedBoard.latencyMs}ms
          </span>
        </div>
        <div className="grid max-h-64 grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
          {slpGeneratedBoard.tiles.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => speakPhraseAloud(t.spokenPhrase, "en")}
              className="card-s is-interactive cursor-pointer bg-[var(--bg-2)] p-3 text-left hover:bg-[var(--card)]"
            >
              <div className="truncate text-xs font-semibold text-[var(--indigo-800)]">{t.label}</div>
              <div className="mt-1 line-clamp-2 text-xs text-[var(--ink-2)]">{t.spokenPhrase}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Synced Firestore Therapy Board History */}
      {syncedBoards.length > 0 && (
        <div className="hairline-t pt-4">
          <div className="mb-2 font-mono text-xs text-[var(--ink-3)]">
            Synced Room Therapy Boards ({syncedBoards.length}):
          </div>
          <div className="flex flex-wrap gap-2">
            {syncedBoards.slice(0, 5).map((board) => (
              <button
                key={board.boardId}
                type="button"
                onClick={() => onSelectSyncedBoard(board)}
                className={`cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                  board.boardId === slpGeneratedBoard.boardId
                    ? "border-[var(--indigo-400)] bg-[var(--indigo-50)] font-semibold text-[var(--indigo-800)]"
                    : "border-[var(--hairline-strong)] bg-[var(--bg-2)] text-[var(--ink-2)] hover:border-[var(--indigo-300)]"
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

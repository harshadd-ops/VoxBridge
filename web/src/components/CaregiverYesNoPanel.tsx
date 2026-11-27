import React from "react";
import { Send, Smartphone } from "lucide-react";
import type { CaregiverPromptDoc } from "../lib/sync";

const QUICK_CAREGIVER_QUESTIONS = [
  "Did you already take your morning 5mg blood pressure tablet?",
  "Is your right arm feeling numb or uncomfortable right now?",
  "Would you like a glass of lukewarm water with your meal?",
  "Are you ready to practice your 8-tile speech board with Dr. Meera?"
];

export interface CaregiverYesNoPanelProps {
  roomCode: string;
  senderRole: "CAREGIVER" | "SLP";
  onSenderRoleChange: (role: "CAREGIVER" | "SLP") => void;
  caregiverQuestion: string;
  onCaregiverQuestionChange: (q: string) => void;
  caregiverPrompts: CaregiverPromptDoc[];
  onSendPrompt: (e?: React.FormEvent) => void;
  onAnswerPrompt: (prompt: CaregiverPromptDoc, answer: "YES" | "NO") => void;
}

export function CaregiverYesNoPanel({
  roomCode,
  senderRole,
  onSenderRoleChange,
  caregiverQuestion,
  onCaregiverQuestionChange,
  caregiverPrompts,
  onSendPrompt,
  onAnswerPrompt
}: CaregiverYesNoPanelProps) {
  return (
    <section
      aria-label="Live Caregiver Yes/No Loop"
      className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-sky-400" />
            Live Caregiver Yes/No Loop ↔ Android <code>YesNoOverlay</code>
          </h2>
          <p className="text-xs text-slate-400">
            Dispatches a question to <code>rooms/{roomCode}/caregiverPrompts</code> with{" "}
            <code>status: "PENDING"</code>, triggering the Android wearer&apos;s full-screen eye-gaze{" "}
            <code>YesNoOverlay</code>.
          </p>
        </div>
      </div>

      {/* Quick Question Pills */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_CAREGIVER_QUESTIONS.map((q, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onCaregiverQuestionChange(q)}
            className="text-[11px] px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-left truncate max-w-full cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      <form onSubmit={onSendPrompt} className="flex flex-col gap-2.5">
        <div className="flex gap-2">
          <select
            aria-label="Sender Role"
            value={senderRole}
            onChange={(e) =>
              onSenderRoleChange(e.target.value as "CAREGIVER" | "SLP")
            }
            className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-xs font-mono text-slate-200"
          >
            <option value="CAREGIVER">Caregiver (Ananya)</option>
            <option value="SLP">Clinician (Dr. Meera SLP)</option>
          </select>
          <input
            type="text"
            aria-label="Caregiver Yes/No Question Input"
            value={caregiverQuestion}
            onChange={(e) => onCaregiverQuestionChange(e.target.value)}
            placeholder="Ask a Yes/No question for the Android wearer..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-sky-400"
          />
        </div>
        <button
          type="submit"
          className="w-full py-2.5 px-4 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          Dispatch Live Prompt to Android YesNoOverlay (Room {roomCode})
        </button>
      </form>

      {/* Active Prompts & Live Gaze Replies */}
      <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
        {caregiverPrompts.map((prompt) => (
          <div
            key={prompt.promptId}
            className={`p-3 rounded-lg border text-xs ${
              prompt.status === "PENDING"
                ? "bg-amber-950/30 border-amber-500/50"
                : prompt.response === "YES"
                ? "bg-emerald-950/30 border-emerald-500/40"
                : "bg-rose-950/30 border-rose-500/40"
            }`}
          >
            <div className="flex items-center justify-between font-mono text-[11px] mb-1">
              <span className="text-slate-300 font-semibold">
                {prompt.senderRole} ·{" "}
                {prompt.status === "PENDING"
                  ? "⏳ PENDING EYE-GAZE DWELL"
                  : `✅ ANSWERED: ${prompt.response}`}
              </span>
              {prompt.responseLatencyMs && (
                <span className="text-slate-400">
                  {(prompt.responseLatencyMs / 1000).toFixed(1)}s gaze reply
                </span>
              )}
            </div>
            <p className="text-sm text-slate-100 font-medium">
              “{prompt.questionText}”
            </p>

            {prompt.status === "PENDING" && (
              <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                <span className="text-[11px] text-amber-300 font-mono">
                  Simulate Android Wearer Gaze Dwell:
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onAnswerPrompt(prompt, "YES")}
                    className="px-3 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold font-mono text-xs cursor-pointer"
                  >
                    Gaze YES
                  </button>
                  <button
                    type="button"
                    onClick={() => onAnswerPrompt(prompt, "NO")}
                    className="px-3 py-1 rounded bg-rose-500 hover:bg-rose-400 text-slate-950 font-bold font-mono text-xs cursor-pointer"
                  >
                    Gaze NO
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

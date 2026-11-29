import React from "react";
import { Send, Smartphone } from "lucide-react";
import { trackSpotlight } from "@/lib/spotlight";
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
      className="card-s surface-lg flex flex-col gap-5 p-5 md:p-7"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="t-title flex items-center gap-2 text-ink">
            <Smartphone className="h-4 w-4 shrink-0 text-[var(--indigo-600)]" />
            <span>
              Live Caregiver Yes/No Loop ↔ Android{" "}
              <code className="t-mono rounded bg-[var(--bg-2)] px-1.5 py-0.5 text-[var(--indigo-800)]">
                YesNoOverlay
              </code>
            </span>
          </h2>
          <p className="t-caption mt-1.5">
            Dispatches a question to{" "}
            <code className="t-mono">rooms/{roomCode}/caregiverPrompts</code> with{" "}
            <code className="t-mono">status: "PENDING"</code>, triggering the Android wearer&apos;s
            full-screen eye-gaze <code className="t-mono">YesNoOverlay</code>.
          </p>
        </div>
      </div>

      {/* Quick Question Pills */}
      <div className="flex flex-wrap gap-2">
        {QUICK_CAREGIVER_QUESTIONS.map((q, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onCaregiverQuestionChange(q)}
            className="max-w-full cursor-pointer truncate rounded-full border border-[var(--hairline-strong)] bg-[var(--bg-2)] px-3 py-1.5 text-left text-xs text-[var(--ink-2)] transition-colors hover:border-[var(--indigo-300)] hover:bg-[var(--indigo-50)] hover:text-[var(--indigo-800)]"
          >
            {q}
          </button>
        ))}
      </div>

      <form onSubmit={onSendPrompt} className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <select
            aria-label="Sender Role"
            value={senderRole}
            onChange={(e) => onSenderRoleChange(e.target.value as "CAREGIVER" | "SLP")}
            className="rounded-xl border border-[var(--hairline-strong)] bg-[var(--bg-2)] px-3 py-2.5 font-mono text-xs text-ink focus:border-[var(--indigo-500)] focus:outline-none"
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
            className="flex-1 rounded-xl border border-[var(--hairline-strong)] bg-[var(--bg-2)] px-3.5 py-2.5 text-sm text-ink placeholder:text-[var(--ink-3)] focus:border-[var(--indigo-500)] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          onPointerMove={trackSpotlight}
          className="btn-hero btn-hero-filled spotlight flex w-full cursor-pointer items-center justify-center gap-2 text-sm"
        >
          <Send className="h-4 w-4" />
          <span>Dispatch Live Prompt to Android YesNoOverlay (Room {roomCode})</span>
        </button>
      </form>

      {/* Active Prompts & Live Gaze Replies */}
      <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
        {caregiverPrompts.map((prompt) => {
          const isPending = prompt.status === "PENDING";
          const isYes = prompt.response === "YES";
          const cardTone = isPending
            ? "border-[var(--yellow-200)] bg-[var(--yellow-50)]"
            : isYes
              ? "border-[var(--green-200)] bg-[var(--green-50)]"
              : "border-[var(--pink-200)] bg-[var(--pink-50)]";
          const labelTone = isPending
            ? "text-[var(--yellow-700)]"
            : isYes
              ? "text-[var(--green-600)]"
              : "text-[var(--pink-600)]";

          return (
            <div
              key={prompt.promptId}
              className={`rounded-[var(--r-sm)] border p-3.5 text-xs ${cardTone}`}
            >
              <div className="mb-1.5 flex items-center justify-between font-mono text-[11px]">
                <span className={`font-semibold ${labelTone}`}>
                  {prompt.senderRole} ·{" "}
                  {isPending ? "⏳ PENDING EYE-GAZE DWELL" : `✅ ANSWERED: ${prompt.response}`}
                </span>
                {prompt.responseLatencyMs && (
                  <span className="text-[var(--ink-3)]">
                    {(prompt.responseLatencyMs / 1000).toFixed(1)}s gaze reply
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-ink">“{prompt.questionText}”</p>

              {isPending && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--yellow-200)] pt-2.5">
                  <span className="font-mono text-[11px] font-medium text-[var(--yellow-700)]">
                    Simulate Android Wearer Gaze Dwell:
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAnswerPrompt(prompt, "YES")}
                      className="cursor-pointer rounded-full border border-[var(--green-200)] bg-[var(--green-50)] px-3.5 py-1.5 font-mono text-xs font-bold text-[var(--green-600)] transition-colors hover:brightness-95"
                    >
                      Gaze YES
                    </button>
                    <button
                      type="button"
                      onClick={() => onAnswerPrompt(prompt, "NO")}
                      className="cursor-pointer rounded-full border border-[var(--pink-200)] bg-[var(--pink-50)] px-3.5 py-1.5 font-mono text-xs font-bold text-[var(--pink-600)] transition-colors hover:brightness-95"
                    >
                      Gaze NO
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

import React from "react";
import { AudioLines, Play } from "lucide-react";
import { useVoxBridge } from "@/context/VoxBridgeContext";
import { speakPhraseAloud } from "@/lib/hybridAi";
import { WorkbenchControlStrip } from "@/components/layout/WorkbenchControlStrip";
import { JudgeGuideBanner } from "@/components/layout/JudgeGuideBanner";
import { SectionHeader } from "@/components/layout/Section";
import { CaregiverYesNoPanel } from "@/components/CaregiverYesNoPanel";

export function CaregiverPage() {
  const {
    roomCode,
    senderRole,
    setSenderRole,
    caregiverQuestion,
    setCaregiverQuestion,
    caregiverPrompts,
    handleSendCaregiverPrompt,
    handleAnswerCaregiverPrompt,
    utterances,
    lexicon,
    typingTrials
  } = useVoxBridge();

  return (
    <div className="pt-36 pb-16 md:pt-40">
      <div className="container-x flex flex-col gap-6">
        <SectionHeader
          id="caregiver-heading"
          eyebrow="Step 02 · Real-Time Bedside Loop"
          title="Caregiver Yes/No & Utterance Monitor"
          subtitle="Send quick Yes/No questions straight to the patient's Android eye-gaze screen and watch everything they speak appear here in real time."
          align="start"
        />

        <JudgeGuideBanner
          stepNumber="STEP 02 OF 04"
          roleLabel="Used by Family Caregiver & Bedside Nurse"
          summary="When a patient is resting or across the room, a caregiver sends a quick Yes/No check-in from Chrome. The Android phone pops up a high-contrast Yes/No eye-gaze overlay and streams the answer back over Cloud Firestore."
          steps={[
            { step: "01", label: "Pick a preset question (or type your own) and click Dispatch Live Prompt." },
            { step: "02", label: "Without an Android phone nearby, click Gaze YES or Gaze NO to simulate the patient looking at an answer." },
            { step: "03", label: "Watch the right panel for live patient utterances synced from Scene Lab or Android." }
          ]}
          nextRoute={{ to: "/slp-studio", label: "Next: Step 03 SLP Studio" }}
        />

        <WorkbenchControlStrip />

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <CaregiverYesNoPanel
              roomCode={roomCode}
              senderRole={senderRole}
              onSenderRoleChange={setSenderRole}
              caregiverQuestion={caregiverQuestion}
              onCaregiverQuestionChange={setCaregiverQuestion}
              caregiverPrompts={caregiverPrompts}
              onSendPrompt={handleSendCaregiverPrompt}
              onAnswerPrompt={handleAnswerCaregiverPrompt}
            />
          </div>

          <section
            aria-label="Live Patient Utterance and Lexicon Monitor"
            className="card-s surface-lg flex flex-col gap-5 p-5 md:p-7 lg:col-span-5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="t-title flex items-center gap-2 text-ink">
                  <AudioLines className="h-4 w-4 shrink-0 text-[var(--indigo-600)]" />
                  Live Patient Utterance &amp; Lexicon Monitor
                </h2>
                <p className="t-caption mt-1">
                  Click any patient utterance to play aloud. Synced via{" "}
                  <code className="t-mono">rooms/{roomCode}/utterances</code>.
                </p>
              </div>
              <span className="chip-s chip-neutral t-mono shrink-0 whitespace-nowrap !rounded-full !px-3 !py-1 text-[var(--indigo-800)]">
                {utterances.length} Live
              </span>
            </div>

            <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
              {utterances.slice(0, 6).map((utt) => (
                <div
                  key={utt.utteranceId}
                  className="flex items-center justify-between gap-3 rounded-[var(--r-sm)] border border-[var(--hairline-strong)] bg-[var(--bg-2)] p-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-[var(--ink-3)]">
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
                      <span className="text-[var(--green-600)]">0B PII</span>
                    </div>
                    <p className="mt-1 truncate text-sm font-medium text-ink">
                      {utt.localizedText || utt.text}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakPhraseAloud(
                        utt.localizedText || utt.text,
                        (utt.language as "en" | "hi" | "mr" | "es" | "fi") || "en"
                      )
                    }
                    className="flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[var(--hairline-strong)] bg-[var(--card)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--indigo-800)] hover:border-[var(--indigo-400)]"
                  >
                    <Play className="h-3 w-3" /> Speak
                  </button>
                </div>
              ))}
            </div>

            <div className="hairline-t pt-4">
              <h3 className="t-mono mb-2 text-[var(--ink-3)]">Active Patient Lexicon</h3>
              <div className="flex flex-wrap gap-1.5">
                {lexicon.slice(0, 8).map((entry) => (
                  <span
                    key={entry.wordId}
                    className="chip-s chip-neutral !rounded-full !px-2.5 !py-1 text-xs"
                  >
                    <span>{entry.word}</span>
                    <span className="font-mono text-[11px] font-semibold text-[var(--green-600)]">
                      ×{entry.frequency}
                    </span>
                  </span>
                ))}
              </div>
            </div>

            <div className="hairline-t pt-4">
              <h3 className="t-mono mb-2 text-[var(--ink-3)]">Eye-Gaze Dwell Trials</h3>
              <div className="space-y-2">
                {typingTrials.slice(0, 3).map((trial) => (
                  <div
                    key={trial.trialId}
                    className="flex items-center justify-between rounded-[var(--r-sm)] border border-[var(--hairline-strong)] bg-[var(--bg-2)] px-3 py-2 font-mono text-xs"
                  >
                    <span className="max-w-[170px] truncate text-[var(--ink-2)]">
                      {trial.targetPhrase}
                    </span>
                    <span className="font-semibold text-[var(--indigo-800)]">
                      {trial.wpm} WPM · {trial.dwellMs}ms
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

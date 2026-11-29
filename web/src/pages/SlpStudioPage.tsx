import React from "react";
import { useVoxBridge } from "@/context/VoxBridgeContext";
import { WorkbenchControlStrip } from "@/components/layout/WorkbenchControlStrip";
import { JudgeGuideBanner } from "@/components/layout/JudgeGuideBanner";
import { SectionHeader } from "@/components/layout/Section";
import { SlpBoardBuilderPanel } from "@/components/SlpBoardBuilderPanel";
import { PhoneMockup } from "@/components/mockups/PhoneMockup";

export function SlpStudioPage() {
  const {
    roomCode,
    slpScenarioTag,
    setSlpScenarioTag,
    slpGoalPrompt,
    setSlpGoalPrompt,
    slpGeneratedBoard,
    setSlpGeneratedBoard,
    syncedBoards,
    boardSyncBanner,
    isRunningInference,
    handleGenerateAndSyncSlpBoard
  } = useVoxBridge();

  return (
    <div className="pt-36 pb-16 md:pt-40">
      <div className="container-x flex flex-col gap-6">
        <SectionHeader
          id="slp-studio-heading"
          eyebrow="Step 03 · Chrome 139+ Exclusive (9,216 Tokens)"
          title="SLP Therapy Board Studio"
          subtitle="Speech-Language Pathologists author custom 8-tile rehab boards on Desktop Chrome at $0.00 and push them live to the patient's Android QuickChat screen."
          align="start"
        />

        <JudgeGuideBanner
          stepNumber="STEP 03 OF 04"
          roleLabel="Used by Speech-Language Pathologists (SLP)"
          summary="Desktop Chrome 139+ gives 2.3× more local context (9,216 tokens) than Android AICore (4,000 tokens). Clinicians build rich therapy boards here for free and push them to the patient's bedside phone."
          steps={[
            { step: "01", label: "Edit the Scenario Title or Clinical Goal prompt (e.g., Post-stroke swallowing & medication)." },
            { step: "02", label: "Click Generate 8-Tile Rehab Board & Sync to build the tiles and inspect the token budget bar." },
            { step: "03", label: "Click any generated tile to hear it spoken, and see how it lays out on the Android preview." }
          ]}
          nextRoute={{ to: "/telemetry", label: "Next: Step 04 Telemetry & Proof" }}
        />

        <WorkbenchControlStrip />

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SlpBoardBuilderPanel
              slpScenarioTag={slpScenarioTag}
              onScenarioTagChange={setSlpScenarioTag}
              slpGoalPrompt={slpGoalPrompt}
              onGoalPromptChange={setSlpGoalPrompt}
              slpGeneratedBoard={slpGeneratedBoard}
              syncedBoards={syncedBoards}
              onSelectSyncedBoard={setSlpGeneratedBoard}
              boardSyncBanner={boardSyncBanner}
              isRunningInference={isRunningInference}
              onGenerateAndSync={handleGenerateAndSyncSlpBoard}
            />
          </div>

          <aside
            aria-label="Android Bedside QuickChatManager Preview"
            className="card-s surface-lg flex flex-col gap-5 p-5 md:p-7 lg:col-span-5"
          >
            <div>
              <span className="t-eyebrow">Bedside Target Preview</span>
              <h2 className="t-title mt-2 text-ink">
                How Android <code className="t-mono text-[var(--indigo-800)]">QuickChatManager</code>{" "}
                renders Room {roomCode}
              </h2>
              <p className="t-caption mt-1">
                All 8 generated tiles page cleanly across the 2×3 gaze grid on the patient&apos;s
                landscape Android tablet or bedside phone.
              </p>
            </div>

            <div className="relative py-2">
              <div
                aria-hidden="true"
                className="glow-band top-1/2 -left-4 -right-4 -translate-y-1/2 opacity-35"
              />
              <PhoneMockup
                mode="daily-needs"
                screenAlt="Android QuickChatManager preview showing gaze-paged therapy tiles"
                caption={`Synced Board: ${slpGeneratedBoard.title} (${slpGeneratedBoard.tiles.length} tiles)`}
                className="relative"
              />
            </div>

            <div className="hairline-t grid grid-cols-2 gap-3 pt-4 font-mono text-xs">
              <div className="rounded-[var(--r-sm)] border border-[var(--hairline-strong)] bg-[var(--bg-2)] p-3">
                <span className="block text-[var(--ink-3)]">Token Budget Used</span>
                <span className="mt-0.5 block font-semibold text-[var(--indigo-800)]">
                  {slpGeneratedBoard.tokenBudgetUsed} / 9,216
                </span>
              </div>
              <div className="rounded-[var(--r-sm)] border border-[var(--hairline-strong)] bg-[var(--bg-2)] p-3">
                <span className="block text-[var(--ink-3)]">Source &amp; Latency</span>
                <span className="mt-0.5 block font-semibold text-[var(--green-600)]">
                  {slpGeneratedBoard.generatedBySource} · {slpGeneratedBoard.latencyMs}ms
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
